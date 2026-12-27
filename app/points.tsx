import {useState} from 'react'

const labels={
 buyer:['Hizmet alan profili','Customer profile'],
 provider:['Hizmet veren profili','Provider profile'],
 land:['Satılık arsa','Land for sale'],sale:['Satılık daire','Home for sale'],
 rent:['Kiralık daire','Home for rent'],vehicle:['Araç','Vehicle'],electronics:['Elektronik','Electronics']
}
type Task={key:keyof typeof labels;ready:boolean;claimed:string|null;points:number}

export default function Points({anchor,en,token,logout}:{anchor?:React.RefObject<HTMLDetailsElement|null>;en:boolean;token:string;logout:()=>void}){
 const [data,set]=useState<{balance:number;tasks:Task[]}>()
 const [busy,wait]=useState(false)
 const [error,fail]=useState(false)
 async function load(task?:string){
  if(busy)return
  wait(true);fail(false)
  try{
   const response=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify(task?{action:'claim',task}:{action:'points'})})
   if(response.status===401){logout();return}
   if(!response.ok)throw Error()
   const next=await response.json()
   if(!Array.isArray(next.tasks))throw Error()
   set(next)
  }catch{fail(true)}finally{wait(false)}
 }
 return <details ref={anchor} className="rounded-2xl bg-white p-4 shadow-sm" onToggle={e=>{if(e.currentTarget.open)void load()}}>
  <summary className="cursor-pointer font-bold text-emerald-900">{en?'WANTED points and tasks':'WANTED puanlarım ve görevler'}</summary>
  <p className="my-3 text-sm">{en?'In-app points only. No transfers or Pi conversion. Claim once per task.':'Uygulama içi puanlar devredilemez ve Pi’ye çevrilemez. Her görev bir kez ödül kazandırır.'}</p>
  <div className="flex items-center justify-between rounded-xl bg-emerald-950 p-3 text-white">
   <strong aria-live="polite">{error?'—':data?.balance??'…'} WANTED</strong>
   <button type="button" disabled={busy} className="p-2 underline" onClick={()=>load()}>{busy?'…':en?'Refresh':'Yenile'}</button>
  </div>
  {error?<p role="alert">{en?'Could not confirm points. Refresh to check.':'Puanlar doğrulanamadı. Kontrol etmek için yenile.'}</p>:
   data?.tasks.map(t=><div key={t.key} className="flex items-center justify-between gap-2 border-b py-3 text-sm">
    <div><strong>{labels[t.key][en?1:0]} · +{t.points}</strong>
     {!t.claimed&&!t.ready&&<p>{t.key==='provider'?(en?'Save your profession above.':'Yukarıda mesleğini kaydet.'):(en?'Publish a listing in this category, then refresh.':'Bu kategoride ilan yayımla ve yenile.')}</p>}
    </div>
    {t.claimed?<span className="text-right text-emerald-800">✓ {en?'Claimed':'Alındı'}<br/>{new Date(t.claimed).toLocaleDateString(en?'en-GB':'tr-TR')}</span>:
     t.ready&&<button type="button" disabled={busy} className="rounded-xl bg-emerald-800 p-3 font-bold text-white disabled:opacity-50" onClick={()=>load(t.key)}>Claim</button>}
   </div>)}
 </details>
}
