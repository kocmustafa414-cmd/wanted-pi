'use client'
import {useState} from 'react'

type Pending={identifier:string,metadata:{order:string}}
export default function Credit({quote=false,en,token,left,credit,enabled,refresh}:{
 quote?:boolean,en:boolean,token:string,left:number,credit:boolean,enabled:boolean,refresh:()=>void
}){
 const [busy,wait]=useState(false),[error,fail]=useState(false)
 async function buy(){
  wait(true);fail(false)
  async function post(data:object){
   const response=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(data)})
   if(!response.ok)throw Error()
   return response.json()
  }
  const stop=()=>{wait(false);fail(true)}
  async function finish(order:string,payment:string,txid?:string){
   try{
    if((await post({action:txid?'complete':'recover',order,payment,txid})).status!=='paid')throw Error()
    wait(false);refresh()
   }catch{stop()}
  }
  try{
   const sdk=(window as any).Pi
   let recovering=false
   await sdk.authenticate(['username','payments'],(p:Pending)=>{
    recovering=true
    void finish(p.metadata.order,p.identifier)
   })
   if(recovering)return
   const {order,payment}=await post({action:'order',product:quote?'quote_v1':'listing_publish_v1'})
   if(payment)return await finish(order,payment)
   await sdk.createPayment({amount:0.1,memo:quote?'Wanted.pi · 1 quote':'Wanted.pi · 1 listing',metadata:{order}},{
    onReadyForServerApproval:async(payment:string)=>{
     try{await post({action:'approve',order,payment})}catch{stop()}
    },
    onReadyForServerCompletion:(payment:string,txid:string)=>finish(order,payment,txid),
    onCancel:()=>wait(false),onError:stop
   })
  }catch{stop()}
 }
 return <aside className="space-y-2 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-950">
  <strong>{quote?(en?'Free quotes left':'Kalan ücretsiz teklif'):(en?'Free listings left':'Kalan ücretsiz ilan')} · {left} / 5</strong>
  <p>{en?'After five, each additional credit costs 0.1 Pi.':'Beşten sonra her ek hak 0,1 Pi.'}</p>
  {credit?<p>{en?'1 paid credit available':'1 ücretli hakkın var'}</p>:left===0&&(enabled?
   <button disabled={busy} type="button" className="rounded-xl bg-emerald-800 p-3 font-bold text-white" onClick={buy}>
    {busy?'…':quote?(en?'Buy 1 quote · 0.1 Pi':'1 teklif hakkı al · 0,1 Pi'):(en?'Buy 1 listing · 0.1 Pi':'1 ilan hakkı al · 0,1 Pi')}
   </button>:<p>{en?'Purchases unavailable.':'Tahsilat açılana kadar yeni hak alınamaz.'}</p>)}
  {error&&<p role="alert">{en?'Check payment history before retrying.':'Tekrar denemeden önce ödeme geçmişini kontrol et.'}</p>}
 </aside>
}
