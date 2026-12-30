'use client'
import {Translation} from './chat-tools'
import {appendText} from '../lib/drafts'
import {useEffect,useState} from 'react'
import {languages,Lang,phrases,phraseFor,translator,translateLocal} from '../lib/chat-language'

export type Message={source_lang?:Lang|null,mine:boolean,message_body:string,message_id:string,sent_at:string}
function Language({label,value,choose}:{label:string,value:Lang,choose:(l:Lang)=>void}){
 return <label className="block min-w-0 text-sm">{label}
   <select className="block w-full rounded-xl bg-white p-2 border text-slate-900" value={value} onChange={e=>choose(e.target.value as Lang)}>
    {Object.entries(languages).map(([key,name])=><option key={key} value={key}>{name}</option>)}
   </select>
 </label>
}
function Bubble({msg,en,source,target}:{msg:Message,en:boolean,source:Lang,target:Lang}){
 const [result,setResult]=useState('')
 const [status,setStatus]=useState<'idle'|'loading'|'failed'>('idle')
 const text=msg.message_body
 const phrase=phraseFor(text)
 useEffect(()=>{
  if(!msg.mine&&!phrase&&source!==target&&translator()){
   const timer=setTimeout(()=>void translate(),150)
   return ()=>clearTimeout(timer)
  }
 },[text,source,target,msg.mine,phrase])
 const translated=phrase?phrase[target]:result
 async function translate(){
   setStatus('loading')
   try{setResult(await translateLocal(text,source,target));setStatus('idle')}
   catch{setStatus('failed')}
 }
 return <article className={'max-w-[92%] whitespace-pre-wrap break-words rounded-2xl p-3 text-sm '+(msg.mine?'ml-auto bg-emerald-800 text-white':'bg-white text-slate-900 border')}>
   <div className="mb-1 text-xs opacity-80">{msg.mine?(en?'You':'Sen'):(en?'Other user':'Karşı taraf')} · {msg.source_lang&&languages[msg.source_lang]} · {new Date(msg.sent_at).toLocaleString(target)}</div>
   <p dir="auto">{text}</p>
   {translated&&translated!==text&&<div className="mt-2 border-t pt-2"><small>{phrase?(en?'Quick phrase':'Hazır mesaj'):(en?'Machine translation':'Otomatik çeviri')}</small><p dir="auto">{translated}</p></div>}
   {!msg.mine&&!phrase&&(!translator()||status==='failed')&&<Translation key={text+source+target} text={text} source={source} target={target}/>}
   {!msg.mine&&!phrase&&translator()&&source!==target&&!result&&<button className="mt-2 font-bold text-emerald-800 underline" disabled={status==='loading'} onClick={translate} type="button">{status==='loading'?'…':(target==='zh'?'翻译成中文':target==='en'?'Translate to English':'Türkçeye çevir')}</button>}
   {status==='failed'&&<p role="alert">{en?'Translation unavailable. Check the source language.':'Çeviri yapılamadı. Kaynak dili kontrol et.'}</p>}
 </article>
}
export default function Conversation({messages,en,send}:{messages:Message[],en:boolean,send:(body:string,lang:Lang)=>Promise<boolean>}){
 const [draft,write]=useState('')
 const [full,setFull]=useState(false)
 const [peer,choose]=useState<Lang>(en?'tr':'en')
 const [lang,setLang]=useState<Lang>(en?'en':'tr')
 const zh=lang==='zh'
 const phrase=phraseFor(draft)
 return <section className="space-y-3">
  <Language label={zh?'我的语言':en?'My language':'Benim dilim'} value={lang} choose={setLang}/>
  {<Language label={zh?'旧消息的语言':en?'Other person’s language':'Karşı tarafın dili'} value={peer} choose={choose}/>}
  <p className="text-xs text-slate-600">{zh?(translator()?'设备可能需要下载语言包。':'此浏览器仅支持常用语翻译。'):translator()?(en?'On-device translation may download a language pack.':'Cihazda çeviri için dil paketi indirilebilir.'):(en?'This browser supports quick phrases only. Other messages stay in their original language.':'Bu tarayıcıda yalnızca hazır mesajlar çevrilir. Diğer mesajlar özgün dilinde kalır.')}</p>
  <div className="space-y-2" role="log">{[...messages].reverse().map(msg=><Bubble key={msg.message_id+peer+lang} msg={msg} en={en} source={msg.source_lang||peer} target={lang}/>)}</div>
  <form className="space-y-2" onSubmit={async e=>{e.preventDefault();if(draft.trim()&&await send(draft.trim(),lang))write('')}}>
   <select className="w-full rounded-xl border bg-white p-3" value="" aria-label={en?'Quick phrase':'Hazır mesaj'} onChange={e=>{if(e.target.value){const next=appendText(draft,e.target.value,2000);setFull(next===null);if(next!==null)write(next)}}}>
    <option value="">{zh?'选择常用语':en?'Choose a quick phrase':'Hazır mesaj seç'}</option>
    {phrases.map(row=><option value={row[lang]} key={row.en}>{row[lang]}</option>)}
   </select>
   {full&&<p role="alert">{zh?'请先缩短消息。':en?'Shorten your message first.':'Önce mesajı kısalt.'}</p>}
   {draft.trim()&&<Translation key={draft+lang+peer} text={draft} source={lang} target={peer}/>}
   <textarea dir="auto" className="w-full rounded-xl border p-3 bg-white" value={draft} onChange={e=>{setFull(false);write(e.target.value)}} maxLength={2000} placeholder={zh?'消息':en?'Message':'Mesajın'}/>
   <button disabled={!draft.trim()} className="w-full rounded-xl bg-emerald-800 py-3 text-white font-bold disabled:opacity-50">{zh?'发送':en?'Send':'Gönder'}</button>
  </form>
 </section>
}
