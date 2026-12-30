import {useEffect,useState} from 'react'
type Notice={kind:'offer'|'message',event:string,id:string,title:string}
export default function Alerts({token,en,disabled,visit}:{token:string,en:boolean,disabled:boolean,visit:(n:Notice)=>Promise<boolean>}){
 const [items,set]=useState<Notice[]>([])
 const [seen,mark]=useState<string[]>([])
 const [failed,fail]=useState(false)
 const [version,retry]=useState(0)
 useEffect(()=>{
  let active=true,pending=false
  const controller=new AbortController()
  async function refresh(){
   if(pending||document.hidden)return
   pending=true
   try{
    const r=await fetch('/api/market',{method:'POST',redirect:'error',cache:'no-store',signal:controller.signal,
     headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'alerts'})})
    if(!r.ok)throw Error()
    const rows=await r.json()
    if(!Array.isArray(rows))throw Error()
    if(active){set(rows);fail(false)}
   }catch{if(active){set([]);fail(true)}}finally{pending=false}
  }
  refresh()
  const timer=setInterval(refresh,45000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{active=false;controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[token,version])
 const fresh=items.filter(x=>!seen.includes(x.event))
 if(failed)return <button type="button" className="p-3 text-sm underline" onClick={()=>retry(n=>n+1)}>{en?'Alerts unavailable · Retry':'Bildirimler alınamadı · Yenile'}</button>
 if(!fresh.length)return null
 return <section aria-live="polite" className="my-3 rounded-2xl bg-emerald-50 p-3 text-left text-emerald-950">
 <strong>{en?'Notifications':'Bildirimler'} · {fresh.length}</strong>
 <div className="max-h-52 overflow-auto">{fresh.map(n=><button type="button" disabled={disabled} key={n.event} className="block w-full border-t border-emerald-200 py-3 text-left" onClick={async()=>{if(await visit(n))mark(ids=>[...ids.slice(-199),n.event])}}>
 <b>{n.kind==='message'?(en?'New message':'Yeni mesaj'):(en?'New quote':'Yeni teklif')}</b> · {n.title} ›</button>)}</div></section>
}
