'use client'
import {useMemo} from 'react'
import {Globe2} from 'lucide-react'

export const countries='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ')
export type Region={mode:string,country:string,city:string}
export const everywhere={mode:'',country:'',city:''}
export function regionName(code:string,lang:string){
 if(!code)return ''
 try{return new Intl.DisplayNames([lang],{type:'region'}).of(code)||code}catch{return code}
}

export function Regions({lang,value,change,posting=false,goods=false}:{lang:string,value:Region,change:(r:Region)=>void,posting?:boolean,goods?:boolean}){
 const en=lang==='en'
 const names=useMemo(()=>countries.map(c=>({code:c,name:regionName(c,lang)})).sort((a,b)=>a.name.localeCompare(b.name,lang)),[lang])
 const modes=[['',en?'All':'Tümü'],['local',en?'Local':'Yerel'],['remote',en?'Remote':'Uzaktan']]
 const field='p-3 rounded-xl border border-slate-200 w-full bg-white text-slate-900'
 return <div className="space-y-3 text-left">
 <div className="flex gap-2 items-center text-emerald-800 font-bold"><Globe2 size={18}/>{posting?(en?'Location':'Konum'):(en?'Search area':'Arama bölgesi')}</div>
 {!goods&&<div className="flex rounded-xl bg-slate-100 p-1">{modes.slice(posting?1:0).map(([mode,label])=><button type="button" key={mode} aria-pressed={value.mode===mode} onClick={()=>change(mode==='remote'?{...everywhere,mode}:{...value,mode})} className={'flex-1 text-sm py-2 rounded-lg '+(value.mode===mode?'bg-emerald-800 text-white':'text-slate-700')}>{label}</button>)}</div>}
 {value.mode==='remote' ? <p className="text-sm">{en?'Worldwide · No location required':'Dünya çapında · Konum gerekmez'}</p>:<>
 <select aria-label={en?'Country':'Ülke'} className={field} required={posting} value={value.country} onChange={e=>change({...value,country:e.target.value,city:''})}>
 <option value="">{posting?(en?'Select country':'Ülke seç'):(en?'All countries':'Tüm ülkeler')}</option>
 {names.map(x=><option key={x.code} value={x.code}>{x.name}</option>)}</select>
 <input placeholder={en?'City':'Şehir'} className={field} required={posting} disabled={!value.country} maxLength={80} value={value.city} onChange={e=>change({...value,city:e.target.value})}/>
 </>}
 </div>
}
