'use client'
import {ActivityHub,type Visit} from './activity-hub'
import {useState,useRef,useEffect} from 'react'
import {allowed} from '../lib/reward-trial'
type Snapshot={name:string|null,balance:number,favorites:number,activity:{kind:string,at:string}[],tasks:{key:string,claimed:string|null,completed:string,points:number}[]}
export function RewardProfile({en,login,startTasks,edit,visit}:{visit:Visit;en:boolean,login:()=>Promise<string>,startTasks:boolean,edit:(role:'buyer'|'provider')=>void}){
 const [active,show]=useState(false),[tab,open]=useState(startTasks?'tasks':''),[data,set]=useState<Snapshot|null>(null)
 const heading=useRef<HTMLButtonElement>(null)
 useEffect(()=>{
  if(active&&startTasks){
   heading.current?.focus({preventScroll:true})
   heading.current?.scrollIntoView({block:'start'})
  }
 },[active,startTasks])
 const [busy,wait]=useState(false),[error,fail]=useState(false),[limit,more]=useState(10)
 const token=useRef(''),lock=useRef(false)
 useEffect(()=>show(allowed(window.location.origin)),[])
 if(!active)return null
 const t=(a:string,b:string)=>en?b:a
 const labels:Record<string,string>={buyer:t('Hizmet alan profili','Service requester profile'),provider:t('Hizmet veren profili','Service provider profile'),'satilik-arsa':t('Satılık Arsa','Land for sale'),'satilik-daire':t('Satılık Daire','Apartment for sale'),'kiralik-daire':t('Kiralık Daire','Rental apartment'),'arac-alim-satim':t('Araç Alım Satım','Vehicles'),'teknoloji-elektronik':t('Teknoloji ve Elektronik','Electronics')}
 const kinds:Record<string,string>={profile:'Profil',request:'Talep',offer:'Teklif',job:'İş',message:'Gönderilen mesaj',listing:'İlan',trade:'Takas',review:'Değerlendirme'}
 const date=(s:string)=>new Date(s).toLocaleString(en?'en-GB':'tr-TR')
 const btn='rounded-xl bg-emerald-700 text-white font-bold px-3 py-2 disabled:opacity-50'
 async function load(claim?:string){
  if(lock.current)return
  lock.current=true;wait(true);fail(false)
  let timer:number|undefined
  try{
   if(!token.current)token.current=await Promise.race([login(),new Promise<never>((_,reject)=>{timer=window.setTimeout(()=>reject(Error()),25000)})])
   if(!token.current)throw Error()
   const r=await fetch('/api/provider',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+token.current},body:JSON.stringify({op:'rewards',mode:'buyer',args:{claim}})})
   if(!r.ok)throw Error()
   const snapshot=await r.json()
   if(!Array.isArray(snapshot.tasks)||!Array.isArray(snapshot.activity))throw Error()
   set(snapshot)
  }catch{token.current='';set(null);fail(true)}
  finally{clearTimeout(timer);wait(false);lock.current=false}
 }
 return <>{['profile','tasks'].map(key=><div key={key}>
  <button ref={key==='tasks'?heading:undefined} type="button" className="wp-account-row flex w-full items-center gap-3 px-2 py-2 text-left text-slate-900" aria-expanded={tab===key} onClick={()=>open(tab===key?'':key)}>
   <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 font-black text-emerald-800">{key==='profile'?'👤':'W'}</span>
   <span className="flex-1"><strong className="block text-sm">{key==='profile'?t('Profilim','My profile'):t('WANTED ödülleri','WANTED rewards')}</strong>
   <small className="block text-slate-600">{key==='profile'?t('Hizmetlerim, tekliflerim, taleplerim ve ilanlarım','Services, offers, requests and listings'):t('Görevler ve Claim','Tasks and claims')}</small></span>{tab===key?'⌃':'›'}
  </button>
  {tab===key&&<section className="grid gap-3 rounded-2xl bg-emerald-50 p-3 text-sm text-slate-900">
   {key==='profile'&&<button type="button" disabled={busy} className={btn} onClick={()=>edit('provider')}>{t('Hizmet profilini düzenle','Edit service profile')} →</button>}
   <small>{t('Testnet puanı. Gerçek token veya Mainnet aktarım garantisi yoktur.','Testnet points only. No token or guaranteed Mainnet transfer.')}</small>
   {error&&<p role="alert">{t('Puanlar doğrulanamadı. Yeniden giriş yap.','Could not verify points. Sign in again.')}</p>}
   <button type="button" className={btn} disabled={busy} onClick={()=>load()}>{busy?'…':data?t('Yenile','Refresh'):t('Pi ile giriş yap','Sign in with Pi')}</button>
   {key==='tasks'&&!data&&<>
    <small>{t('Puanlarını görmek ve Claim için Pi ile giriş yap. Profilini oluşturmak veya düzenlemek için rolünü seç.','Sign in to view points and claim. Choose a role to create or edit your profile.')}</small>
    {(['buyer','provider'] as const).map(id=><button key={id} type="button" disabled={busy} className="rounded-xl bg-white p-3 text-left font-bold text-emerald-800" onClick={()=>edit(id)}>{labels[id]} +{id==='buyer'?5:10} →</button>)}
    <small>{t('Beş ilan kategorisinin her birinde ilk ilan +3 puan.','First listing in each of five categories earns 3 points.')}</small>
   </>}
   {key==='profile'&&data&&<ActivityHub token={token.current} en={en} visit={visit}/>}
   {data&&<>
    <div aria-live="polite" className="rounded-xl bg-[#10362f] p-4 text-white break-words">{data.name}
     <strong className="block text-xl">{data.balance} WANTED</strong>{t('Alınabilir','Ready to claim')} +{data.tasks.reduce((n,x)=>n+(x.claimed?0:x.points),0)}
    </div>
    {key==='tasks'?<>
     <small>{t('Her kategoride ilk kayıtlı ilan +3. Hizmet veren profiline meslek veya hizmet ekle.','First listing per category +3. Add a profession or service to your provider profile.')}</small>
     {Object.entries(labels).map(([id,label])=>{
      const task=data.tasks.find(x=>x.key===id)
      return <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-2" key={id}><span>{label} +{task?.points??(id==='buyer'?5:id==='provider'?10:3)}</span>
       {task?.claimed?<small>{t('Alındı ✓','Claimed ✓')}</small>:task?<button type="button" className={btn} aria-label={'Claim '+label} disabled={busy} onClick={()=>load(id)}>Claim</button>:id==='buyer'||id==='provider'?<button type="button" disabled={busy} className={btn} onClick={()=>edit(id)}>{t('Profil oluştur','Set up profile')}</button>:<a className="font-bold text-emerald-800" href={'/ilanlar/'+id}>{t('İlanlara git','Listings')} →</a>}</div>
     })}
    </>:<>
     <button type="button" className={btn} onClick={()=>open('tasks')}>{t('Ödülleri gör','View rewards')}</button>
     <strong>{t('Puan geçmişi','Point history')}</strong>
     {data.tasks.map(x=><div key={x.key}>{labels[x.key]} · {x.claimed?'+'+x.points:t('Claim bekliyor','Ready to claim')}<small className="block">{date(x.claimed||x.completed)}</small></div>)}
     <strong>{t('Favoriler','Favorites')} · {data.favorites}</strong>
     <strong>{t('Hareketlerim','Activity')} · {data.activity.length}</strong>
     {data.activity.slice(0,limit).map((x,i)=><div className="border-t border-emerald-100 pt-1" key={i}>{en?x.kind:kinds[x.kind]||x.kind}<small className="block">{date(x.at)}</small></div>)}
     {data.activity.length>limit&&<button type="button" className={btn} onClick={()=>more(limit+20)}>{t('Daha fazla','Show more')}</button>}
    </>}
   </>}
  </section>}
 </div>)}</>
}
