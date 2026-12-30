'use client'
import {useState} from 'react'
import {type Lang,languages,phrases,phraseFor,translator,translateLocal} from '../lib/chat-language'
export function useLanguages(en:boolean){
 const [target,setTarget]=useState<Lang>(en?'en':'tr')
 const [source,setSource]=useState<Lang>(en?'tr':'en')
 const zh=target==='zh'
 function pick(label:string,value:Lang,set:(x:Lang)=>void){
  return <label className="block min-w-0">{label}<select className="block w-full rounded-xl border bg-white p-2" value={value} onChange={e=>set(e.target.value as Lang)}>
  {Object.entries(languages).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
 }
 const controls=<div className="rounded-2xl bg-emerald-50 p-3 text-sm text-slate-900">
 <div className="grid grid-cols-2 gap-2">{pick(zh?'我的语言':en?'My language':'Benim dilim',target,setTarget)}
 {pick(zh?'对方的语言':en?'Their language':'Karşı tarafın dili',source,setSource)}</div>
 <small>{zh?'常用语会自动翻译。其他消息的翻译取决于设备支持。':en?'Quick phrases translate automatically. Other messages depend on device support.':'Hazır mesajlar otomatik çevrilir. Diğer mesajların çevirisi cihaz desteğine bağlıdır.'}</small></div>
 function quick(write:(text:string)=>void,disabled:boolean){
  const label=zh?'常用语':en?'Quick phrases':'Hazır mesajlar'
  return <select aria-label={label} className="w-full rounded-xl border bg-white p-3 text-slate-900" value="" disabled={disabled} onChange={e=>{if(e.target.value)write(e.target.value)}}>
   <option value="">{label}</option>{phrases.map(p=><option key={p.en} value={p[target]}>{p[target]}</option>)}
  </select>
 }
 return {controls,quick,source,target}
}
export function Translation({text,source,target}:{text:string,source:Lang,target:Lang}){
 const [result,set]=useState(''),[busy,wait]=useState(false)
 const [failed,fail]=useState(false)
 const row=phraseFor(text)
 if(row||result)return (row?.[target]||result)===text?null:<span className="block border-t pt-1 font-medium">{row?.[target]||result}</span>
 if(source===target||!text)return null
 if(failed||!translator())return <details className="my-2 text-sm"><summary className="cursor-pointer font-bold underline">Çevir · Translate · 翻译</summary><a className="block p-2 underline" rel="noreferrer" target="_blank" href={'https://translate.google.com/?sl='+source+'&tl='+target+'&op=translate&text='+encodeURIComponent(text)}>Bu metni Google Çeviri’ye gönder ↗ / Send this text to Google Translate ↗</a></details>
 return <button type="button" className="underline" disabled={busy} onClick={async()=>{
  wait(true)
  try{set(await translateLocal(text,source,target))}catch{fail(true)}finally{wait(false)}
 }}>{busy?'…':target==='tr'?'Çevir':target==='zh'?'翻译':'Translate'}</button>
}
