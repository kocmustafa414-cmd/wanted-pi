export default function Privacy(){
 const sections = [["Gizlilik politikası","Giriş etkinleştirildiğinde Pi oturumunuzu Pi Network üzerinden doğrularız. Kaydettiğiniz ad ve isteğe bağlı meslek bilgisi, hesabınıza özel kodla Supabase’de (İrlanda) saklanır. İlan ve talepler üyelere, teklifler ve mesajlar yalnızca ilgili taraflara gösterilir. Bu içerikler Supabase’de saklanır. Profilinizi tekrar açmak ve düzenlemek için kullanılır. Erişim belirteci profil kaydına eklenmez. Sayfayı açmak için kişisel belge veya cüzdan bilgisi gerekmez.","Sayfa isteği sırasında barındırma sağlayıcısı IP adresi, tarayıcı bilgisi, istenen sayfa ve zamanı gibi teknik verileri işleyebilir. Bunlar sayfayı sunmak ve bağlantı sorunlarını incelemek için kullanılır.","Destek için e-posta gönderirseniz adresinizi ve mesajınızı talebinizi yanıtlamak için kullanırız. Erişim, düzeltme ve silme taleplerinizi aşağıdaki adrese iletebilirsiniz. Kimlik belgesi, şifre veya kurtarma kelimeleri göndermeyin."],["Privacy policy","When enabled, sign-in is verified with Pi Network. Your saved name and optional profession are stored under a pseudonymous account identifier in Supabase (Ireland) to retrieve and edit your profile. Listings and requests are visible to members. Offers and messages are shown only to participants. These records are stored in Supabase. Access tokens are not stored in the profile. Viewing it requires no identity documents or wallet details.","The hosting provider may process your IP address, browser details, requested page and time to deliver the page and diagnose connection issues.","If you email support, we use your address and message to respond. Contact us below to request access, correction or deletion. Never send identity documents, passwords or recovery phrases."]]
 return <main style={{background:'#fff',color:'#132238',colorScheme:'light',minHeight:'100vh',padding:'2rem 6%'}}>
 <article style={{maxWidth:680,margin:'auto',lineHeight:1.7}}>
  <a href="/">← Wanted.pi</a>
  <a className="float-right underline" href="#en">English</a>
  {sections.map(([title,...paragraphs],i)=><section key={title} id={i?'en':'tr'} lang={i?'en':'tr'} className="my-8">
   <h1 className="text-2xl font-bold text-emerald-800">{title}</h1>
   {paragraphs.map(p=><p className="my-4" key={p}>{p}</p>)}
  </section>)}
  <p>Mustafa Koç · kocmustafa414@gmail.com</p>
  </article>
 </main>
}
