// Server only. Orders and identities come from trusted server configuration.
import {createHmac} from 'node:crypto'

type Config={appId:string; salt:string; wallet:string; apiKey:string}
type Event={order:string; payment:string; txid?:string; action:'approve'|'complete'|'recover'}
type Receipt={units:number;payment:string|null;proof:string|null}
type Ledger=(args:{subject:string;order_key:string;payment:string|null;proof:string|null})=>Promise<Receipt>

export async function reconcile(config:Config|null,access:string,event:Event,ledger:Ledger,send:typeof fetch){
 if(!config || !config.apiKey || config.appId!=='wantedpi9750.pinet.com' || !/^[a-f0-9]{64}$/i.test(config.salt)
   || !/^G[A-Z2-7]{55}$/.test(config.wallet))throw Error('disabled')
 const {order,payment,action}=event
 const validTx=(s:unknown):s is string=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
 if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(order)||!/^[A-Za-z0-9_-]{1,128}$/.test(payment)
  ||!['approve','complete','recover'].includes(action)||!/^\S{1,4096}$/.test(access)
  ||(action==='complete'&&!validTx(event.txid)))throw Error('invalid')
 async function pi(path:string,body?:object){
  const res=await send('https://api.minepi.com/v2/'+path,{
   method:body?'POST':'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000),
   headers:{Authorization:path==='me'?'Bearer '+access:'Key '+config!.apiKey,'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined})
  if(!res.ok)throw Error('unconfirmed')
  return res.json()
 }
 const {uid}=await pi('me')
 if(typeof uid!=='string'||!uid.trim()||uid.length>128)throw Error('identity')
 const subject=createHmac('sha256',Buffer.from(config.salt,'hex')).update(JSON.stringify(['wanted-mainnet',config.appId,uid])).digest('hex')
 const record=(id:string|null,proof:string|null=null)=>ledger({subject,order_key:order,payment:id,proof})
 const item=await record(null)
 if((item.payment&&item.payment!==payment)||!Number.isSafeInteger(item.units)||item.units<1)throw Error('order')
 const path='payments/'+payment
 function check(p:any){
  const s=p?.status
  if(p?.identifier!==payment||p.user_uid!==uid||p.network!=='Pi Network'||p.direction!=='user_to_app'
    ||p.to_address!==config!.wallet||p.metadata?.order!==order||p.amount!==item.units/1e7
    ||s?.cancelled!==false||s.user_cancelled!==false||typeof s.developer_completed!=='boolean'
    ||typeof s.developer_approved!=='boolean')throw Error('mismatch')
  return p
 }
 let p=check(await pi(path))
 if(action==='approve'&&!p.status.developer_completed){
  if(p.transaction!=null)throw Error('recover')
  if((await record(payment)).proof)throw Error('already paid')
  if(!p.status.developer_approved)p=check(await pi(path+'/approve',{}))
  if(!p.status.developer_approved||p.status.developer_completed)throw Error('unconfirmed')
  return 'approved'
 }
 const txid=p.transaction?.txid
 if(item.payment!==payment||!validTx(txid)||(event.txid!==undefined&&event.txid!==txid)
   ||!p.status.developer_approved||(item.proof&&item.proof!==txid))throw Error('transaction')
 if(!p.status.developer_completed)p=check(await pi(path+'/complete',{txid}))
 if(!p.status.developer_completed||!p.status.developer_approved||p.status.transaction_verified!==true||
   p.transaction?.verified!==true||p.transaction.txid!==txid)throw Error('unconfirmed')
 const result=await record(payment,txid)
 if(result.proof!==txid||result.payment!==payment)throw Error('unconfirmed')
 return 'paid'
}
