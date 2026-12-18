type Kind = 'privacy' | 'terms'
export type Query = Promise<{ lang?: string | string[] }>

const email = 'kocmustafa414@gmail.com'
const sections = {
  privacy: [
    ['Hangi bilgileri alıyoruz?', 'What information do we receive?',
     'Pi ile giriş yaptığınızda sunucu erişim belirtecini Pi üzerinden doğrular. Profil ve ilan kayıtlarını hesabınızla ilişkilendirmek için Pi kullanıcı kimliğinden türetilen tanımlayıcılar kullanırız. Formlarla paylaştığınız ad, iletişim, meslek, konum, fotoğraf ve belge bilgilerini, taleplerinizi, tekliflerinizi, favorilerinizi, mesajlarınızı ve değerlendirmelerinizi işleriz.',
     'When you sign in, our server verifies your access token with Pi. We use identifiers derived from your Pi user ID to link records to your account. We process information you submit, including your name, contact details, occupation, location, photos, documents, requests, offers, favorites, messages and reviews.'],
    ['Test verileri', 'Test data',
     'Eski sürümlerde girilmiş kimlik numarası ve IBAN bilgileri saklanmış olabilir. Bu sürümde bu alanlar kaldırıldı. Profil için telefon veya cüzdan adresi gerekmez. Gerçek kimlik belgesi, banka bilgisi, özel anahtar veya cüzdan kurtarma kelimeleri göndermeyin.',
     'ID numbers and IBANs submitted in earlier versions may remain stored. These fields have been removed. Profiles do not require a phone number or wallet address. Do not submit real identity documents, banking information, private keys or wallet recovery words.'],
    ['Bilgilerinizi neden kullanıyoruz?', 'Why do we use this information?',
     'Hesabınızı yönetmek, ilanlarınızı göstermek, teklif iletmek ve mesajlaşmayı sağlamak için gerekli verileri hizmetin kurulması ve ifası amacıyla işleriz. Yetkisiz erişimi ve sahte işlemleri önlemek için gerekli teknik kayıtları, haklarınıza zarar vermemek koşuluyla güvenlik konusundaki meşru menfaatimize dayanarak işleriz. Test ödemelerinde ödeme kimliği, tutar ve işlem durumu Pi üzerinden doğrulanabilir.',
     'We process data needed to provide the service you request, including managing your account, displaying listings, delivering offers and enabling conversations. We rely on our legitimate interest in security to process necessary technical records to prevent misuse, subject to your rights. Pi may verify the payment ID, amount and status for test transactions.'],
    ['Kimler görebilir?', 'Who can see your information?',
     'İlan metni, fotoğraflar ve yayımlanan konum herkese açıktır. Açık talepler hizmet verenlere, teklifler ve mesajlar ilgili taraflara görünür. Favoriler hesabınıza özeldir. Doğrulama belgeleri özel depoda tutulur ve yetkili inceleme amacıyla kullanılır. Herkese açık alanlara telefon, kimlik, banka bilgisi veya tam ev adresi yazmayın.',
     'Listing text, photos and published locations are public. Providers can see open requests. Offers and messages are visible to the parties involved. Favorites are private to your account. Verification documents are stored privately for authorized review. Do not post phone numbers, IDs, bank details or your exact home address in public fields.'],
    ['Altyapı ve cihazınız', 'Infrastructure and your device',
     'Pi Network giriş ve test işlemleri, Vercel web hizmeti, Supabase kayıt ve belge depolama için kullanılır. Harita ve görseller yüklenirken OpenStreetMap ve Unsplash gibi sağlayıcılar IP adresinizi ve istenen kaynağı görebilir. Bu hizmetler yurt dışında veri işleyebilir. Dil ve konum tercihleri tarayıcınızda saklanabilir. Site verilerini temizlemek sunucu kayıtlarını silmez.',
     'We use Pi Network for sign-in and test transactions, Vercel for web hosting and Supabase for records and documents. When maps or images load, providers such as OpenStreetMap and Unsplash may receive your IP address and the resource requested. Providers may process data outside your country. Language and location preferences may be stored in your browser. Clearing site data does not delete server records.'],
    ['Başvuru hakları', 'Your rights',
     'KVKK’nın 11. maddesi kapsamında eksik veya yanlış verilerin düzeltilmesini, koşulları oluştuğunda silinmesini veya yok edilmesini ve bu işlemlerin verilerin aktarıldığı kişilere bildirilmesini isteyebilirsiniz. Yalnızca otomatik analizle aleyhinize bir sonuç ortaya çıkmasına itiraz edebilir ve hukuka aykırı işleme nedeniyle oluşan zararınızın giderilmesini talep edebilirsiniz.',
     'Under Article 11 of Türkiye’s Personal Data Protection Law, you may request correction of incomplete or inaccurate data, deletion or destruction when applicable, and notification of these changes to recipients. You may object to adverse outcomes based solely on automated analysis and seek compensation for harm caused by unlawful processing.'],
    ['Saklama ve iletişim', 'Retention and contact',
     'İlanlarınızı uygulamadan düzenleyebilir veya silebilirsiniz. Hesap, mesaj ve belge kayıtları sunucuda kalabilir. Testnet kullanmak otomatik silme anlamına gelmez. Verilerinizin işlenip işlenmediğini, amacını ve aktarıldığı tarafları öğrenmek, erişim, düzeltme, silme veya itiraz taleplerinizi iletmek için aşağıdaki adrese yazın. Talebinizin size ait olduğunu doğrulamamız gerekebilir.',
     'You can edit or delete your listings in the app. Account, message and document records may remain on the server. Testnet data does not expire automatically. Email us to ask whether and why we process your information, who receives it, or to request access, correction, deletion or objection. We may need to verify your identity.']
  ],
  terms: [
    ['Testnet kapsamı', 'Testnet scope',
     'Wanted.pi, ilanları incelemek, hizmet talebi oluşturmak, teklif vermek ve mesajlaşmak için bir test platformudur. DEMO İLAN etiketli içerikler örnektir. Bu içerikler gerçek bir satış veya kiralama teklifi oluşturmaz.',
     'Wanted.pi is a test platform for browsing listings, requesting services, making offers and messaging. Listings marked DEMO are examples. They are not actual offers to sell or rent.'],
    ['Hesabınız ve güvenlik', 'Your account and security',
     'Hesap gerektiren işlemler için kendi Pi hesabınızı kullanın. Başkası adına işlem yapmayın. Cüzdan parolanızı, kurtarma kelimelerinizi, giriş kodlarınızı veya API anahtarlarınızı asla paylaşmayın.',
     'Use your own Pi account for actions that require sign-in. Do not impersonate others. Never share wallet passphrases, recovery words, login codes or API keys.'],
    ['İlan ve mesaj kuralları', 'Listings and messages',
     'Yalnızca paylaşma hakkınız olan doğru bilgileri ve görselleri kullanın. Yanıltıcı ilan, yasaklı ürün, izinsiz kişisel veri, taciz, spam ve sahte değerlendirme yayımlamayın. Yetkisiz erişim veya hizmeti aksatma girişiminde bulunmayın.',
     'Post accurate information and images you have permission to use. Misleading listings, prohibited goods, unauthorized personal data, harassment, spam and fake reviews are not allowed. Do not attempt unauthorized access or disrupt the service.'],
    ['Fiyatlar ve ödemeler', 'Prices and payments',
     'İlanlardaki fiyat ve para birimi alanları bilgi amaçlıdır. Test işlemlerinde yalnızca Test-Pi kullanılır. Test-Pi gerçek ödeme, teminat veya mülkiyet devri sağlamaz. Bu test ortamında gerçek para göndermeyin veya ürün teslim etmeyin.',
     'Listing prices and currency labels are informational. Test transactions use Test-Pi only. Test-Pi does not provide real payment, escrow or transfer of ownership. Do not send real money or deliver goods in this test environment.'],
    ['Sorumluluk ve bildirim', 'Responsibility and reports',
     'Wanted.pi ilanların doğruluğunu, ürünlerin durumunu veya tarafların taahhütlerini garanti etmez. Şüpheli içerikleri ilan bağlantısı ve kısa bir açıklamayla aşağıdaki adrese bildirin. Bildirime gizli bilgi eklemeyin.',
     'Wanted.pi does not guarantee listing accuracy, product condition or performance by either party. Report suspicious content using the listing link and a short description at the address below. Do not include secrets in reports.']
  ]
} as const

