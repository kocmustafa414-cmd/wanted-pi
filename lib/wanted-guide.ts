export type Language = 'tr' | 'en'
type Pair = [string,string]
type Entry = { destination?:'pay'|'security'|'contact'|'listings', title:Pair, answer:Pair, examples:string[] }

// Only reviewed information is returned. Search and ranking stay on the device.
export const releases:Entry[] = [{
 title:['Takaslarımı nerede görürüm?','Where are my swaps?'],destination:'listings',
 answer:['Takas etkinse gerçek ilanlarda Pi ile giriş yap. İlan detayından kendi ilanını seç. Mesajlar → Takaslarım bölümünde karşı teklifleri ve durumları kontrol et. Demo ilanlara teklif gönderilemez.','When swaps are enabled, sign in with Pi in real listings. Choose your listing on the detail page. Check Messages → My swaps for counteroffers and updates. Demo posts cannot receive offers.'],
 examples:['takaslarım nerede teklif geçmişi rezervasyon','my swaps inbox history reserved']
},{
 title:['Teslimde sorun çıktı','Problem at handover'],destination:'contact',
 answer:['Teslim almadıysan onay verme. Ayrılan takasta İtiraz bildir ile gerekçeyi kaydet. Bu adım süreci durdurur. Destek için ayrıca kayıt numaranı ilet.','Do not confirm before receipt. Report a dispute on the reservation to pause it. Contact support separately with the reference.'],
 examples:['teslim alamadım itiraz hasarlı ürün','not received damaged item delivery dispute']
},{
 title:['Menüde neler değişti?','What changed in the menu?'],
 answer:['Paylaşım ve Pi testi artık tek satır. Ödemeler son ekran durumunu gösterir. Takas taslağını Wanted sor üzerinden hazırlayabilirsin.','Sharing and the Pi test now use compact rows. Payments shows the latest screen status. Prepare an exchange draft in Ask Wanted.'],
 examples:['yenilik güncelleme değişiklik sürüm','release news update version']
},{
 title:['Beyaz Kâğıt 1.3 nerede?','Where is White paper 1.3?'],
 answer:['Ana menüde Hizmet Ver’in altından aç. Üstteki dil seçimi belgenin dilini de değiştirir.','Open the menu below Offer a service. The home language selector also sets the document language.'],
 examples:['beyaz kağıt belge kitap','whitepaper document']
}]
export const topics:Entry[] = [
 {destination:'security',title:['Pi ile giriş yapamıyorum','I cannot sign in with Pi'],examples:['oturum açılmıyor giriş hata hizmet al çalışmıyor','login sign in authentication failed'],
 answer:['Pi Browser’da Wanted.pi’yi yeniden aç ve giriş iznini kontrol et. Önizlemede geçerli oturum olmayabilir. Sorun sürerse cihaz ve hata metnini Wanted ulaş üzerinden ilet.','Reopen Wanted.pi in Pi Browser and check sign-in consent. A preview may lack a valid session. If this persists, contact Wanted with the device and error text.']},
 {title:['İlanlar yüklenmiyor','Listings will not load'],examples:['ilan servisi erişilemiyor ilanlar alınamadı yenile','failed to fetch listings unavailable'],
 answer:['Kategoride Yenile’ye dokun. İlanlar hâlâ açılmıyorsa kategori adını ve zamanı desteğe bildir. Kayıt sonucu belirsizse yeni ilan açmadan önce İlanlarım’ı kontrol et.','Tap Refresh in the category. If it fails, report the category and time. Check My listings before retrying an uncertain submission.']},
 {destination:'listings',title:['Nasıl ilan veririm?','How do I post a listing?'],examples:['ilan oluştur fotoğraf yükle düzenle sil','post edit delete upload photos'],
 answer:['İlgili kategoride İlan ver’i aç. Kendi fotoğraflarını, kusurları ve fiyatı ekle. Plaka, belge ve açık adresleri gizle. Kendi kayıtlarını İlanlarım’dan yönet.','Choose a category and Post listing. Add your own photos, defects and price. Hide plates, documents and precise addresses. Manage posts in My listings.']},
 {title:['Takas veya karşı teklif nasıl yapılır?','How do I propose a swap or counteroffer?'],examples:['takas etmek istiyorum değiş tokuş fiyat farkı pazarlık','swap trade barter exchange negotiate counteroffer'],
 answer:['Aşağıdaki taslağı doldur ve gerçek ilanın mesajına kopyala. Her karşı teklifte iki ürünü, kusurları ve farkı yeniden yaz. İki taraf da son koşulları doğrulamadan teslim etme. Taslak otomatik kabul veya devir sağlamaz.','Copy your draft below into a real listing message. Restate both items, defects and any difference on each counteroffer. Confirm the latest terms together before handover. A draft does not transfer ownership.']},
 {destination:'pay',title:['Test ödemesi bekliyor','My test payment is pending'],examples:['ödeme para cüzdan bekleyen işlem tekrar test pi','pending payment wallet duplicate'],
 answer:['İkinci ödeme başlatma. Cüzdan geçmişiyle Ödemeler ekranındaki son durumu karşılaştır. Sonuç belirsizse desteğe yaz. Test işlemi ürün satın almaz.','Do not start a second payment. Compare wallet history with the last status in Payments. Contact support if unclear. Test payments do not buy goods.']},
 {title:['Hizmet talebi ve teklif','Service requests and quotes'],examples:['usta hizmet al ver teklif iş meslek','service request provider quote work'],
 answer:['Hizmet Al ile kapsam, tarih ve bütçeyi yaz. Hizmet Ver ile uygun taleplere malzeme ve işçilik dahil bir teklif sun. Ek işleri başlamadan önce mesajda teyit et.','Request a service with scope, date and budget. As a provider, quote labour and materials. Confirm any extra work in messages first.']},
 {destination:'contact',title:['Şüpheli ilan veya teslim sorunu','Suspicious listing or delivery issue'],examples:['dolandırıcı şikayet kapora şifre parola kurtarma iptal anlaşmazlık hasar','scam fraud password dispute cancellation deposit unsafe'],
 answer:['İşlemi durdur. Ödeme, parola veya doğrulama kodu gönderme. İlan numarası ve kişisel bilgileri kapatılmış hata metniyle Wanted ulaş bölümünden bildirim hazırla.','Stop the exchange. Do not send money, passwords or codes. Prepare a report in Contact Wanted with the listing ID and a redacted description.']},
 {title:['Daire ve arsa kontrolü','Property checks'],examples:['kiralık daire arsa tapu parsel emlak satılık','rent property apartment land'],
 answer:['Kiralama süresini, aidatı ve depozitoyu yazılı netleştir. Arsada ada, parsel ve imarı, satışta yetkiyi bağımsız doğrula. İlan resmi devir sağlamaz.','Confirm rent duration, fees and deposit in writing. Independently check land parcels, zoning and authority to sell. A listing cannot transfer title.']},
 {title:['Araç veya cihaz kontrolü','Vehicle and device checks'],examples:['otomobil araç araba telefon elektronik bilgisayar','vehicle car phone electronics laptop'],
 answer:['Araçta bakım ve hasar geçmişini, cihazda hesap kilidini ve çalışmasını kontrol et. Güvenli bir yerde incele. Şartlar değişirse teslimi durdur.','Check maintenance and damage history for vehicles, account locks and functionality for devices. Inspect in a safe place. Stop if terms change.']},
 ...releases
]
const words=(s:string)=>new Set(s.toLowerCase().replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'').split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['bir','nasıl','nasil','the','how','can','for','istiyorum','what','yapabilirim'].includes(w)))
// Train a small multinomial Naive Bayes intent model from reviewed bilingual examples.
// No user text is included in training, logs or network requests.
const vocabulary=new Set<string>()
const model=topics.map(topic=>{
 const counts=new Map<string,number>()
 let size=0
 for(const sample of [...topic.title,...topic.examples]){
  for(const w of words(sample)){
   vocabulary.add(w)
   counts.set(w,(counts.get(w)||0)+1)
   size++
  }
 }
 return {topic,counts,size}
})
export function suggest(text:string){
 if(!text.trim())return topics
 const tokens=new Set<string>()
 for(const word of words(text)){
  if(vocabulary.has(word)){tokens.add(word);continue}
  const stem=[...vocabulary].filter(v=>v.length>=4&&word.startsWith(v)).sort((a,b)=>b.length-a.length)[0]
  if(stem)tokens.add(stem)
 }
 if(!tokens.size)return []
 const rank=model.map(({topic,counts,size})=>{
  let score=0,hits=0
  for(const w of tokens){
   const count=counts.get(w)||0
   if(count)hits++
   score+=Math.log((count+0.2)/(size+vocabulary.size*0.2))
  }
  return {topic,hits,score}
 }).filter(x=>x.hits).sort((a,b)=>b.score-a.score)
 return rank.slice(0,3).map(x=>x.topic)
}
