import {needsCertificate} from './risk'
import {parsePhoneNumberFromString,isSupportedCountry} from 'libphonenumber-js/max'
import {randomInt,createHmac} from 'node:crypto'

// Confirmed in Pi Developer Portal and Supabase SQL Editor. Keep disabled until Pi app identity is confirmed.
export type Binding = {origin:string;project:string;appId:string}
export const mainnetTarget = Object.freeze({
  origin: 'https://wanted-mainnet.vercel.app',
  project: 'jylyhxdhgcgfbqzfbvyh'
})
function bindMainnet(confirmedAppId:string|null):Binding|null {
  return confirmedAppId ? {...mainnetTarget,appId:confirmedAppId} : null
}
// This namespace is the verified PiNet hostname, not an OAuth secret.
export const verifiedBinding = bindMainnet(process.env.VERCEL_ENV==='production'
  && process.env.WANTED_MAINNET_APP_ID==='wantedpi9750.pinet.com'
  ? 'wantedpi9750.pinet.com' : null)

export function profileReady(origin:string,b:Binding|null,env:NodeJS.ProcessEnv){
 return !!b && origin===b.origin && /^https:\/\/[a-z0-9.-]+$/.test(origin) &&
  /^[a-z0-9]{20}$/.test(b.project) && !!b.appId && env.WANTED_MAINNET_APP_ID===b.appId &&
  !!env.WANTED_MAINNET_SERVER_KEY?.startsWith('sb_secret_') && /^[a-f0-9]{64}$/i.test(env.WANTED_MAINNET_ID_KEY||'')
}

