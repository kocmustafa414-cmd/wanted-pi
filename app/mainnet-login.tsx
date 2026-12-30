'use client'
import {needsCertificate} from '../lib/risk'
import {sendCertificate} from '../lib/certificate'
import {Film} from './discover'

import {Home,UserRound,Mail,MessageCircleQuestion,Megaphone,Share2,Send,Star,FlaskConical,LogOut,Menu,X,ArrowRight} from 'lucide-react'
import Archive from './archive'
import {MenuPanel,type Panel} from './menu-panel'
import Guide from './guide'
import Moderation from './moderation'
import Payments from './payments'
import Points from './points'
import ProviderFields from './provider-fields'
import Market from './market'
import Script from 'next/script'
import {useEffect, useState, useRef} from 'react'

type SDK = {
  init(options:{version:string, sandbox:boolean}):void
  authenticate(scopes:string[], incomplete:()=>void):Promise<{accessToken:string}>
}
export default function MainnetLogin({services,en,hero,language}:{language:React.ReactNode,hero:React.ReactNode,services:string[],en:boolean}){
  const [phase,setPhase]=useState('checking')
  const [name,setName]=useState('')
  const [error,setError]=useState('')

  const [panel,setPanel]=useState<Panel|null>(null)
  const [exit,setExit]=useState(false)
  const pendingExit=useRef(false)
  const leaving=useRef(false)
  const exitBox=useRef<HTMLDialogElement>(null)
  const actions=[
    ['invite',Send,'Arkadaşına tavsiye et','Invite a friend'],
    ['rate',Star,'Uygulamayı değerlendir','Rate the app'],
    ['contact',Mail,'Wanted’a ulaş','Contact Wanted'],
    ['ask',MessageCircleQuestion,'Wanted’a sor','Ask Wanted'],
    ['ads',Megaphone,'Reklam ver','Advertise'],
    ['share',Share2,'Wanted.pi’yi paylaş','Share Wanted.pi']
  ] as const
  const rewards=useRef<HTMLDetailsElement>(null)
  const jump=useRef(false)
  const [menu,setMenu]=useState(false)
  const [created,setCreated]=useState(false)
  const [filterHome,setFilterHome]=useState('')
  function goHome(){
    setMenu(false);open('');setFilterHome('');setError('');setCreated(false);jump.current=false
    window.scrollTo(0,0)
  }
  const [page,open]=useState('')

  useEffect(()=>{
    if(!exit)return
    const dialog=exitBox.current!
    dialog.showModal()
    return ()=>dialog.close()
  },[exit])
  useEffect(()=>{
    // One same-document entry, including inside the PiNet frame.
    if(phase!=='signed')return
    function arm(){
      if(!history.state?.wantedGuard)history.pushState({...history.state,wantedGuard:true},'')
    }
    arm()
    function back(){
      if(pendingExit.current)return
      if(panel){setPanel(null);return}
      if(menu){setMenu(false);return}
      if(page){goHome();return}
      pendingExit.current=true
      setExit(true)
    }
    function pop(){
      if(leaving.current||history.state?.wantedGuard)return
      arm()
      back()
    }
    function navigate(event:Event){
      const e=event as Event & {navigationType?:string,destination?:{index:number,sameDocument:boolean}}
      if(leaving.current||!e.cancelable||e.navigationType!=='traverse'||!e.destination?.sameDocument)return
      const current=nav?.currentEntry?.index
      if(current===undefined||e.destination.index>=current||!history.state?.wantedGuard)return
      e.preventDefault()
      if(e.defaultPrevented)back()
    }
    function warn(e:BeforeUnloadEvent){
      if(!pendingExit.current||leaving.current)return
      e.preventDefault()
      e.returnValue=true
    }
    const nav=(window as Window & {navigation?:EventTarget & {currentEntry?:{index:number}}}).navigation
    nav?.addEventListener('navigate',navigate)
    window.addEventListener('beforeunload',warn)
    window.addEventListener('popstate',pop)
    return ()=>{
      nav?.removeEventListener('navigate',navigate)
      window.removeEventListener('beforeunload',warn)
      window.removeEventListener('popstate',pop)
    }
  },[phase,menu,page,panel])
  useEffect(()=>{window.scrollTo(0,0)},[menu,page,phase])
  useEffect(()=>{
    if(menu&&jump.current&&rewards.current){
      jump.current=false
      rewards.current.open=true
      rewards.current.scrollIntoView({block:'start'})
    }
  },[menu])
  const token=useRef('')
  const [panelRequest,showPanel]=useState(0)
  const [branch,persist]=useState('')
  const [profession,setProfession]=useState('')
  const [photoBusy,setPhotoBusy]=useState(false)
  const editor=useRef<HTMLDialogElement>(null)
  const documentInput=useRef<HTMLInputElement>(null)
  const [details,setDetails]=useState<Record<string,string>>({})
  const [saved,setSaved]=useState(false)
  const [writing,setWriting]=useState(false)
  function close(){
    pendingExit.current=false;setPanel(null);setExit(false)
    setMenu(false);open('');setCreated(false)
    token.current=''
    setName('')
    setDetails({});setProfession('');persist('');showPanel(0)
    setSaved(false)
    setError('')
    setPhase('ready')
  }
  async function save(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(writing || photoBusy || !name.trim() || !token.current)return
    setWriting(true)
    setSaved(false)
    setError('')
    try{
      const file=documentInput.current?.files?.[0]
      if(file&&needsCertificate(profession)){
        try{await sendCertificate(file,profession.trim(),token.current);if(documentInput.current)documentInput.current.value=''}
        catch{setError(en?'Document upload failed. Use a clear JPEG or PNG up to 10 MB.':'Belge yüklenemedi. En fazla 10 MB boyutunda net bir JPEG veya PNG seç.');return}
      }
      const response=await fetch('/api/profile',{method:'POST',redirect:'error',cache:'no-store',
        headers:{Authorization:'Bearer '+token.current,'Content-Type':'application/json'},
        body:JSON.stringify({action:'profession',profession:profession.trim(),extended:true,details:profession?{...details,kind:details.kind||'individual',company:details.kind==='company'?details.company:undefined,team:details.kind==='company'?details.team:undefined}:{}})})
      if(response.status===422){setError(en?'Upload a certificate for this profession.':'Bu meslek için belge yüklemelisin.');return}
      if(response.status===401){
        close()
        setError((en?'Session expired. Sign in again.':'Pi oturumun sona erdi. Yeniden giriş yap.'))
        return
      }
      if(!response.ok)throw Error()
      const data=await response.json()
      if(data.username!==name || (data.profession||'')!==profession.trim())throw Error()
      setDetails(data.details||{});setSaved(true);persist(profession.trim())
    }catch{setError((en?'Save failed. Check your details and retry.':'Kayıt doğrulanamadı. Bilgilerini kontrol edip yeniden dene.'))}
    finally{setWriting(false)}
  }
  useEffect(()=>{
    let active=true
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),8000)
    fetch('/api/profile',{cache:'no-store',signal:controller.signal})
      .then(r=>r.ok?r.json():Promise.reject())
      .then(data=>active && setPhase(data.ready===true?'sdk':'closed'))
      .catch(()=>active && setPhase('offline')).finally(()=>clearTimeout(timer))
    return ()=>{active=false;clearTimeout(timer);controller.abort()}
  },[])
  const sdk=()=> (window as unknown as {Pi:SDK}).Pi
  async function login(){
    setPhase('busy')
    setError('')
    try{
      const {accessToken}=await sdk().authenticate(['username'],()=>{})
      if(!accessToken) throw Error()
      const response=await fetch('/api/profile',{method:'POST',redirect:'error',cache:'no-store',
        headers:{Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},
        body:JSON.stringify({action:'login',extended:true})})
      if(!response.ok){
        setError(response.status===401?(en?'Unable to verify Pi session.':'Pi oturumu doğrulanamadı.'):(en?'Profile service unavailable.':'Profil servisine ulaşılamadı.'))
        setPhase('ready')
        return
      }
      const data=await response.json()
      if(!data.username)throw Error()
      setCreated(data.created)
      token.current=accessToken
      setDetails(data.details||{});setProfession(data.profession||'');persist(data.profession||'')
      setName(data.username)
      setPhase('signed')
    }catch{
      setError((en?'Sign-in failed. Check your Pi Browser connection.':'Giriş tamamlanamadı. Pi Browser bağlantısını kontrol et.'))
      setPhase('ready')
    }
  }
  return <div className="mt-3 text-center" aria-live="polite">
    <header className="mb-5 flex items-center gap-2">
    {phase==='signed'&&<button type="button" onClick={goHome} disabled={writing} aria-label={en?'Home':'Ana sayfa'} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-emerald-800 shadow-sm"><Home size={21}/></button>}
    <strong className="min-w-0 truncate rounded-full bg-white px-2.5 py-2 text-xs font-extrabold text-emerald-800 shadow-sm">{phase==='signed'?'@'+name:en?'Pi + Web3 services':'Pi + Web3 hizmet pazarı'}</strong>
    {language}
    {phase==='signed'&&<>
      <button type="button" aria-label={en?'Menu':'Menü'} aria-expanded={menu} disabled={writing} onClick={()=>{setError('');setMenu(!menu)}} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-emerald-800 shadow-sm">{menu?<X/>:<Menu/>}</button>
    </>}
    </header>
    {!menu&&!page&&hero}
    {phase==='signed'&&!menu&&!page&&created&&<p className="mt-3 text-sm text-emerald-800">@{name} {en?'registered successfully.':'kaydı oluşturuldu.'}</p>}
    {phase==='checking' && (en?'Checking connection…':'Bağlantı kontrol ediliyor…')}
    {phase==='closed' && 'Mainnet girişi henüz etkinleştirilmedi. / Sign-in is not yet available.'}
    {phase==='sdk' && <>{(en?'Loading Pi…':'Pi yükleniyor…')}<Script src="https://sdk.minepi.com/pi-sdk.js"
      onReady={()=>{try{sdk().init({version:'2.0',sandbox:false});setPhase('ready')}catch{setPhase('offline')}}}
      onError={()=>setPhase('offline')}/></>}
    {phase==='offline' && <a className="underline" href="/">{(en?'Connection failed. Retry':'Bağlantı kurulamadı. Yeniden dene')}</a>}
    {error && <p role="alert">{error}</p>}
    {(phase==='ready'||phase==='busy') && <button className="mt-5 w-full rounded-xl bg-emerald-800 px-5 py-3 text-white"
      disabled={phase==='busy'} onClick={login}>{phase==='busy'?(en?'Verifying…':'Doğrulanıyor…'):(en?'Sign in with Pi':'Pi ile giriş yap')}</button>}
    {phase==='signed' && <Market panelRequest={panelRequest} branch={branch} menu={menu} locked={writing} filterHome={filterHome} setFilterHome={setFilterHome} back={goHome} page={page} open={key=>{setCreated(false);setError('');setMenu(false);setFilterHome('');open(key)}} en={en} services={services} token={token.current} logout={close}/>}
    {phase==='signed'&&!menu&&!page&&<button type="button" onClick={()=>{jump.current=true;setMenu(true)}} className="relative mt-3 flex min-h-28 w-full items-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-900 to-teal-950 p-3 text-left text-white shadow-md">
      <span aria-hidden="true" className="absolute -right-14 -top-10 size-36 rounded-full border border-white/10 ring-8 ring-white/5"/>
      <span aria-hidden="true" className="grid size-14 shrink-0 -rotate-12 place-items-center rounded-full border-2 border-yellow-200 bg-gradient-to-br from-yellow-100 via-amber-300 to-amber-600 text-3xl font-black text-amber-900 shadow-[0_3px_0_#a46013]"><span className="grid size-11 place-items-center rounded-full border border-amber-700/50">W</span></span>
      <span className="relative text-xs leading-relaxed">
       <span className="flex flex-wrap items-center gap-1.5"><strong className="text-base font-extrabold">{en?'Earn WANTED':'WANTED Kazan!'}</strong><span className="rounded-full border border-white/30 px-1.5 py-0.5 text-[9px] font-bold">MAINNET</span></span>
       <span className="block">{en?'Complete your profile and post listings.':'Profilini oluştur, ilan ver.'}</span>
       {en?'Earn up to ':''}<b className="text-amber-200">{en?'30 WANTED points':'30 WANTED puanına'}</b>{en?'.':' kadar kazan.'}
       <span className="mt-1 flex items-center gap-1 text-sm font-bold text-amber-200">{en?'View tasks':'Görevleri Gör'} <ArrowRight size={15}/></span>
      </span>
    </button>}
    {!page&&!menu&&<Film en={en}/>}
    {phase==='signed' && menu && <section className="wp-dark wanted-slide mt-3 space-y-3 rounded-3xl bg-white p-4 text-left shadow-sm"><h2 className="wp-heading">{en?'MY ACCOUNT':'HESABIM'}</h2><div className="rounded-2xl bg-emerald-50 p-3">
    <button type="button" aria-haspopup="dialog" onClick={()=>{editor.current?.showModal();editor.current?.scrollTo(0,0)}} className="flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left text-emerald-900">
      <UserRound size={22}/><span className="min-w-0 flex-1"><strong className="block truncate">{en?'My profile':'Profilim'} · @{name}</strong><span className="text-sm">{en?'Edit service profile':'Hizmet profilini düzenle'}</span></span><ArrowRight size={18}/>
    </button>
    <dialog ref={editor} aria-labelledby="profile-title" onCancel={e=>{if(writing)e.preventDefault()}} className="m-auto h-[100dvh] max-h-full w-full max-w-xl overflow-y-auto overscroll-contain bg-slate-50 text-slate-900 backdrop:bg-slate-950/60 sm:h-[90dvh] sm:rounded-3xl">
    <div className="sticky top-0 z-10 flex items-center justify-between bg-emerald-900 px-5 py-3 text-white">
      <h2 id="profile-title" className="font-bold">{en?'Service profile':'Hizmet profilim'}</h2>
      <button type="button" disabled={writing} onClick={()=>editor.current?.close()} className="rounded-xl border border-white/40 px-3 py-2">{en?'Back':'Geri'}</button>
    </div>
    <form onSubmit={save} onInvalidCapture={e=>{const box=(e.target as HTMLElement).closest('details');if(box)box.open=true}} className="space-y-4 text-left">
      <fieldset disabled={writing} className="min-w-0 space-y-4 p-4">
        <ProviderFields busy={setPhotoBusy} services={services} en={en} job={profession} value={details}
          choose={job=>{if(job!==profession&&!photoBusy){setDetails(({scope,specialty,bio,...common})=>common);setProfession(job);setSaved(false);setError('')}}}
          change={fields=>{setDetails(fields);setSaved(false);setError('')}}/>
        {needsCertificate(profession)&&<label key={profession} className="block rounded-xl bg-white p-3 text-sm text-slate-900">
          <strong>{en?'Professional document required':'Mesleki belge zorunlu'}</strong>
          <p>{en?'Hide unrelated personal details. Uploading does not mean verification. Skip if already uploaded for this profession.':'Gereksiz kişisel bilgileri kapat. Yükleme, doğrulama anlamına gelmez. Bu meslek için daha önce yüklediysen tekrar gerekmez.'}</p>
          <input className="mt-2 block w-full min-w-0" type="file" ref={documentInput} accept="image/jpeg,image/png" onChange={()=>setSaved(false)}/>
          JPEG / PNG · 10 MB
        </label>}
        {error&&<p className="text-sm text-red-800">{error}</p>}
        <button disabled={!name.trim()||saved||photoBusy} className="w-full rounded-xl bg-emerald-800 p-3 text-white disabled:opacity-60">
          {writing?(en?'Saving…':'Kaydediliyor…'):saved?(en?'Profile saved':'Profil kaydedildi'):(en?'Save profile':'Profili kaydet')}
        </button>
      </fieldset>
    </form></dialog>
    <div className="mt-3 grid grid-cols-2 gap-2">
    {[[1,en?'My services':'Hizmetlerim'],[2,en?'My quotes':'Tekliflerim'],[3,en?'My requests':'Taleplerim'],[4,en?'My listings':'İlanlarım'],[5,en?'Messages':'Mesajlar']] .map(([id,label])=><button type="button" key={id} disabled={writing} className="rounded-xl border bg-white px-2 py-3 text-sm font-bold text-emerald-900 last:col-span-2" onClick={()=>showPanel(n=>(Math.floor(n/10)+1)*10+Number(id))}>{label} ›</button>)}
    </div>
    </div>
    <Archive en={en} token={token.current} logout={close}/>
    <Points anchor={rewards} en={en} token={token.current} logout={close}/>
    <Payments en={en} token={token.current} logout={close}/>
    <Guide en={en}/>
    <Moderation token={token.current} en={en}/>

    </section>}
    {phase==='signed'&&menu&&<section className="wp-dark wanted-slide mt-3 rounded-3xl p-4 text-left">
      <h2 className="wp-heading">{en?'HELP AND SHARING':'YARDIM VE PAYLAŞIM'}</h2>
      {actions.map(([id,Icon,tr,english])=><button key={id} type="button" className="flex min-h-14 w-full items-center gap-3 py-3 text-left font-semibold" onClick={()=>setPanel(id)}>
        <Icon size={20}/>{en?english:tr}<ArrowRight className="ml-auto" size={16}/>
      </button>)}
      <details className="py-3 text-white">
        <summary className="flex cursor-pointer items-center gap-3 font-semibold"><FlaskConical size={20}/>{en?'Pi test payment':'Pi Test Ödeme'}</summary>
        <p className="py-3 text-sm">{en?'Test payments are available in the separate Testnet app. No Mainnet payment starts here.':'Deneme için Testnet uygulamasında Pi Test Ödeme’yi seç. Burada Mainnet ödemesi başlatılmaz.'}</p>
        <a href="https://wantedadfacbc4935.pinet.com/" target="_blank" rel="noopener noreferrer" className="underline">{en?'Open Wanted Testnet':'Wanted Testnet’i aç'}</a>
      </details>
    <button className="flex items-center gap-3 p-2 text-rose-700" disabled={writing} onClick={close}><LogOut size={19}/>{en?'Sign out':'Çıkış yap'}</button>
    </section>}
    {panel&&menu&&<MenuPanel key={panel} kind={panel} lang={en?'en':'tr'} close={()=>setPanel(null)} contact={()=>setPanel('contact')} listings={()=>{setPanel(null);setMenu(false);open('all')}}/>}
    {exit&&<dialog ref={exitBox} onCancel={event=>event.preventDefault()} aria-labelledby="exit-title" className="fixed inset-0 m-auto w-[90vw] max-w-sm rounded-3xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50">
      <h2 id="exit-title" className="text-lg font-bold">{en?'Leave Wanted.pi?':'Wanted.pi’den çıkmak istiyor musun?'}</h2>
      <div className="mt-5 flex gap-3">
        <button type="button" className="flex-1 rounded-xl bg-emerald-800 py-3 font-bold text-white" autoFocus onClick={()=>{pendingExit.current=false;setExit(false)}}>{en?'Stay':'Kal'}</button>
        <button type="button" className="flex-1 rounded-xl border py-3 font-semibold text-rose-800" onClick={()=>{
          if(!pendingExit.current||leaving.current)return
          leaving.current=true
          pendingExit.current=false
          setExit(false)
          history.go(history.length>2?-2:-1)
          window.setTimeout(()=>{leaving.current=false;if(!history.state?.wantedGuard)history.pushState({...history.state,wantedGuard:true},'')},800)
        }}>{en?'Leave':'Çık'}</button>
      </div>
    </dialog>}
  </div>
}
