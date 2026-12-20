'use client'
import {useRef,useState,useEffect} from 'react'

type Access={details:{email?:string;phone?:string};email:boolean;phone:boolean;active:boolean;enabled:boolean;paid:boolean;pending:string|null;revision:number}
type Props={job:number;buyer:boolean;en:boolean;call:(args:Record<string,unknown>)=>Promise<unknown>}
export function ContactAccess({job,buyer,en,call}:Props){
 const t=(a:string,b:string)=>en?b:a
 const [data,set]=useState<Access|null>(null)
 const [busy,loading]=useState(false)
 const [notice,say]=useState('')
 const lock=useRef(false)
 const request=async(action:string,extra:object={})=>await call({job,action,...extra}) as Access
 const finish=()=>{lock.current=false;loading(false)}
 function fail(){
   set(null)
   say(t('Sonuç doğrulanamadı. Yeni ödeme yapmadan önce durumu ve cüzdan geçmişini kontrol et.','Could not verify. Check status and wallet history before paying again.'))
   finish()
 }
 useEffect(()=>{
   if(!data||buyer)return
   const clear=()=>set(null)
   const timer=setTimeout(clear,60000)
   document.addEventListener('visibilitychange',clear)
   return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',clear)}
 },[data,buyer])
 async function run(action:string,extra:object={}){
   if(lock.current)return
   lock.current=true
   loading(true)
   say('')
   try{
    if(action!=='pay'){
      const next=await request(action,extra)
      set(next)
      if(action==='consent')say(t('Paylaşım tercihin kaydedildi.','Sharing preference saved.'))
      finish()
      return
    }
    const current=await request('status')
    set(current)
    if(!current.enabled||current.paid||current.pending||!current.active||(!current.phone&&!current.email)||data?.revision!==current.revision){finish();return}
    const sdk=window.Pi
    if(!sdk)throw Error()
    let incomplete=false
    await sdk.authenticate(['payments'],()=>{incomplete=true})
    if(incomplete){say(t('Önce bekleyen Pi işlemini kontrol et.','Check your pending Pi payment first.'));finish();return}
    if(!window.confirm(t('Bu işte izin verilen iletişim bilgilerini görmek için 0,1 Test Pi ödemek istiyor musun?','Pay 0.1 Test Pi to see the contact details shared for this job?'))){finish();return}
    await sdk.createPayment({amount:0.1,memo:'Wanted.pi Testnet contact #'+job,
      metadata:{app:'wanted.pi',type:'contact-test-v1',job:String(job),revision:String(current.revision)}},{
      async onReadyForServerApproval(payment){
        try{await request('approve',{payment})}catch{fail()}
      },
      async onReadyForServerCompletion(payment,tx){
        try{set(await request('verify',{payment,tx}));finish()}catch{fail()}
      },
      onCancel(){set(null);say(t('İptal edildi. Durumu tekrar kontrol et.','Cancelled. Check status again.'));finish()},
      onError(){fail()}
    })
   }catch{fail()}
 }
 const style='rounded-xl bg-emerald-800 text-white px-3 py-2 text-sm font-bold disabled:opacity-50'
 return <section className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-slate-900 space-y-2 break-words">
   <strong>{buyer?t('İletişim paylaşımı','Contact sharing'):t('Müşteri iletişimi','Customer contact')}</strong>
   <p>{t('Mesajlaşma ücretsiz. İzin yalnızca bu iş için geçerli ve geri alınabilir.','Chat is free. Permission applies only to this job and can be withdrawn.')}</p>
   <button className={style} disabled={busy} onClick={()=>run('status')}>{busy?'…':t('İletişim durumunu kontrol et','Check contact status')}</button>
   {notice&&<p role="status">{notice}</p>}
   {data&&(!data.active?<p>{t('Erişim kapalı.','Access closed.')}</p>:buyer?<form key={data.revision} className="space-y-2" onSubmit={e=>{
     e.preventDefault()
     const form=new FormData(e.currentTarget)
     void run('consent',{email:form.has('email'),phone:form.has('phone')})
   }}>
    <p>{t('Seçtiğin bilgiler, kabul ettiğin hizmet verene 0,1 Test Pi ödemesi sonrası görünür. Önceden gördüğü bilgileri geri alamazsın.','The accepted provider can view selected details after paying 0.1 Test Pi. Previously seen information cannot be recalled.')}</p>
    {!data.details.email&&!data.details.phone?<p>{t('Önce profiline telefon veya e-posta ekle.','Add a phone or email to your profile first.')}</p>:<>
     {data.details.email&&<label className="block"><input type="checkbox" name="email" defaultChecked={data.email}/> {data.details.email}</label>}
     {data.details.phone&&<label className="block"><input type="checkbox" name="phone" defaultChecked={data.phone}/> {data.details.phone}</label>}
     <button disabled={busy} className={style}>{t('İzni kaydet','Save permission')}</button>
    </>}
   </form>:<>
    {data.pending?<button className={style} disabled={busy} onClick={()=>run('verify',{payment:data.pending})}>{t('Bekleyen işlemi doğrula','Verify pending payment')}</button>:
     !data.email&&!data.phone?<p>{t('Müşteri paylaşım izni vermedi.','No sharing permission.')}</p>:
     data.paid?<div><p>{data.details.email}</p><p>{data.details.phone}</p></div>:
     !data.enabled?<p>{t('Testnet iletişim ödemesi kapalı.','Testnet contact payments disabled.')}</p>:
     <button className={style} disabled={busy} onClick={()=>run('pay')}>{[data.phone&&t('Telefon','Phone'),data.email&&t('E-posta','Email')].filter(Boolean).join(' + ')} · {t('0,1 Test Pi ile aç','Unlock for 0.1 Test Pi')}</button>}
   </>)}
 </section>
}