export function Policy({kind,en}:{kind:Kind;en:boolean}) {
  const titles = {privacy: en?'Privacy Policy':'Gizlilik Politikası', terms: en?'Terms of Service':'Kullanım Koşulları'}
  const other = kind==='privacy'?'terms':'privacy'
  return <main lang={en?'en':'tr'} className="min-h-screen bg-gradient-to-b from-emerald-50 to-slate-50 px-5 py-8 text-slate-900">
    <div className="mx-auto max-w-2xl">
      <nav className="flex items-center justify-between gap-2">
        <a href="/" className="text-2xl font-black tracking-tight">Wanted<span className="text-green-600">.pi</span></a>
        <a href={en?'?lang=tr':'?lang=en'} lang={en?'tr':'en'} className="rounded-full border border-emerald-200 bg-white px-4 py-2 font-semibold text-emerald-800">{en?'Türkçe':'English'}</a>
      </nav>
      <article className="my-7 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-9">
        <p className="font-bold text-emerald-700">Wanted.pi · Testnet</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">{titles[kind]}</h1>
        {sections[kind].map(row=><section key={row[0]} className="mt-7">
          <h2 className="text-lg font-bold">{row[en?1:0]}</h2>
          <p className="mt-2 leading-7 text-slate-700">{row[en?3:2]}</p>
        </section>)}
        <footer className="mt-8 border-t border-slate-200 pt-5">
          <h2 className="font-bold">{kind==='privacy'?(en?'Data controller':'Veri sorumlusu'):(en?'Operator':'İşletmeci')}</h2>
          <p>Mustafa Koç</p>
          <a className="break-all text-emerald-800 underline" href={'mailto:'+email}>{email}</a>
        </footer>
      </article>
      <div className="flex flex-wrap justify-between gap-4 font-semibold text-emerald-800">
        <a href="/">{en?'Home':'Ana sayfa'}</a>
        <a href={'/whitepaper'+(en?'?lang=en':'')}>{en?'White paper':'Proje belgesi'}</a>
        <a href={'/'+other+(en?'?lang=en':'')}>{titles[other]}</a>
      </div>
    </div>
  </main>
}
