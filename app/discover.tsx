'use client'
import {useState} from 'react'
import {Play, Search, Briefcase, ArrowUpRight, X} from 'lucide-react'
import './discover.css'

export function Film({en}:{en:boolean}){
 const [mode,setMode]=useState<'preview'|'closed'|'play'>('preview')
 const title=en?'Meet Wanted.pi':'Wanted.pi’yi keşfet'
 return <section className="wp-film" aria-label={title}>
 {mode!=='closed' ? <>
 <div><strong>{title}</strong><button type="button" aria-label={en?'Close video':'Videoyu kapat'} onClick={()=>setMode('closed')}><X size={20}/></button></div>
 <video playsInline controls autoPlay={mode==='play'} preload="metadata" aria-label={title} src="/wanted-intro.mp4#t=0.1"/>
 <a href="https://youtu.be/JLx8Bta9RpQ" target="_blank" rel="noopener noreferrer">{en?'Watch on YouTube':'YouTube’da izle'} ↗</a>
 </> : <button type="button" className="wp-play" onClick={()=>setMode('play')}>
 <span><Play size={19} fill="currentColor"/></span>
 <strong>{title}<small>{en?'Watch the film · Turkish subtitles':'Tanıtımı izle · Türkçe altyazılı'}</small></strong><b>2:00</b>
 </button>}
 </section>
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
