'use client'
import Moderation from './moderation'
import Payments from './payments'
import Points from './points'
import Market from './market'
import Script from 'next/script'
import {useEffect, useState, useRef} from 'react'

type SDK = {
  init(options:{version:string, sandbox:boolean}):void
  authenticate(scopes:string[], incomplete:()=>void):Promise<{accessToken:string}>
}
export default function MainnetLogin({services,en}:{services:string[],en:boolean}){
  const [phase,setPhase]=useState('checking')
  const [name,setName]=useState('')
  const [error,setError]=useState('')
  const [exists,setExists]=useState(false)
  const token=useRef('')
  const [profession,setProfession]=useState('')
  const [saved,setSaved]=useState(false)
  const [writing,setWriting]=useState(false)
  function close(){
    setExists(false)
    token.current=''
    setName('')
    setProfession('')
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
        body:JSON.stringify({action:'save',name:name.trim(),profession:profession.trim()})})
      if(response.status===401){
        close()
        setError((en?'Session expired. Sign in again.':'Pi oturumun sona erdi. Yeniden giriş yap.'))
        return
      }
      if(!response.ok)throw Error()
      const data=await response.json()
      if(data.name!==name.trim() || (data.profession||'')!==profession.trim())throw Error()
      setExists(true)
      setSaved(true)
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
        body:JSON.stringify({action:'view'})})
      if(!response.ok){
        setError(response.status===401?(en?'Unable to verify Pi session.':'Pi oturumu doğrulanamadı.'):(en?'Profile service unavailable.':'Profil servisine ulaşılamadı.'))
        setPhase('ready')
        return
      }
      const data=await response.json()
      setExists(!!data.name)
      token.current=accessToken
      setProfession(data.profession||'')
      setName(data.name||'')
      setPhase('signed')
    }catch{
      setError((en?'Sign-in failed. Check your Pi Browser connection.':'Giriş tamamlanamadı. Pi Browser bağlantısını kontrol et.'))
      setPhase('ready')
    }
  }
  return <div className="mt-4" aria-live="polite">
    {phase==='checking' && (en?'Checking connection…':'Bağlantı kontrol ediliyor…')}
    {phase==='closed' && 'Mainnet girişi henüz etkinleştirilmedi. / Sign-in is not yet available.'}
    {phase==='sdk' && <>{(en?'Loading Pi…':'Pi yükleniyor…')}<Script src="https://sdk.minepi.com/pi-sdk.js"
      onReady={()=>{try{sdk().init({version:'2.0',sandbox:false});setPhase('ready')}catch{setPhase('offline')}}}
      onError={()=>setPhase('offline')}/></>}
    {phase==='offline' && <a className="underline" href="/">{(en?'Connection failed. Retry':'Bağlantı kurulamadı. Yeniden dene')}</a>}
    {error && <p role="alert">{error}</p>}
    {(phase==='ready'||phase==='busy') && <button className="rounded-xl bg-emerald-800 px-5 py-3 text-white"
      disabled={phase==='busy'} onClick={login}>{phase==='busy'?(en?'Verifying…':'Doğrulanıyor…'):(en?'Sign in with Pi':'Pi ile giriş yap')}</button>}
    {phase==='signed' && <form onSubmit={save} className="space-y-4 text-left">
      <h2 className="font-bold text-lg">{(en?'My profile':'Profilim')}</h2>
      <p>{(en?'Pi account verified. These details are private.':'Pi hesabın doğrulandı. Bu bilgiler yalnızca kendi profilinde görünür.')}</p>
      <fieldset disabled={writing} className="space-y-3">
        <label className="block">{(en?'Full name':'Ad soyad')}
          <input className="block w-full rounded-xl border bg-white p-3" required maxLength={60}
            autoComplete="name" value={name} onChange={e=>{setName(e.target.value);setSaved(false)}}/>
        </label>
        <label className="block">{(en?'Profession (optional)':'Meslek (isteğe bağlı)')}
          <input className="block w-full rounded-xl border bg-white p-3" maxLength={80}
            value={profession} onChange={e=>{setProfession(e.target.value);setSaved(false)}}/>
        </label>
        <button disabled={!name.trim()||saved} className="w-full rounded-xl bg-emerald-800 p-3 text-white disabled:opacity-60">
          {writing?(en?'Saving…':'Kaydediliyor…'):saved?(en?'Profile saved':'Profil kaydedildi'):(en?'Save profile':'Profili kaydet')}
        </button>
        <button type="button" className="underline" onClick={close}>{(en?'Close profile':'Profili kapat')}</button>
      </fieldset>
    </form>}
    {phase==='signed' && exists && <Points en={en} token={token.current} logout={close}/>}
    {phase==='signed' && exists && <Payments en={en} token={token.current} logout={close}/>}
    {phase==='signed' && exists && <Moderation token={token.current} en={en}/>}
    {phase==='signed' && exists && <Market en={en} services={services} token={token.current} logout={close}/>}
  </div>
}
