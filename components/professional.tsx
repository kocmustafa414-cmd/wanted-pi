import {useRef,useState} from 'react'
import {ArrowRight, BriefcaseBusiness, Clock3, MapPin, PencilLine, Send, Search, UserRound} from 'lucide-react'

type Job={id:number;title:string;sector:string;location:string;date:string;budget:string;description:string}
type Offer={price:string;message:string}
const label='block text-sm font-semibold text-slate-700'
const input='mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600'
const primary='flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-3 py-3.5 font-bold text-white disabled:opacity-50'
const card='space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm [overflow-wrap:anywhere] text-slate-900'

export function ProfileField({title,value,change}:{title:string;value:string;change:(v:string)=>void}){
 return <label className={label}>{title}<input className={input} maxLength={160} value={value||''} onChange={e=>change(e.target.value)}/></label>
}
export function ProfileHeader({en,profile,professional,choose}:{en:boolean;profile:{fullName:string;location:string;profession:string;company:string};professional:boolean;choose:(p:boolean)=>void}){
 const missing=[!profile.fullName?.trim()&&(en?'Name':'Ad soyad'),...(professional?[!profile.company?.trim()&&(en?'Business name':'Çalışma adı'),!profile.profession?.trim()&&(en?'Profession':'Meslek')]:[!profile.location?.trim()&&(en?'Location':'Konum')])].filter(Boolean)
 return <div className="space-y-4">
  <div className="flex items-center gap-3">
   <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-xl font-bold text-emerald-800">{Array.from(profile.fullName?.trim()||'')[0]?.toLocaleUpperCase(en?'en':'tr')||<UserRound/>}</span>
   <div className="min-w-0"><h2 className="truncate text-xl font-bold text-slate-900">{profile.fullName?.trim()||(en?'My profile':'Profilim')}</h2>
   <p className="truncate text-sm text-slate-600">{professional?profile.profession||(en?'Professional profile':'Meslek profili'):profile.location||(en?'Customer profile':'Talep profili')}</p></div>
  </div>
  <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
   {[false,true].map(p=><button key={String(p)} type="button" aria-pressed={professional===p} onClick={()=>choose(p)} className={'flex items-center justify-center gap-1 rounded-xl px-1 py-3 text-sm font-bold '+(professional===p?'bg-white text-emerald-800 shadow-sm':'text-slate-600')}>{p?<BriefcaseBusiness size={16}/>:<Search size={16}/>}{p?(en?'Offer services':'Hizmet Ver'):(en?'Find services':'Hizmet Al')}</button>)}
  </div>
  <div className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900" aria-live="polite">{missing.length?(en?'Required fields · ':'Eksik alanlar · ')+missing.join(', '):(en?'Required fields filled':'Zorunlu alanlar tamamlandı')}</div>
 </div>
}

function Summary({job,en}:{job:Job;en:boolean}){
 return <div className="space-y-2 [overflow-wrap:anywhere]">
  <p className="pr-12 text-xs font-bold uppercase tracking-wide text-emerald-700">{job.sector}</p>
  <h3 className="pr-7 text-xl font-bold leading-tight">{job.title}</h3>
  <div className="flex flex-wrap gap-3 text-sm text-slate-600">
   {job.location&&<span className="flex items-center gap-1"><MapPin size={15}/>{job.location}</span>}
   {job.date&&<span className="flex items-center gap-1"><Clock3 size={15}/>{job.date}</span>}
  </div>
  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">{job.description}</p>
  <p className="border-t border-slate-100 pt-3 text-sm text-slate-600">{en?'Budget':'Bütçe'} · <strong className="text-slate-900">{job.budget||(en?'Unspecified':'Belirtilmedi')}</strong></p>
 </div>
}

export function JobList<T extends Job>({en,requests,onOffer}:{en:boolean;requests:T[];onOffer:(job:T)=>void}){
 const [query,set]=useState('')
 const norm=(v:string)=>v.toLocaleLowerCase(en?'en':'tr').trim()
 const rows=requests.filter(r=>norm([r.title,r.location,r.sector,r.description].join(' ')).includes(norm(query)))
 return <section className="space-y-4 text-slate-900">
  <h2 className="text-2xl font-bold">{en?'Open requests':'Açık talepler'} · {rows.length}</h2>
  <label className={label}>{en?'Search by service or location':'Hizmet veya konuma göre ara'}<input type="search" className={input} value={query} onChange={e=>set(e.target.value)}/></label>
  {!rows.length&&<p role="status" className={card}>{query?(en?'No matching requests.':'Aramana uygun talep bulunamadı.'):(en?'No available requests yet.':'Şu anda uygun talep yok.')}</p>}
  {rows.map(r=><article key={r.id} className={card}><Summary job={r} en={en}/><button className={primary} onClick={()=>onOffer(r)}>{en?'Prepare offer':'Teklif hazırla'}<ArrowRight size={18}/></button></article>)}
 </section>
}

