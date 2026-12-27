import {useState,useRef} from 'react'

type Order={id:string;purpose:string;units:number;created_at:string;paid_at:string|null;state:'open'|'pending'|'paid'}
type History={orders:Order[];recipient:string|null;enabled:boolean}
export function PaymentSummary({en,data}:{en:boolean;data:History}){
 const labels=en?{open:'Unpaid',pending:'Awaiting verification',paid:'Paid'}:{open:'Ödenmedi',pending:'Doğrulama bekliyor',paid:'Ödendi'}
 return <>
  <div className="my-3 rounded-xl bg-emerald-50 p-3 text-sm">
   <strong>{en?'Receiving wallet':'Uygulamanın alıcı cüzdanı'}</strong>
   <p>{data.recipient ? (en?'Configured address ':'Tanımlı adres ')+data.recipient : en?'No address configured on the server.':'Sunucuda adres tanımlı değil.'}</p>
   <p>{en?'Pi portal connection unconfirmed.':'Pi panelindeki bağlantı doğrulanmadı.'}</p>
  </div>
  <h3 className="font-semibold">{en?'Last 20 orders':'Son 20 sipariş'}</h3>
  {!data.orders.length&&<p className="py-3 text-sm">{en?'No orders yet.':'Henüz siparişin yok.'}</p>}
  {data.orders.map(o=><article key={o.id} className="border-b py-3 text-sm">
   <div className="flex flex-wrap justify-between gap-2"><strong className="break-words min-w-0">{o.purpose}</strong>
    <b>{(o.units/1e7).toFixed(7).replace(/0+$/,'').replace(/\.$/,'').replace('.',en?'.':',')} Pi</b></div>
   <p className={o.state==='paid'?'text-emerald-800':'text-amber-900'}>{labels[o.state]} · {new Date(o.paid_at||o.created_at).toLocaleString(en?'en-GB':'tr-TR')}</p>
   {o.state==='pending'&&<p>{en?'Do not pay again. Refresh to check.':'Tekrar ödeme yapma. Durumu kontrol etmek için yenile.'}</p>}
   <small className="break-all">{en?'Order':'Sipariş'} #{o.id}</small>
  </article>)}
 </>
}

export default function Payments({en,token,logout}:{en:boolean;token:string;logout:()=>void}){
 const [data,set]=useState<History>()
 const [busy,wait]=useState(false)
 const [error,fail]=useState(false)
 const active=useRef(false)
 async function refresh(){
  if(active.current)return
  active.current=true
  wait(true);fail(false);set(undefined)
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),16000)
  try{
   const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',signal:controller.signal,
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'history'})})
   if(r.status===401){logout();return}
   if(!r.ok)throw Error()
   const next=await r.json()
   if(typeof next.enabled!=='boolean'||!Array.isArray(next.orders))throw Error()
   set(next)
  }catch{fail(true)}finally{clearTimeout(timer);active.current=false;wait(false)}
 }
 return <details className="my-3 rounded-2xl bg-white p-4 text-left text-slate-900 shadow-sm" onToggle={e=>{if(e.currentTarget.open)void refresh()}}>
  <summary className="cursor-pointer font-bold text-emerald-900">{en?'Pi payments':'Pi ödemeleri'}</summary>
  <div className="my-3 rounded-xl bg-slate-900 p-4 text-white">
   <strong>π Mainnet · {data?.enabled?(en?'Payments enabled':'Tahsilat açık'):en?'Payments off':'Tahsilat kapalı'}</strong>
   <p>{en?'First 5 listings and first 5 quotes free. Then 0.1 Pi each.':'İlk 5 ilan ve ilk 5 teklif ücretsiz. Sonrasında her biri 0,1 Pi.'}</p>
   <p className="mt-1 text-sm">{en?'Quotes do not transfer Pi. WANTED points cannot be used for payment.':'Teklif vermek Pi transferi başlatmaz. WANTED puanları ödemede kullanılamaz.'}</p>
  </div>
  {error&&<p role="alert">{en?'Order history unavailable. Try again.':'Sipariş geçmişi alınamadı. Tekrar dene.'}</p>}
  {data&&<PaymentSummary en={en} data={data}/>}
  <button type="button" disabled={busy} className="w-full rounded-xl border border-emerald-700 p-3 font-semibold text-emerald-900" onClick={refresh}>
   {busy?(en?'Checking…':'Kontrol ediliyor…'):(en?'Refresh history':'Geçmişi yenile')}
  </button>
 </details>
}
