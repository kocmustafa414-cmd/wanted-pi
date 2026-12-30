'use client'
import {matches} from '../app/discover'
import {useEffect,useState} from 'react'
import {Globe,ChevronDown,Map,Building2,Home,Car,Laptop,LayoutGrid,SlidersHorizontal} from 'lucide-react'
import Link from 'next/link'
import {categories} from '../lib/listings'
import {normalize,countries,messages,type Preferences} from '../lib/markets'

function categoryMatch(c:typeof categories[number],q:string){
 const tags:Record<string,string>={car:'otomobil araba satılık araç',building:'satılık ev konut emlak',home:'kiralık ev konut emlak',land:'tarla arazi emlak',tech:'telefon bilgisayar laptop'}
 return q.trim().split(/\s+/).every(word=>matches(c.tr+' '+c.en+' '+(tags[c.icon]||''),word))
}
const icons={land:Map,building:Building2,home:Home,car:Car,tech:Laptop,all:LayoutGrid}
const key='wanted.markets.v1'
export function usePreferences(){
 const [prefs,update]=useState(normalize())

 useEffect(()=>{
   function sync(e:Event){update((e as CustomEvent<Preferences>).detail)}
   try{update(normalize(JSON.parse(localStorage.getItem(key)||'{}')))}catch{ /* Browser storage unavailable. */ }
   window.addEventListener(key,sync)
   return ()=>window.removeEventListener(key,sync)
 },[])
 function choose(patch:Partial<Preferences>){
   const next=normalize({...prefs,...patch})
   window.dispatchEvent(new CustomEvent(key,{detail:next}))
   try{localStorage.setItem(key,JSON.stringify(next))}catch{ /* Current page only. */ }
 }
 return {prefs,choose}
}

export function LanguagePicker({onOpen}:{onOpen:()=>void}){
 const {prefs,choose}=usePreferences()
 return <label className="relative flex h-10 shrink-0 items-center gap-1 rounded-full border border-[#d9e8e0] bg-white px-2 text-xs font-bold text-[#12864F] shadow-sm focus-within:ring-2">
   <Globe size={16}/>{prefs.lang.toUpperCase()}<ChevronDown size={12}/>
   <select aria-label="Dil / Language" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" value={prefs.lang} onPointerDown={onOpen} onChange={e=>choose({lang:e.target.value==='en'?'en':'tr'})}>
    <option value="tr">Türkçe</option><option value="en">English</option>
   </select>
 </label>
}

const categoryDetails = {
 land:['Konum, imar ve parsel bilgileri','Location, zoning and plot details','#EDFAF0','#11834F'],
 building:['Oda sayısı, kat ve metrekare','Rooms, floor and living area','#EFF6FF','#2766AD'],
 home:['Aylık kira ve eşya durumu','Monthly rent and furnishing','#FFF6E9','#B75813'],
 car:['Marka, model ve kilometre','Make, model and mileage','#F2F1FF','#6051AD'],
 tech:['Telefon, bilgisayar ve aksesuar','Phones, computers and accessories','#E9FAFA','#087682'],
 all:['Tüm kategorilerde ara','Search across all categories','#EDFAF3','#08774D'],
} as const

export default function Listings({filterHome="",hasServices=false}:{filterHome?:string,hasServices?:boolean}){
 const {prefs,choose}=usePreferences()
 const [show,toggle]=useState(false)
 const {country,city,lang}=prefs
 const t=lang==='tr'?messages.tr:messages.en
 const control='rounded-lg border border-[#EAECF0] bg-white p-2 w-full min-w-0 text-xs text-[#101828]'
 return <section lang={lang} className="mt-3 w-full min-w-0 text-[#101828]">
   <div className="flex items-center justify-between gap-2 px-1 mb-2">
    <h2 className="font-bold text-base">{t.categories}</h2>
    <button type="button" aria-label={[t.country,t.city,t.lang].join(' / ')} aria-expanded={show} onClick={()=>toggle(!show)} className="flex items-center gap-1.5 min-h-10 rounded-full bg-white border border-[#d9e8e0] text-[#0B6942] px-3 text-xs font-semibold">
     <SlidersHorizontal size={16}/><span className="max-w-[30vw] truncate">{city|| (lang==='tr'?'Konum ve dil':'Location & language')}</span>
    </button>
   </div>
   {show&&<div className="grid grid-cols-3 gap-1.5 text-xs text-[#667085] py-2">
    <label>{t.country}<select className={control} value={country} onChange={e=>choose({country:e.target.value,city:''})}><option value="">{t.all}</option>{countries.map(c=><option key={c[0]} value={c[0]}>{c[lang==='tr'?1:2]}</option>)}</select></label>
    <label>{t.city}<select className={control} value={city} disabled={!country} onChange={e=>choose({city:e.target.value})}><option value="">{t.all}</option>{countries.find(c=>c[0]===country)?.[3].map(s=><option key={s}>{s}</option>)}</select></label>
    <label>{t.lang}<select className={control} value={lang} onChange={e=>choose({lang:e.target.value==='en'?'en':'tr'})}><option value="tr">Türkçe</option><option value="en">English</option></select></label>
   </div>}
   <nav aria-label={t.categories} className="wp-grid">
    {categories.map(c=>{
      const Icon=icons[c.icon]
      const title=lang==='tr'?c.tr:c.en
      return categoryMatch(c,filterHome)&&<Link key={c.slug} href={'/ilanlar/'+c.slug} prefetch={false}><Icon size={24}/>{title}</Link>
    })}
    {!hasServices&&!categories.some(c=>categoryMatch(c,filterHome))&&<p>{lang==='tr'?'Eşleşen kategori yok':'No matching categories'}</p>}
   </nav>
 </section>
}
