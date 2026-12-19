'use client'
import {useState,useRef} from 'react'
import type {Entry} from '../lib/market'

type Deal={id:string;version:number;wanted:string;offered:string;state:string;terms:string;until:string;mine:boolean;confirmed:boolean;other:boolean;history:{at:string;op:string;text?:string}[]}
type Props={en:boolean;rows:Entry[];target?:Entry;call:(body:Record<string,unknown>)=>Promise<unknown>;logout:()=>void}
export default function Exchanges({en,rows,target,call,logout}:Props){
 const t=(tr:string,eng:string)=>en?eng:tr
 const [deals,set]=useState<Deal[]>([])
 const [status,tell]=useState('')
 const [ready,mark]=useState(false)
 const [busy,lock]=useState(false)
 const mutex=useRef(false)
 const own=rows.filter(r=>r.mine&&!r.demo)
 const title=(id:string)=>rows.find(r=>r.id===id)?.data.title||t('İlan kaldırıldı','Listing removed')
 const labels=new Map(Object.entries({
  pending:t('Yanıt bekliyor','Pending'),reserved:t('Ayrıldı','Reserved'),completed:t('Teslim tamamlandı','Handover complete'),
  cancelled:t('İptal edildi','Cancelled'),declined:t('Reddedildi','Declined'),disputed:t('İtiraz nedeniyle durdu','Disputed'),
  expired:t('Süresi doldu','Expired'),changed:t('İlan değişti veya ayrıldı','Listing changed or reserved'),
  create:t('Takas öner','Offer swap'),accept:t('Kabul et ve ayır','Accept and reserve'),decline:t('Reddet','Decline'),
  counter:t('Karşı teklif ver','Counteroffer'),confirm:t('Teslim aldım','Confirm receipt'),cancel:t('İptal et','Cancel'),dispute:t('İtiraz bildir','Report dispute')
 }))
 async function send(op:string,d?:Deal,form?:HTMLFormElement){
  if(mutex.current)return
  const body:Record<string,unknown>={op,id:d?.id,version:d?.version}
  if(form){
   const data=new FormData(form)
   const terms=String(data.get('terms')||'').trim()
   if(terms.length<5){tell(t('En az 5 karakter yaz.','Enter at least 5 characters.'));return}
   Object.assign(body,{terms,days:Number(data.get('days'))})
   if(op==='create'&&target){
    const other=own.find(r=>r.id===data.get('item'))
    if(!other)return
    Object.assign(body,{wanted:target.id,wantedRev:target.rev,offered:other.id,offeredRev:other.rev})
   }
  }
  if(op!=='list'&&!window.confirm([labels.get(op),title(d?.wanted||target?.id||''),title(d?.offered||String(body.offered||'')),body.terms||d?.terms,
    op==='confirm'?t('Yalnız teslim aldıysan onayla.','Only confirm after receipt.'):t('Ödeme veya resmi devir yapılmaz.','No payment or legal transfer.')].join('\n')))return
  mutex.current=true;lock(true);tell('')
  try{
   if(op!=='list'){await call(body);form?.reset()}
   const result=await call({op:'list'})
   if(!Array.isArray(result))throw Error()
   set(result);mark(true)
   if(op!=='list')tell(t('Güncel durum aşağıda.','Updated status below.'))
  }catch(error){
   const code=(error as Error).message
   if(code==='401'){logout();return}
   mark(false);set([])
   tell(code==='409'?t('Teklif geçersiz, değişmiş veya ilan ayrılmış. Yenile.','Offer unavailable or changed. Refresh.'):t('Durum doğrulanamadı. Tekrar göndermeden önce yenile.','Status unknown. Refresh before retrying.'))
  }finally{mutex.current=false;lock(false)}
 }
 function form(op:string,d?:Deal){
  return <form key={op+(d?.version||0)} className="space-y-2 my-3" onSubmit={e=>{e.preventDefault();void send(op,d,e.currentTarget)}}>
   {op==='create'&&<label>{t('Vereceğim ilan','My listing')}<select required name="item" defaultValue=""><option value="">{t('Seç','Choose')}</option>{own.map(r=><option key={r.id} value={r.id}>{r.data.title} · {r.id.slice(0,6)}</option>)}</select></label>}
   <label>{op==='dispute'?t('İtiraz nedeni','Reason'):t('Kusurlar, fark ve teslim koşulları','Defects, difference and handover terms')}<textarea name="terms" required minLength={5} maxLength={600} defaultValue={op==='counter'?d?.terms:''}/></label>
   {op!=='dispute'&&<label>{t('Geçerlilik','Valid for')}<select name="days">{[1,3,7].map(n=><option key={n} value={n}>{n} {t('gün',n===1?'day':'days')}</option>)}</select></label>}
   <button className="primary" disabled={busy}>{labels.get(op)}</button>
  </form>
 }
 return <details className="panel my-3" onToggle={e=>{if(e.currentTarget.open&&!ready)void send('list')}}>
  <summary className="cursor-pointer font-bold text-[#12864F]">{target?t('Takas teklifi','Swap offer'):t('Takaslarım','My swaps')}</summary>
  <p>{t('Testnet denemesi. Kişisel bilgi paylaşma. Gerçek teslim, para veya tapu devri yapma.','Testnet trial. Do not share private information or transfer property, money or goods.')}</p>
  <button type="button" disabled={busy} onClick={()=>send('list')}>{t('Takasları yenile','Refresh swaps')}</button>
  <p role="status">{busy?t('Kontrol ediliyor…','Checking…'):status}</p>
  {ready&&target&&!target.mine&&!target.demo&&(own.length?form('create'):<p>{t('Önce kendine ait bir ilan oluştur.','Create your listing first.')}</p>)}
  {ready&&!target&&<small>{t('Son 100 kayıt. Ayrılanlar ve itirazlar önce gösterilir.','Latest 100. Reservations and disputes first.')}</small>}
  {ready&&!deals.length&&<p>{t('Henüz takas yok.','No swaps yet.')}</p>}
  {deals.filter(d=>!target||[d.wanted,d.offered].includes(target.id)).map(d=>{
   const action=(op:string)=><button type="button" disabled={busy} onClick={()=>send(op,d)}>{labels.get(op)}</button>
   return <section key={d.id} className="border-t py-3 break-words">
    <strong>{title(d.wanted)} ↔ {title(d.offered)}</strong>
    <p>{labels.get(d.state)} · #{d.id.slice(0,8)} · v{d.version}</p>
    <p>{d.terms}</p>
    {d.state==='pending'&&<><small>{t('Son tarih','Expires')} · {new Date(d.until).toLocaleString(en?'en-US':'tr-TR')}</small>
     {d.mine?<div>{action('cancel')}</div>:<><div className="actions">{action('accept')}{action('decline')}</div>{d.version<12&&form('counter',d)}</>}</>}
    {d.state==='reserved'&&<>
     <p>{d.confirmed?t('Karşı taraf bekleniyor.','Waiting for the other party.'):d.other?t('Diğer taraf teslimi onayladı.','The other party confirmed receipt.'):t('İki tarafın onayı gerekli.','Both parties must confirm.')}</p>
     {!d.confirmed&&action('confirm')}{!d.confirmed&&!d.other&&action('cancel')}{form('dispute',d)}</>}
    {d.state==='disputed'&&<p>{t('İşlem durdu. Destek için Wanted ulaş bölümüne bu numarayı ekle.','Paused. Include this reference in Contact Wanted.')} {d.id}</p>}
    <details><summary>{t('Geçmiş','History')}</summary>{d.history.map((h,n)=><p key={n}>{new Date(h.at).toLocaleString()} · {labels.get(h.op)} {h.text}</p>)}</details>
   </section>
  })}
 </details>
}
