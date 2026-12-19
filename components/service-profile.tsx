import {useState} from 'react'

type Service = {title:string;sector:string}
type Pair = [string,string]
const guides:[RegExp,Pair,Pair][] = [
 [/temiz|yıkama|ütü|clean/i,['Alan, oda sayısı, yüzeyler','Area, rooms and surfaces'],['Yüzey türleri ve ekipman','Surfaces and equipment']],
 [/nakli|taşı|kurye|şoför|kargo|transport/i,['Güzergâh, yük, kat ve asansör','Route, load, floor and lift'],['Araç tipi, kapasite ve bölgeler','Vehicle, capacity and areas']],
 [/öğret|ders|eğitim|eğitmen|özel kurs|teacher/i,['Konu, seviye ve ders sıklığı','Subject, level and frequency'],['Branş, seviyeler ve ders süresi','Subject, levels and lesson length']],
 [/yazılım|web|seo|tasarım|grafik|dijital|software|design/i,['Platform, teslim edilecek dosyalar ve süre','Platform, deliverables and timeline'],['Teknolojiler, portföy ve revizyonlar','Tools, portfolio and revisions']],
 [/sağlık|bakım|hasta|hemşire|doktor|hekim|bakıcı|psikolog|serum/i,['Destek türü ve saatler, sağlık bilgisi vermeyin','Support and hours, omit medical data'],['Yetkinlik alanı ve çalışma saatleri','Qualifications and hours']],
 [/foto|video|düğün|etkinlik|müzik|organizasyon|aşçı|pasta/i,['Etkinlik türü, kişi sayısı ve süre','Event type, guests and duration'],['Ekip, kapasite ve paket içeriği','Team, capacity and packages']],
 [/otomotiv|araç|oto |telefon|bilgisayar|beyaz eşya|klima|komb[iİ]|teknik/i,['Marka, model ve arıza belirtisi','Make, model and symptoms'],['Desteklenen modeller ve servis kapsamı','Supported models and repairs']],
 [/boya|tadilat|inşaat|mimar|dekor|parke|mobilya|marangoz/i,['Ölçüler, mevcut durum ve malzeme','Dimensions, condition and materials'],['Malzemeler, uygulamalar ve keşif','Materials, finishes and site visits']],
 [/elektrik|tesisat|tamir|montaj|usta|kaynak/i,['Arıza, iş adedi ve gerekli parçalar','Issue, quantity and parts'],['Kurulum, onarım ve servis bölgesi','Installation, repairs and coverage']],
 [/kuaför|makyaj|güzellik|berber/i,['İşlem, kişi sayısı ve saat','Treatment, people and time'],['Uygulamalar ve randevu saatleri','Treatments and appointment hours']],
 [/tercü|editör|yazar|çeviri/i,['Dil, konu ve kelime sayısı','Language, topic and word count'],['Diller, uzmanlık ve teslim süresi','Languages, specialty and turnaround']],
 [/danış|hukuk|muhasebe|emlak|finans/i,['Konu, kapsam ve beklenen sonuç','Topic, scope and expected result'],['Uzmanlık, sektörler ve görüşme şekli','Expertise, industries and consultation format']],
 [/.*/,['Yapılacak iş, miktar ve beklenti','Task, quantity and expectations'],['Uzmanlık, sunduğunuz iş ve sınırları','Specialty, services and exclusions']]
]

export function ServiceDetails({en,job,value,change,provider=false}:{
 en:boolean;job:string;value:string;change:(text:string)=>void;provider?:boolean
}){

 const [,buyerHint,providerHint]=guides.find(([pattern])=>pattern.test(job.toLocaleLowerCase('tr')))!
 const [trHint,enHint]=provider?providerHint:buyerHint
 const hint=en?enHint:trHint
 const options=provider?['Yerinde','Uzaktan','İş yerimde']:['Yerinde','Uzaktan','Fark etmez']
 const english=provider?['On site','Remote','At my workplace']:['On site','Remote','Either']
 return <div className="space-y-2 text-[#101828]">
  <label className="block font-bold">{provider?(en?'Professional profile':'Mesleki tanıtım'):(en?'What do you need?':'Nasıl bir hizmet gerekiyor?')}
   <span className="block text-sm font-normal text-[#475467]">{hint}</span>
   <textarea maxLength={2000} className="mt-2 w-full min-h-28 rounded-2xl bg-[#F1F3F5] p-3 font-normal" value={value||''} onChange={e=>change(e.target.value)}/>
  </label>
  <p className="text-xs">{en?'Add work format to description':'Açıklamaya çalışma şekli ekle'}</p>
  <div className="flex flex-wrap gap-2">{(en?english:options).map(v=>{
   const lines=(value||'').split('\n')
   if([...options,...english].includes(lines[lines.length-1]))lines.pop()
   const prev=lines.join('\n')
   const next=prev+(prev&&!prev.endsWith('\n')?'\n':'')+v
   return <button type="button" key={v} disabled={next.length>2000} onClick={()=>change(next)} className="rounded-full border px-3 py-2 text-sm text-emerald-800">{v}</button>
  })}</div>
 </div>
}

export function ProfessionFields({profile,update,services,en}:{
 profile:{profession:string;about:string};update:(key:'profession'|'about',value:string)=>void;services:Service[];en:boolean
}){
 const [open,setOpen]=useState(false)
 const q=(profile.profession||'').trim().toLocaleLowerCase('tr')
 const matches=services.filter(s=>(s.title+' '+s.sector).toLocaleLowerCase('tr').includes(q)).slice(0,8)
 return <>
  <label className="block font-bold text-[#101828]">{en?'Profession or specialty':'Meslek veya uzmanlık'}
   <input className="mt-2 w-full rounded-2xl bg-[#F1F3F5] p-3 font-normal" maxLength={160} value={profile.profession||''} onFocus={()=>setOpen(true)} onChange={e=>{update('profession',e.target.value);setOpen(true)}}/>
  </label>
  {open&&<div className="max-h-44 overflow-auto text-sm text-[#101828]">
   <button type="button" className="p-2 text-emerald-800" onClick={()=>setOpen(false)}>{en?'Keep my entry':'Yazdığımı kullan'}</button>
   {matches.map(s=><button type="button" className="block w-full border-t p-2 text-left" key={s.sector+s.title} onClick={()=>{update('profession',s.title);setOpen(false)}}>{s.title} · {s.sector}</button>)}
  </div>}
  <ServiceDetails provider job={q} en={en} value={profile.about} change={v=>update('about',v)}/>
 </>
}
