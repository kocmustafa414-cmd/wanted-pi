import {serviceNames} from './services-en'
import {useState} from 'react'
type Fields=Record<string,string>
const groups:[RegExp,string,string,string,string][]=[
 [/bahçıvan/,'Bahçe ve bitki türleri','Garden and plant types','Bakım sıklığı ve ekipman','Maintenance frequency and tools'],
 [/havuz/,'Havuz tipleri ve hacmi','Pool types and volume','Bakım sıklığı ve ekipman','Maintenance schedule and equipment'],
 [/madenci/,'Saha ve görev türü','Site and job type','Ekipman ve vardiya','Equipment and shifts'],
 [/güvenlik/,'Görev alanları','Site types','Vardiya uygunluğu','Shift availability'],
 [/pet kuaför/,'Hayvan türleri ve boyutları','Animal types and sizes','Bakım ve tıraş hizmetleri','Grooming services'],
 [/evde serum/,'Klinik deneyim','Clinical experience','Hizmet ortamı','Care setting'],
 [/veteriner/i,'Hayvan türleri','Animal species','Klinik veya yerinde hizmet','Clinic or mobile visits'],
 [/hasta|bakıcı|bakımı|refakat|oyun ablası|evde hemşire/i,'Bakım ve destek alanları','Types of care','Vardiya ve yatılı çalışma','Shifts and live-in availability'],
 [/doktor|diş hekimi|psikolog|diyetisyen|fizyoter|paramedik|laborant|ambulans|serum/i,'Branş ve uzmanlık alanı','Clinical specialty','Muayene veya hizmet biçimi','Consultation or service format'],
 [/tesisat|kombi|elektrikçi|çilingir|klima|asansör|beyaz eşya|servisi/i,'Montaj, bakım ve onarım işleri','Installation and repairs','Acil servis ve müdahale süresi','Emergency availability and response time'],
 [/avukat|noter/i,'Hukuk ve danışmanlık alanları','Practice areas','Görüşme biçimi ve dilleri','Consultation format and languages'],
 [/ders|tez|eğitim|akademik/i,'Konu ve öğrenci seviyesi','Subjects and levels','Ders biçimi ve süresi','Lesson format and duration'],
 [/nakli|taşıma|kurye|lojistik|şoför|vale|depo|paketleme/i,'Araç, ekipman ve kapasite','Vehicle, equipment and capacity','Rotalar ve hizmet mesafesi','Routes and service radius'],
 [/temiz|yıkama|ilaçlama|yardımcı|ütü/i,'Mekân ve temizlik türü','Property and cleaning type','Sağladığın malzeme ve ekipman','Supplies and equipment provided'],
 [/tercüman|çevirmen|editör|redaktör|yazarı/i,'Çalıştığın diller','Working languages','Metin türü ve teslim süresi','Content type and turnaround'],
 [/yazılım|web|grafik|sosyal medya|seo|reklam|ticaret/i,'Teknoloji ve araçlar','Technologies and tools','Proje türü ve teslim süresi','Project types and turnaround'],
 [/kuaför|berber|makyaj|terzi|ayakkabı/i,'Uygulamalar ve uzmanlık','Treatments and specialties','Randevu ve yerinde hizmet','Appointments and home visits'],
 [/fotoğraf|video|düğün|organizasyon|müzisyen|^dj$|animatör|drone/i,'Etkinlik ve paket türü','Events and packages','Ekipman ve teslim kapsamı','Equipment and deliverables'],
 [/aşçı|pastacı|barista|garson/i,'Mutfak veya servis türü','Cuisine or service type','Kişi kapasitesi ve etkinlikler','Guest capacity and events'],
 [/oto |lastik/i,'Araç türleri ve markalar','Vehicle types and makes','Atölye ve yol yardımı','Workshop and roadside assistance'],
 [/emlak/i,'Gayrimenkul türü','Property type','Satış ve kiralama bölgeleri','Sales and rental areas'],
 [/mimar|mühendis|harita/i,'Proje ve uzmanlık türü','Project types and discipline','Proje aşamaları ve teslimler','Project stages and deliverables'],
 [/muhasebe|finans|banka|sigorta/i,'Danışmanlık konuları','Advisory services','Çalışılan sektörler','Industries served'],
 [/usta|tamir|boya|dekorasyon|inşaat|montaj|marangoz|mermer|vinç|operatör|kaynak|çatı|seramik|yalıtım|sıvacı|demirci|kesme|kurulu|camcı/i,'Uygulama ve malzeme türü','Work and materials','Ekipman ve keşif imkânı','Equipment and site visits'],
 [/köpek/i,'Irk ve boyut deneyimi','Breed and size experience','Gezinti süresi ve güzergâh','Walk length and route'],
 [/satış|market|kasiyer|ofis|sekreter|tezgahtar|merkezi|insan kaynakları/i,'Sektör ve görev deneyimi','Industries and responsibilities','Kullandığın sistemler','Systems used']
]
export const template=(job:string)=>groups.find(([re])=>re.test(job.toLocaleLowerCase('tr')))?.slice(1) as string[]|undefined
export function sortedJobs(services:string[],en:boolean){
 const label=(s:string)=>en?serviceNames[s]||s:s
 const collator=new Intl.Collator(en?'en':'tr',{sensitivity:'base',numeric:true})
 return [...new Set(services)].sort((a,b)=>collator.compare(label(a),label(b)))
}
export default function ProviderFields({busy,en,job,services,choose,value,change}:{busy?:(b:boolean)=>void,en:boolean,job:string,services:string[],choose:(j:string)=>void,value:Fields,change:(d:Fields)=>void}){
 const [photoError,report]=useState(false)
 const [loading,load]=useState(false)
 async function photo(file:File){
  report(false);load(true);busy?.(true)
  try{
   if(file.size>10485760||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
   const img=await createImageBitmap(file)
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')!
   const side=Math.min(img.width,img.height)
   canvas.width=canvas.height=96
   ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,96,96)
   img.close()
   for(const quality of [.8,.6,.4,.25]){
    const data=canvas.toDataURL('image/webp',quality)
    if(data.startsWith('data:image/webp;base64,')&&data.length<=3600){set('avatar',data);return}
   }
   throw Error()
  }catch{report(true)}finally{load(false);busy?.(false)}
 }
 const [query,search]=useState('')
 const label=(s:string)=>en?serviceNames[s]||s:s
 const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const matches=sortedJobs(job?[...services,job]:services,en).filter(s=>norm(s+' '+label(s)).includes(norm(query.trim())))
 const style='mt-1 block w-full min-w-0 rounded-xl border border-emerald-100 bg-white p-3 text-base text-slate-900'
 const t=(tr:string,us:string)=>en?us:tr
 const set=(key:string,v:string)=>change({...value,[key]:v})
 function input(k:string,title:string,limit=80,required=false){
  const numeric=['years','team'].includes(k)
  return <label className="block min-w-0 text-sm font-semibold">{title}{required?' *':''}<input className={style} value={value[k]||''} required={required} type={numeric?'number':k==='email'?'email':k==='phone'?'tel':'text'} min={k==='years'?0:1} max={k==='years'?80:100000} maxLength={limit} onChange={e=>set(k,e.target.value)}/></label>
 }
 const titles=template(job)||['Sunulan hizmetler','Services offered','Çalışma koşulları ve ekipman','Work arrangements and equipment']
 const firm=value.kind==='company'
 return <fieldset disabled={loading} className="min-w-0 space-y-3 text-emerald-950">
 <label className="block text-sm font-bold">{t('Uzmanlık ara','Search specialties')}<input type="search" className={style} placeholder={t('Örn. su tesisatçısı','e.g. plumber')} value={query} onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(matches.length===1){choose(matches[0]);search('')}}}}/></label>
 {query&&<div className="max-h-44 overflow-auto rounded-xl bg-white">{matches.length?matches.map(s=><button type="button" className="block w-full border-b p-3 text-left" onClick={()=>{choose(s);search('')}} key={s}>{label(s)}</button>):<p className="p-3">{t('Eşleşme yok','No matches')}</p>}</div>}
 <label className="block text-sm font-bold">{t('Uzmanlık alanım','My specialty')} · A–Z<select className={style} value={job} onChange={e=>{choose(e.target.value);search('')}}><option value="">{t('Hizmet vermiyorum','Not offering services')}</option>{sortedJobs(job?[...services,job]:services,en).map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label>
 {job&&<>
 <div className="grid grid-cols-2 gap-2">{['individual','company'].map((k,i)=><button type="button" aria-pressed={firm===!!i} key={k} onClick={()=>set('kind',k)} className={'rounded-xl border p-3 font-bold '+(firm===!!i?'bg-emerald-800 text-white':'bg-white text-emerald-900')}>{i?t('Firma','Company'):t('Bireysel','Individual')}</button>)}</div>
 {firm&&<>{input('company',t('Firma adı','Company name'),80,true)}{input('team',t('Ekip büyüklüğü','Team size'))}</>}
 <details className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
 <summary className="cursor-pointer font-bold">{t('Deneyim ve hizmetler','Experience and services')}</summary>
 {input('years',t('Deneyim (yıl)','Years of experience'))}
 {input('area',t('Hizmet bölgesi','Service area'))}
 {input('hours',t('Çalışma günleri ve saatleri','Working days and hours'))}
 <div className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-3"><strong>{label(job)}</strong>
 {input('specialty',titles[en?1:0],140)}
 {input('scope',titles[en?3:2],140)}
 </div>
 <label className="block text-sm font-semibold">{firm?t('Firmamız hakkında','About our company'):t('Hakkımda','About me')}<textarea className={style} rows={3} maxLength={400} value={value.bio||''} onChange={e=>set('bio',e.target.value)}/></label>
 {(!value.bio)&&<button type="button" className="rounded-xl bg-emerald-100 px-3 py-2 text-sm font-bold text-emerald-900" onClick={()=>{
  const name=firm?value.company?.trim():''
  const description=[
   name||'',label(job),
   value.years&&Number(value.years)>0?value.years+t(' yıl deneyim',' years of experience'):'',
   value.area?.trim(),value.specialty?.trim(),value.scope?.trim(),value.hours?.trim()
  ].filter(Boolean).join(' · ')
  set('bio',description.slice(0,400))
 }}>{t('Bilgilerimden tanıtım taslağı oluştur','Draft an introduction from my details')}</button>}
 <p className="text-xs">{t('Kimlik, hasta veya müşteri bilgisi yazma. Yıldızlı alanlar zorunludur.','Omit ID, patient and client data. Starred fields are required.')}</p>
 </details>
 <details className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
 <summary className="cursor-pointer font-bold">{t('İletişim bilgileri','Contact information')}</summary>
 <p className="text-sm">{t('İsteğe bağlı. İlanlarda paylaşılmaz.','Optional. Not shared on listings.')}</p>
 {input('phone',t('Telefon','Phone'),24)}
 {input('email',t('E-posta','Email'),150)}
 </details>
 <details className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
 <summary className="cursor-pointer font-bold">{t('Profil fotoğrafı','Profile photo')}</summary>
 {value.avatar&&<div className="flex items-center gap-3"><img alt={t('Önizleme','Preview')} src={value.avatar} width={96} height={96} className="rounded-full"/><button type="button" onClick={()=>set('avatar','')}>{t('Kaldır','Remove')}</button></div>}
 <label className="block text-sm">{t('Galeriden seç','Choose photo')} · JPEG / PNG / WebP · 10 MB
 <input className="mt-2 block w-full" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void photo(file)}}/></label>
 {loading&&<p>{t('Hazırlanıyor…','Preparing…')}</p>}
 {photoError&&<p role="alert">{t('Fotoğraf hazırlanamadı. Daha küçük bir görsel dene.','Could not process photo. Try a smaller image.')}</p>}
 </details>
 </>}
 </fieldset>
}