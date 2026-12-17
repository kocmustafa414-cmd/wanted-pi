'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {ArrowLeft,Camera,Heart,MapPin,Plus,Search,SlidersHorizontal,X,Mail,Trash2,PenLine,LandPlot,Globe2,Check} from 'lucide-react'
import {countries,normalize} from '../../lib/markets'
import PinMap from './pin-map'
import {blank,compress,currencies,deeds,empty,filterPlots,plots,zones,type Plot,type Data} from './model'
import './land.css'

export default function Land(){
 const [en,english]=useState(false)
 const t=(tr:string,eng:string)=>en?eng:tr
 const [items,set]=useState<Plot[]>([])
 const [ready,loaded]=useState(false)
 const [err,error]=useState('')
 const [busy,lock]=useState(false)
 const [f,filter]=useState(blank)
 const [expanded,expand]=useState(false)
 const [route,routeTo]=useState('')
 const [draft,edit]=useState<Plot>()
 const [photo,select]=useState(0)
 const [message,type]=useState('')
 const [mapVersion,refresh]=useState(0)
 const [coords,coord]=useState(['',''])
 const [saving,saveState]=useState(false)
 const failure=t('Tarayıcı depolamasına erişilemedi. Alanı ve izinleri kontrol edin.','Browser storage unavailable. Check space and permissions.')
 useEffect(()=>{
   try{
     const pref=normalize(JSON.parse(localStorage.getItem('wanted.markets.v1')||'{}'))
     english((localStorage.getItem('wanted.land.lang')||pref.lang)==='en')
     filter({...blank,country:pref.country,city:pref.city})
   }catch{ /* Keep defaults when preferences are unavailable. */ }
   const sync=()=>{routeTo(location.hash.slice(1));select(0);type('');window.scrollTo(0,0)}
   sync()
   window.addEventListener('hashchange',sync)
   plots().then(data=>{set(data);loaded(true)}).catch(()=>error('Yerel depolama açılamadı / Storage unavailable'))
   return ()=>window.removeEventListener('hashchange',sync)
 },[])
 const p=items.find(x=>x.id===route)
 const form=route==='form'&&draft
 const result=filterPlots(items,f)
 const num=(n:number)=>n.toLocaleString(en?'en-US':'tr-TR',{maximumFractionDigits:7})
 const money=(x:Plot)=>num(+x.price)+' '+x.currency
 const rate=(x:Plot)=>+x.area>0&&+x.price>0?num(+x.price/+x.area)+' '+x.currency+'/m²':'—'
 const name=(id:string)=>countries.find(c=>c[0]===id)?.[en?2:1]||id
 const address=(x:Plot)=>[x.hood,x.district,x.city,name(x.country)].filter(Boolean).join(' · ')
 const go=(id='')=>{error('');location.hash=id;window.scrollTo(0,0)}
 const start=(x?:Plot)=>{
   edit(x||{...empty,id:crypto.randomUUID(),created:Date.now(),country:f.country,city:f.city,photos:[],favorite:false})
   coord(x?.point?[String(x.point.lat),String(x.point.lng)]:['',''])
   go('form')
 }
 async function persist(change:Plot|string,next?:string){
   if(saving)return
   saveState(true);error('')
   try{set(await plots(change));if(next!==undefined){edit(undefined);go(next)}}
   catch{error(failure)}finally{saveState(false)}
 }
 const fav=(x:Plot)=><button type="button" className="love" aria-label={t('Favori','Favorite')} aria-pressed={x.favorite} disabled={saving} onClick={()=>persist({...x,favorite:!x.favorite})}><Heart size={19} fill={x.favorite?'currentColor':'none'}/></button>
 const opts=(a:string[][])=>a.map((v,i)=><option key={i} value={i}>{v[en?1:0]}</option>)
 const nations=countries.map(c=><option key={c[0]} value={c[0]}>{name(c[0])}</option>)
 const curr=currencies.map(c=><option key={c}>{c}</option>)
 const labels:Data={
   title:t('İlan başlığı','Listing title'),country:t('Ülke','Country'),city:t('Şehir','City'),district:t('İlçe','District'),hood:t('Mahalle','Neighborhood'),
   area:t('Arsa büyüklüğü (m²)','Land area (m²)'),price:t('Satış fiyatı','Asking price'),currency:t('Para birimi','Currency'),
   block:t('Ada no','Block number'),parcel:t('Parsel no','Parcel number'),zone:t('İmar durumu','Zoning'),deed:t('Tapu durumu','Title deed'),
   description:t('İlan açıklaması','Description'),owner:t('Ad soyad','Full name'),phone:t('Telefon','Phone'),email:t('E-posta','Email')
 }
 const input=(k:keyof Data,search=false,optional=false)=>{
   const choices=k==='country'?nations:k==='currency'?curr:k==='zone'?opts(zones):k==='deed'?opts(deeds):null
   const numeric=k==='price'||k==='area'
   const props={name:k,value:search?String(f[k as keyof typeof f]??''):draft?.[k]||'',required:!search&&!optional,
     onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>{
       const value=e.target.value
       if(search)filter({...f,[k]:value,...(k==='country'?{city:'',district:'',hood:''}:k==='currency'?{minPrice:'',maxPrice:'',minUnit:'',maxUnit:'',sort:'new'}:{})})
       else if(draft){
         if(k==='country'){coord(['','']);refresh(v=>v+1)}
         edit({...draft,[k]:value,...(k==='country'?{city:'',district:'',hood:'',point:undefined}:{})})
       }
     }}
   return <label key={k} className={['title','description'].includes(k)?'wide':''}>{labels[k]}{optional&&t(' (isteğe bağlı)',' (optional)')}
    {choices?<select {...props}><option value="">{search?t('Tümü','All'):t('Seçin','Select')}</option>{choices}</select>:
     k==='description'?<textarea {...props} rows={5} maxLength={4000}/>:
     <input {...props} type={numeric?'number':k==='email'?'email':k==='phone'?'tel':'text'} min={numeric?(k==='area'?0.01:0.0000001):undefined} max={numeric?9999999999999:undefined} step={numeric?(k==='area'?0.01:0.0000001):undefined} maxLength={k==='phone'?30:120} list={k==='city'?'landcities':undefined} pattern={k==='phone'?'[+0-9 ]{6,30}':undefined}/>}
   </label>
 }
 const range=(key:'Area'|'Price'|'Unit',title:string)=><fieldset className="wide pair"><legend>{title}</legend>
 {(['min','max'] as const).map(b=>{const k=`${b}${key}` as const;return <input key={k} aria-label={title+' '+b} placeholder={b==='min'?t('En az','Min'):t('En çok','Max')} type="number" min="0" step="any" value={f[k]} onChange={e=>filter({...f,[k]:e.target.value})}/>})}</fieldset>
 const back=t('İlanlara dön','Back to listings')
 const currencyLabel=t('Birim fiyat','Unit price')
 async function upload(files:FileList){
   if(!draft||!files.length)return
   const selected=Array.from(files)
   lock(true);error('')
   try{
     if(files.length+draft.photos.length>8)throw Error()
     const extra:string[]=[]
     for(const file of selected)extra.push(await compress(file))
     edit(old=>old&&({...old,photos:[...old.photos,...extra]}))
   }catch{error(t('En fazla 8 fotoğraf. Her biri en çok 8 MB ve JPEG, PNG veya WebP olmalı.','Up to 8 images. Each must be JPEG, PNG or WebP up to 8 MB.'))}
   finally{lock(false)}
 }
 const areaTitle=t('Satılık Arsa','Land for sale')
 const add=t('İlan ver','Add listing')
 const reset=()=>filter(blank)
 const remove=t('İlanı sil','Delete listing')
 const placeholder=<div className="picture"><LandPlot size={38}/>{t('Fotoğraf yok','No photo')}</div>
 return <section className="land" lang={en?'en':'tr'}>
 <header>{route?<button onClick={()=>go(form&&items.some(x=>x.id===form.id)?form.id:'')}><ArrowLeft size={18}/>{form?t('Vazgeç','Cancel'):back}</button>:<Link href="/"><ArrowLeft size={18}/>{t('Ana sayfa','Home')}</Link>}
 <button onClick={()=>{english(!en);try{localStorage.setItem('wanted.land.lang',en?'tr':'en')}catch{ /* Session-only language. */ }}}><Globe2 size={17}/>{en?'Türkçe':'English'}</button></header>
 <datalist id="landcities">{countries.find(c=>c[0]===(form?form.country:f.country))?.[3].map(s=><option key={s}>{s}</option>)}</datalist>
 {err&&<p className="warning" role="alert">{err}</p>}
 {!ready?<p>{!err&&t('Yükleniyor…','Loading…')}</p>:form?
 <form onSubmit={e=>{
   e.preventDefault()
   if(!form.title.trim()||!form.description.trim()||!form.city.trim()||!form.owner.trim()||!form.district.trim()||!form.hood.trim()){error(t('Boş alanları doldurun.','Fill in the blank fields.'));return}
   if(coords.some(Boolean)&&!form.point){error(t('İki koordinat da gerekli.','Both coordinates are required.'));return}
   persist({...form,title:form.title.trim()},form.id)
 }}>
 <h1>{items.some(x=>x.id===form.id)?t('İlanı düzenle','Edit listing'):add}</h1>
 <p>{t('Yalnızca bu tarayıcıya kaydedilir. İsteğe bağlı alanlar belirtilmiştir.','Saved only in this browser. Optional fields are marked.')}</p>
 <div className="panel pair"><h2 className="wide">01 · {areaTitle}</h2>
 {input('title')}{input('area')}{input('zone')}{input('block',false,true)}{input('parcel',false,true)}{input('deed')}{input('currency')}{input('price')}
 <label>{currencyLabel}<output>{rate(form)}</output></label>
 {input('description')}</div>
 <div className="panel pair"><h2 className="wide">02 · {t('Konum','Location')}</h2>
 {input('country')}{input('city')}{input('district')}{input('hood')}
 <div className="wide"><PinMap key={mapVersion} en={en} point={form.point} onPick={point=>{edit({...form,point});coord([String(point.lat),String(point.lng)])}}/></div>
 {coords.map((v,i)=><label key={i}>{i?t('Boylam','Longitude'):t('Enlem','Latitude')}<input type="number" step="any" min={i?-180:-85} max={i?180:85} value={v} onChange={e=>{
 const next=coords.slice();next[i]=e.target.value;coord(next)
 edit({...form,point:next.every(Boolean)&&Math.abs(+next[0])<=85&&Math.abs(+next[1])<=180?{lat:+next[0],lng:+next[1]}:undefined})
 }}/></label>)}
 </div>
 <div className="panel"><h2>03 · {t('Fotoğraflar','Photos')} ({form.photos.length}/8)</h2>
 <small>{t('İlk görsel kapak olur. JPEG, PNG, WebP · 8 MB / fotoğraf','First image is the cover. JPEG, PNG, WebP · 8 MB each')}</small>
 <div className="thumbs">{form.photos.map((src,i)=><div key={i}><img alt={String(i+1)} src={src}/><button type="button" aria-label={t('Fotoğrafı kaldır','Remove image')+' '+(i+1)} onClick={()=>edit({...form,photos:form.photos.filter((_,j)=>j!==i)})}><X size={17}/></button></div>)}</div>
 <label className="upload"><Camera/>{busy?t('İşleniyor…','Processing…'):t('Fotoğraf ekle','Add photos')}<input type="file" multiple disabled={busy||form.photos.length>=8} accept="image/jpeg,image/png,image/webp" onChange={e=>{if(e.target.files)upload(e.target.files);e.target.value=''}}/></label></div>
 <div className="panel pair"><h2 className="wide">04 · {t('İlan sahibi','Seller')}</h2>{input('owner')}{input('email')}{input('phone',false,true)}</div>
 <button className="primary wide" type="submit" disabled={saving||busy}><Check/>{t('İlanı yerelde kaydet','Save listing locally')}</button>
 </form>:p?
 <article className="detail">
 <div className="heading"><div><h1>{p.title}</h1><p>{address(p)}</p></div>{fav(p)}</div>
 <div className="columns"><div><div className="gallery">{p.photos.length?<img src={p.photos[photo]} alt={p.title}/>:placeholder}</div>
 <div className="thumbs">{p.photos.map((s,i)=><button key={i} aria-pressed={i===photo} onClick={()=>select(i)}><img src={s} alt={String(i+1)}/></button>)}</div>
 <div className="panel"><h2>{labels.description}</h2><p style={{whiteSpace:'pre-wrap'}}>{p.description}</p></div>
 {p.point&&<div className="panel"><h2>{t('Konum','Location')}</h2><p>{p.point.lat}, {p.point.lng}</p><PinMap en={en} point={p.point}/></div>}</div>
 <div><div className="panel"><h2 className="amount">{money(p)}</h2><p>{rate(p)}</p>
 {(['area','zone','deed','block','parcel'] as const).map(k=><div className="fact" key={k}>{labels[k]}<strong>{k==='area'?num(+p.area):k==='zone'?zones[+p.zone][en?1:0]:k==='deed'?deeds[+p.deed][en?1:0]:p[k]||'—'}</strong></div>)}</div>
 <div className="panel"><small>{t('İlan sahibi','Seller')}</small><h2>{p.owner}</h2><p>{p.email}</p>{p.phone&&<a href={'tel:'+p.phone}>{p.phone}</a>}
 <label>{t('Mesajınız','Your message')}<textarea value={message} rows={3} maxLength={600} onChange={e=>type(e.target.value)}/></label>
 <button className="primary wide" disabled={!message.trim()} onClick={()=>{location.href='mailto:'+encodeURIComponent(p.email).replace('%40','@')+'?subject='+encodeURIComponent(p.title)+'&body='+encodeURIComponent(message)}}><Mail size={17}/>{t('E-posta taslağı aç','Open email draft')}</button>
 <small>{t('Mesajı e-posta uygulamanızdan gönderin.','Send from your email app.')}</small></div>
 <div className="actions"><button onClick={()=>start(p)}><PenLine size={16}/>{t('Düzenle','Edit')}</button>
 <button className="danger" disabled={saving} onClick={()=>{if(confirm(t('Bu ilan ve fotoğrafları bu tarayıcıdan silinsin mi?','Delete this listing and its photos from this browser?')))persist(p.id,'')}}><Trash2 size={16}/>{remove}</button></div></div></div>
 </article>:route?<p>{t('İlan bu cihazda bulunamadı.','Listing unavailable on this device.')}</p>:<>
 <div className="heading"><div><h1>{areaTitle}</h1><p>{t('Yerel önizleme · Yalnızca bu tarayıcı','Local preview · This browser only')}</p></div>
 <button className="primary" onClick={()=>start()}><Plus size={19}/>{add}</button></div>
 <div className="panel tools"><div className="bar"><label className="query"><Search size={19}/><input type="search" value={f.q} aria-label={t('İlan ara','Search listings')} placeholder={t('Başlık, konum, ada veya parsel','Title, place, block or parcel')} onChange={e=>filter({...f,q:e.target.value})}/></label>
 <button aria-expanded={expanded} onClick={()=>expand(!expanded)}><SlidersHorizontal size={17}/>{t('Filtreler','Filters')}</button>
 <button aria-pressed={f.favorite} aria-label={t('Favoriler','Favorites')} onClick={()=>filter({...f,favorite:!f.favorite})}><Heart size={18} fill={f.favorite?'currentColor':'none'}/><span>{t('Favoriler','Favorites')}</span></button></div>
 {expanded&&<div className="filters pair">{input('country',true)}{input('city',true)}{input('district',true)}{input('hood',true)}{input('zone',true)}{input('deed',true)}
 {range('Area',labels.area)}{input('currency',true)}<label className="check"><input type="checkbox" checked={f.photos} onChange={e=>filter({...f,photos:e.target.checked})}/>{t('Fotoğraflı','With photos')}</label>
 {f.currency?<>{range('Price',labels.price+' · '+f.currency)}{range('Unit',currencyLabel+' · '+f.currency+'/m²')}</>:<small className="wide">{t('Fiyat aralığı ve sıralama için para birimi seçin.','Select a currency for price ranges and sorting.')}</small>}
 <button onClick={reset}>{t('Temizle','Reset')}</button><button className="primary" onClick={()=>expand(false)}>{t('Sonuçları göster','View results')} ({result.length})</button></div>}</div>
 <div className="summary"><strong aria-live="polite">{result.length} {en?(result.length===1?'listing':'listings'):'ilan'}</strong>
 {JSON.stringify(f)!==JSON.stringify(blank)&&<button onClick={reset}>{t('Sıfırla','Reset')}</button>}
 <select aria-label={t('Sırala','Sort')} value={f.sort} onChange={e=>filter({...f,sort:e.target.value})}><option value="new">{t('En yeni','Newest')}</option><option value="area">{t('En geniş','Largest')}</option>{f.currency&&<><option value="asc">{t('Fiyat artan','Lowest price')}</option><option value="desc">{t('Fiyat azalan','Highest price')}</option></>}</select></div>
 {result.length?<div className="cards">{result.map(x=><article key={x.id}><a href={'#'+x.id}>
 {x.photos.length?<img alt={x.title} src={x.photos[0]}/>:placeholder}
 <div className="body"><b className="amount">{money(x)}</b><h2>{x.title}</h2><p><MapPin size={15}/>{address(x)}</p><div className="spec">{num(+x.area)} m² · {zones[+x.zone][en?1:0]} · {rate(x)}</div></div></a>{fav(x)}</article>)}</div>:
 <div className="panel empty"><Terrain/><h2>{items.length?t('Eşleşen ilan yok','No matching listings'):t('Henüz arsa ilanı yok','No land listings yet')}</h2>
 <p>{items.length?t('Aramanızı veya filtrelerinizi değiştirin.','Try different filters or keywords.'):t('İlk ilanınızı ekleyin. Fotoğraflar ve bilgiler bu cihazda kalır.','Add your first listing. Photos and details stay on this device.')}</p>
 <button onClick={()=>items.length?reset():start()}>{items.length?<X size={17}/>:<Plus size={17}/>}{items.length?t('Filtreleri temizle','Clear filters'):t('İlk ilanı oluştur','Create first listing')}</button></div>}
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