export async function profileRequest(req:Request, binding:Binding|null, env:NodeJS.ProcessEnv, send:typeof fetch,market=false){
 const reply=(status:number,data:object={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store'}})
 if(!binding||!/^https:\/\/[a-z0-9.-]+$/.test(binding.origin)||!/^[a-z0-9]{20}$/.test(binding.project)||
    !binding.appId||env.WANTED_MAINNET_APP_ID!==binding.appId)return reply(503)
 const key=env.WANTED_MAINNET_SERVER_KEY
 const salt=env.WANTED_MAINNET_ID_KEY
 if(!key?.startsWith('sb_secret_')||!salt||!/^[a-f0-9]{64}$/i.test(salt))return reply(503)
 if(req.headers.get('origin')!==binding.origin||new URL(req.url).origin!==binding.origin||
    req.headers.get('content-type')!=='application/json')return reply(403)
 const authorization=req.headers.get('authorization')||''
 if(!/^Bearer [^\s,]{1,4096}$/.test(authorization))return reply(401)
 if(req.method!=='POST')return reply(405)
 const size=Number(req.headers.get('content-length'))
 if(!Number.isInteger(size)||size<1||size>(market?650000:8192))return reply(413)
 const body=await req.json().catch(()=>null)
 if(market){
  if(!body||typeof body.action!=='string'||!['credential','alerts','order','approve','complete','recover','mailSend','mailCheck','gallery','photos','archive','access','queue','moderate','history','points','claim','finish','review','report','browse','request','offer','accept','publish','close','contact','swap','chat'].includes(body.action))return reply(400)
  if(['gallery','photos','moderate','finish','review','report','offer','accept','contact','swap','close','chat'].includes(body.action)&&!(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.id)))return reply(400)
  const uuid=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v)
  if(body.action==='gallery'&&(!Number.isSafeInteger(body.position)||body.position<0))return reply(400)
  if(body.action==='photos'&&!(body.remove!==undefined?uuid(body.remove)&&body.images===undefined:uuid(body.photo)&&body.images?.length===1))return reply(400)
  if(body.images!==undefined){
   if(!['publish','photos'].includes(body.action)||!Array.isArray(body.images)||body.images.length>1||
      body.images.some((v:unknown)=>typeof v!=='string'||v.length>200000||!v.startsWith('/9j/')||!/^[A-Za-z0-9+/]+=*$/.test(v)))return reply(400)
   if(JSON.stringify({...body,images:[]}).length>20000)return reply(413)
  }else if(body.action!=='credential'&&size>20000)return reply(413)
  if(['offer','publish'].includes(body.action)&&(typeof body.price!=='string'||!/^\d{1,8}(\.\d{1,7})?$/.test(body.price)||Number(body.price)<=0))return reply(400)
  if(body.action==='claim'&&(typeof body.task!=='string'||!['buyer','provider','land','sale','rent','vehicle','electronics'].includes(body.task)))return reply(400)
  if(body.action==='review'&&(!/^[1-5]$/.test(body.stars)||typeof body.stars!=='string'))return reply(400)
  if(body.action==='report'&&(!['offer','request','listing','thread'].includes(body.kind)||
   !['fraud','abuse','spam','unsafe','other'].includes(body.reason)||
   typeof body.details!=='string'||!body.details.trim()||body.details.length>1000))return reply(400)
  if(body.action==='chat'&&body.content!=null&&!['tr','zh','en'].includes(body.lang))return reply(400)
  if(body.action==='chat'&&body.content!=null&&(typeof body.content!=='string'||!body.content.trim()||body.content.length>2000))return reply(400)
 }else if(!body||!['view','save','login','profession'].includes(body.action)||Object.keys(body).some(k=>!['action','name','profession','details','extended'].includes(k)))return reply(400)
 const piProfile=!market&&(body.action==='login'||body.action==='profession')
 if(piProfile&&('name' in body||(body.action==='profession'&&(typeof body.profession!=='string'||body.profession.length>80||/[\u0000-\u001f]/.test(body.profession)))))return reply(400)
 if(!market&&('details' in body||'extended' in body)){
  if(!piProfile||body.extended!==true)return reply(400)
  const d=body.details
  if(body.action==='login'){if('details' in body)return reply(400)}
  else{
   const limits:Record<string,number>={kind:10,company:80,team:6,years:2,area:80,hours:80,specialty:140,scope:140,bio:400,email:150,phone:24,avatar:3600}
   if(!d||typeof d!=='object'||Array.isArray(d))return reply(400)
   for(const [k,v] of Object.entries(d)){
    if(!Object.hasOwn(limits,k)||typeof v!=='string'||v.length>limits[k]||/[\u0000-\u0009\u000b-\u001f]/.test(v))return reply(400)
    d[k]=v.trim()
   }
   if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return reply(400)
   if(d.phone&&(!/^\+?[\d ()-]+$/.test(d.phone)||d.phone.replace(/\D/g,'').length<7))return reply(400)
   if(d.avatar){
    if(!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(d.avatar))return reply(400)
    try{
     const img=require('sharp')(Buffer.from(d.avatar.split(',')[1],'base64'),{limitInputPixels:9216})
     const meta=await img.metadata()
     if(meta.format!=='webp'||meta.width!==96||meta.height!==96||meta.pages>1)return reply(400)
     await img.raw().toBuffer()
    }catch{return reply(400)}
   }
   if(!body.profession.trim()){if(Object.keys(d).length)return reply(400)}
   else if(!['individual','company'].includes(d.kind)||d.kind==='company'&&!d.company||
     d.kind==='individual'&&(d.team||d.company)||d.years&&(!/^\d+$/.test(d.years)||+d.years>80)||
     d.team&&(!/^\d+$/.test(d.team)||+d.team<1||+d.team>100000))return reply(400)
  }
 }
 const edit=body.action==='save'
 if(edit&&(![body.name,body.profession].every(v=>typeof v==='string'&&!/[\u0000-\u001f]/.test(v))||
    !body.name.trim()||body.name.length>60||body.profession.length>80))return reply(400)
 const opts={cache:'no-store',redirect:'error'} as const
 try{
  const me=await send('https://api.minepi.com/v2/me',{...opts,headers:{Authorization:authorization},signal:AbortSignal.timeout(7000)})
  if(!me.ok)return reply(me.status===401||me.status===403?401:503)
  const {uid,username}=await me.json()
  if(typeof uid!=='string'||!uid.trim()||uid.length>128)return reply(401)
  const subject=createHmac('sha256',Buffer.from(salt,'hex')).update(JSON.stringify(['wanted-mainnet',binding.appId,uid])).digest('hex')
  async function privateRpc(name:string,params:Record<string,unknown>){
   const res=await send('https://'+binding!.project+'.supabase.co/rest/v1/rpc/wanted_'+name,{
    ...opts,method:'POST',signal:AbortSignal.timeout(7000),headers:{apikey:key!,'Content-Type':'application/json'},
    body:JSON.stringify({...params,subject})})
   if(!res.ok)throw Error('unavailable')
   return res.json()
  }
  if(market&&body.action==='alerts'){
   const items=await privateRpc('alerts',{})
   if(!Array.isArray(items))return reply(503)
   return reply(200,items.map(({kind,id,event,title})=>({kind,id,event,title})))
  }
  if(market&&body.action==='credential'){
   if(typeof body.job!=='string'||body.job.length>80||!needsCertificate(body.job)||typeof body.photo!=='string'||body.photo.length>600000)return reply(400)
   let photo:string
   try{
    const image=require('sharp')(Buffer.from(body.photo,'base64'),{limitInputPixels:4000000,failOn:'warning'})
    if((await image.metadata()).format!=='jpeg')return reply(400)
    const clean=await image.rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).jpeg({quality:87}).toBuffer()
    if(clean.length>1100000)return reply(413)
    photo=clean.toString('base64')
   }catch{return reply(400)}
   const result=await privateRpc('credential',{job:body.job.trim(),photo,target:null})
   return result?.uploaded===true?reply(200,{uploaded:true}):reply(503)
  }
  if((market&&body.action==='offer')||!market&&(edit||body.action==='profession')&&needsCertificate(body.profession)){
   const job=market?null:body.profession.trim()
   const proof=await privateRpc('credential',{job,photo:null,target:market?body.id:null})
   if(typeof proof?.branch!=='string'||(!market&&proof.branch!==job))return reply(503)
   if(needsCertificate(proof.branch)&&proof.uploaded!==true)return reply(422)
  }
  const wallet=env.WANTED_MAINNET_INCOMING_WALLET||'', apiKey=env.WANTED_MAINNET_PI_API_KEY||''
  const charge=env.VERCEL_ENV==='production'&&env.WANTED_MAINNET_CHECKOUT==='enabled'&&!!apiKey&&/^G[A-Z2-7]{55}$/.test(wallet)
  if(market&&['approve','complete','recover'].includes(body.action)){
   if(!charge)return reply(503)
   if(typeof body.order!=='string'||typeof body.payment!=='string')return reply(400)
   const {reconcile}=await import('./mainnet-payments')
   const status=await reconcile({appId:binding.appId,salt,wallet,apiKey},authorization.slice(7),body,async args=>{
    if(args.subject!==subject)throw Error('identity')
    const receipt=await send('https://'+binding.project+'.supabase.co/rest/v1/rpc/wanted_mainnet_receipt',{
     ...opts,method:'POST',signal:AbortSignal.timeout(7000),headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(args)})
    if(!receipt.ok)throw Error('receipt')
    return receipt.json()
   },send)
   return reply(200,{status})
  }
  if(market&&body.action==='order'&&!charge)return reply(503)
  if(market&&env.WANTED_CONTACT_EMAIL!=='enabled'&&(['mailSend','mailCheck'].includes(body.action)||body.phone!=null||body.share!=null))return reply(403)
  if(market&&['mailSend','mailCheck'].includes(body.action)){
   const issue=body.action==='mailSend'
   const email=typeof body.email==='string'?body.email.trim().toLowerCase():''
   if(email.length>254||!/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,63}$/.test(email))return reply(400)
   const from=env.WANTED_MAIL_FROM,secret=env.RESEND_API_KEY
   if(!from||!secret)return reply(503)
   const code=issue?String(randomInt(100000,1000000)):body.code
   if(typeof code!=='string'||!/^\d{6}$/.test(code))return reply(400)
   const digest_in=createHmac('sha256',Buffer.from(salt,'hex')).update(JSON.stringify(['mail',subject,email,code])).digest('hex')
   const ticket=await send('https://'+binding.project+'.supabase.co/rest/v1/rpc/wanted_mainnet_mail',{
    ...opts,method:'POST',signal:AbortSignal.timeout(7000),headers:{apikey:key,'Content-Type':'application/json'},
    body:JSON.stringify({subject,address_in:email,digest_in,issue})})
   if(!ticket.ok)return reply(503)
   if(await ticket.json()!==true)return reply(issue?429:400)
   if(issue){
    const delivery=await send('https://api.resend.com/emails',{...opts,method:'POST',signal:AbortSignal.timeout(9000),
     headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},
     body:JSON.stringify({from,to:[email],subject:'Wanted.pi · Verification / Doğrulama',text:code+' · Valid for 10 minutes. Do not share. / 10 dakika geçerli. Paylaşmayın.'})})
    if(!delivery.ok)return reply(503)
   }
   return reply(200,{ok:true})
  }
  if(market&&body.phone!==undefined){
   if(!['request','publish'].includes(body.action)||body.share!=='yes'||typeof body.phone!=='string'||!/^\+?[0-9 ()-]{5,30}$/.test(body.phone)||typeof body.dial!=='string'||!isSupportedCountry(body.dial))return reply(400)
   const number=parsePhoneNumberFromString(body.phone,body.dial)
   if(!number?.isValid()||number.country!==body.dial)return reply(400)
   body.phone=number.number
  }
  if(piProfile){
   if(typeof username!=='string'||!username.trim()||username.length>60||/\s/.test(username))return reply(401)
   async function profile(profile_name:string|null,job_title:string|null){
    if(body.extended)return privateRpc('mainnet_service_profile',{profile_name,job_title,details:body.details||{}})
    const res=await send('https://'+binding!.project+'.supabase.co/rest/v1/rpc/wanted_mainnet_profile',{
     ...opts,method:'POST',signal:AbortSignal.timeout(7000),headers:{apikey:key!,'Content-Type':'application/json'},
     body:JSON.stringify({subject,profile_name,job_title})
    })
    if(!res.ok)throw Error()
    return res.json()
   }
   let current=await profile(null,null)
   const created=!current.name
   if(created||body.action==='profession'){
    current=await profile(current.name||username,body.action==='profession'?body.profession.trim():'')
    if(!current.name)return reply(503)
   }
   return reply(200,{username,created,profession:current.profession,...(body.extended?{details:current.details}:{})})
  }
  if(market&&body.images?.length){
   try{
    const sharp=require('sharp')
    for(let i=0;i<body.images.length;i++){
     const data=Buffer.from(body.images[i],'base64')
     const image=sharp(data,{limitInputPixels:2000000,failOn:'warning'})
     if((await image.metadata()).format!=='jpeg')return reply(400)
     let output=await image.rotate().resize({width:1000,height:1000,fit:'inside',withoutEnlargement:true}).jpeg({quality:80}).toBuffer()
     if(output.length>120000)output=await sharp(output).resize({width:640,height:640,fit:'inside'}).jpeg({quality:65}).toBuffer()
     if(output.length>120000)return reply(413)
     body.images[i]=output.toString('base64')
    }
   }catch{return reply(400)}
  }
  const chat=market&&body.action==='chat'
  const archive=market&&body.action==='archive'
  if(archive&&((body.key!=null&&(typeof body.key!=='string'||!/^([a-z]+):[a-z0-9-]{1,64}$/.test(body.key)))||
    (body.time!=null&&(typeof body.time!=='string'||body.time.length>40||!Number.isFinite(Date.parse(body.time))))))return reply(400)
  const history=market&&body.action==='history'
  const moderation=market&&['access','queue','moderate'].includes(body.action)
  const checkout=market&&['order','offer','browse','request','accept','publish','close','contact','swap','finish','review','report','photos'].includes(body.action)
  const rpc=checkout?'checkout':archive?'archive':moderation?'moderation':history?'history':market&&['claim','points'].includes(body.action)?'points':chat?'chat_lang':market?'market':'profile'
  const r=await send('https://'+binding.project+'.supabase.co/rest/v1/rpc/wanted_mainnet_'+rpc,{
   ...opts,method:'POST',signal:AbortSignal.timeout(7000),headers:{apikey:key,'Content-Type':'application/json'},
   body:JSON.stringify(checkout?{subject,payload:body,charge}:archive?{subject,cursor_time:body.time??null,cursor_key:body.key??null}:history?{subject}:chat?{subject,conversation:body.id,content:body.content??null,lang:body.lang??null}:market?{subject,payload:body}:{subject,profile_name:edit?body.name.trim():null,job_title:edit?body.profession.trim():null})
  })
  if(!r.ok)return reply([400,402,403,409].includes(r.status)?r.status:503)
  const result=await r.json()
  if(history){
   if(!Array.isArray(result))return reply(503)
   const address=env.WANTED_MAINNET_INCOMING_WALLET||''
   return reply(200,{orders:result,enabled:charge,recipient:/^G[A-Z2-7]{55}$/.test(address)?address.slice(0,5)+'…'+address.slice(-5):null})
  }
  if(checkout)return reply(200,{...result,charge,mailReady:env.WANTED_CONTACT_EMAIL==='enabled'&&!!env.RESEND_API_KEY&&!!env.WANTED_MAIL_FROM})
  return reply(200,market?result:{name:result.name,profession:result.profession})
 }catch{return reply(503)}
}
