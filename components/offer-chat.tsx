import {useLanguages,Translation} from './chat-tools'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {MessagesSquare,ImagePlus,Send} from 'lucide-react'
import {ContactAccess} from './contact-access'

type Row={id:number;body:string;stamp:string;mine:boolean;image:boolean;modern:boolean}
type Page={items:Row[];blocked:boolean;locked:boolean;reported:boolean}
type Call=(args:Record<string,unknown>)=>Promise<unknown>
type Inbox={focus?:{id:number};en:boolean;call:Call;counts:Map<number,number>;refresh:()=>void;contact?:Call;buyer?:boolean}
export const ChatContext=createContext<Inbox|null>(null)

// Strip EXIF and limit both decoded dimensions and encoded payload.
async function shrink(file:File){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8000000)throw Error()
 const src=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1280/Math.max(src.width,src.height))
  canvas.width=Math.max(1,Math.round(src.width*scale))
  canvas.height=Math.max(1,Math.round(src.height*scale))
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error()
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(src,0,0,canvas.width,canvas.height)
  for(const q of [.84,.65,.45,.3]){
   const data=canvas.toDataURL('image/jpeg',q).split(',')[1]
   if(data&&data.length<=240000)return data
  }
  throw Error()
 }finally{src.close()}
}

export function useInbox(active:boolean,en:boolean,call:Call){
 const [counts,setCounts]=useState(new Map<number,number>())
 const [error,setError]=useState(false)
 const version=useRef(0)
 const api=useRef(call)
 useEffect(()=>{api.current=call},[call])
 async function refresh(){
  const seq=++version.current
  try{
   const data=await api.current({action:'counts'}) as Record<string,number>
   if(seq===version.current){
    setCounts(new Map(Object.entries(data).map(([key,v])=>[Number(key),v])))
    setError(false)
   }
  }catch{if(seq===version.current)setError(true)}
 }
 useEffect(()=>{
  if(!active){setCounts(new Map());setError(false);return}
  const tick=()=>{if(!document.hidden)void refresh()}
  tick()
  const timer=setInterval(tick,30000)
  document.addEventListener('visibilitychange',tick)
  return ()=>{version.current++;clearInterval(timer);document.removeEventListener('visibilitychange',tick)}
 },[active])
 return {en,call,counts,refresh,error,total:Array.from(counts.values()).reduce((a,b)=>a+b,0)}
}

export function JobContact({job}:{job:number}){
 const ctx=useContext(ChatContext)
 return ctx?.contact?<ContactAccess key={job} job={job} en={ctx.en} buyer={!!ctx.buyer} call={ctx.contact}/>:null
}

export function Conversation({id}:{id:number}){
 const inbox=useContext(ChatContext)
 const [open,toggle]=useState(false)
 const anchor=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(inbox?.focus?.id===id){toggle(true);requestAnimationFrame(()=>anchor.current?.scrollIntoView({block:'center'}))}},[inbox?.focus,id])
 if(!inbox||!id)return null
 const n=inbox.counts.get(id)||0
 return <div ref={anchor} className="mt-3 border-t border-slate-200 pt-3 text-slate-900">
  <button type="button" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800" aria-expanded={open} onClick={()=>toggle(!open)}>
   <MessagesSquare size={18}/>{open?(inbox.en?'Close chat':'Sohbeti kapat'):(inbox.en?'Message':'Mesajlaş')}
   {n>0&&<span role="status" className="rounded-full bg-emerald-700 px-2 text-white">{n}</span>}
  </button>
  {open&&<Thread key={id} id={id} {...inbox}/>}
 </div>
}

