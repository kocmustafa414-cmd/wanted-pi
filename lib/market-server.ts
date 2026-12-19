import {createHash,randomUUID} from 'node:crypto'
import {validData} from './market'
const production='https://wanted-pi-chi.vercel.app'
const sha=(v:string)=>createHash('sha256').update(v).digest('hex')
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
function reply(status:number,data:unknown={ok:false}){
 return new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}})
}
type Row={id:string;owner_id:string;data:Record<string,string>;rev:string;photos:string[];category:string;created_at:string;listing_id:string;buyer_id:string;sender_id:string;body:string}
const cols='id,owner_id,category,data,created_at,rev'
export async function market(req:Request){
 const url=new URL(req.url)
 const host=req.headers.get('host')
 const local=process.env.NODE_ENV!=='production'&&/^(localhost|127\.0\.0\.1):\d+$/.test(host||'')
 if(!local&&host!==new URL(production).host)return reply(403)
 if(req.method==='POST'&&(req.headers.get('origin')!==(local?'http://'+host:production)||req.headers.get('content-type')!=='application/json'))return reply(403)
 const base=process.env.WANTED_TESTNET_SUPABASE_URL?.replace(/\/$/,'')
 const key=process.env.WANTED_TESTNET_STORAGE_KEY
 if(!base||sha(base)!=='3eb1873213df982a50fce318dc5559339078a13b19d09cd1492ecb8be334486f'||!key?.startsWith('sb_secret_'))return reply(503)
 const trades=process.env.WANTED_TESTNET_EXCHANGE==='enabled'
 const options={cache:'no-store',redirect:'error'} as const
 async function db(path:string,method='GET',body?:unknown):Promise<Row[]>{
  const res=await fetch(base+'/rest/v1/market_'+path,{...options,method,signal:AbortSignal.timeout(12000),
   headers:{apikey:key!,'Content-Type':'application/json',Prefer:'return=representation'},
   body:body===undefined?undefined:JSON.stringify(body)})
  if(!res.ok)throw Error(res.status===409?'conflict':'database')
  return res.json()
 }
 try{
  if(req.method==='GET'){
   const id=url.searchParams.get('id')||'',pos=url.searchParams.get('photo')||''
   if(!uuid.test(id)||!photoIndex.test(pos))return reply(400)
   const [row]=await db('listings?id=eq.'+id+'&select=photos')
   const img=row?.photos[+pos]
   if(!img)return reply(404)
   return new Response(new Uint8Array(Buffer.from(img.split(',')[1],'base64')),{headers:{...headers,'Content-Type':'image/jpeg'}})
  }
  const len=Number(req.headers.get('content-length'))
  if(!len||len>3900000)return reply(413)
  const input=await req.json().catch(()=>null)
  if(!input||typeof input.action!=='string')return reply(400)
  const {action,id,rev,category}=input
  const auth=req.headers.get('authorization')
  let user=''
  if(auth){
   if(!/^Bearer [^\s,]{1,4096}$/.test(auth))return reply(401)
   const me=await fetch('https://api.minepi.com/v2/me',{...options,headers:{Authorization:auth},signal:AbortSignal.timeout(8000)})
   if(!me.ok)return reply(401)
   const {uid}=await me.json()
   if(typeof uid!=='string'||!uid.trim())return reply(401)
   user=sha('wanted-market-v1:'+uid)
  }
  if(action==='list'){
   const offset=input.offset??0
   if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)return reply(400)
   const rows=await db('listings?'+(trades?'exchange_closed=eq.false&':'')+'select='+cols+'&order=created_at.desc,id.asc&limit=50&offset='+offset)
   const ids=rows.map(r=>r.id).join(',')
   const fav=user&&ids?await db('favorites?user_id=eq.'+user+'&listing_id=in.('+ids+')&select=listing_id'):[]
   return reply(200,rows.map(({owner_id,data,...r})=>({...r,data,mine:owner_id===user,
    favorite:fav.some(x=>x.listing_id===r.id),
    photos:Array.from({length:Math.min(8,+data.imageCount||0)},(_,i)=>'/api/market?id='+r.id+'&photo='+i+'&v='+r.rev)})))
  }
  if(!user)return reply(401)
  if(action==='exchange'){
   if(!trades)return reply(503)
   const {op,terms,days,version,wanted,offered,wantedRev,offeredRev}=input
   if(!['list','create','counter','accept','decline','cancel','confirm','dispute'].includes(op)||len>5000)return reply(400)
   const cmd:Record<string,unknown>={op}
   if(op==='create'){
    if(![wanted,offered,wantedRev,offeredRev].every(v=>typeof v==='string'&&uuid.test(v))||wanted===offered)return reply(400)
    Object.assign(cmd,{wanted,offered,wantedRev,offeredRev})
   }else if(op!=='list'){
    if(typeof id!=='string'||!uuid.test(id)||!Number.isSafeInteger(version)||version<1||version>100)return reply(400)
    Object.assign(cmd,{id,version})
   }
   if(op==='create'||op==='counter'){
    if(![1,3,7].includes(days))return reply(400)
    cmd.days=days
   }
   if(op==='create'||op==='counter'||op==='dispute'){
    if(typeof terms!=='string'||terms.trim().length<5||terms.length>600)return reply(400)
    cmd.terms=terms.trim()
   }
   const result=await fetch(base+'/rest/v1/rpc/wanted_exchange',{...options,method:'POST',
    headers:{apikey:key,'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),
    body:JSON.stringify({actor:user,cmd})})
   if(!result.ok)return reply(result.status===409?409:503)
   const data=await result.json()
   return data?reply(200,data):reply(409)
  }
  if(action==='messages'){
   const rows=await db('messages?or=(buyer_id.eq.'+user+',owner_id.eq.'+user+')&order=created_at.desc&limit=500')
   return reply(200,rows.map(r=>({listing_id:r.listing_id,buyer_id:r.buyer_id,body:r.body,created_at:r.created_at,mine:r.sender_id===user})))
  }
  if(action!=='create'&&(typeof id!=='string'||!uuid.test(id)))return reply(400)
  const where='?id=eq.'+id+'&owner_id=eq.'+user
  if(action==='create'||action==='update'){
   if(typeof category!=='string')return reply(400)
   const data=validData(category,input.data)
   if(!data||!Array.isArray(input.photos)||input.photos.length>8)return reply(400)
   let old:Row|undefined
   if(action==='update'){
    if(typeof rev!=='string'||!uuid.test(rev))return reply(400)
    ;[old]=await db('listings'+where+'&rev=eq.'+rev+'&select=category,photos')
    if(!old||old.category!==category)return reply(409)
   }
   const photos:string[]=[]
   for(const src of input.photos){
    if(typeof src!=='string')return reply(400)
    const index=old?.photos.findIndex((_,i)=>src==='/api/market?id='+id+'&photo='+i+'&v='+rev)??-1
    const img=old&&index>=0?old.photos[index]:src
    if(!/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(img))return reply(400)
    const bytes=Buffer.from(img.split(',')[1],'base64')
    if(bytes.length<64||bytes.at(-2)!==255||bytes.at(-1)!==217)return reply(400)
    photos.push(img)
   }
   if(photos.join(',').length>=3600000)return reply(413)
   data.imageCount=String(photos.length)
   const record={data,photos,rev:randomUUID()}
   const rows=old?await db('listings'+where+'&rev=eq.'+rev+'&select=id','PATCH',record):
    await db('listings?select=id','POST',{...record,category,owner_id:user})
   return rows.length?reply(200,{id:rows[0].id}):reply(409)
  }
  if(action==='delete'){
   if(typeof rev!=='string'||!uuid.test(rev))return reply(400)
   const rows=await db('listings'+where+'&rev=eq.'+rev+'&select=id','DELETE')
   return rows.length?reply(200,{ok:true}):reply(409)
  }
  if(action==='favorite'){
   if(typeof input.on!=='boolean')return reply(400)
   if(input.on)await db('favorites','POST',{user_id:user,listing_id:id})
   else await db('favorites?user_id=eq.'+user+'&listing_id=eq.'+id,'DELETE')
   return reply(200,{ok:true})
  }
  if(action==='send'){
   if(typeof input.body!=='string'||!input.body.trim()||input.body.length>1200)return reply(400)
   const [item]=await db('listings?id=eq.'+id+'&select=owner_id')
   if(!item)return reply(404)
   const owner=item.owner_id
   const buyer=owner===user?input.buyer_id:user
   if(typeof buyer!=='string'||!/^[a-f0-9]{64}$/.test(buyer)||buyer===owner)return reply(400)
   if(owner===user&&!(await db('messages?listing_id=eq.'+id+'&buyer_id=eq.'+buyer+'&owner_id=eq.'+owner+'&select=id&limit=1')).length)return reply(403)
   await db('messages?select=id','POST',{listing_id:id,owner_id:owner,buyer_id:buyer,sender_id:user,body:input.body.trim()})
   return reply(200,{ok:true})
  }
  return reply(400)
 }catch(err){return reply(err instanceof Error&&err.message==='conflict'?409:503)}
}
const photoIndex=/^[0-7]$/
