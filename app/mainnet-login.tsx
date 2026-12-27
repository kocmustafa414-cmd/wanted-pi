'use client'
import {UserRound,Share2,LogOut} from 'lucide-react'
import Archive from './archive'
import Guide from './guide'
import Moderation from './moderation'
import Payments from './payments'
import Points from './points'
import {serviceNames} from './services-en'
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
  const [shareNote,setShareNote]=useState('')
  async function share(){
    const url='https://wantedpi9750.pinet.com'
    try{
      if(navigator.share){await navigator.share({title:'Wanted.pi',url});return}
      await navigator.clipboard.writeText(url)
      setShareNote(en?'Link copied':'Bağlantı kopyalandı')
    }catch(e){if((e as Error).name!=='AbortError')setShareNote(url)}
  }
  const [menu,setMenu]=useState(false)
  const [created,setCreated]=useState(false)
  const [page,open]=useState('')
  useEffect(()=>{window.scrollTo(0,0)},[menu,page,phase])
  const token=useRef('')
  const [panelRequest,showPanel]=useState(0)
  const [branch,persist]=useState('')
  const [profession,setProfession]=useState('')
  const [saved,setSaved]=useState(false)
  const [writing,setWriting]=useState(false)
  function close(){
    setMenu(false);open('');setCreated(false)
    token.current=''
    setName('')
    setProfession('');persist('');showPanel(0)
    setSaved(false)
    setError('')
    setPhase('ready')
  }
  async function save(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(writing || !name.trim() || !token.current)return
    setWriting(true)
    setSaved(false)
    setError('')
    try{
      const response=await fetch('/api/profile',{method:'POST',redirect:'error',cache:'no-store',
        headers:{Authorization:'Bearer '+token.current,'Content-Type':'application/json'},
        body:JSON.stringify({action:'profession',profession:profession.trim()})})
      if(response.status===401){
        close()
        setError((en?'Session expired. Sign in again.':'Pi oturumun sona erdi. Yeniden giriş yap.'))
        return
      }
      if(!response.ok)throw Error()
      const data=await response.json()
      if(data.username!==name || (data.profession||'')!==profession.trim())throw Error()
      setSaved(true);persist(profession.trim())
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
        body:JSON.stringify({action:'login'})})
      if(!response.ok){
        setError(response.status===401?(en?'Unable to verify Pi session.':'Pi oturumu doğrulanamadı.'):(en?'Profile service unavailable.':'Profil servisine ulaşılamadı.'))
        setPhase('ready')
        return
      }
      const data=await response.json()
      if(!data.username)throw Error()
      setCreated(data.created)
      token.current=accessToken
      setProfession(data.profession||'');persist(data.profession||'')
      setName(data.username)
      setPhase('signed')
    }catch{
      setError((en?'Sign-in failed. Check your Pi Browser connection.':'Giriş tamamlanamadı. Pi Browser bağlantısını kontrol et.'))
      setPhase('ready')
    }
  }
  return <div className="mt-3 text-center" aria-live="polite">
    <header className="mb-4 flex items-center gap-3">
    {phase==='signed'&&<>
      <button type="button" aria-label={en?'Menu':'Menü'} aria-expanded={menu} disabled={writing} onClick={()=>{setShareNote('');setError('');setMenu(!menu)}} className="rounded-xl bg-white px-3 py-1 text-2xl text-emerald-900 shadow-sm">{menu?'×':'☰'}</button>
      <strong className="truncate text-emerald-900">@{name}</strong>
    </>}
    {language}</header>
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
    {phase==='signed' && <Market panelRequest={panelRequest} branch={branch} menu={menu} locked={writing} back={()=>setMenu(true)} page={page} open={key=>{setCreated(false);setError('');setMenu(false);open(key)}} en={en} services={services} token={token.current} logout={close}/>}
    {phase==='signed' && menu && <section className="wanted-slide mt-3 space-y-3 rounded-3xl bg-white p-4 text-left shadow-sm"><details className="rounded-2xl bg-emerald-50 p-4"><summary className="flex items-center gap-3 cursor-pointer font-bold text-emerald-900 py-2"><UserRound size={20}/>{en?"My profile":"Profilim"} · @{name}</summary><form onSubmit={save} className="space-y-4 text-left">
      <fieldset disabled={writing} className="space-y-3">
        <label className="block">{en?'Offer services · Specialty':'Hizmet ver · Uzmanlık alanım'}
          <select className="block w-full rounded-xl border bg-white p-3" value={profession} onChange={e=>{setProfession(e.target.value);setSaved(false)}}>
          <option value="">{en?'Not offering services':'Hizmet vermiyorum'}</option>
          {profession&&!services.includes(profession)&&<option value={profession}>{profession}</option>}
          {services.map(s=><option key={s} value={s}>{en?serviceNames[s]||s:s}</option>)}</select>
        </label>
        <button disabled={!name.trim()||saved} className="w-full rounded-xl bg-emerald-800 p-3 text-white disabled:opacity-60">
          {writing?(en?'Saving…':'Kaydediliyor…'):saved?(en?'Profile saved':'Profil kaydedildi'):(en?'Save profile':'Profili kaydet')}
        </button>
      </fieldset>
    </form>
    <button type="button" disabled={writing} className="mt-3 w-full rounded-xl border bg-white p-3 font-bold text-emerald-900" onClick={()=>showPanel(n=>n+1)}>{en?'My listings and matching jobs':'İlanlarım ve branşımdaki işler'} ›</button>
    </details>
    <Archive en={en} token={token.current} logout={close}/>
    <Points en={en} token={token.current} logout={close}/>
    <Payments en={en} token={token.current} logout={close}/>
    <Guide en={en}/>
    <Moderation token={token.current} en={en}/>
    <button className="flex items-center gap-3 p-2 font-semibold text-emerald-800" onClick={share}><Share2 size={19}/>{en?'Invite a friend':'Arkadaşına tavsiye et'}</button>
    {shareNote&&<p className="break-all select-all text-sm" role="status">{shareNote}</p>}
    <button className="flex items-center gap-3 p-2 text-rose-700" disabled={writing} onClick={close}><LogOut size={19}/>{en?'Sign out':'Çıkış yap'}</button>
    </section>}
  </div>
}
