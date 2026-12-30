import {useId,useState} from 'react'
import {catalog,models} from '../lib/catalog'
import {attributes,slugFor,highlights,rows,unpack,type Values} from '../lib/specs'
export function Specs({page,en,filters,change}:{page:string,en:boolean,filters?:Values,change?:(v:Values)=>void}){
 const id=useId()
 const [local,set]=useState<Values>({})
 const v=filters||local,slug=slugFor(page),group=catalog(slug,v.product)
 const update=change||set
 const style='block w-full rounded-xl border border-slate-300 bg-white p-2 text-slate-900'
 return <details className="rounded-xl bg-emerald-50 p-3 text-slate-900"><summary className="cursor-pointer font-semibold">{filters?(en?'Filters':'Filtreler'):(en?'Details (optional)':'Özellikler (isteğe bağlı)')}</summary>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">{attributes(slug).map(a=>{
 const options=a.key==='brand'?Object.keys(group):a.key==='model'?models(group,v.brand):[]
 const label=en?a.en:a.tr
 return <div key={a.key} className="text-sm min-w-0">{(filters&&a.min!==undefined?['min','max']:['']).map(prefix=>{
 const k=prefix+a.key
 const props={className:style,name:filters?undefined:'spec_'+k,value:v[k]||'',onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>update({...v,[k]:e.target.value})}
 return <label key={k}>{label} {prefix}{a.options?<select {...props}><option value="">—</option>{a.options.map(o=><option key={o[0]} value={o[0]}>{o[en?1:0]}</option>)}</select>:<input {...props} list={options.length?id+k:undefined} type={a.min===undefined?'text':'number'} min={a.min} max={a.max} step="any" maxLength={80}/>}</label>
 })}{!!options.length&&<datalist id={id+a.key}>{options.map(o=><option key={o} value={o}/>)}</datalist>}</div>
 })}</div><button type="button" className="mt-3 underline" onClick={()=>update({})}>{en?'Clear':'Temizle'}</button></details>
}
export function Details({category,description,en}:{category:string,description:string,en:boolean}){
 const {text,data}=unpack(category,description)
 const list=rows(category,data,en)
 return <><p className="whitespace-pre-line">{text}</p>{!!list.length&&<><div className="flex flex-wrap gap-2">{highlights(slugFor(category),data,en).map((s,i)=><span className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-900" key={i}>{s}</span>)}</div><details><summary>{en?'Details':'Özellikler'}</summary>{list.map(([k,v])=><p key={k}>{k}: {v}</p>)}</details></>}</>
}
