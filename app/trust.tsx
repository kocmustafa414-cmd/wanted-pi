'use client'
import {useState} from 'react'
import {ShieldAlert,Star,CheckCircle2} from 'lucide-react'

type Run=(action:string, fields:Record<string,string>)=>Promise<boolean>
type Target={id:string,score:{average:number|null,count:number}}
type Job=Target & {service:boolean,confirmed:boolean,peer_confirmed:boolean,rated:number|null}
type Common={en:boolean,run:Run}
const btn='w-full rounded-xl bg-emerald-800 text-white p-3 font-semibold disabled:opacity-50'
export function Reputation({item,en}:{item:Target,en:boolean}){
 const score=item.score
 if(!score?.count)return <p className="text-xs text-slate-600">{en?'No service reviews yet':'Henüz hizmet değerlendirmesi yok'}</p>
 return <p className="flex items-center gap-1 text-sm text-emerald-900">
 <Star size={16} fill="currentColor" aria-hidden="true"/>
 <strong>{score.average?.toLocaleString(en?'en':'tr',{minimumFractionDigits:1,maximumFractionDigits:1})} / 5</strong>
 · {score.count} {en?'service ratings':'hizmet değerlendirmesi'}</p>
}
export function Report({en,run,item,kind}:Common & {item:Target,kind:'listing'|'offer'|'request'|'thread'}){
 const [sent,setSent]=useState(false)
 const [problem,setProblem]=useState(false)
 if(sent)return <p role="status" className="text-emerald-800 text-sm">{en?'Report recorded privately.':'Şikâyetin gizli olarak kaydedildi.'}</p>
 return <details className="mt-3 text-sm">
 <summary className="cursor-pointer text-slate-700"><ShieldAlert className="inline mr-1" size={16}/>{en?'Report':'Şikâyet et'}</summary>
 <form className="mt-2 space-y-3 rounded-xl bg-white border p-3" onSubmit={async e=>{
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  const ok=await run('report',{kind,id:item.id,reason:String(data.get('reason')),details:String(data.get('details')).trim()})
  setSent(ok);setProblem(!ok)
 }}>
 <p>{en?'Only the support team can see this report. Omit contact and wallet details.':'Şikâyetini yalnızca destek ekibi görebilir. İletişim ve cüzdan bilgilerini yazma.'}</p>
 <select name="reason" className="w-full border rounded-xl p-2" defaultValue="" required aria-label={en?'Reason':'Neden'}>
 <option value="" disabled>{en?'Choose a reason':'Neden seç'}</option>
 <option value="fraud">{en?'Suspected fraud':'Dolandırıcılık şüphesi'}</option>
 <option value="abuse">{en?'Abuse or harassment':'Hakaret veya taciz'}</option>
 <option value="unsafe">{en?'Unsafe content':'Tehlikeli içerik'}</option>
 <option value="spam">{en?'Spam':'İstenmeyen içerik'}</option>
 <option value="other">{en?'Other':'Diğer'}</option>
 </select>
 <textarea name="details" className="w-full rounded-xl border p-3" required maxLength={1000} placeholder={en?'What happened?':'Ne oldu?'}/>
 <button className={btn}>{en?'Submit report':'Şikâyeti gönder'}</button>
 {problem&&<p role="alert">{en?'Check the notice above.':'Yukarıdaki uyarıyı kontrol et.'}</p>}
 </form></details>
}
export function JobStatus({item,en,run}:Common & {item:Job}){
 const [stars,choose]=useState(0)
 return <div className="bg-white rounded-2xl p-4 space-y-3 border text-sm">
 <Reputation item={item} en={en}/>
 {item.service&&(!item.confirmed?
 <details><summary className="font-bold text-emerald-800 cursor-pointer">{en?'Confirm work is complete':'İşin tamamlandığını doğrula'}</summary>
 <p className="my-3">{en?'Only confirm completed work. This cannot be undone and does not transfer Pi.':'Yalnızca biten işi onayla. Bu işlem geri alınamaz ve Pi aktarmaz.'}</p>
 <button className={btn} onClick={()=>run('finish',{id:item.id})}>{en?'Yes, the work is complete':'Evet, iş tamamlandı'}</button></details>
 :!item.peer_confirmed?<p>{en?'Waiting for the other person. Refresh to check.':'Karşı tarafın onayı bekleniyor. Kontrol etmek için Yenile’ye dokun.'}</p>
 :item.rated?<p><CheckCircle2 className="inline text-emerald-800" size={18}/> {en?'Your rating':'Verdiğin puan'} · {item.rated}/5</p>
 :<div className="space-y-2"><strong>{en?'Rate the other person':'Karşı tarafı değerlendir'}</strong>
 <p>{en?'One rating per job. Your rating affects the visible average.':'Her iş için bir puan verebilirsin. Puanın görünen ortalamaya yansır.'}</p>
 <div className="flex justify-between">{[1,2,3,4,5].map(n=><button type="button" key={n} className="p-2 text-amber-700" aria-label={n+'/5'} aria-pressed={stars===n} onClick={()=>choose(n)}><Star size={22} fill={n<=stars?'currentColor':'none'}/></button>)}</div>
 <button disabled={!stars} className={btn} onClick={()=>run('review',{id:item.id,stars:String(stars)})}>{en?'Submit rating':'Puanı gönder'} {stars||'–'}/5</button></div>)}
 <Report en={en} run={run} kind="thread" item={item}/>
 </div>
}
