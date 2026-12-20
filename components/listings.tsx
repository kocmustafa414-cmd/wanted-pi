'use client'
import {useEffect,useState} from 'react'
import {Globe,ChevronDown,Map,Building2,Home,Car,Laptop,LayoutGrid,SlidersHorizontal} from 'lucide-react'
import Link from 'next/link'
import {categories} from '../lib/listings'
import {normalize,countries,messages,type Preferences} from '../lib/markets'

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

export default function Listings(){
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
   <nav aria-label={t.categories} className="grid grid-cols-1 gap-3">
    {categories.map(c=>{
      const Icon=icons[c.icon]
      const [tr,en,tint,ink]=categoryDetails[c.icon]
      return <Link key={c.slug} href={'/ilanlar/'+c.slug} prefetch={false}
        style={{backgroundImage:'linear-gradient(115deg,'+tint+',#fff 87%)',borderColor:ink+'33'}}
        className="flex items-center min-h-[144px] gap-4 max-[370px]:gap-2 max-[370px]:p-3 rounded-[30px] border p-4 text-left shadow-[0_5px_16px_rgba(15,23,42,0.045)] transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-emerald-700 active:scale-[0.99]">
        <span className="grid place-items-center shrink-0 size-16 rounded-3xl bg-white shadow-sm" style={{color:ink}}><Icon size={28} aria-hidden="true"/></span>
        <span className="min-w-0 flex-1">
          <strong className="block text-[clamp(20px,6.65vw,26px)] leading-tight font-black tracking-tight [overflow-wrap:anywhere]">{lang==='tr'?c.tr:c.en}</strong>
          <span className="block mt-1 text-sm leading-snug text-[#526074]">{lang==='tr'?tr:en}</span>
        </span>
        <span className="grid place-items-center size-10 shrink-0 bg-white/90 rounded-full text-[#475467]"><ChevronDown size={22} aria-hidden="true" className="-rotate-90"/></span>
      </Link>
    })}
   </nav>
 </section>
}
