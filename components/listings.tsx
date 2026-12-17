'use client'
import {useEffect,useState} from 'react'
import {Map,Building2,Home,Car,Laptop,LayoutGrid,SlidersHorizontal} from 'lucide-react'
import Link from 'next/link'
import {categories} from '../lib/listings'
import {normalize,countries,messages,type Preferences} from '../lib/markets'

const icons={land:Map,building:Building2,home:Home,car:Car,tech:Laptop,all:LayoutGrid}
const key='wanted.markets.v1'
export default function Listings(){
 const [prefs,update]=useState(normalize())
 const [show,toggle]=useState(false)
 useEffect(()=>{
   try{update(normalize(JSON.parse(localStorage.getItem(key)||'{}')))}catch{ /* Browser storage unavailable. */ }
 },[])
 function choose(patch:Partial<Preferences>){
   const next=normalize({...prefs,...patch})
   update(next)
   try{localStorage.setItem(key,JSON.stringify(next))}catch{ /* Current page only. */ }
 }
 const {country,city,lang}=prefs
 const t=messages[lang]
 const control='rounded-lg border border-[#EAECF0] bg-white p-2 w-full min-w-0 text-xs text-[#101828]'
 return <section lang={lang} className="mt-3 w-full min-w-0 text-[#101828]">
   <div className="flex items-center gap-1.5">
    <nav aria-label={t.categories} className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto snap-x py-1 [scrollbar-width:thin] [scrollbar-color:#b3d8c5_transparent]">
     {categories.map(c=>{
       const Icon=icons[c.icon]
       return <Link key={c.slug} href={'/ilanlar/'+c.slug} prefetch={false}
        className="snap-start shrink-0 inline-flex gap-1.5 items-center h-10 px-3 rounded-full text-xs font-bold whitespace-nowrap border border-[#d9e8e0] bg-white hover:bg-[#EAF8F0] hover:border-[#12864F] focus-visible:outline-offset-[-3px]">
         <Icon size={15} color="#12864F"/>{c[lang]}
       </Link>
     })}
    </nav>
    <button type="button" aria-label={[t.country,t.city,t.lang].join(' / ')} title={[t.country,t.city,t.lang].join(' / ')} aria-expanded={show} onClick={()=>toggle(!show)} className="grid place-items-center h-10 w-10 rounded-full bg-[#EAF8F0] border border-[#d9e8e0] text-[#12864F]"><SlidersHorizontal size={17}/></button>
   </div>
   {show&&<div className="grid grid-cols-3 gap-1.5 text-xs text-[#667085] py-2">
    <label>{t.country}<select className={control} value={country} onChange={e=>choose({country:e.target.value,city:''})}><option value="">{t.all}</option>{countries.map(c=><option key={c[0]} value={c[0]}>{c[lang==='tr'?1:2]}</option>)}</select></label>
    <label>{t.city}<select className={control} value={city} disabled={!country} onChange={e=>choose({city:e.target.value})}><option value="">{t.all}</option>{countries.find(c=>c[0]===country)?.[3].map(s=><option key={s}>{s}</option>)}</select></label>
    <label>{t.lang}<select className={control} value={lang} onChange={e=>choose({lang:e.target.value==='en'?'en':'tr'})}><option value="tr">Türkçe</option><option value="en">English</option></select></label>
   </div>}
 </section>
}
