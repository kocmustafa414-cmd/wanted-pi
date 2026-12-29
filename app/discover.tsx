'use client'
import {useState} from 'react'
import {Play, Search, Briefcase, ArrowUpRight, X} from 'lucide-react'
import './discover.css'

export function Film({en}:{en:boolean}){
 const [mode,setMode]=useState<'preview'|'closed'|'play'>('preview')
 const [demo,selectDemo]=useState(false)
 const title=demo?(en?'Services and listings':'Hizmetler ve ilanlar'):(en?'Meet Wanted.pi':'Wanted.pi’yi keşfet')
 const youtube=demo?'https://youtube.com/shorts/PKsJLcW2Iu8':'https://youtu.be/JLx8Bta9RpQ'
 return <><div role="group" aria-label={en?'Videos':'Videolar'} className="mt-4 grid grid-cols-2 gap-2">
 {[false,true].map(item=><button type="button" key={String(item)} aria-pressed={demo===item} onClick={()=>{if(item!==demo||mode==='closed'){selectDemo(item);setMode('preview')}}}
 className={'rounded-2xl px-2 py-3 text-sm font-bold shadow-sm '+(demo===item?'bg-emerald-900 text-white':'bg-white text-emerald-900')}>
 {item?(en?'App demo':'Uygulama turu'):(en?'Our story':'Hikâyemiz')} · {item?'2:30':'2:00'}
 </button>)}</div>
 <section className="wp-film" aria-label={title}>
 {mode!=='closed' ? <>
 <div><strong>{title}</strong><button type="button" aria-label={en?'Close video':'Videoyu kapat'} onClick={()=>setMode('closed')}><X size={20}/></button></div>
 <video key={String(demo)} style={demo?{aspectRatio:"9/16",maxHeight:"70vh",width:"100%",objectFit:"contain",background:"#002b30"}:undefined} playsInline controls autoPlay={mode==='play'} preload="metadata" aria-label={title} src={demo?"/wanted-tour.mp4#t=0.1":"/wanted-intro.mp4#t=0.1"}/>
 {demo&&<p className="px-4 pt-2 text-xs text-white">{en?'Testnet demo · Features and limits may vary.':'Testnet örneği · Özellikler ve sınırlar değişebilir.'}</p>}
 {youtube&&<a href={youtube} target="_blank" rel="noopener noreferrer">{en?'Watch on YouTube':'YouTube’da izle'} ↗</a>}
 </> : <button type="button" className="wp-play" onClick={()=>setMode('play')}>
 <span><Play size={19} fill="currentColor"/></span>
 <strong>{title}<small>{demo?(en?'English subtitles':'İngilizce altyazılı'):en?'Watch the film · Turkish subtitles':'Tanıtımı izle · Türkçe altyazılı'}</small></strong><b>{demo?'2:30':'2:00'}</b>
 </button>}
 </section></>
}

export function matches(text:string,q:string){
 const fold=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
 return fold(text).includes(fold(q.trim()))
}
type Props={en:boolean,query:string,change:(value:string)=>void,go:(key:'buyer'|'provider')=>void}
export function Discover({en,query,change,go}:Props){
 const placeholder=en?'Filter services and categories':'Hizmet ve kategori ara'
 return <>
 <label className="wp-search"><Search size={19}/><input type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={e=>change(e.target.value)}/></label>
 <div className="wp-actions">
 {(['buyer','provider'] as const).map((key,i)=>{
 const title=i?(en?'Offer services':'Hizmet Ver'):(en?'Find help':'Hizmet Al')
 const hint=i?(en?'Find jobs, send quotes':'İş bul, teklif ver'):(en?'Post a request':'Talep oluştur')
 return matches(title+' '+hint,query)&&<button type="button" key={key} onClick={()=>go(key)}>
 {i?<Briefcase/>:<Search/>}<ArrowUpRight size={17}/><strong>{title}</strong><small>{hint}</small></button>
 })}
 </div>
 </>
}
