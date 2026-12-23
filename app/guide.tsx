import {useState} from 'react'
import {BookOpen,ShieldCheck,Star,ChevronDown} from 'lucide-react'

export default function Guide({en}:{en:boolean}){
 const [rating,rate]=useState(0)
 const email='kocmustafa414@gmail.com'
 const rows=[
  [BookOpen,en?'White paper':'Beyaz Kâğıt',<>
    <p>{en?'Wanted.pi connects people looking for services with providers. Post a request, compare quotes and select one to start a private chat.':'Wanted.pi hizmet arayanlarla hizmet verenleri buluşturur. Talep oluştur, teklifleri karşılaştır ve özel sohbet başlatmak için birini seç.'}</p>
    <p>{en?'For property, vehicles or electronics, choose a category to post a listing. Describe any swap you would accept. Keep contact details out of public posts.':'Gayrimenkul, araç veya elektronik ilanı vermek için ilgili kategoriyi aç. Takasa açıksan koşullarını belirt. İletişim bilgilerini ilana yazma.'}</p>
    <p>{en?'Pi amounts are quotes. Payments are disabled. WANTED points are for in-app tasks only and cannot be transferred or exchanged for Pi.':'Pi tutarları teklifleri gösterir. Ödeme kapalıdır. WANTED görev puanları uygulama içinde kalır, devredilemez ve Pi’ye çevrilemez.'}</p>
  </>],
  [ShieldCheck,en?'Sign-in and security':'Giriş ve hesap güvenliği',<>
    <p>{en?'Sign in with Pi. Wanted.pi uses your verified username and has no separate password. Sign out on shared devices.':'Pi ile giriş yap. Wanted.pi doğrulanmış kullanıcı adını kullanır. Ayrı bir şifre oluşturman gerekmez. Ortak cihazlarda çıkış yap.'}</p>
    <p>{en?'Never share your passphrase, password or verification codes. Report suspicious posts or messages using the report option.':'Cüzdan kurtarma kelimelerini, şifreni veya doğrulama kodlarını paylaşma. Şüpheli ilanları ve mesajları şikâyet seçeneğiyle bildir.'}</p>
  </>],
  [Star,en?'Rate the app':'Uygulamayı değerlendir',<>
    <div className="flex justify-between">{[1,2,3,4,5].map(n=><button key={n} type="button" className="p-2" aria-label={n+(en?' stars':' yıldız')} aria-pressed={rating===n} onClick={()=>rate(n)}><Star className={rating>=n?'fill-amber-400 text-amber-500':'text-slate-400'}/></button>)}</div>
    <p>{en?'Send feedback by email. You can edit the draft before sending.':'Geri bildirimin e-postayla iletilir. Göndermeden önce taslağı düzenleyebilirsin.'}</p>
    <a className="block font-semibold text-emerald-800 underline" href={'mailto:'+email+'?subject='+encodeURIComponent('Wanted.pi '+(en?'Feedback':'Geri bildirim')+(rating?' '+rating+'/5':''))}>{en?'Open draft':'Taslağı aç'}</a>
    <span className="select-all">{email}</span>
  </>]
 ] as const
 return <div className="divide-y divide-slate-100">{rows.map(([Icon,label,content])=><details key={label} className="group">
  <summary className="flex cursor-pointer items-center gap-3 py-3 font-semibold text-emerald-900"><Icon size={20}/>{label}<ChevronDown className="ml-auto group-open:rotate-180" size={16}/></summary>
  <div className="wanted-slide space-y-3 rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-slate-700">{content}</div>
 </details>)}</div>
}
