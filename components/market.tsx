'use client'
import Exchanges from './exchanges'
import credits from '../assets/demo-photos/credits.json'
import {catalog,models} from '../lib/catalog'
import {citiesFor,districtsFor} from '../lib/geography'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {ArrowLeft,Camera,Heart,MapPin,Plus,Search,SlidersHorizontal,X,Mail,Trash2,PenLine,Globe2,Check,RefreshCw,ImageIcon} from 'lucide-react'
import {countries,normalize} from '../lib/markets'
import {categories} from '../lib/listings'
import {all,types,attributes,match,validData,type Field,type Values,type Entry,type Chat} from '../lib/market'
import PinMap from './land/pin-map'
import {compress,currencies} from './land/model'
import './land/land.css'
import './market.css'

async function signIn(){
 if(!window.Pi){
  await new Promise<void>((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='https://sdk.minepi.com/pi-sdk.js'
   script.id='pi-sdk-script'
   script.onload=()=>resolve()
   script.onerror=()=>{script.remove();reject(Error('auth'))}
   document.head.appendChild(script)
  })
 }
 if(!window.Pi)throw Error('auth')
 const globals=window as Window & {__wantedPiInitialized?:boolean}
 if(!globals.__wantedPiInitialized){
  await window.Pi.init({version:'2.0',sandbox:window.self!==window.top||location.origin!=='https://wanted-pi-chi.vercel.app'})
  globals.__wantedPiInitialized=true
 }
 const session=await window.Pi.authenticate(['username'],()=>{})
 if(!session.accessToken)throw Error('auth')
 return session.accessToken
}
async function request<T>(access:string,action:string,params:Record<string,unknown>={}):Promise<T>{
 const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(22000),
  headers:{'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{})},
  body:JSON.stringify({...params,action})})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
