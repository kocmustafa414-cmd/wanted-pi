'use client'
import {useState,useRef,useEffect} from 'react'
import {suggest,type Language} from '../lib/wanted-guide'

const names={
 invite:['Arkadaşına tavsiye et','Invite a friend'],
 rate:['Uygulamayı değerlendir','Rate the app'],contact:['Wanted’a ulaş','Contact Wanted'],
 ask:['Wanted’a sor','Ask Wanted'],ads:['Reklam ver','Advertise'],share:['Wanted.pi paylaş','Share Wanted.pi']
}
export type Panel=keyof typeof names
const field='w-full rounded-xl border border-[#bbdaca] p-3 text-base bg-white text-slate-900'
const primary='block w-full rounded-xl bg-[#12864F] p-3 text-center font-bold text-white'
const address='kocmustafa414@gmail.com'
const link='https://wantedpi9750.pinet.com/'
export function MenuPanel({kind,lang,close,listings,contact}:{kind:Panel,lang:Language,close:()=>void,listings:()=>void,contact:()=>void}){
 const l=(tr:string,en:string)=>lang==='en'?en:tr

 const [q,query]=useState('')
 const [body,write]=useState('')
 const [stars,rate]=useState(0)
 const [category,select]=useState('')
 const [notice,tell]=useState('')
 const [draft,setDraft]=useState('')
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 const pair=Object.entries(names).find(([key])=>key===kind)?.[1]
 const title=pair?l(pair[0],pair[1]):'Wanted.pi'
 const text=kind==='invite'?l('Wanted.pi’de hizmetleri ve ilanları keşfet. ','Explore services and listings on Wanted.pi. ')+link:link
 const matches=suggest(q)

 const email=[title,category,stars?stars+'/5':'',body.trim()].filter(Boolean).join('\n')
 async function copy(value:string){
  try{await navigator.clipboard.writeText(value);tell(l('Kopyalandı.','Copied.'))}
  catch{tell(l('Metni seçerek elle kopyala.','Select the text and copy manually.'))}
 }
 async function share(){
  if(!navigator.share)return copy(text)
  try{await navigator.share({title:'Wanted.pi',text})}
  catch(e){if((e as Error).name!=='AbortError')tell(l('Paylaşım açılamadı. Kopyalamayı dene.','Sharing unavailable. Try copying.'))}
 }
 const items=kind==='ads'?[l('Hizmet','Service'),l('İlan','Listing'),l('Marka','Brand')]:[l('Giriş','Sign-in'),l('İlan bildir','Report listing'),l('Takas ve teslim','Trade and delivery'),l('Ödeme','Payment'),l('Gizlilik','Privacy'),l('Diğer','Other')]
 const labels=[l('Verdiğim ürün ve durumu','My item and condition'),l('İstediğim ürün ve durumu','Requested item and condition'),l('Fark ve kimin karşılayacağı (yoksa “yok”)','Difference and payer (or none)'),l('Teslim ve kontrol koşulları','Handover and inspection'),l('Teklifin geçerli olduğu tarih','Offer valid until')]

 return <dialog ref={ref} aria-labelledby="panel-title" onCancel={close} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();close()}}} className="fixed inset-0 m-auto w-[92vw] max-w-md max-h-[85dvh] rounded-3xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40">
  <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-5 py-3 border-b">
   <h2 id="panel-title" className="font-black text-lg">{title}</h2>
   <button type="button" aria-label={l('Kapat','Close')} className="rounded-full bg-[#EAF8F0] w-10 h-10 text-xl" onClick={close}>×</button>
  </div>
  <div className="space-y-4 px-5 py-4 text-sm leading-6">
   {(kind==='share'||kind==='invite')&&<>
    <p className="break-all rounded-xl bg-[#EAF8F0] p-3 select-text">{text}</p>
    <button className={primary} onClick={share}>{l('Paylaş veya kopyala','Share or copy')}</button>
    <button className={field} onClick={()=>copy(text)}>{l('Kopyala','Copy')}</button>
   </>}
   {kind==='ask'&&<>
    <p>{l('Yerel asistan sorunu konularla eşleştirir. Sorular kaydedilmez. Özel bilgi yazma.','The on-device assistant matches your question to help topics. Questions are not stored. Keep personal details out.')}</p>
    <input type="search" className={field} aria-label={title} placeholder={l('Örneğin, nasıl takas yaparım?','How do I swap items?')} value={q} maxLength={160} onChange={e=>query(e.target.value)}/>
    {!matches.length&&<p>{l('Yanıt bulunamadı. Ekibe yazabilirsin.','No match. Contact our team.')}</p>}
    {!matches.length&&<button className={primary} onClick={contact}>{l('Wanted’a ulaş','Contact Wanted')}</button>}
    <div>{matches.map((topic,n)=><details className="border-b py-3" key={topic.title[0]} open={!!q.trim()&&n===0}>
     <summary className="font-bold text-[#116644] cursor-pointer">{l(...topic.title)}</summary><p className="pt-2">{l(...topic.answer)}</p>
     {topic.destination&&<button className={primary} onClick={topic.destination==='listings'?listings:contact}>{topic.destination==='listings'?l('Tüm ilanlar','All listings'):l('Wanted’a ulaş','Contact Wanted')}</button>}
     </details>)}</div>
    <details><summary className="cursor-pointer rounded-xl bg-[#EAF8F0] p-3 font-bold text-[#116644]">{l('Takas teklifi hazırla','Draft a swap offer')}</summary>
     <form className="space-y-3 pt-3" onChange={()=>{setDraft('');tell('')}} onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      const values=labels.map(k=>String(data.get(k)||'').trim())
      if(values.some(v=>!v)){tell(l('Tüm alanları doldur.','Complete all fields.'));return}
      setDraft([l('Takas önerisi','Exchange proposal'),...labels.map((k,j)=>k+' — '+values.at(j))].join('\n'))
     }}>
      {labels.map((k,j)=><label className="block" key={k}>{k}<input name={k} type={j===4?'date':'text'} min={j===4?new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10):undefined} className={field} required maxLength={100}/></label>)}
      <button className={primary}>{l('Taslağı göster','Preview draft')}</button>
     </form>
     {draft&&<><p className="whitespace-pre-wrap break-words py-3">{draft}</p><button className={field} onClick={()=>copy(draft)}>{l('Mesaj için kopyala','Copy for message')}</button></>}
    </details>
   </>}
   {(kind==='rate'||kind==='contact'||kind==='ads')&&<>
    <p>{kind==='ads'?l('Ürün veya hizmeti, hedef bölgeyi ve süreyi yaz. Bu bir ön talep. Reklam yayımlanmaz ve ücret alınmaz.','Include the item, region and duration. This inquiry does not publish an ad or charge you.'):kind==='rate'?l('Geri bildirimin ekibe gider. Herkese açık puan oluşturmaz.','Private feedback for the team. No public rating.'):l('Sorunu, hangi ekranda olduğunu ve varsa ilan numarasını yaz.','Describe the issue, screen and listing ID if relevant.')}</p>
    {kind==='rate'?<div className="flex justify-between">{[1,2,3,4,5].map(v=><button key={v} aria-label={v+'/5'} aria-pressed={stars===v} onClick={()=>{rate(v);tell('')}} className={'min-w-10 text-3xl '+(stars>=v?'text-amber-600':'text-slate-400')}>★</button>)}</div>:
     <select aria-label={l('Konu','Topic')} className={field} value={category} onChange={e=>{select(e.target.value);tell('')}}><option value="">{l('Konu seç','Choose topic')}</option>{items.map(k=><option key={k}>{k}</option>)}</select>}
    <textarea aria-label={l('Mesaj','Message')} className={field} rows={4} maxLength={600} value={body} onChange={e=>{write(e.target.value);tell('')}} placeholder={l('Mesajın','Your message')}/>
    <p>{l('Özel bilgi ekleme. Göndermek için e-posta uygulamanda onayla.','Omit private details. Confirm sending in your email app.')}<br/>{address}</p>
    {body.trim()&&(kind==='rate'?stars>0:!!category)?<>
     <a className={primary} href={'mailto:'+address+'?subject='+encodeURIComponent('Wanted.pi · '+title)+'&body='+encodeURIComponent(email)}>{l('E-posta taslağını aç','Open email draft')}</a>
     <button className={field} onClick={()=>copy(email)}>{l('Metni kopyala','Copy text')}</button>
    </>:<p>{l('Mesaj yaz ve konu veya puan seç.','Enter a message and choose a topic or rating.')}</p>}
   </>}
   <div role="status" className="font-bold text-[#116644]">{notice}</div>
  </div>
 </dialog>
}