function Thread({id,call,en,refresh}:Inbox&{id:number}){
 const t=(tr:string,eng:string)=>en?eng:tr
 const [state,set]=useState<Page>()
 const [older,more]=useState(false)
 const chatLang=useLanguages(en)
 const [draft,write]=useState('')
 const [photo,attach]=useState('')
 const [reason,reasonText]=useState('')
 const [warning,warn]=useState('')
 const [busy,working]=useState(false)
 const [expanded,expand]=useState(new Map<number,string>())
 const nonce=useRef('')
 const lock=useRef(false)
 const list=useRef<HTMLDivElement>(null)
 const mounted=useRef(false)
 const api=useRef(call)
 const ack=useRef(0)
 const last=useRef(0)
 const loading=useRef(false)
 const revision=useRef(0)
 const issue=t('Sohbet güncellenemedi. Tekrar dene.','Chat could not be updated. Retry.')
 useEffect(()=>{api.current=call},[call])
 function merge(page:Page,before?:number){
  if(before||!last.current)more(page.items.length===40)
  const newest=page.items.at(-1)?.id||0
  const scroll=!before&&newest>last.current
  last.current=Math.max(last.current,newest)
  set(prev=>{
   const items=new Map((prev?.items||[]).map(m=>[m.id,m]))
   for(const m of page.items)items.set(m.id,m)
   return {...page,items:Array.from(items.values()).sort((a,b)=>a.id-b.id)}
  })
  if(scroll)requestAnimationFrame(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight})
 }
 async function load(before?:number){
  if(loading.current||lock.current)return
  loading.current=true
  const check=revision.current
  try{
   const page=await api.current({id,action:'list',before}) as Page
   if(mounted.current&&check===revision.current&&!lock.current){merge(page,before);warn(old=>old===issue?'':old)}
  }catch{if(mounted.current)warn(issue)}
  finally{loading.current=false}
 }
 useEffect(()=>{
  mounted.current=true
  const tick=()=>{if(!document.hidden)void load()}
  tick()
  const timer=setInterval(tick,10000)
  document.addEventListener('visibilitychange',tick)
  return ()=>{mounted.current=false;clearInterval(timer);document.removeEventListener('visibilitychange',tick)}
 },[id])
 useEffect(()=>{
  const box=list.current
  if(!state||!box)return
  const seen=state.items.filter(m=>!m.mine&&m.modern).at(-1)?.id||0
  if(seen<=ack.current)return
  const mark=()=>{
   const bounds=box.getBoundingClientRect()
   if(document.hidden||bounds.bottom>innerHeight||bounds.bottom<0||box.scrollHeight-box.scrollTop-box.clientHeight>8||seen<=ack.current)return
   ack.current=seen
   api.current({id,action:'seen',seen}).then(()=>{if(mounted.current)refresh()}).catch(()=>{ack.current=0})
  }
  const timer=requestAnimationFrame(mark)
  document.addEventListener('scroll',mark,true)
  document.addEventListener('visibilitychange',mark)
  return ()=>{cancelAnimationFrame(timer);document.removeEventListener('scroll',mark,true);document.removeEventListener('visibilitychange',mark)}
 },[state,id])
 async function act(action:string,messageId?:number,file?:File){
  if(lock.current)return
  revision.current++;lock.current=true;working(true);warn('')
  try{
   if(file){attach(await shrink(file));nonce.current='';return}
   const args:Record<string,unknown>={id,action}
   if(action==='send'){
    if(state?.locked||(!draft.trim()&&!photo))return
    nonce.current ||= crypto.randomUUID()
    Object.assign(args,{body:draft.trim(),nonce:nonce.current,photo:photo||undefined})
   }
   if(action==='report')args.reason=reason.trim()
   if(action==='photo')args.messageId=messageId
   const data=await call(args)
   if(!mounted.current)return
   if(action==='photo'&&messageId){
    expand(old=>new Map(old).set(messageId,(data as {photo:string}).photo));return
   }
   merge(data as Page)
   if(action==='send'){write('');attach('');nonce.current=''}
   refresh()
  }catch{warn(file?t('8 MB altında daha küçük bir JPG, PNG veya WebP seç.','Choose a smaller JPG, PNG or WebP under 8 MB.'):t('İşlem tamamlanamadı. Sohbeti yenileyip tekrar dene.','Action failed. Refresh the chat and retry.'))}
  finally{lock.current=false;working(false)}
 }
 const small='rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800 disabled:opacity-50'
 return <section className="mt-3 space-y-3 text-sm [overflow-wrap:anywhere]">
  {warning&&<p role="alert" className="text-red-800">{warning}</p>}
  <button className={small} disabled={busy} onClick={()=>load()}>{t('Yenile','Refresh')}</button>
  {!state&&!warning&&<p>{t('Yükleniyor…','Loading…')}</p>}
  {state&&<>
   {chatLang.controls}
   {older&&<button className={small} onClick={()=>load(state.items[0]?.id)}>{t('Önceki mesajlar','Earlier messages')}</button>}
   <div ref={list} role="log" className="max-h-80 space-y-2 overflow-auto rounded-2xl bg-slate-50 p-2">
    {!state.items.length&&<p className="p-2">{t('Kapsamı, süreyi ve fiyatı burada netleştirin.','Discuss scope, timing and price here.')}</p>}
    {state.items.map(m=><div key={m.id} className={'rounded-2xl p-3 '+(m.mine?'ml-6 bg-emerald-100':'mr-6 bg-white')}>
     <p className="whitespace-pre-wrap">{m.body}</p>{m.body&&<Translation key={chatLang.source+chatLang.target+m.body} text={m.body} source={m.mine?chatLang.target:chatLang.source} target={m.mine?chatLang.source:chatLang.target}/>} 
     {m.image&&(expanded.has(m.id)?<img alt={t('Mesaj fotoğrafı','Chat photo')} className="max-w-full rounded-xl" src={'data:image/jpeg;base64,'+expanded.get(m.id)}/>:<button className={small} disabled={busy} onClick={()=>act('photo',m.id)}>{t('Fotoğrafı göster','View photo')}</button>)}
     <small className="text-slate-600">{m.mine?t('Sen','You'):t('Karşı taraf','Other party')} · {new Date(m.stamp).toLocaleString(en?'en-GB':'tr-TR',{dateStyle:'short',timeStyle:'short'})}</small>
    </div>)}
   </div>
   {state.locked?<p>{t('Bu sohbet yalnızca okunabilir.','This chat is read-only.')}</p>:<>
    <p className="my-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">{t('Kapora göndermeden önce karşı tarafı doğrula. Cüzdan kurtarma kelimelerini ve doğrulama kodlarını asla paylaşma.','Verify the other person before sending a deposit. Never share wallet recovery words or verification codes.')}</p>
    {chatLang.quick(v=>{write(v);nonce.current=''},busy||!!draft)}
    <textarea value={draft} disabled={busy} maxLength={2000} onChange={e=>{write(e.target.value);nonce.current=''}} placeholder={t('Mesaj yaz…','Write a message…')} className="w-full rounded-xl border bg-white p-3"/>
    {draft.trim()&&<Translation key={draft+chatLang.target+chatLang.source} text={draft} source={chatLang.target} target={chatLang.source}/>}
    {photo&&<div><img src={'data:image/jpeg;base64,'+photo} className="h-24 rounded-xl" alt={t('Önizleme','Preview')}/><button disabled={busy} onClick={()=>{nonce.current='';attach('')}}>{t('Kaldır','Remove')}</button></div>}
    <div className="flex flex-wrap items-center justify-between gap-2">
     <label className={small+' cursor-pointer inline-flex gap-1 items-center'}><ImagePlus size={16}/>{t('Fotoğraf','Photo')}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} className="sr-only" onChange={e=>{const f=e.target.files?.[0];if(f)void act('prepare',undefined,f);e.target.value=''}}/></label>
     <button disabled={busy||(!draft.trim()&&!photo)} onClick={()=>act('send')} className="flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-2 font-bold text-white disabled:opacity-50"><Send size={15}/>{t('Gönder','Send')}</button>
    </div>
   </>}
   <details><summary className="cursor-pointer py-2 font-semibold">{t('Güvenlik ve şikâyet','Safety and reporting')}</summary>
    <p className="mb-2">{t('Engel, bu kişiyle tüm hizmet teklifi sohbetlerini durdurur.','Blocking stops all service offer chats with this person.')}</p>
    <button disabled={busy} className={small} onClick={()=>act(state.blocked?'unblock':'block')}>{state.blocked?t('Engeli kaldır','Unblock'):t('Kişiyi engelle','Block user')}</button>
    {state.reported?<p role="status">{t('Şikâyetin kaydedildi.','Report recorded.')}</p>:<>
     <textarea value={reason} maxLength={500} onChange={e=>reasonText(e.target.value)} placeholder={t('Şikâyet nedeni','Reason for report')} className="my-2 w-full rounded-xl border bg-white p-2"/>
     <button disabled={busy||!reason.trim()} className={small} onClick={()=>act('report')}>{t('Şikâyet gönder','Submit report')}</button>
    </>}
   </details>
  </>}
 </section>
}
