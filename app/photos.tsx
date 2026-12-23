import {useEffect,useRef,useState} from 'react'
import {Camera,X} from 'lucide-react'

async function compress(file:File){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12000000)throw Error()
 const img=new Image(), url=URL.createObjectURL(file)
 try{
  img.src=url
  await img.decode()
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error()
  for(const edge of [1100,850,640,480]){
   const scale=Math.min(1,edge/Math.max(img.width,img.height))
   canvas.width=Math.max(1,Math.round(img.width*scale))
   canvas.height=Math.max(1,Math.round(img.height*scale))
   ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.drawImage(img,0,0,canvas.width,canvas.height)
   const encoded=canvas.toDataURL('image/jpeg',.81).split(',')[1]
   if(encoded&&encoded.length<=200000)return encoded
  }
  throw Error()
 }finally{URL.revokeObjectURL(url)}
}

export function Picker({en,images,change,onBusy}:{onBusy:(v:boolean)=>void,en:boolean,images:string[],change:(v:string[])=>void}){
 const [busy,wait]=useState(false), [error,fail]=useState(false)
 return <div className="space-y-2 rounded-xl bg-emerald-50 p-3">
  <label className="flex cursor-pointer items-center gap-2 font-semibold text-emerald-900">
   <Camera size={20}/>{busy?'…':en?'Add photos':'Fotoğraf ekle'} · {images.length}
   <input className="sr-only" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{
    const files=Array.from(e.target.files||[])
    e.target.value=''
    fail(false);wait(true);onBusy(true)
    try{

     const next=[...images]
     for(const file of files)next.push(await compress(file))
     change(next)
    }catch{fail(true)}finally{wait(false);onBusy(false)}
   }}/>
  </label>
  <small>{en?'12 MB per photo. Avoid personal information.':'Fotoğraf başına en çok 12 MB. Kişisel bilgi paylaşma.'} JPG · PNG · WebP</small>
  {error&&<p role="alert" className="text-rose-800">{en?'Check photo size and format.':'Fotoğrafın boyutunu ve biçimini kontrol et.'}</p>}
  <div className="grid grid-cols-3 gap-2">{images.map((v,i)=><div className="relative" key={i}>
   <img loading="lazy" className="aspect-square rounded-xl object-cover" alt={String(i+1)} src={'data:image/jpeg;base64,'+v}/>
   <button disabled={busy} type="button" aria-label={(en?'Remove photo ':'Fotoğrafı kaldır ')+(i+1)} className="absolute right-0 top-0 rounded-full bg-white p-1" onClick={()=>change(images.filter((_,n)=>n!==i))}><X size={18}/></button>
  </div>)}</div>
 </div>
}


async function request(token:string,body:object,signal?:AbortSignal){
 const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error()
 return r.json()
}
export const queuePhotos=(images:string[])=>images.map(image=>({image,photo:crypto.randomUUID()}))
export type Batch={id:string,files:ReturnType<typeof queuePhotos>}
export async function upload(token:string,batch:Batch,progress:(remaining:number)=>void){
 const {id,files}=batch
 for(let i=0;i<files.length;i++){
  progress(files.length-i)
  try{
   const result=await request(token,{action:'photos',id,photo:files[i].photo,images:[files[i].image]})
   if(!result?.ok)throw Error()
  }catch{return {id,files:files.slice(i)}}
 }
 return null
}
type Page={count:number,photo?:{id:string,data:string}}
export function Gallery({id,title,has,en,token,mine,refresh}:{id:string,title:string,has:boolean,en:boolean,token:string,mine:boolean,refresh:()=>void}){
 const root=useRef<HTMLFieldSetElement>(null)
 const [position,go]=useState(0),[page,set]=useState<Page>()
 const [error,fail]=useState(false),[retry,reload]=useState(0)
 const [draft,edit]=useState<string[]>([]),[processing,processPhoto]=useState(false)
 const [remaining,progress]=useState(0),[pending,resume]=useState<Batch|null>(null)
 const [saving,wait]=useState(false),[failed,warn]=useState(false)
 useEffect(()=>{
  if(!has){set({count:0});return}
  const c=new AbortController()
  set(undefined);fail(false)
  const load=async()=>{
   try{
    const p=await request(token,{action:'gallery',id,position},c.signal)
    if(c.signal.aborted)return
    if(!p)throw Error()
    if(position&&!p.photo)go(0)
    else set(p)
   }catch{if(!c.signal.aborted)fail(true)}
  }
  if(!window.IntersectionObserver){void load();return ()=>c.abort()}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();void load()}},{rootMargin:'180px'})
  observer.observe(root.current!)
  return ()=>{c.abort();observer.disconnect()}
 },[id,has,token,retry,position])
 async function save(remove?:string){
  if(remove&&!window.confirm(en?'Remove this photo?':'Bu fotoğraf silinsin mi?'))return
  wait(true);warn(false)
  try{
   if(remove)await request(token,{action:'photos',id,remove})
   else{
    const left=await upload(token,pending||{id,files:queuePhotos(draft)},progress)
    resume(left);edit([])
   }
   go(0);reload(n=>n+1);refresh()
  }catch{warn(true)}finally{progress(0);wait(false)}
 }
 return <fieldset ref={root} disabled={saving} className="min-w-0 space-y-2">
  {error?<button onClick={()=>reload(retry+1)}>{en?'Retry photos':'Fotoğrafları tekrar yükle'}</button>:!page?<div className="h-40 rounded-xl bg-slate-100"/>:page.photo&&<>
   <img src={'data:image/jpeg;base64,'+page.photo.data} alt={title+' '+(position+1)} className="h-56 w-full rounded-xl bg-slate-100 object-contain"/>
   <div className="flex justify-between items-center">
    <button className="p-2 disabled:opacity-30" disabled={!position} onClick={()=>go(position-1)}>← {en?'Previous':'Önceki'}</button>
    <span>{position+1}/{page.count}</span>
    <button className="p-2 disabled:opacity-30" disabled={position+1>=page.count} onClick={()=>go(position+1)}>{en?'Next':'Sonraki'} →</button>
   </div>
   {mine&&<button className="text-rose-700" onClick={()=>save(page.photo?.id)}>{en?'Remove photo':'Fotoğrafı sil'}</button>}
  </>}
  {mine&&<details><summary className="cursor-pointer font-semibold text-emerald-800">{en?'Add photos':'Fotoğraf ekle'}</summary>
   {!pending&&<Picker en={en} images={draft} change={edit} onBusy={processPhoto}/>}
   {failed&&<p role="alert">{en?'Please retry':'Tekrar dene'}</p>}
   {(pending||draft.length>0)&&<button disabled={processing} className="my-2 rounded-xl bg-emerald-800 p-2 text-white" onClick={()=>save()}>{remaining?remaining+'…':pending?(en?'Retry upload':'Yüklemeye devam et'):(en?'Save photos':'Fotoğrafları kaydet')}</button>}
  </details>}
 </fieldset>
}
