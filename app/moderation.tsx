import {useState,useEffect} from 'react'

const labels={
 thread:['Sohbet','Conversation'],listing:['İlan','Listing'],request:['Talep','Request'],offer:['Teklif','Quote'],
 fraud:['Dolandırıcılık','Fraud'],abuse:['Taciz','Abuse'],unsafe:['Güvenlik','Safety'],spam:['Spam','Spam'],other:['Diğer','Other'],
 reviewing:['İncelemeye al','Start review'],resolved:['Çözüldü','Resolve'],dismissed:['Reddet','Dismiss']
}
type Ticket={id:string;kind:keyof typeof labels;target_id:string;reason:keyof typeof labels;details:string;created_at:string;status:'open'|'reviewing'}

async function request(token:string,body:object,signal?:AbortSignal){
 const res=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',signal,
  headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error()
 return res.json()
}

export default function Moderation({token,en}:{token:string;en:boolean}){
 const [allowed,allow]=useState(false)
 const [tickets,set]=useState<Ticket[]>()
 const [busy,wait]=useState(false)
 const [error,fail]=useState(false)
 useEffect(()=>{
  const controller=new AbortController()
  request(token,{action:'access'},controller.signal).then(r=>{if(!controller.signal.aborted)allow(r.allowed===true)}).catch(()=>{})
  return ()=>controller.abort()
 },[token])
 if(!allowed)return null
 const lang=en?1:0
 async function load(id?:string,state?:'reviewing'|'resolved'|'dismissed'){
  if(busy)return
  if(state&&state!=='reviewing'&&!window.confirm(labels[state][lang]+' — '+(en?'Close this report permanently?':'Bu şikâyet kalıcı olarak kapatılsın mı?')))return
  wait(true);fail(false)
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),16000)
  try{
   const list=await request(token,id?{action:'moderate',id,state}:{action:'queue'},controller.signal)
   if(!Array.isArray(list))throw Error()
   set(list)
  }catch{set(undefined);fail(true)}finally{clearTimeout(timer);wait(false)}
 }
 return <details className="my-3 rounded-2xl bg-white p-4 text-left text-slate-900" onToggle={e=>{if(e.currentTarget.open)void load()}}>
  <summary className="cursor-pointer font-bold text-emerald-900">{en?'Report review':'Şikâyet yönetimi'}</summary>
  <p className="my-3 text-sm">{en?'Oldest 30 active reports. Closing a report does not remove content or block accounts.':'En eski 30 açık kayıt. Şikâyeti kapatmak içeriği silmez veya hesabı engellemez.'}</p>
  <button type="button" disabled={busy} className="py-2 underline" onClick={()=>load()}>{busy?'…':en?'Refresh':'Yenile'}</button>
  {error&&<p role="alert">{en?'Unable to confirm. Refresh.':'İşlem doğrulanamadı. Yenile.'}</p>}
  {tickets?.length===0&&<p>{en?'No reports for review.':'İncelenecek kayıt yok.'}</p>}
  {tickets?.map(t=><article key={t.id} className="space-y-2 border-t py-4">
   <strong>{labels[t.kind][lang]} · {labels[t.reason][lang]}</strong>
   <p className="break-all text-xs">{new Date(t.created_at).toLocaleString(en?'en-GB':'tr-TR')} · #{t.target_id}</p>
   <p className="whitespace-pre-wrap break-words">{t.details}</p>
   <p>{t.status==='open'?(en?'Open':'Açık'):(en?'In review':'İnceleniyor')}</p>
   <div className="flex flex-wrap gap-2">{(t.status==='open'?['reviewing'] as const:['resolved','dismissed'] as const).map(state=>
    <button key={state} type="button" disabled={busy} onClick={()=>load(t.id,state)} className="rounded-xl border border-emerald-800 p-3 font-semibold text-emerald-900">{labels[state][lang]}</button>)}</div>
  </article>)}
 </details>
}
