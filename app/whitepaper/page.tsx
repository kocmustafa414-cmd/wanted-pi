import type { Query } from '../../components/policy'

export const metadata = { title: 'Wanted.pi | Proje belgesi · White paper' }

const tr = [
  ['Amaç', 'Wanted.pi, hizmet arayanlarla hizmet verenleri ve ilan sahipleriyle alıcıları buluşturmak için geliştirilen bağımsız bir uygulamadır. Pi Network tarafından işletilmez. Bu belge yatırım teklifi veya yeni bir token duyurusu içermez.'],
  ['Nasıl kullanılır?', 'Örneğin, eviniz için bir tamir talebi açabilir, gelen teklifleri karşılaştırabilir ve işi görüşebilirsiniz. Arsa, satılık ve kiralık daire, araç ve elektronik ilanlarını kategori ve konuma göre arayabilirsiniz. “Tüm İlanlar” bu kategorileri bir araya getirir. DEMO İLAN etiketli örnekler gerçek satış teklifi değildir.'],
  ['Kimlik ve güven', 'Katılım için Pi ile giriş kullanılır. Pi hesabı, ilandaki mülkiyeti veya hizmet kalitesini kanıtlamaz. İlan bilgilerini bağımsız olarak doğrulayın. Test sırasında kimlik belgesi, banka bilgisi veya cüzdan kurtarma kelimeleri paylaşmayın.'],
  ['Veri akışı', 'Sunucu Pi oturumunu doğrular. Testnet uygulamasının sunucu API’leri profil, talep, teklif, ilan, favori, mesaj ve değerlendirme verilerini Supabase üzerinde işler. Tarayıcıdaki dil tercihi hesap kimliği olarak kullanılmaz. Farklı uygulama kayıtlarında aynı profilin açılacağı garanti edilmez.'],
  ['Ödeme sınırları', 'Testnet denemesi kullanıcı onayıyla 0,001 Test-Pi kullanır. Bu işlem bir ilanı satın almaz, bir hizmeti başlatmaz ve gerçek değer aktarmaz. Uygulamadan kullanıcıya gerçek gönderim kapalıdır. Emanet ödeme, iade veya alıcı koruması garantisi verilmez.'],
  ['Mainnet öncesi', 'Ayrı veri ortamı, kullanıcılar arası erişim kontrolleri, Pi ile giriş ve ödeme akışları, ilan denetimi ve destek süreçleri doğrulanmadan gerçek ticarete geçiş öngörülmez. Bu belge alan adı veya ekosistem onayı anlamına gelmez.'],
]
const en = [
  ['Purpose', 'Wanted.pi is an independent app for finding services and connecting buyers with people who post listings. Pi Network does not operate it. This document is neither an investment offer nor a token launch.'],
  ['How it works', 'For example, request a home repair, compare offers and discuss the work. Search by location and category for land, apartments for sale or rent, vehicles and electronics. All Listings combines these categories. Listings marked DEMO are examples with no offer to sell.'],
  ['Identity and trust', 'Participants sign in with Pi. A Pi account does not establish ownership or service quality. Verify claims independently. Never share identity documents, banking details or wallet recovery words during testing.'],
  ['Data flow', 'The server verifies the Pi session. Testnet server APIs use Supabase for profiles, requests, offers, listings, favorites, messages and reviews. Browser language preferences do not identify accounts. Separate app registrations may not share the same profile.'],
  ['Payment limits', 'The optional Testnet check uses 0.001 Test-Pi with user approval. It does not purchase a listing, order a service or transfer real value. Live app-to-user payouts are disabled. No escrow, refund or buyer protection is guaranteed.'],
  ['Before Mainnet', 'The release plan includes verifying data isolation, account access controls, Pi sign-in and payments, moderation and support before live commerce. This document does not imply domain or ecosystem approval.'],
]

export default async function Whitepaper({searchParams}: {searchParams: Query}) {
  const english = (await searchParams).lang === 'en'
  const suffix = english ? '?lang=en' : ''
  return <main lang={english ? 'en' : 'tr'} className="mx-auto max-w-3xl px-5 py-10 text-slate-900">
    <nav className="flex justify-between text-emerald-800 underline">
      <a href="/">Wanted.pi</a><a href={english ? '/whitepaper' : '/whitepaper?lang=en'}>{english ? 'Türkçe' : 'English'}</a>
    </nav>
    <h1 className="mt-8 text-3xl font-black">Wanted.pi · {english ? 'White paper' : 'Proje belgesi'}</h1>
    <p className="mt-2 text-emerald-800">Testnet · {english ? 'Draft' : 'Taslak'} 1.0</p>
    {(english ? en : tr).map(([title, body]) => <section key={title} className="mt-7">
      <h2 className="text-xl font-bold">{title}</h2><p className="mt-2 leading-7">{body}</p>
    </section>)}
    <footer className="mt-10 flex flex-wrap gap-4 border-t pt-5 text-emerald-800 underline">
      <a href={'/privacy'+suffix}>{english ? 'Privacy' : 'Gizlilik'}</a>
      <a href={'/terms'+suffix}>{english ? 'Terms' : 'Kullanım koşulları'}</a>
      <a href="mailto:kocmustafa414@gmail.com">{english ? 'Support' : 'Destek'}</a>
    </footer>
  </main>
}
