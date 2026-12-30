'use client'
import {Discover,actionMatch} from './discover'
import {matches as matchesHome,serviceMatch,categoryWords} from '../lib/home-search'

import Drafts from './drafts'
import Credit from './credit'
import {Contact,Phone} from './contact'
import {Picker,Gallery,queuePhotos,upload,type Batch} from './photos'
import {Report,Reputation,JobStatus} from './trust'
import Conversation,{Message} from './conversation'
import {serviceNames} from './services-en'
import {Regions,regionName,everywhere,type Region} from './regions'
import {Specs,Details} from './specs'
import {pack,matchesSpec,type Values} from '../lib/specs'
import Alerts from './alerts'
import {useState,useEffect} from 'react'
import {ClipboardList,ChevronRight,Search, Briefcase, Map, Building2, Home, Car, Laptop, LayoutGrid, MessagesSquare} from 'lucide-react'

const categoriesFor=(en:boolean)=>[
 ['buyer',en?'Request a service':'Hizmet Al',Search],['provider',en?'Offer services':'Hizmet Ver',Briefcase],
 ['land',en?'Land for sale':'Satılık Arsa',Map],['sale',en?'Homes for sale':'Satılık Daire',Building2],['rent',en?'Homes for rent':'Kiralık Daire',Home],
 ['vehicle',en?'Vehicles':'Araç Alım Satım',Car],['electronics',en?'Tech and electronics':'Teknoloji ve Elektronik',Laptop],
 ['all',en?'All listings':'Tüm İlanlar',LayoutGrid],['threads',en?'Messages':'Mesajlar',MessagesSquare]
] as const
type Row=Region & {phone?:string,has_photos?:boolean,score:{count:number,average:number|null},service:boolean,confirmed:boolean,peer_confirmed:boolean,rated:number|null,exchange_terms?:string,id:string,title:string,mine:boolean,price:string,category:string,description:string,location:string,accepted:boolean,closed:boolean}
type Board={mailReady:boolean,charge:boolean,quoteFree:number,quoteCredit:boolean,free:number,credit:boolean,requests:Row[],offers:Row[],threads:Row[],listings:Row[]}
const input='w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900'
const button='rounded-xl bg-emerald-800 text-white px-4 py-3 font-semibold disabled:opacity-50'
const card='rounded-2xl border border-slate-200 bg-white p-4 space-y-3 break-words'
export default function Market({filterHome,setFilterHome,panelRequest,branch,menu,locked,back,services,token,logout,en,page:screen,open}:{filterHome:string,setFilterHome:(value:string)=>void,panelRequest:number,branch:string,menu:boolean,locked:boolean,back:()=>void,page:string,open:(key:string)=>void,en:boolean,services:string[],token:string,logout:()=>void}){
 useEffect(()=>{if(panelRequest){
  const item=panelRequest%10
  navigate(item===1?'panel':item===5?'threads':'activity')
  if(item===2)setTab('provider')
  if(item===3)setTab('buyer')
 }},[panelRequest])
 const personal=screen==='activity'||screen==='panel'
 const [version,resetContact]=useState(0)
 const [tab,setTab]=useState('all')
 const page=personal?tab:screen
 const tabs=[['all',en?'My listings':'İlanlarım'],['buyer',en?'My requests':'Taleplerim'],['provider',en?'My quotes':'Tekliflerim']]
 const categories=categoriesFor(en)
 const hints=en?['Find a professional. Post a request and compare quotes.','Create your profile, find jobs and send quotes in the Pi marketplace.','Location, zoning and parcel details','Rooms, floor and area','Monthly rent and furnishings','Make, model and mileage','Phones, computers and accessories','Browse every category','Your conversations']:['Usta, uzman veya çalışan bul. Talep oluştur, teklifleri karşılaştır.','Profilini oluştur, işlere teklif ver, Pi destekli pazarda görünür ol.','Konum, imar ve parsel bilgileri','Oda sayısı, kat ve metrekare','Aylık kira ve eşya durumu','Marka, model ve kilometre','Telefon, bilgisayar ve aksesuar','Tüm kategorilerde ara','Görüşmelerini aç']

 const lang=en?'en':'tr'
 const [area,setArea]=useState<Region>(everywhere)
 const [place,setPlace]=useState<Region>({...everywhere,mode:'local'})
 const [applied,apply]=useState<Region>(everywhere)
 const areaText=(r:Region)=>r.mode==='remote'?(en?'Remote · Worldwide':'Uzaktan · Dünya çapında'):[r.city,regionName(r.country,lang)].filter(Boolean).join(', ')
 const [swapOnly,swapFilter]=useState(false)

 const [board,set]=useState<Board>()
 const [busy,wait]=useState(false)
 const [note,say]=useState('')
 const [thread,select]=useState('')
 const [messages,show]=useState<Message[]>([])
 const [spec,setSpec]=useState<Values>({})
 useEffect(()=>setSpec({}),[page])
 const [search,filter]=useState('')
 const [pending,resume]=useState<Batch|null>(null)
 const [remaining,progress]=useState(0)
 async function retryUpload(){
  if(!pending)return
  wait(true)
  try{resume(await upload(token,pending,progress))}finally{progress(0);wait(false)}
 }
 const [images,setImages]=useState<string[]>([])
 const [processing,processPhoto]=useState(false)
 const [service,choose]=useState('')
 function navigate(key:string,selected=''){
  setFilterHome('')
  setImages([]);setTab(key==='panel'?'jobs':'all');choose(selected)
  select('');show([]);say('')
  if(!key){open('');return}
  open(key);swapFilter(false);set(undefined);filter('');setArea(everywhere);apply(everywhere);setPlace({...everywhere,mode:'local'});run('browse',{},everywhere,key)
 }
 async function run(action:string,fields:Record<string,string|string[]>={},scope=applied,section=personal?(page==='jobs'?'panel':'activity'):page,swap=swapOnly){
  if(busy)return false
  wait(true);say('')
  try{
   const files=action==='publish'?queuePhotos(images.slice(1)):[]
   const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({...fields,action,filters:{...scope,mine:section==='panel'||section==='activity'?'yes':'',branch:section==='panel'?branch:'',swap:swap&&section===page?'yes':'',category:['land','rent','sale','vehicle','electronics'].includes(section)?section:''}})})
   if(r.status===401){logout();return false}
   if(!r.ok){
    if(r.status===422){say(en?'Upload your certificate in My profile first.':'Önce Profilim bölümüne mesleki belgeni yükle.');return false}
    if(r.status===402){say(en?'No credit available. Refresh to check.':'Kullanılabilir hak yok. Sayfayı yenile.');return false}
    if(action==='report'){
     say(r.status===409?(en?'You already have an open report.':'Bu konuda açık bir şikâyetin var.'):(en?'Report not confirmed. Check your input.':'Şikâyet kaydı doğrulanamadı. Bilgileri kontrol et.'))
     return false
    }
    say(r.status===403?(en?'Action unavailable. Save your profession before quoting.':'Bu işlem için yetkin yok. Teklif için mesleğini profiline kaydet.'):r.status===409?(en?'This may already be done. Refresh.':'İşlem zaten yapılmış olabilir. Yenile.'):r.status===400?(en?'Check all fields and the Pi amount.':'Alanları ve Pi tutarını kontrol et.'):(en?'Unable to confirm. Refresh before retrying.':'İşlem doğrulanamadı. Tekrar göndermeden önce yenile.'))
    return false
   }
   const data=await r.json()
   if(files.length){
    try{resume(await upload(token,{id:data.published_id,files},progress))}
    finally{progress(0)}
   }
   if(action==='chat'){
    show(data);select(String(fields.id))
    if(!fields.content){
     const refresh=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'browse'})})
     if(refresh.status===401){logout();return false}
     if(refresh.ok)set(await refresh.json())
     else say(en?'Refresh to check job status.':'İş durumunu kontrol etmek için yenile.')
    }
   }
   else {set(data);apply(scope)}
   if(action==='contact'||action==='swap'){swapFilter(false);open('threads');say((en?'Open the listing in Messages.':'Mesajlardan ilgili ilanı aç.'))}
   if(action==='report')say(en?'Report recorded privately.':'Şikâyetin gizli olarak kaydedildi.')
   if(action==='accept')say((en?'Quote selected. Chat in Messages.':'Teklif seçildi. Mesajlardan görüşebilirsin.'))
   return true
  }catch{say((en?'Disconnected. Refresh to check.':'Bağlantı kesildi. Yenileyerek kontrol et.'));return false}
  finally{wait(false)}
 }
 function form(action:string,id=''){
  return async(e:React.FormEvent<HTMLFormElement>)=>{
   e.preventDefault()
   const el=e.currentTarget
   const values=Object.fromEntries(new FormData(el)) as Record<string,string>
   if(action==='publish'){
    pack(values)
    if(values.description.length>4000){say(en?'Description and details exceed 4000 characters.':'Açıklama ve özellikler 4000 karakteri aşıyor.');return}
   }
   if(values.unverified){say(en?'Verify email first.':'Önce e-postanı doğrula.');return}
   if(values.price)values.price=values.price.replace(',','.')
   if(action==='request'||action==='publish'){
    if(place.mode!=='remote'&&(!place.country||!place.city.trim())){say(en?'Enter a country and city.':'Ülke ve şehir gir.');return}
    Object.assign(values,place,{city:place.city.trim()})
    if(action==='publish')values.location=place.city.trim()
   }
   if(action==='request')values.title=values.service+' · '+values.title
   const posting=action==='publish'||action==='request'
   if(await run(action,{...values,...(action==='publish'?{images:images.slice(0,1)}:{}),...(id?{id}:{})},posting?everywhere:applied)){
    el.reset()
    if(posting){resetContact(v=>v+1);setImages([]);choose('');setArea(everywhere);filter('');say(en?'Published':'Yayımlandı')}
   }
  }
 }
 function localTitle(title:string){
   const [key,...detail]=title.split(' · ')
   return en&&detail.length&&Object.prototype.hasOwnProperty.call(serviceNames,key)?[serviceNames[key],...detail].join(' · '):title
 }
 const price=<input className={input} name="price" required inputMode="decimal" placeholder={(en?'Amount (Pi)':'Tutar (Pi)')} aria-label={(en?'Pi amount':'Pi tutarı')}/>
 const listings=board?.listings.filter(l=>(!personal||l.mine)&&(page==='all'||l.category===page)&&matchesSpec(l,search,page==='all'?{}:spec))
 const current=board?.threads.find(t=>t.id===thread)
 const buyer=page==='buyer'
 const labelFor=(key:string)=>en?serviceNames[key]||key:key
 const normalize=(value:string)=>value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
 const matches=(value:string)=>normalize(value).includes(normalize(search))
 const results=!page&&filterHome.trim()?services.filter(key=>serviceMatch(key,serviceNames[key]||'',filterHome)):[]
 const visibleCategories=categories.slice(2).filter(([key,label],i)=>matchesHome([label,hints[i+2],categoryWords[key]].join(' '),filterHome))
 const hasActions=[0,1].some(i=>actionMatch(i,en,filterHome))
 const options=services.filter(key=>serviceMatch(key,serviceNames[key]||'',search))
 const requests=board?.requests.filter(r=>r.mine===buyer&&(buyer||(
   service?r.title.startsWith(service+' · '):matches(r.title)||matches(localTitle(r.title))
 )))||[]
 const shortcuts=[
  ['panel',en?'Professional dashboard':'Profesyonel panelim',Briefcase,branch?labelFor(branch):(en?'Choose a specialty in My profile':'Profilimden branş seç'),'bg-emerald-50 text-emerald-800'],
  ['',en?'Home':'Ana sayfa',Home,en?'Explore all categories':'Kategorileri keşfet','bg-teal-50 text-teal-800'],
  ['buyer',categories[0][1],Search,hints[0],'bg-amber-50 text-amber-800'],
  ['provider',categories[1][1],Briefcase,hints[1],'bg-emerald-50 text-emerald-800'],
  ['all',categories[7][1],LayoutGrid,hints[7],'bg-indigo-50 text-indigo-700'],
  ['activity',en?'My activity':'İşlemlerim',ClipboardList,en?'Listings, requests and quotes':'İlanlarım, taleplerim ve tekliflerim','bg-violet-50 text-violet-800'],
  ['threads',categories[8][1],MessagesSquare,hints[8],'bg-sky-50 text-sky-700']
 ] as const
 return <>
 <Alerts en={en} token={token} disabled={busy||locked||processing} visit={async n=>{
   const chat=n.kind==='message'
   const section=chat?'threads':'activity'
   select('');show([]);setTab('buyer');choose('');setFilterHome('');filter('');setSpec({});setArea(everywhere);apply(everywhere);swapFilter(false)
   open(section)
   const ok=chat?await run('chat',{id:n.id},everywhere,section,false):await run('browse',{},everywhere,section,false)
   if(ok&&!chat)requestAnimationFrame(()=>document.getElementById('quote-'+n.id)?.scrollIntoView({block:'center'}))
   return !!ok
 }}/>
 {menu&&<nav aria-label={en?'Shortcuts':'Kısayollar'} className="wp-dark wanted-slide p-3 shadow-sm"><h2 className="wp-heading">{en?'SHORTCUTS':'KISAYOLLAR'}</h2>
 {shortcuts.map(([key,title,Icon,hint,color])=><button type="button" key={key} disabled={busy||locked||processing} onClick={()=>navigate(key)}
 className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors active:bg-emerald-50 disabled:opacity-50">
 <span className={'rounded-2xl p-3 '+color}><Icon size={21}/></span>
 <span className="flex-1"><strong className="block">{title}</strong><span className="text-sm text-slate-600">{hint}</span></span>
 <ChevronRight size={18} className="text-emerald-800"/>
 </button>)}
 </nav>}
 <div hidden={menu}><fieldset key={page} disabled={busy} className="wanted-slide mt-5 space-y-3 text-left min-w-0">
 {remaining>0&&<p role="status">{en?'Photos remaining':'Kalan fotoğraf'} · {remaining}</p>}
 {pending&&!busy&&<div role="alert">{en?'Listing published. Upload interrupted.':'İlan yayımlandı. Yükleme durdu.'} <button className={button} onClick={retryUpload}>{en?'Resume':'Devam et'} ({pending.files.length})</button> <button onClick={()=>resume(null)}>{en?'Cancel remaining':'Kalanları iptal et'}</button></div>}
 {!page?<>
 <Discover en={en} query={filterHome} change={setFilterHome} go={navigate} results={results} labelFor={labelFor}/>
 {visibleCategories.length>0&&<>
 <h2 className="font-bold">{en?'Categories':'Kategoriler'}</h2>
 <div className="wp-grid">
 {visibleCategories.map(([key,label,Icon])=><button type="button" key={key} onClick={()=>navigate(key)}><Icon size={24}/>{label}</button>)}
 </div></>}
 {!results.length&&!visibleCategories.length&&!hasActions&&<p role="status">{en?'No matches':'Eşleşme bulunamadı'} · <button type="button" className="underline" onClick={()=>setFilterHome('')}>{en?'Clear search':'Aramayı temizle'}</button></p>}
 </>:<>
 <div className="flex justify-between"><button onClick={back}>{(en?'← Home':'← Ana sayfa')}</button><button onClick={()=>thread?run('chat',{id:thread}):run('browse')}>{(en?'Refresh':'Yenile')}</button></div>
 <h2 className="text-xl font-bold">{screen==='panel'?(en?'My dashboard':'Panelim'):personal?(en?'My activity':'İşlemlerim'):categories.find(c=>c[0]===page)?.[1]}</h2>
 {personal&&<nav className="flex flex-wrap gap-1">{(screen==='panel'?[[ 'jobs',en?'Matching jobs':'Branşımdaki işler'],...tabs]:tabs).map(([key,title])=><button className="rounded-xl bg-white px-2 py-3 text-sm font-semibold aria-pressed:bg-emerald-800 aria-pressed:text-white" key={key} aria-pressed={tab===key} onClick={()=>{setTab(key);filter('');say('');if(screen==='panel')void run('browse',{},everywhere,key==='jobs'?'panel':'activity')}}>{title}</button>)}</nav>}
 {!personal&&categories.slice(2,8).some(([key])=>page===key)&&<nav className="flex gap-2 overflow-x-auto pb-2" aria-label={en?'Categories':'Kategoriler'}>
 {categories.slice(2,8).map(([key,label])=><button key={key} disabled={processing||page===key} aria-current={page===key?'page':undefined} className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold disabled:border-emerald-700 disabled:bg-emerald-50 disabled:text-emerald-800" onClick={()=>navigate(key)}>{label}</button>)}
 </nav>}
 {busy&&<p>{(en?'Working…':'İşleniyor…')}</p>}{note&&<p role="status">{note}</p>}
 {board&&!personal&&page!=='threads'&&page!=='buyer'&&<details className={card}><summary className="cursor-pointer font-semibold text-emerald-800">{en?'Filters':'Filtreler'}</summary>
 <Regions lang={lang} value={area} change={setArea} goods={page!=='provider'}/>
 {page!=='provider'&&<label className="flex gap-2"><input type="checkbox" checked={swapOnly} onChange={e=>swapFilter(e.target.checked)}/>{en?'Open to swaps only':'Sadece takasa açık ilanlar'}</label>}
 <button className={button} onClick={()=>run('browse',{},area)}>{en?'Apply filters':'Filtrele'}</button>
 <button className="ml-3" onClick={()=>{setArea(everywhere);filter('');swapFilter(false);run('browse',{},everywhere,page,false)}}>{en?'Reset':'Temizle'}</button>
 <p className="text-sm">{areaText(applied)||(applied.mode==='local'?(en?'Local':'Yerel'):(en?'All regions':'Tüm bölgeler'))}</p>
 </details>}
 {board&&(page==='jobs'||page==='provider')&&<Credit quote en={en} token={token} left={board.quoteFree} credit={board.quoteCredit} enabled={board.charge} refresh={()=>void run('browse')}/>}
 {board&&(page==='threads'?thread?<>
 <button onClick={()=>select('')}>{(en?'← Conversations':'← Görüşmeler')}</button>
 <h3>{board.threads.find(t=>t.id===thread)?.title}</h3>
 {current&&<JobStatus key={thread} item={current} en={en} run={run}/>}
 <Conversation key={thread} messages={messages} en={en} send={(content,lang)=>run("chat",{id:thread,content,lang})}/>
 </>:board.threads.length?board.threads.map(t=><button className={card+' w-full'} key={t.id} onClick={()=>run('chat',{id:t.id})}>{localTitle(t.title)} ›</button>):<p>{(en?'No conversations yet.':'Henüz görüşmen yok.')}</p>
 :page==='jobs'?<div className="space-y-3">
 <strong>{branch?labelFor(branch):(en?'Choose a specialty in My profile and save.':'Menüden Profilim bölümüne girip branşını kaydet.')}</strong>
 {branch&&!board.requests.some(r=>!r.mine&&r.title.startsWith(branch+' · '))&&<p>{en?'No matching jobs yet.':'Henüz uygun iş yok.'}</p>}
 {branch&&board.requests.filter(r=>!r.mine&&r.title.startsWith(branch+' · ')).map(r=><article key={r.id} className={card}><strong>{localTitle(r.title)}</strong><p>{areaText(r)}</p><form onSubmit={form('offer',r.id)}>{price}<button disabled={!board.quoteFree&&!board.quoteCredit} className={button}>{en?'Send quote':'Teklif ver'}</button></form></article>)}
 </div>:buyer||page==='provider'?<>
 {!personal&&<div className={card}>
 {service?<div className="flex items-center justify-between gap-2"><strong>{labelFor(service)}</strong><button className="text-emerald-800 underline" onClick={()=>choose('')}>{en?'Change':'Değiştir'}</button></div>:<>
 <input type="search" className={input} value={search} onChange={e=>filter(e.target.value)} placeholder={en?'Search services or professions':'Hizmet veya meslek ara'} aria-label={en?'Search services':'Hizmet ara'}/>
 <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
 {options.map(key=><button key={key} className="flex w-full items-center gap-3 py-3 text-left font-semibold" onClick={()=>{choose(key);filter('')}}>
 <span className="rounded-xl bg-emerald-50 p-2 text-emerald-800">{buyer?<Search size={18}/>:<Briefcase size={18}/>}</span>{labelFor(key)}<span className="ml-auto">›</span></button>)}
 {!options.length&&<p>{en?'No matching services':'Eşleşen hizmet yok'}</p>}
 </div></>}
 </div>}
 {!personal&&(buyer?service&&<form className={card} onSubmit={form('request')}>
 <Regions lang={lang} value={place} change={setPlace} posting/>
 {board.mailReady&&<Contact key={version} token={token} goods={false} country={place.country} en={en}/>}
 <input type="hidden" name="service" value={service}/>
 <input className={input} name="title" required maxLength={60} placeholder={(en?'Describe your needs':'İhtiyacını açıkla')}/>
 <small>{(en?'Visible to members. Omit contact details.':'Talep üyelere görünür. İletişim bilgisi ekleme.')}</small>
 <button className={button}>{(en?'Post request':'Talep oluştur')}</button></form>:<p>{(en?'Save your profession before quoting.':'Teklif için mesleğini profiline kaydet.')}</p>)}
 {(!personal||buyer)&&<>
 <h3 className="font-bold">{buyer?(en?'My open requests':'Açık taleplerim'):(en?'Open requests':'Açık talep pazarı')}</h3>
 {!requests.length&&<p>{(en?'No open requests.':'Açık talep yok.')}</p>}
 {requests.map(r=><article key={r.id} className={card}><p className="text-emerald-800 font-semibold">{areaText(r)}</p>{localTitle(r.title)}{!buyer&&<><Reputation item={r} en={en}/><Report item={r} kind="request" run={run} en={en}/></>}
 {!buyer&&<form onSubmit={form('offer',r.id)}>{price}<button disabled={!board.quoteFree&&!board.quoteCredit} className={button}>{(en?'Send quote':'Teklif ver')}</button></form>}</article>)}
 </>}
 {personal&&!board.offers.some(o=>page==='provider'||o.mine===buyer)&&<p>{en?'No quotes yet.':'Henüz teklif yok.'}</p>}
 <h3 className="font-bold">{personal&&page==='provider'?(en?'My quotes':'Tekliflerim'):buyer?(en?'Received quotes':'Gelen teklifler'):(en?'My quotes':'Tekliflerim')}</h3>
 {board.offers.filter(o=>personal&&page==='provider'||o.mine===buyer).map(o=><article id={'quote-'+o.id} key={o.id} className={card}>{personal&&page==='provider'&&<strong>{o.mine?(en?'Received':'Gelen teklif'):(en?'Sent':'Gönderilen teklif')}</strong>}<p>{localTitle(o.title)} · {o.price} Pi</p><Reputation item={o} en={en}/><Phone value={o.phone} en={en}/><Report item={o} kind="offer" run={run} en={en}/>
 {o.accepted?<button type="button" className={button} onClick={()=>navigate('threads')}>{en?'Selected · Open messages':'Seçildi · Mesajları aç'} →</button>:o.closed?(en?'Request closed':'Talep kapandı'):o.mine?<button className={button} onClick={()=>run('accept',{id:o.id})}>{(en?'Select quote and start chat':'Teklifi seç ve sohbet başlat')}</button>:(en?'Awaiting reply':'Yanıt bekliyor')}</article>)}
 </>:<>
 <input className={input} value={search} onChange={e=>filter(e.target.value)} placeholder={(en?'Search title or location':'Başlık veya konum ara')}/>
 {page!=='all'&&<Specs key={page} page={page} en={en} filters={spec} change={setSpec}/>}
 <Credit en={en} token={token} left={board.free} credit={board.credit} enabled={board.charge} refresh={()=>void run('browse')}/>
 {page!=='all'&&(board.free>0||board.credit)&&<details className={card}><summary>{(en?'+ Post listing':'+ İlan ver')}</summary><form className="space-y-2" onSubmit={form('publish')}>
 <input type="hidden" name="category" value={page}/>
 <input name="title" className={input} minLength={3} maxLength={120} required placeholder={(en?'Title':'Başlık')}/>
 <Regions lang={lang} value={place} change={setPlace} posting goods/>
 {board.mailReady&&<Contact key={version} token={token} goods country={place.country} en={en}/>}
 <label className="block">{en?'Swap for (optional)':'Takas karşılığı (isteğe bağlı)'}
 <input className={input} name="exchange" maxLength={300} placeholder={en?'Item or service, delivery area':'Ürün veya hizmet, teslim bölgesi'}/></label>
 <Picker en={en} images={images} change={setImages} onBusy={processPhoto}/>
 <Specs key={page+version} page={page} en={en}/>
 <textarea name="description" className={input} required maxLength={4000} placeholder={(en?'Description':'Açıklama')}/><Drafts category={page} en={en}/>{price}
 <p>{(en?'Visible to members. Omit private details.':'Üyelere görünür. Kişisel bilgi ekleme.')}</p><button disabled={processing||!!pending} className={button}>{(en?'Publish listing':'İlanı yayımla')}</button></form></details>}
 {!listings?.length&&<p>{(en?'No matching listings.':'Eşleşen ilan yok.')}</p>}
 {listings?.map(l=><article className={card} key={l.id}>{(l.has_photos||l.mine)&&<Gallery id={l.id} title={l.title} en={en} mine={l.mine} has={!!l.has_photos} token={token} refresh={()=>{void run('browse')}}/>}<strong>{l.title} · {l.price} Pi</strong><p>{areaText(l)||l.location}</p><Details category={l.category} description={l.description} en={en}/><Phone value={l.phone} en={en}/>{!l.mine&&<><Reputation item={l} en={en}/><Report item={l} kind="listing" run={run} en={en}/></>}
 {l.exchange_terms&&<section className="bg-emerald-50 rounded-xl p-3 space-y-2">
 <strong>{en?'Open to swaps':'Takasa açık'}</strong>
 <p dir="auto">{l.exchange_terms}</p>
 {!l.mine&&<details><summary>{en?'Propose a swap':'Takas öner'}</summary>
 <form onSubmit={form('swap',l.id)} className="space-y-2">
 <p className="text-xs">{en?'Discuss shipping and customs before agreeing. This sends a private message only.':'Anlaşmadan önce kargo ve gümrük koşullarını konuşun. Öneri yalnızca özel mesaj olarak gönderilir.'}</p>
 <textarea name="proposal" className={input} required maxLength={1000} placeholder={en?'Your offer and shipping country':'Teklifin ve gönderim ülkesi'}/><Drafts category="swap" en={en}/>
 <button className={button}>{en?'Send proposal':'Öneriyi gönder'}</button>
 </form></details>}
 </section>}<button className={button} onClick={()=>{if(l.mine&&l.has_photos&&!window.confirm(en?'Close this listing and remove its photos?':'İlan kapatılacak ve fotoğrafları silinecek. Devam edilsin mi?'))return;void run(l.mine?'close':'contact',{id:l.id})}}>{l.mine?(en?'Close listing':'İlanı kapat'):(en?'Message seller':'Mesaj yaz')}</button></article>)}
 </>)}
 </>}
 </fieldset></div></>
}
