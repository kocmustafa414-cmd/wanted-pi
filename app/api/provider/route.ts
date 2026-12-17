import {createHash,randomUUID} from 'node:crypto'
export const runtime='nodejs'
const tables=['wanted_profiles','wanted_requests','wanted_offers','wanted_jobs','wanted_messages','wanted_reviews']
const hash=(s:string)=>createHash('sha256').update(s).digest('hex')
const reply=(status:number,data:object={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
export async function POST(req:Request){
 const host=req.headers.get('host')||''
 const local=process.env.NODE_ENV==='development'&&/^(localhost|127\.0\.0\.1):\d+$/.test(host)
 if((!local&&host!=='wanted-pi-chi.vercel.app')||req.headers.get('origin')!==(local?'http://':'https://')+host)return reply(403)
 const auth=req.headers.get('authorization')||''
 if(!/^Bearer [^\s,]{1,4096}$/.test(auth))return reply(401)
 const base=process.env.WANTED_TESTNET_SUPABASE_URL?.replace(/\/$/,'')
 const key=process.env.WANTED_TESTNET_STORAGE_KEY
 if(!base||hash(base)!=='3eb1873213df982a50fce318dc5559339078a13b19d09cd1492ecb8be334486f'||!key?.startsWith('sb_secret_'))return reply(503)
 const json=req.headers.get('content-type')==='application/json'
 const size=Number(req.headers.get('content-length'))
 if(!Number.isSafeInteger(size)||size<1||size>(json?48000:4300000))return reply(413)
 const opts={cache:'no-store',redirect:'error'} as const
 try{
  const me=await fetch('https://api.minepi.com/v2/me',{...opts,signal:AbortSignal.timeout(8000),headers:{Authorization:auth}})
  if(!me.ok)return reply(401)
  const {uid}=await me.json()
  if(typeof uid!=='string'||!uid.trim()||uid.length>128)return reply(401)
  const owner_uid=hash('wanted-provider-v1:'+uid)
  const verified=async()=>{
   const r=await fetch(base+'/rest/v1/wanted_documents?select=id&owner_uid=eq.'+owner_uid+'&status=eq.approved&limit=1',{...opts,headers:{apikey:key},signal:AbortSignal.timeout(5000)})
   return r.ok&&(await r.json()).length===1
  }
  const insert=(table:string,row:object)=>fetch(base+'/rest/v1/'+table,{...opts,method:'POST',signal:AbortSignal.timeout(12000),headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({...row,owner_uid})})
  if(json){
   const {table,payload}=await req.json()
   if(!tables.includes(table)||!payload||Array.isArray(payload)||typeof payload!=='object')return reply(400)
   return (await insert(table,{payload})).ok?reply(201,{verified:await verified().catch(()=>false)}):reply(503)
  }
  const form=await req.formData()
  const file=form.get('file')
  const field=(name:string)=>String(form.get(name)||'').trim().slice(0,160)
  if(!(file instanceof File)||!field('document_type')||!field('full_name')||file.size>4194304)return reply(400)
  const bytes=Buffer.from(await file.arrayBuffer())
  const hex=bytes.subarray(0,8).toString('hex')
  const ext=file.type==='image/jpeg'&&hex.startsWith('ffd8ff')?'jpg':file.type==='image/png'&&hex==='89504e470d0a1a0a'?'png':file.type==='application/pdf'&&hex.startsWith('255044462d')?'pdf':null
  if(!ext)return reply(400)
  const file_url=owner_uid+'/'+randomUUID()+'.'+ext
  const url=base+'/storage/v1/object/wanted-documents/'+file_url
  const res=await fetch(url,{...opts,method:'POST',headers:{apikey:key,'Content-Type':file.type,'x-upsert':'false'},signal:AbortSignal.timeout(20000),body:new Uint8Array(bytes)})
  if(!res.ok)return reply(503)
  const saved=await insert('wanted_documents',{file_url,full_name:field('full_name'),company:field('company'),profession:field('profession'),document_type:field('document_type'),status:'pending'})
  if(!saved.ok){
   await fetch(url,{...opts,method:'DELETE',headers:{apikey:key},signal:AbortSignal.timeout(5000)})
   return reply(503)
  }
  return reply(201,{fileUrl:file_url,userKey:owner_uid,verified:await verified().catch(()=>false)})
 }catch{return reply(503)}
}
