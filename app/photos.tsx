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
   <Camera size={20}/>{busy?'…':en?'Add photos':'Fotoğraf ekle'} · {images.length}/3
   <input className="sr-only" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy||images.length===3} onChange={async e=>{
    const files=Array.from(e.target.files||[])
    e.target.value=''
    fail(false);wait(true);onBusy(true)
    try{
     if(files.length+images.length>3)throw Error()
     const next=[...images]
     for(const file of files)next.push(await compress(file))
     change(next)
    }catch{fail(true)}finally{wait(false);onBusy(false)}
   }}/>
  </label>
  <small>{en?'Up to 3 photos, 12 MB each. Avoid personal information.':'En fazla 3 fotoğraf, her biri en çok 12 MB. Kişisel bilgi paylaşma.'} JPG · PNG · WebP</small>
  {error&&<p role="alert" className="text-rose-800">{en?'Check photo count, size and format.':'Fotoğraf sayısını, boyutunu ve biçimini kontrol et.'}</p>}
  <div className="grid grid-cols-3 gap-2">{images.map((v,i)=><div className="relative" key={i}>
   <img className="aspect-square rounded-xl object-cover" alt={String(i+1)} src={'data:image/jpeg;base64,'+v}/>
   <button disabled={busy} type="button" aria-label={(en?'Remove photo ':'Fotoğrafı kaldır ')+(i+1)} className="absolute right-0 top-0 rounded-full bg-white p-1" onClick={()=>change(images.filter((_,n)=>n!==i))}><X size={18}/></button>
  </div>)}</div>
 </div>
}

export function Gallery({id,title,has,en,token,mine,save}:{id:string,title:string,has:boolean,en:boolean,token:string,mine:boolean,save:(v:string[])=>Promise<boolean>}){
 const [processing,processPhoto]=useState(false)
 const root=useRef<HTMLDivElement>(null)
 const [images,set]=useState<string[]>([]),[draft,edit]=useState<string[]>()
 const [loaded,ready]=useState(!has),[error,fail]=useState(false),[retry,reload]=useState(0)
 useEffect(()=>{
  if(!has){set([]);ready(true);return}
  const controller=new AbortController()
  const load=async()=>{
   try{
    const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',signal:controller.signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'gallery',id})})
    if(!r.ok)throw Error()
    const photos=await r.json()
    if(!controller.signal.aborted){set(photos);ready(true)}
   }catch{if(!controller.signal.aborted)fail(true)}
  }
  if(!window.IntersectionObserver){void load();return ()=>controller.abort()}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();void load()}},{rootMargin:'180px'})
  observer.observe(root.current!)
  return ()=>{controller.abort();observer.disconnect()}
 },[id,has,token,retry])
 return <div ref={root}>
  {error?<button onClick={()=>{fail(false);reload(retry+1)}}>{en?'Retry photos':'Fotoğrafları tekrar yükle'}</button>:!loaded?<div className="h-40 rounded-xl bg-slate-100"/>:draft?
  <form onSubmit={async e=>{e.preventDefault();if(await save(draft)){set(draft);edit(undefined)}}}>
   <Picker en={en} images={draft} change={edit} onBusy={processPhoto}/>
   <button disabled={processing} className="my-2 rounded-xl bg-emerald-800 p-2 text-white">{en?'Save photos':'Fotoğrafları kaydet'}</button>
   <button disabled={processing} type="button" className="ml-3" onClick={()=>edit(undefined)}>{en?'Cancel':'Vazgeç'}</button>
  </form>:<>
   <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto">{images.map((v,i)=><figure key={i} className="relative w-full shrink-0 snap-center">
    <img src={'data:image/jpeg;base64,'+v} alt={title+' '+(i+1)} className="h-56 w-full rounded-xl bg-slate-100 object-contain"/>
    <figcaption className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 text-sm text-white">{i+1}/{images.length}</figcaption>
   </figure>)}</div>
   {mine&&<button className="mt-2 flex items-center gap-2 text-emerald-800" onClick={()=>edit(images)}><Camera size={18}/>{en?'Manage photos':'Fotoğrafları düzenle'}</button>}
  </>}
 </div>
}
