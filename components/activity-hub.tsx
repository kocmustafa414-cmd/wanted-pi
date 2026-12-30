import {useEffect,useState} from 'react'
type Mode='buyer'|'provider'
type Offer={id:number,requestId:number,requestTitle:string,price:string,status:string}
type State={profile?:{profession?:string,services?:string[]}[],request?:{id:number,title:string,owner:string}[],offer?:Offer[]}
type Listing={mine:boolean,id:string,category:string,data:{title:string}}
export type Visit=(token:string,mode:Mode,page:'profile'|'jobs'|'offers'|'serviceAdd',id?:number)=>Promise<boolean>
export function ActivityHub({token,en,visit}:{token:string,en:boolean,visit:Visit}){
 const t=(tr:string,eng:string)=>en?eng:tr
 const [tab,select]=useState(0),[busy,wait]=useState(false),[error,fail]=useState(false)
 const [records,set]=useState<{buyer:State,provider:State,counts:Record<string,number>}>()
 const [mine,list]=useState<Listing[]>(),[listError,setListError]=useState(false)
 useEffect(()=>{
  let alive=true
  const controller=new AbortController()
  async function post(resource:string,body:object){
   const r=await fetch('/api/'+resource,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'})
   if(!r.ok)throw Error()
   return r.json()
  }
  async function update(){
   try{
    const [buyer,provider,counts]=await Promise.all(['buyer','provider'].map(mode=>post('provider',{op:'state',mode,args:{}})).concat(post('provider',{op:'chat',mode:'buyer',args:{action:'counts'}})))
    if(alive){set({buyer:buyer.state,provider:provider.state,counts});fail(false)}
   }catch{if(alive)fail(true)}
   finally{if(alive)timer=window.setTimeout(()=>{if(!document.hidden)void update();else timer=window.setTimeout(update,20000)},20000)}
  }
  async function listings(){
   try{
    const owned:Listing[]=[]
    for(let offset=0;alive;offset+=50){
     const rows:Listing[]=await post('market',{action:'list',offset})
     owned.push(...rows.filter(row=>row.mine))
     if(rows.length<50)break
    }
    if(alive)list(owned)
   }catch{if(alive)setListError(true)}
  }
  let timer=0
  void update();void listings()
  return ()=>{alive=false;clearTimeout(timer);controller.abort()}
 },[token])
 const card='block w-full rounded-xl bg-white p-3 text-left font-semibold text-emerald-950 break-words'
 function action(label:string,mode:Mode,page:Parameters<Visit>[2],id?:number){
  return <button type="button" className={card} key={mode+page+id} disabled={busy} onClick={async()=>{wait(true);if(!await visit(token,mode,page,id)){fail(true);wait(false)}}}>{label} →</button>
 }
 const profile=records?.provider.profile?.[0]
 const incoming=records?.buyer.offer||[],sent=records?.provider.offer||[]
 const requests=records?.buyer.request?.filter(r=>r.owner==='me')||[]
 const notices=incoming.filter(o=>o.status==='pending'||records?.counts[o.id])
 const empty=<small>{t('Henüz kayıt yok.','No records yet.')}</small>
 const offer=(o:Offer,mode:Mode)=>action(o.requestTitle+' · '+o.price+' · '+t('Sohbet','Chat'),mode,'offers',o.id)
 return <div className="grid min-w-0 gap-2">
 {error&&<p role="alert">{t('Bilgiler alınamadı. Yenile.','Could not load. Refresh.')}</p>}
 {notices.length>0&&<button type="button" className="rounded-xl bg-amber-100 p-3 font-bold text-amber-950" onClick={()=>select(1)}>{t('Bekleyen teklif veya mesaj','Pending offer or message')} · {notices.length} →</button>}
 <div className="grid grid-cols-2 gap-2">{[t('Hizmetlerim','Services'),t('Tekliflerim','Offers'),t('Taleplerim','Requests'),t('İlanlarım','Listings')].map((title,i)=><button key={i} type="button" aria-pressed={tab===i} onClick={()=>select(i)} className={'rounded-xl py-3 font-bold '+(tab===i?'bg-emerald-800 text-white':'bg-white text-emerald-900')}>{title} {[profile?.services?.length,incoming.length+sent.length,requests.length,mine?.length][i]??''}</button>)}</div>
 {tab!==3&&!records&&!error&&'…'}
 {tab===0&&<><strong>{profile?.profession}</strong>{profile?.services?.map(s=><div key={s}>{s}</div>)}
 {action(t('Hizmet veren profilimi düzenle','Edit provider profile'),'provider','profile')}
 {action(t('Hizmet ekle veya düzenle','Manage services'),'provider','serviceAdd')}
 {action(t('Hizmet alan profilimi düzenle','Edit requester profile'),'buyer','profile')}</>}
 {tab===1&&records&&<><strong>{t('Gelen teklifler','Received')}</strong>{incoming.length?incoming.map(o=>offer(o,'buyer')):empty}
 <strong>{t('Gönderdiğim teklifler','Sent')}</strong>{sent.length?sent.map(o=>offer(o,'provider')):empty}</>}
 {tab===2&&records&&<>{requests.length?requests.map(r=><div key={r.id} className="grid gap-1"><strong>{r.title}</strong>{incoming.filter(o=>o.requestId===r.id).map(o=>offer(o,'buyer'))}</div>):empty}{action(t('Taleplerimi yönet','Manage requests'),'buyer','jobs')}</>}
 {tab===3&&(listError?t('İlanlar alınamadı.','Listings unavailable.'):!mine?'…':mine.length?mine.map(r=><a className={card} key={r.id} href={'/ilanlar/'+r.category+'#'+r.id}>{r.data.title} →</a>):empty)}
 </div>
}
