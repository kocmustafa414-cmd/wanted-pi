import {useState} from 'react'
import {History} from 'lucide-react'
type Item={k:string,dt:string|null,title:string,state:string,amount:string|null}
const labels:Record<string,string[]>={
 listing:['İlan','Listing'],request:['Talep','Request'],received:['Gelen teklif','Received quote'],sent:['Gönderilen teklif','Sent quote'],done:['Tamamlanan iş','Completed job'],order:['Sipariş','Order'],points:['Ödül','Reward'],
 published:['Yayında','Published'],draft:['Taslak','Draft'],closed:['Kapandı','Closed'],matched:['Teklif seçildi','Matched'],accepted:['Kabul edildi','Accepted'],pending:['Bekliyor','Pending'],open:['Açık','Open'],claimed:['Alındı','Claimed'],paid:['Ödendi','Paid'],
 buyer:['Hizmet alan','Customer'],provider:['Hizmet veren','Provider'],land:['Arsa','Land'],sale:['Satılık daire','Home for sale'],rent:['Kiralık daire','Rental'],vehicle:['Araç','Vehicle'],electronics:['Elektronik','Electronics']
}
export default function Archive({en,token,logout}:{en:boolean,token:string,logout:()=>void}){
 const [rows,set]=useState<Item[]>([])
 const [busy,wait]=useState(false)
 const [more,next]=useState(false)
 const [error,fail]=useState(false)
 const label=(key:string)=>labels[key]?.[en?1:0]||key
 async function load(append=false){
  if(busy)return
  wait(true);fail(false)
  const last=append?rows[rows.length-1]:undefined
  try{
   const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'archive',key:last?.k,time:last?.dt})})
   if(r.status===401){logout();return}
   if(!r.ok)throw Error()
   const page:Item[]=await r.json()
   if(!Array.isArray(page))throw Error()
   set([...(append?rows:[]),...page.slice(0,30)])
   next(page.length>30)
  }catch{fail(true)}finally{wait(false)}
 }
 return <details onToggle={e=>{if(e.currentTarget.open)void load()}}>
  <summary className="flex cursor-pointer items-center gap-3 py-3 font-bold text-emerald-900"><History size={20}/>{en?'History and archive':'İşlem geçmişi ve arşiv'}</summary>
  <button disabled={busy} className="text-sm underline" onClick={()=>load()}>{en?'Refresh':'Yenile'}</button>
  {error&&<p role="alert">{en?'Archive unavailable. Please retry.':'Arşive ulaşılamadı. Yeniden dene.'}</p>}
  {!error&&!busy&&!rows.length&&<p>{en?'No activity yet.':'Henüz işlem yok.'}</p>}
  <ol className="divide-y divide-slate-100">{rows.map(r=>{
   const kind=r.k.split(':')[0]
   return <li key={r.k} className="py-3 text-sm break-words">
    <div className="flex justify-between gap-2 text-emerald-800"><strong>{label(kind)}</strong><span>{label(r.state)}</span></div>
    <p>{kind==='points'?label(r.title):r.title}</p>
    {r.amount&&<strong>{r.amount}{kind==='points'?' WANTED':' Pi'}</strong>}
    <p className="text-xs text-slate-600">{r.dt?new Date(r.dt).toLocaleString(en?'en-GB':'tr-TR'):(en?'Date unavailable':'Tarih kaydedilmemiş')}</p>
   </li>
  })}</ol>
  {busy?<p>…</p>:more&&<button className="rounded-xl bg-emerald-800 px-4 py-2 text-white" onClick={()=>load(true)}>{en?'Load older records':'Daha eski kayıtlar'}</button>}
 </details>
}
