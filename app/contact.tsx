'use client'
import {useState} from 'react'
import {getCountries,getCountryCallingCode,isSupportedCountry} from 'libphonenumber-js'
import {regionName} from './regions'

const input='block w-full rounded-xl border bg-white p-3'
export function Contact({en,goods,token,country}:{en:boolean,goods:boolean,token:string,country:string}){
 const [share,toggle]=useState(false),[email,address]=useState(''),[code,enter]=useState('')
 const [busy,wait]=useState(false),[verified,confirm]=useState(false),[message,say]=useState('')
 const [dial,choose]=useState('')
 const lang=en?'en':'tr'
 async function verify(issue:boolean){
  wait(true)
  try{
   const response=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({action:issue?'mailSend':'mailCheck',email,code})})
   if(response.ok&&(await response.json()).ok){
    confirm(!issue);say(issue?(en?'Check your email. Code expires in 10 minutes.':'E-postana bak. Kod 10 dakika geçerli.'):(en?'Email verified.':'E-posta doğrulandı.'))
   }else say(response.status===429?(en?'Wait 90 seconds.':'90 saniye bekle.'):response.status===400?(en?'Check email or code.':'Adresi veya kodu kontrol et.'):(en?'Email service unavailable.':'E-posta servisi kullanılamıyor.'))
  }catch{say(en?'Connection error':'Bağlantı hatası')}finally{wait(false)}
 }
 return <div className="space-y-3 rounded-2xl bg-emerald-50 p-3">
 <label className="flex gap-2"><input type="checkbox" name="share" value="yes" checked={share} onChange={e=>toggle(e.target.checked)}/>
 {goods?(en?'Show my phone to all members':'Telefonumu tüm üyelere göster'):(en?'Show my phone to anyone who submits a quote':'Telefonumu teklif verenlere göster')}</label>
 {share&&<>
 <label className="block">{en?'Calling code':'Ülke kodu'}<select className={input} name="dial" value={dial||(isSupportedCountry(country)?country:'')} required onChange={e=>choose(e.target.value)}>
 <option value="">{en?'Select country':'Ülke seç'}</option>
 {getCountries().map(c=>({c,label:regionName(c,lang)||c})).sort((a,b)=>a.label.localeCompare(b.label,lang)).map(({c,label})=><option key={c} value={c}>{label} (+{getCountryCallingCode(c)})</option>)}</select></label>
 <input required type="tel" autoComplete="tel-national" name="phone" className={input} maxLength={30} placeholder={en?'Phone number':'Telefon numarası'}/>
 <p className="text-sm">{en?'Only your email is verified. It stays private.':'Yalnızca e-posta doğrulanır ve gizli kalır. Telefon doğrulanmaz.'}</p>
 <input required type="email" className={input} placeholder={en?'Private email':'E-posta adresi'} disabled={busy} value={email} onChange={e=>{address(e.target.value);confirm(false);say('');enter('')}}/>
 {!verified&&<><button type="button" disabled={busy||!email} className="underline" onClick={()=>verify(true)}>{en?'Send code':'Kod gönder'}</button>
 <input required className={input} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>enter(e.target.value)} placeholder={en?'6-digit code':'6 haneli kod'}/>
 <button type="button" disabled={busy||code.length!==6} className="underline" onClick={()=>verify(false)}>{en?'Verify email':'E-postayı doğrula'}</button>
 <input type="hidden" name="unverified" value="yes"/></>}
 <p role="status">{message}</p></>}
 </div>
}
export function Phone({value,en}:{value?:string,en:boolean}){
 return value?<p><a className="font-semibold text-emerald-800 underline" href={'tel:'+value}>{value}</a> <small>{en?'Unverified number':'Numara doğrulanmadı'}</small></p>:null
}