export function Quote({request,en,onSave}:{request:Job;en:boolean;onSave:(v:Offer)=>Promise<void>}){
 const [unit,setUnit]=useState('Pi')
 const [price,P]=useState(''),[time,T]=useState(''),[scope,S]=useState(''),[review,R]=useState(false),[busy,B]=useState(false)
 const lock=useRef(false)
 const amount=price.trim().replace(',','.')
 const [whole,fraction,...extra]=amount.split('.')
 const valid=/^\d{1,10}$/.test(whole)&&extra.length===0&&(fraction===undefined||/^\d{1,7}$/.test(fraction))&&Number(amount)>0
 const offer={price:amount+' '+unit+(unit==='Pi'?'':' (demo)'),message:scope.trim()+'\n'+(en?'Estimated duration: ':'Tahmini süre: ')+time.trim()}
 const ready=valid&&!!scope.trim()&&!!time.trim()&&offer.message.length<=2000
 async function send(){
  if(!ready||!review||lock.current)return
  lock.current=true;B(true)
  try{await onSave(offer)}finally{lock.current=false;B(false)}
 }
 return <section className="space-y-4 text-slate-900 [overflow-wrap:anywhere]">
  <h2 className="pr-12 text-xl font-bold">{review?(en?'Review offer':'Teklifi kontrol et'):(en?'Prepare offer':'Teklif hazırla')}</h2>
  <div className={card}><Summary job={request} en={en}/></div>
  {review?<div className="space-y-3 rounded-2xl bg-emerald-50 p-4 text-emerald-950"><strong className="text-2xl">{offer.price}</strong><p className="whitespace-pre-wrap">{offer.message}</p>
  <button disabled={busy} className="flex items-center gap-2 font-bold" onClick={()=>R(false)}><PencilLine size={16}/>{en?'Edit':'Düzenle'}</button></div>:<>
   <label className={label}>{en?'Quote unit':'Teklif birimi'}<select className={input} value={unit} onChange={e=>{setUnit(e.target.value);P('')}}>{['Pi','WANTED','OUSD','USDT'].map(u=><option key={u} value={u}>{u}{u==='Pi'?'':' · Demo'}</option>)}</select></label>
   <small>{en?'Testnet examples only. No funds transferred.':'Testnet örneğidir. Para transferi yapılmaz.'}</small>
   <label className={label}>{en?'Total':'Toplam teklif'} ({unit})<input inputMode="decimal" className={input} value={price} maxLength={18} onChange={e=>P(e.target.value)}/></label>
   {price&&!valid&&<p role="alert" className="text-sm text-red-700">{en?'Use a positive amount with up to 7 decimals.':'Sıfırdan büyük bir tutar gir. En fazla 7 ondalık basamak kullan.'}</p>}
   <ProfileField title={en?'Estimated duration':'Tahmini iş süresi'} value={time} change={T}/>
   <label className={label}>{en?'Scope and exclusions':'İş kapsamı ve fiyata dahil olmayanlar'}<textarea className={input} rows={4} maxLength={1800} placeholder={en?'Include materials, travel and delivery details':'Malzeme, ulaşım ve teslim koşullarını belirt'} value={scope} onChange={e=>S(e.target.value)}/></label>
  </>}
  <p className="text-sm text-slate-600">{en?'Sending an offer does not start a payment.':'Teklif göndermek ödeme başlatmaz.'}</p>
  {review?<button key="send" disabled={busy} className={primary} onClick={send}><Send size={17}/>{busy?(en?'Sending…':'Gönderiliyor…'):(en?'Send offer':'Teklifi gönder')}</button>:<button key="preview" disabled={!ready} className={primary} onClick={()=>R(true)}>{en?'Preview offer':'Teklifi önizle'}<ArrowRight size={18}/></button>}
 </section>
}
