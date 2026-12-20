'use client'
import {useState} from 'react'

type Decision='dismissed'|'escalated'
type Report={case_id:number;offer_id:number;reason:string;reported_at:string;outcome:Decision|null;reviewed_at:string|null}

export function ReportReview({en}:{en:boolean}){
  const [items,setItems]=useState<Report[]|null>(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const t=(tr:string,english:string)=>en?english:tr
  const date=(stamp:string)=>new Date(stamp).toLocaleString(en?'en-GB':'tr-TR')
  const labels={dismissed:t('İşlem yapılmadan kapatıldı','Closed without action'),escalated:t('Ayrıntılı inceleme gerekli','Further review needed')}
  async function review(id?:number,decision?:Decision){
    if(busy)return
    if(decision&&!window.confirm('#'+id+' · '+(decision==='dismissed'?labels.dismissed:labels.escalated)+'\n'+t('Bu kararı kaydetmek istiyor musun?','Save this decision?')))return
    setBusy(true)
    setError('')
    try{
      const r=await fetch('/api/admin',{method:decision?'PATCH':'PUT',redirect:'error',cache:'no-store',
        headers:{'x-wanted-admin':'1','x-review':'reports','Content-Type':'application/json'},
        body:decision?JSON.stringify({id,decision}):undefined})
      if(!r.ok){
        setItems(null)
        setError(r.status===401||r.status===403?t('Yönetici olarak tekrar giriş yap.','Sign in again as administrator.'):
          r.status===409?t('Karar zaten verilmiş. Listeyi yenile.','Already reviewed. Refresh the list.'):
          t('Şikâyet servisine ulaşılamadı. Listeyi yenile.','Reports unavailable. Refresh the list.'))
        return
      }
      setItems((await r.json()).reports)
    }catch{
      setItems(null)
      setError(t('Sonuç doğrulanamadı. Listeyi yenile.','Result unknown. Refresh the list.'))
    }finally{setBusy(false)}
  }
  return <section aria-busy={busy} className="my-4 rounded-3xl border border-emerald-100 bg-white p-4 text-slate-900">
    <h3 className="font-bold text-lg">{t('Hizmet sohbeti şikâyetleri','Service chat reports')}</h3>
    <p className="my-2 text-sm text-slate-600">{t('En eski 50 açık kayıt ve son 20 karar gösterilir. Kararlar kullanıcı hesabını etkilemez.','Shows up to 50 oldest open reports and 20 latest decisions. Decisions do not affect accounts.')}</p>
    <button disabled={busy} className="rounded-xl bg-emerald-700 px-4 py-3 text-white" onClick={()=>review()}>{busy?'…':items?t('Yenile','Refresh'):t('Şikâyetleri getir','Load reports')}</button>
    {error&&<p role="alert">{error}</p>}
    {items?.length===0&&<p role="status">{t('Şikâyet yok.','No reports.')}</p>}
    {items?.map(r=><article key={r.case_id} className="mt-4 border-t pt-3 text-sm">
      <strong>#{r.case_id} · {t('Teklif','Offer')} #{r.offer_id}</strong>
      <p>{date(r.reported_at)}</p>
      <p className="my-2 break-words" dir="auto">{r.reason}</p>
      {r.outcome?<p className="font-semibold">{(r.outcome==='dismissed'?labels.dismissed:labels.escalated)} · {r.reviewed_at&&date(r.reviewed_at)}</p>:
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} className="rounded-xl bg-amber-100 p-3" onClick={()=>review(r.case_id,'escalated')}>{t('İnceleme için işaretle','Flag for review')}</button>
          <button disabled={busy} className="rounded-xl bg-slate-100 p-3" onClick={()=>review(r.case_id,'dismissed')}>{t('İşlemsiz kapat','Dismiss')}</button>
        </div>}
    </article>)}
  </section>
}