const initial:Values={country:'',city:'',currency:'Pi'}
export default function Market({slug}:{slug:string}){
 const [lang,language]=useState<'tr'|'en'>('tr')
 const en=lang==='en'
 const t=(a:string,b:string)=>en?b:a
 const [rows,set]=useState<Entry[]>([])
 const [chats,messages]=useState<Chat[]>([])
 const [filter,filters]=useState<Values>({})
 const [form,fill]=useState<Values>(initial)
 const [photos,pictures]=useState<string[]>([])
 const [viewer,view]=useState(0)
 const [route,change]=useState('')
 const [edit,editing]=useState<Entry>()
 const [loading,busy]=useState(false)
 const [status,mark]=useState<'loading'|'offline'|'ready'>('loading')
 const [notice,tell]=useState('')
 const [expanded,expand]=useState(false)
 const [message,type]=useState('')
 const [thread,pick]=useState('')
 const nextThread=useRef('')
 const token=useRef('')
 const serial=useRef(0)
 const [logged,login]=useState(false)
 const creating=route==='form'
 const [examples,showExamples]=useState<Entry[]>([])
 const [sampleMode,mode]=useState(true)
 const [stars,star]=useState<string[]>([])
 const demo=examples.length>0&&sampleMode
 const photoFor=(row:Entry)=>row.demo?credits.photos.find(p=>p.id===row.id):undefined
 const aiText=t('Yapay zekâ ile oluşturuldu','AI-generated')
 const demoLabel=<span className="demo-label">DEMO İLAN{en?' · SAMPLE':''}</span>
 const list:Entry[]=demo?examples.map(item=>({...item,favorite:stars.includes(item.id),data:{...item.data,title:en?item.data.titleEN:item.data.title,description:en?item.data.descriptionEN:item.data.description,original:item.data.title+' '+item.data.description}})):rows
 const selected=list.find(r=>r.id===route&&(!r.demo||slug===all||r.category===slug))
 const category=slug===all?(creating?form.category:filter.category)||'':slug
 const label=(id:string)=>categories.find(c=>c.slug===id)?.[lang]||''
 const title=label(slug)
 const num=(v:number)=>v.toLocaleString(en?'en-US':'tr-TR',{maximumFractionDigits:7})
 const money=(x:Entry)=>num(+x.data.price)+' '+x.data.currency+(x.category==='kiralik-daire'?t(' / ay',' / month'):'')
 const unit=(x:Values)=>+x.area>0&&+x.price>0?num(+x.price/+x.area)+' '+x.currency+'/m²':'—'
 const where=(d:Values)=>[d.hood,d.district,d.city,countries.find(c=>c[0]===d.country)?.[en?2:1]].filter(Boolean).join(' · ')
 const noNetwork=t('Testnet ilan servisine erişilemiyor. İlanlar alınamadı.','Testnet service unavailable. Listings could not be loaded.')
 const wait=t('Yükleniyor…','Loading…')
 const enter=t('Pi ile giriş','Sign in with Pi')
 const retry=t('Yenile','Refresh')
 const save=t('Kaydet','Save')
 const add=t('İlan ver','Add listing')
 const inbox=t('Mesajlar','Messages')
 const reset=t('Sıfırla','Reset')
 const details=t('İlan açıklaması','Description')
 const seller=t('İlan sahibi','Seller')
 const choose=t('Seçin','Choose')
 const any=t('Tümü','All')
 function report(e:unknown){
   const code=e instanceof Error?e.message:''
   if(code==='401'){token.current='';login(false);messages([]);set(old=>old.map(v=>({...v,mine:false,favorite:false})))}
   tell(code==='401'||code==='auth'?t('Pi Browser üzerinden tekrar giriş yapın.','Sign in again from Pi Browser.'):
    code==='409'?t('İlan değişti. Yenileyip tekrar deneyin.','Listing changed. Refresh and try again.'):
    code==='413'?t('Fotoğrafların toplam boyutunu azaltın.','Reduce the total photo size.'):
    code==='400'?t('İlan alanlarını kontrol edin.','Check your listing fields.'):
    t('İşlem doğrulanamadı. Tekrar denemeden önce yenileyin.','Cannot confirm this action. Refresh before retrying.'))
 }
 async function run(work:()=>Promise<void>){
   if(loading)return
   busy(true);tell('')
   try{await work()}catch(e){report(e)}finally{busy(false)}
 }
 async function refresh(){
  const seq=++serial.current
  try{
   const list:Entry[]=[]
   for(let offset=0;;offset+=50){
    const chunk=await request<Entry[]>(token.current,'list',{offset})
    list.push(...chunk)
    if(chunk.length<50)break
   }
   if(seq!==serial.current)return
   set([...new Map(list.map(r=>[r.id,r])).values()]);mark('ready')
  }catch(e){if(seq===serial.current)mark('offline');throw e}
 }
 async function syncMessages(){messages(await request<Chat[]>(token.current,'messages'))}
 async function auth(){
  if(!token.current){
   try{token.current=await signIn()}catch{throw Error('auth')}
   await refresh()
   login(true);await syncMessages()
  }
 }
 useEffect(()=>{
  try{
   const p=normalize(JSON.parse(localStorage.getItem('wanted.markets.v1')||'{}'))
   language(p.lang);filters({country:p.country,city:p.city})
  }catch{ /* use defaults */ }
  const sync=()=>{
   const next=location.hash.slice(1)
   change(next);view(0);type('');pick(nextThread.current);nextThread.current='';tell('');window.scrollTo(0,0)
  }
  sync();window.addEventListener('hashchange',sync)
  let open=true
  const samples=async()=>{
   try{
    const response=await fetch('/api/examples',{cache:'no-store',redirect:'error'})
    const data:Entry[]=response.ok?await response.json():[]
    if(open&&Array.isArray(data))showExamples(data)
   }catch{if(open)showExamples([])}
  }
  samples()
  window.addEventListener('focus',samples)
  refresh().catch(()=>mark('offline'))
  return ()=>{open=false;window.removeEventListener('focus',samples);window.removeEventListener('hashchange',sync);serial.current++}
 },[])
 function go(id=''){location.hash=id;window.scrollTo(0,0)}
 function start(row?:Entry){
  editing(row)
  fill(row?{...row.data,category:row.category}:{...initial,category:category||'',country:filter.country||'',city:filter.city||'',currency:filter.currency||'Pi'})
  pictures(row?.photos||[]);go('form')
 }
 const current=list.filter(r=>slug===all||r.category===slug).filter(r=>match(r,filter)).sort((a,b)=>
  filter.sort==='area'?+b.data.area-+a.data.area:filter.currency&&filter.sort==='asc'?+a.data.price-+b.data.price:filter.currency&&filter.sort==='desc'?+b.data.price-+a.data.price:0)
 function changeField(k:string,v:string){
  const base=creating?form:filter
  let next={...base,[k]:v}
  if(k==='category')next={country:base.country||'',city:base.city||'',currency:base.currency||'',category:v}
  if(k==='country')Object.assign(next,{city:'',district:'',hood:'',lat:'',lng:''})
  if(k==='city')Object.assign(next,{district:'',hood:'',lat:'',lng:''})
  if(k==='district')Object.assign(next,{hood:'',lat:'',lng:''})
  if(k==='product')Object.assign(next,{brand:'',model:''})
  if(k==='brand')next.model=''
  if(k==='currency')Object.assign(next,{minprice:'',maxprice:'',minunit:'',maxunit:'',sort:''})
  if(creating)fill(next);else filters(next)
 }
 const data=creating?form:filter
 const group=catalog(category,data.product)
 const pairs=(values:readonly string[])=>values.map(v=>[v,v])
 const cities=citiesFor(data.country)
 const districts=districtsFor(data.country,data.city)
 function field(k:string,text:string,opts?:string[][],optional=false,kind='text',min?:number,max?:number){
  const common={name:k,value:data[k]||'',required:creating&&!optional,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>changeField(k,e.target.value)}
  return <label key={k} className={['title','description','category'].includes(k)?'wide':''}>{text}{creating&&optional?' '+t('(isteğe bağlı)','(optional)'):''}
   {opts?<select {...common} disabled={(creating&&k==='category'&&!!edit)||(k==='city'&&!data.country)||(k==='district'&&!data.city)||(k==='model'&&!data.brand)||(k==='brand'&&creating&&category==='teknoloji-elektronik'&&!data.product)}><option value="">{creating?choose:any}</option>{opts.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select>:
   k==='description'?<textarea {...common} rows={5} maxLength={4000}/>:
   <input {...common} type={kind} list={k==='city'?'cities':k==='district'?'districts':undefined} maxLength={120} min={min} max={max} step={kind==='number'?(['age','year','floor','km'].includes(k)?1:'any'):undefined}/>}
  </label>
 }
 const categorySelect=slug===all&&field('category',t('Kategori','Category'),types.map(c=>[c.slug,c[lang]]))
 const place=<>{field('country',t('Ülke','Country'),countries.map(c=>[c[0],c[en?2:1]]))}{field('city',t('Şehir','City'),data.country==='TR'||!data.country||!creating?pairs(cities):undefined)}
 {field('district',t('İlçe','District'),data.country==='TR'||!data.city||!creating?pairs(districts):undefined,true)}{field('hood',t('Mahalle','Neighborhood'),undefined,true)}</>
 const currency=field('currency',t('Para birimi','Currency'),currencies.map(c=>[c,c]))
 const price=category==='kiralik-daire'?t('Aylık kira','Monthly rent'):t('Fiyat','Price')
 const range=(k:string,text:string,min=0)=><fieldset key={k} className="wide pair"><legend>{text}</legend>
 {field('min'+k,t('En az','Minimum'),undefined,true,'number',min)}{field('max'+k,t('En çok','Maximum'),undefined,true,'number',min)}</fieldset>
 function spec(a:Field){
  if(a.key==='brand')return field(a.key,a[lang],pairs(Object.keys(group).sort()))
  if(a.key==='model')return field(a.key,a[lang],pairs(models(group,data.brand)))
  const suffix=['dues','deposit'].includes(a.key)?' '+(data.currency||''):''
  if(!creating&&a.min!==undefined)return suffix&&!filter.currency?null:range(a.key,a[lang]+suffix,a.min)
  return field(a.key,a[lang]+suffix,a.options?.map(o=>[o[0],o[en?1:0]]),a.optional,a.min===undefined?'text':'number',a.min,a.max)
 }
 const real=attributes(category).some(a=>a.key==='area')
 const fav=(r:Entry)=><button type="button" className="love" aria-pressed={r.favorite} aria-label={t('Favori','Favorite')} disabled={loading} onClick={()=>run(async()=>{
    if(r.demo){star(old=>old.includes(r.id)?old.filter(id=>id!==r.id):[...old,r.id]);return}
    await auth()
    await request(token.current,'favorite',{id:r.id,on:!r.favorite})
    await refresh()
 })}><Heart size={18} fill={r.favorite?'currentColor':'none'}/></button>
 const image=(r:Entry,index=0)=>r.photos[index]?<img className={r.demo&&r.category==="teknoloji-elektronik"?"demo-device":undefined} alt={r.data.title} src={r.photos[index]} loading="lazy"/>:<div className="picture"><ImageIcon/>{t('Fotoğraf yok','No photo')}</div>
 async function upload(files:File[]){
  if(files.length+photos.length>8){tell(t('En fazla 8 fotoğraf.','Maximum 8 photos.'));return}
  const next=photos.slice()
  try{
   for(const file of files)next.push(await compress(file))
   if(next.join(',').length>3550000)throw Error()
   pictures(next)
  }catch{tell(t('JPEG, PNG veya WebP seçin. Dosya başına en çok 8 MB. Toplam boyut büyükse daha az fotoğraf seçin.','Use JPEG, PNG or WebP up to 8 MB each. Reduce the total size if needed.'))}
 }
 async function submit(){
  const clean=validData(category,form)
  if(!clean){tell(t('Zorunlu alanları, koordinatları ve fiyatı kontrol edin.','Check required fields, coordinates and price.'));return}
  await auth()
  const res=await request<{id:string}>(token.current,edit?'update':'create',{id:edit?.id,rev:edit?.rev,category,data:clean,photos})
  await refresh();mode(false);filters({});go(res.id)
 }
 const d=selected?.data
 const topics=chats.filter(m=>m.listing_id===route)
 const active=selected?.mine?thread:topics[0]?.buyer_id
 const exchange=(target?:Entry)=>logged&&<Exchanges key={target?.id||'inbox'} en={en} rows={rows} target={target} call={cmd=>request(token.current,'exchange',cmd)} logout={()=>report(Error('401'))}/>
 const chatButton=<button disabled={loading||status!=='ready'} onClick={()=>run(async()=>{if(logged)await syncMessages();else await auth();go('messages')})}><Mail size={16}/>{inbox}</button>
 const reload=<button disabled={loading} onClick={()=>run(async()=>{await refresh();if(logged)await syncMessages()})}><RefreshCw size={15}/>{retry}</button>
 return <section className="land market" lang={lang}>
 <header>{route?<button onClick={()=>go(creating&&edit?edit.id:'')}><ArrowLeft size={16}/>{creating?t('Vazgeç','Cancel'):t('İlanlar','Listings')}</button>:<Link href="/"><ArrowLeft size={16}/>{t('Ana sayfa','Home')}</Link>}
 <button onClick={()=>{const next=en?'tr':'en';language(next);try{const key='wanted.markets.v1';localStorage.setItem(key,JSON.stringify({...normalize(JSON.parse(localStorage.getItem(key)||'{}')),lang:next}))}catch{ /* Session only */ }}}><Globe2 size={16}/>{en?'Türkçe':'English'}</button></header>
 {notice&&<p role="alert" className="warning">{notice}</p>}
 <datalist id="cities">{cities.map(s=><option key={s}>{s}</option>)}</datalist>
 <datalist id="districts">{districts.map(s=><option key={s}>{s}</option>)}</datalist>
 {(!demo||creating)&&status==='offline'&&<div className="panel outage" role="status">{noNetwork} {reload}</div>}
 {loading&&<small aria-live="polite">{wait}</small>}
 {creating?<form onSubmit={e=>{e.preventDefault();run(submit)}}>
 <h1>{edit?t('İlanı düzenle','Edit listing'):add}</h1>
 <p>{t('Testnet · Bilgiler ve fotoğraflar herkese açık olacak. Kimlik veya iletişim bilgisi eklemeyin.','Testnet · Details and photos will be public. Omit IDs and private contact details.')}</p>
 <div className="panel pair">{categorySelect}
 {category&&<><h2 className="wide">{label(category)}</h2>{field('title',t('İlan başlığı','Title'))}{field('price',price,undefined,false,'number',0.0000001)}{currency}
 {attributes(category).map(spec)}
 {real&&<label className="wide">{t('Birim fiyat','Unit price')}<output>{unit(form)}</output></label>}
 {field('description',details)}{field('owner',t('Görünen ad','Display name'))}</>}</div>
 {category&&<>
 <div className="panel pair"><h2 className="wide">{t('Konum','Location')}</h2>{place}
 {real&&<><div className="wide"><PinMap key={form.country} en={en} point={form.lat&&form.lng&&Math.abs(+form.lat)<=85&&Math.abs(+form.lng)<=180?{lat:+form.lat,lng:+form.lng}:undefined} onPick={p=>fill({...form,lat:String(p.lat),lng:String(p.lng)})}/></div>
 {field('lat',t('Enlem','Latitude'),undefined,true,'number',-85,85)}{field('lng',t('Boylam','Longitude'),undefined,true,'number',-180,180)}</>}
 </div>
 <div className="panel"><h2>{t('Fotoğraflar','Photos')} ({photos.length}/8)</h2><small>{t('İlk fotoğraf kapak olur. JPEG, PNG, WebP · En çok 8 MB / dosya','First is the cover. JPEG, PNG, WebP · 8 MB per file')}</small>
 <div className="thumbs">{photos.map((src,i)=><div key={src.slice(-25)+i}><img alt={String(i+1)} src={src}/><button type="button" aria-label={t('Kaldır','Remove')+' '+(i+1)} onClick={()=>pictures(photos.filter((_,j)=>i!==j))}><X size={17}/></button></div>)}</div>
 <label className="upload"><Camera/>{t('Fotoğraf ekle','Add photos')}<input type="file" multiple disabled={loading||photos.length>=8} accept="image/jpeg,image/png,image/webp" onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value='';run(()=>upload(files))}}/></label></div>
 {status!=='ready'&&<p>{t('Bağlantı doğrulanmadan kaydedilemez.','Saving requires a connection.')}</p>}
 <button type="submit" className="primary wide" disabled={status!=='ready'||loading}><Check/>{logged?save:t('Pi ile giriş yap ve kaydet','Sign in with Pi and save')}</button></>}
 </form>:route==='messages'?<>
 {exchange()}
 <div className="heading"><h1>{inbox}</h1>{reload}</div>
 {!logged?<button disabled={loading||status!=='ready'} onClick={()=>run(async()=>{if(logged)await syncMessages();else await auth()})}>{enter}</button>:<>
 <small>{t('Son 500 mesaj · Yeni mesajlar için yenileyin.','Latest 500 messages · Refresh for updates.')}</small>
 {!chats.length&&<p>{t('Henüz mesaj yok.','No messages yet.')}</p>}
 {chats.filter((m,i)=>i===chats.findIndex(c=>c.listing_id===m.listing_id&&m.buyer_id===c.buyer_id)).map(m=>{
 const item=rows.find(r=>r.id===m.listing_id)
 return item?<a key={item.id+m.buyer_id} className="panel thread" href={'/ilanlar/'+item.category+'#'+item.id} onClick={e=>{e.preventDefault();nextThread.current=m.buyer_id;go(item.id)}}><b>{item.data.title} · {item.mine?m.buyer_id.slice(0,6):seller}</b><p>{m.body}</p></a>:null})}</>
 }
 </>:selected&&d?<article className="detail">
 <div className="heading"><div>{selected.demo&&demoLabel}<small>{label(selected.category)}</small><h1>{d.title}</h1><p>{where(d)}</p></div>{fav(selected)}</div>
 <div className="columns"><div><div className="gallery">{image(selected,viewer)}</div>
 {[photoFor(selected)].map(source=>source&&<small key={source.id} className="photo-source">{source.generated?aiText:<><a href={source.url} target="_blank" rel="noreferrer">{source.author} · {source.title||t('Fotoğraf','Photo')}</a> · <a href={source.license} target="_blank" rel="noreferrer">{source.rights}</a>{source.redacted&&t(' · Plaka gizlendi',' · Plate redacted')}</>}<br/>{t('Örnek görsel. Konum, renk ve donanım farklı olabilir.','Sample image. Location, colour and specifications may vary.')}</small>)}
 <div className="thumbs">{selected.photos.map((s,i)=><button key={s} aria-pressed={viewer===i} onClick={()=>view(i)}><img src={s} alt={String(i+1)}/></button>)}</div>
 <div className="panel"><h2>{details}</h2><p style={{whiteSpace:'pre-wrap'}}>{d.description}</p></div>
 {d.lat&&d.lng&&<div className="panel"><p>{d.lat}, {d.lng}</p><PinMap en={en} point={{lat:+d.lat,lng:+d.lng}}/></div>}</div>
 <div><div className="panel"><h2 className="amount">{money(selected)}</h2>{d.area&&<p>{unit(d)}</p>}
 {attributes(selected.category).map(a=><div className="fact" key={a.key}>{a[lang]}<strong>{a.options?.find(v=>v[0]===d[a.key])?.[en?1:0]||d[a.key]||'—'}{['dues','deposit'].includes(a.key)&&' '+d.currency}</strong></div>)}</div>
 {selected.mine&&<div className="actions"><button disabled={loading} onClick={()=>start(selected)}><PenLine size={16}/>{t('Düzenle','Edit')}</button>
 <button disabled={loading} className="danger" onClick={()=>{if(confirm(t('İlan, fotoğraflar, favoriler ve konuşmalar silinsin mi?','Delete listing, photos, favorites and conversations?')))run(async()=>{await request(token.current,'delete',{id:selected.id,rev:selected.rev});await refresh();messages([]);go()})}}><Trash2 size={16}/>{t('Sil','Delete')}</button></div>}
 <div className="panel"><small>{seller}</small><h2>{d.owner}</h2>
 {selected.demo?<p>{t('Bu bir örnektir. Görsel temsili, fiyat kurgusaldır. Mesaj gönderilemez.','Illustrative listing with a fictional price. Messaging is unavailable.')}</p>:!logged?<button disabled={loading||status!=='ready'} onClick={()=>run(async()=>{if(logged)await syncMessages();else await auth()})}>{enter}</button>:<>
 <div className="actions">{chatButton}{reload}</div>
 {exchange(selected)}
 {selected.mine&&<label>{t('Konuşma','Conversation')}<select value={thread} onChange={e=>{pick(e.target.value);type('')}}><option value="">{topics.length?choose:t('Mesaj yok','No messages')}</option>{[...new Set(topics.map(m=>m.buyer_id))].map(id=><option key={id} value={id}>{id.slice(0,8)}</option>)}</select></label>}
 {(!selected.mine||active)&&<>
 {topics.filter(m=>m.buyer_id===active).reverse().map((m,i)=><p key={i} className={m.mine?'sent':'received'}>{m.body}<small>{new Date(m.created_at).toLocaleString(en?'en-US':'tr-TR')}</small></p>)}
 <p className="my-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{t('Kapora göndermeden önce karşı tarafı doğrula. Cüzdan kurtarma kelimelerini ve doğrulama kodlarını asla paylaşma.','Verify the other person before sending a deposit. Never share wallet recovery words or verification codes.')}</p>
    <label>{t('Mesajınız','Your message')}<textarea value={message} maxLength={1200} onChange={e=>type(e.target.value)}/></label>
 <button className="primary wide" disabled={loading||!message.trim()} onClick={()=>run(async()=>{await request(token.current,'send',{id:route,buyer_id:active,body:message});type('');await syncMessages()})}><Mail size={16}/>{t('Gönder','Send')}</button></>}</>}</div>
 </div></div></article>:route?<p>{status==='loading'?wait:status==='ready'?t('İlan bulunamadı.','Listing not found.'):''}</p>:<>
 <div className="heading"><h1>{title}</h1><button className="primary" onClick={()=>start()}><Plus size={18}/>{add}</button></div>
 <nav className="rail">{categories.map(c=><Link key={c.slug} href={'/ilanlar/'+c.slug} aria-current={c.slug===slug?'page':undefined}>{c[lang]}</Link>)}</nav>
 {examples.length>0&&<div className="sample-switch"><div><button aria-pressed={demo} onClick={()=>{mode(true);filters({})}}>{t('Demo ilanlar','Demo listings')}</button><button aria-pressed={!demo} onClick={()=>{mode(false);filters({})}}>Testnet</button></div>
 </div>}
 {demo&&<div className="demo-heading"><h2>{t('Testnet Demo İlanları','Testnet Demo Listings')}</h2><small>{t('Örnek fiyatlar ve görseller · Favoriler bu sayfada kalır.','Sample prices and images · Favorites last on this page.')}</small></div>}
 <div className="panel tools"><div className="bar"><label className="query"><Search size={18}/><input type="search" aria-label={t('İlan ara','Search')} placeholder={t('Başlık, konum veya özellik ara','Search by title, place or feature')} value={filter.q||''} onChange={e=>changeField('q',e.target.value)}/></label>
 <button aria-expanded={expanded} onClick={()=>expand(!expanded)}><SlidersHorizontal size={18}/>{t('Filtreler','Filters')}</button>
 <button aria-pressed={!!filter.favorite} disabled={loading||(!demo&&status!=='ready')} onClick={()=>run(async()=>{if(!demo)await auth();changeField('favorite',filter.favorite?'':'1')})}><Heart size={17}/>{t('Favoriler','Favorites')}</button></div>
 {expanded&&<div className="filters pair">{categorySelect}{place}{currency}{filter.currency&&range('price',price+' · '+filter.currency)}
 {category&&attributes(category).map(spec)}{filter.currency&&real&&range('unit',filter.currency+'/m²')}
 <label className="check"><input type="checkbox" checked={!!filter.photo} onChange={e=>changeField('photo',e.target.checked?'1':'')}/>{t('Fotoğraflı','With photos')}</label>
 {!filter.currency&&<small>{t('Fiyat aralığı için para birimi seçin.','Choose a currency to filter by price.')}</small>}
 <button onClick={()=>filters({})}>{reset}</button><button className="primary" onClick={()=>expand(false)}>{t('Uygula','Apply')}</button></div>}</div>
 {!demo&&<div className="actions">{chatButton}<button disabled={loading||status!=='ready'} aria-pressed={!!filter.mine} onClick={()=>run(async()=>{await auth();changeField('mine',filter.mine?'':'1')})}>{t('İlanlarım','My listings')}</button>{status==='ready'&&reload}</div>}
 {!demo&&status==='loading'?<p>{wait}</p>:(demo||status==='ready')&&<>
 <div className="summary"><strong>{current.length} {t('ilan','listings')}</strong><button onClick={()=>filters({})}>{reset}</button>
 <select aria-label={t('Sırala','Sort')} value={filter.sort||''} onChange={e=>changeField('sort',e.target.value)}><option value="">{demo?t('Varsayılan','Default'):t('En yeni','Newest')}</option>{real&&<option value="area">{t('En geniş','Largest')}</option>}{filter.currency&&<><option value="asc">{t('Fiyat artan','Price ↑')}</option><option value="desc">{t('Fiyat azalan','Price ↓')}</option></>}</select></div>
 {current.length?<div className="cards">{current.map(r=><article key={r.id}><a href={'#'+r.id}>
 {r.demo&&demoLabel} {image(r)}<div className="body">{r.demo&&credits.photos.some(p=>p.id===r.id&&p.generated)&&<small>{aiText}</small>}<small>{label(r.category)}</small><b className="amount">{money(r)}</b><h2>{r.data.title}</h2><p><MapPin size={15}/>{where(r.data)}</p>
 <div className="spec">{r.data.area?num(+r.data.area)+' m² · '+unit(r.data):[r.data.brand,r.data.model,r.data.year].filter(Boolean).join(' · ')}</div></div></a>{fav(r)}</article>)}</div>:
 <div className="panel empty">{slug==='satilik-arsa'?<Terrain/>:<Search size={30} color="#12864f"/>}<h2>{t('Bu seçim için ilan yok','No listings for this selection')}</h2><button onClick={()=>filters({})}>{t('Filtreleri temizle','Clear filters')}</button></div>}</>}
 </>}
 </section>
}
function Terrain(){return <svg viewBox="0 0 280 130" width="260" aria-hidden="true">
 <circle cx="189" cy="36" r="25" fill="#ffe0bb"/>
 <path d="M5 91 Q68 18 143 72 Q198 28 275 89 Z" fill="#d7eee3"/>
 <path d="M4 95 Q60 58 143 82 Q213 57 276 92 L142 119Z" fill="#a1debc"/>
 <path d="M51 88 L130 61 224 88 146 117Z" fill="#eaf8f0" stroke="#12864f" strokeWidth="2" strokeDasharray="5 3"/>
 <path d="M67 88L130 68 206 88 146 109Z" fill="#67cf92"/>
 <g fill="#12864f">{[36,235,249].map((x,i)=><path key={x} transform={'translate('+x+' '+(i===2?10:0)+')'} d="M0 83v-9q-16 1 0-33 16 34 2 33v9Z"/>)}</g>
 <ellipse cx="138" cy="86" rx="14" ry="4" fill="#12864f" opacity=".3"/>
 <path d="M138 84C126 66 113 52 113 37a25 25 0 1 1 50 0c0 15-13 29-25 47" fill="#12864f" stroke="white" strokeWidth="3"/><circle cx="138" cy="37" r="9" fill="white"/>
 </svg>}
