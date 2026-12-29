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

import {matches} from '../lib/home-search'
export function actionMatch(i:number,en:boolean,query:string){
 return matches(i?'Hizmet Ver Offer services İş bul teklif ver Find jobs send quotes':'Hizmet Al Find help Request a service Talep oluştur Post a request',query)
}
type Props={en:boolean,query:string,change:(value:string)=>void,go:(key:'buyer'|'provider',name?:string)=>void,results:string[],labelFor:(name:string)=>string}
export function Discover({en,query,change,go,results,labelFor}:Props){
 const placeholder=en?'Filter services and categories':'Hizmet ve kategori ara'
 return <>
 <label className="wp-search"><Search size={19}/><input type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={e=>change(e.target.value)}/></label>
 {results.length>0&&<div className="rounded-2xl border border-emerald-100 bg-white px-3">
 <h2 role="status" className="pt-3 text-sm font-bold text-emerald-900">{en?'Services':'Hizmetler'} · {results.length}</h2>
 <div className="max-h-72 overflow-y-auto divide-y divide-emerald-50">
 {results.map(name=><div key={name} className="flex flex-wrap items-center justify-between gap-2 py-2">
 <strong className="text-sm">{labelFor(name)}</strong>
 <div className="flex gap-1">{(['buyer','provider'] as const).map((key,i)=>{
 const action=i?(en?'Offer service':'Hizmet Ver'):(en?'Find help':'Hizmet Al')
 return <button type="button" key={key} aria-label={action+' · '+labelFor(name)} className={'min-h-11 rounded-xl px-2 text-xs font-semibold '+(i?'bg-emerald-50 text-emerald-900':'bg-emerald-800 text-white')} onClick={()=>go(key,name)}>{action}</button>
 })}</div></div>)}
 </div></div>}
 <div className="wp-actions">
 {(['buyer','provider'] as const).map((key,i)=>{
 const title=i?(en?'Offer services':'Hizmet Ver'):(en?'Find help':'Hizmet Al')
 const hint=i?(en?'Find jobs, send quotes':'İş bul, teklif ver'):(en?'Post a request':'Talep oluştur')
 return actionMatch(i,en,query)&&<button type="button" key={key} onClick={()=>go(key)}>
 {i?<Briefcase/>:<Search/>}<ArrowUpRight size={17}/><strong>{title}</strong><small>{hint}</small></button>
 })}
 </div>
 </>
}
