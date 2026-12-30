import {BookOpen,ChevronDown} from 'lucide-react'

export default function Guide({en}:{en:boolean}){
 const rows=[
  [BookOpen,en?'White paper':'Beyaz Kâğıt',<>
    <p>{en?'Wanted.pi connects people looking for services with providers. Post a request, compare quotes and select one to start a private chat.':'Wanted.pi hizmet arayanlarla hizmet verenleri buluşturur. Talep oluştur, teklifleri karşılaştır ve özel sohbet başlatmak için birini seç.'}</p>
    <p>{en?'For property, vehicles or electronics, choose a category to post a listing. Describe any swap you would accept. Keep contact details out of public posts.':'Gayrimenkul, araç veya elektronik ilanı vermek için ilgili kategoriyi aç. Takasa açıksan koşullarını belirt. İletişim bilgilerini ilana yazma.'}</p>
    <p>{en?'Pi amounts are quotes. Payments are disabled. WANTED points are for in-app tasks only and cannot be transferred or exchanged for Pi.':'Pi tutarları teklifleri gösterir. Ödeme kapalıdır. WANTED görev puanları uygulama içinde kalır, devredilemez ve Pi’ye çevrilemez.'}</p>
  </>],
 ] as const
 return <div className="divide-y divide-slate-100">{rows.map(([Icon,label,content])=><details key={label} className="group">
  <summary className="flex cursor-pointer items-center gap-3 py-3 font-semibold text-emerald-900"><Icon size={20}/>{label}<ChevronDown className="ml-auto group-open:rotate-180" size={16}/></summary>
  <div className="wanted-slide space-y-3 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-slate-700">{content}</div>
 </details>)}</div>
}
