'use client'
import {useState} from 'react'
import {appendText,starter} from '../lib/drafts'

export default function Drafts({category,en}:{category:string,en:boolean}){
 const [full,setFull]=useState(false)
 const swap=category==='swap'
 const choices=swap?['swap','shipping','delivery']:[category,'delivery']
 const labels=en?['Offer','Shipping country','Delivery']:['Teklif','Gönderim ülkesi','Teslimat']
 return <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950">
 <div className="mb-2 font-semibold">{en?'Add to draft':'Taslağa ekle'}</div>
 <div className="flex flex-wrap gap-2">{choices.map((key,i)=>
 <button key={key} type="button" className="rounded-xl border border-emerald-200 bg-white px-3 py-2 font-semibold" onClick={e=>{
  const target=e.currentTarget.form?.querySelector<HTMLTextAreaElement>(swap?'textarea[name="proposal"]':'textarea[name="description"]')
  if(!target)return
  const next=appendText(target.value,starter(key,en),target.maxLength)
  setFull(next===null)
  if(next===null)return
  target.value=next
  target.dispatchEvent(new Event('input',{bubbles:true}))
  target.focus()
  target.setSelectionRange(next.length,next.length)
 }}>{swap?labels[i]:i?labels[2]:en?'Description':'Açıklama'}</button>)}</div>
 {full&&<p role="alert">{en?'Shorten your text first.':'Önce metni kısalt.'}</p>}
 </div>
}
