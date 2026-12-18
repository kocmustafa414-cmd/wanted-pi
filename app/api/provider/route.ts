import {createHash,randomUUID} from 'node:crypto'
export const runtime='nodejs'
const fields:Record<string,string[]>={
 state:[],profile:['fullName','location','company','profession','experience','certificates','about','services'],
 request:['serviceId','title','sector','job','budget','date','description','location'],
 offer:['id','price','message'],select:['id'],ignore:['id'],complete:['id'],message:['id','message'],review:['id','stars','comment']
}
function clean(op:string,raw:Record<string,unknown>){
 if(!Object.hasOwn(fields,op)||!raw||typeof raw!=='object'||Array.isArray(raw))return null
 const args:Record<string,unknown>={}
 for(const k of fields[op]){
  const v=raw[k]
  if(k==='id'||k==='stars'){
   if(typeof v!=='number'||!Number.isSafeInteger(v)||v<1||(k==='stars'&&v>5))return null
   args[k]=v
  }else if(k==='services'){
   if(!Array.isArray(v)||v.length>100||v.some(x=>typeof x!=='string'||x.length>160))return null
   args[k]=v
  }else{
   if(v!=null&&typeof v!=='string')return null
   const value=String(v??'').trim()
   if(value.length>2000)return null
   args[k]=value
  }
 }
 if((op==='profile'&&!args.fullName)||(op==='request'&&(!args.title||!args.job))||
   (op==='offer'&&!args.price)||(op==='message'&&!args.message))return null
 return args
}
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
   const {op,mode,args}=await req.json()
   if(typeof op!=='string'||!['buyer','provider'].includes(mode))return reply(400)
   const safe=clean(op,args)
   if(!safe)return reply(400)
   const rpc=await fetch(base+'/rest/v1/rpc/'+(op==='profile'?'wanted_profile_v2':'wanted_service_v1'),{...opts,method:'POST',headers:{apikey:key,'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),
    body:JSON.stringify({who:owner_uid,op,mode,args:safe})})
   if(!rpc.ok)return reply([400,404,409].includes(rpc.status)?409:503)
   const state=await rpc.json()
   if(Array.isArray(state.profile))for(const item of state.profile){delete item.tcNo;delete item.iban;delete item.phone;delete item.piWallet}
   if(mode==='provider'&&op==='state'){
    const doc=await fetch(base+'/rest/v1/wanted_documents?select=fullName:full_name,company,profession,documentType:document_type,fileUrl:file_url,status,createdAt:created_at&owner_uid=eq.'+owner_uid+'&order=created_at.desc&limit=100',{...opts,headers:{apikey:key},signal:AbortSignal.timeout(8000)})
    if(doc.ok)state.documents=await doc.json()
   }
   return reply(200,{state,verified:mode==='provider'&&await verified().catch(()=>false)})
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
