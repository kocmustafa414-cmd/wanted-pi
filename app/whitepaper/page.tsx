import './book.css'

export const metadata = { title: 'Wanted.pi | Proje belgesi · White paper' }

const tr = [
  ['Amaç', 'Wanted.pi, alıcıları, satıcıları, kiracıları, ev sahiplerini ve hizmet verenlerle hizmet arayanları buluşturan bağımsız bir uygulamadır. Pi Network tarafından işletilmez. Bu belge yatırım teklifi veya yeni bir token duyurusu içermez.'],
  ['Nasıl kullanılır?', 'Örneğin, eviniz için bir tamir talebi açabilir, gelen teklifleri karşılaştırabilir ve işi görüşebilirsiniz. Arsa, satılık ve kiralık daire, araç ve elektronik ilanlarını kategori ve konuma göre arayabilirsiniz. “Tüm İlanlar” bu kategorileri bir araya getirir. DEMO İLAN etiketli örnekler gerçek satış teklifi değildir.'],
  ['Kimlik ve güven', 'Katılım için Pi ile giriş kullanılır. Pi hesabı, ilandaki mülkiyeti veya hizmet kalitesini kanıtlamaz. İlan bilgilerini bağımsız olarak doğrulayın. Test sırasında kimlik belgesi, banka bilgisi veya cüzdan kurtarma kelimeleri paylaşmayın.'],
  ['Veri akışı', 'Sunucu Pi oturumunu doğrular. Testnet uygulamasının sunucu API’leri profil, talep, teklif, ilan, favori, mesaj ve değerlendirme verilerini Supabase üzerinde işler. Tarayıcıdaki dil tercihi hesap kimliği olarak kullanılmaz. Farklı uygulama kayıtlarında aynı profilin açılacağı garanti edilmez.'],
  ['Ödeme sınırları', 'Testnet denemesi kullanıcı onayıyla 0,001 Test-Pi kullanır. Bu işlem bir ilanı satın almaz, bir hizmeti başlatmaz ve gerçek değer aktarmaz. Uygulamadan kullanıcıya gerçek gönderim kapalıdır. Emanet ödeme, iade veya alıcı koruması garantisi verilmez.'],
  ['Mainnet öncesi', 'Ayrı veri ortamı, kullanıcılar arası erişim kontrolleri, Pi ile giriş ve ödeme akışları, ilan denetimi ve destek süreçleri doğrulanmadan gerçek ticarete geçiş öngörülmez. Bu belge alan adı veya ekosistem onayı anlamına gelmez.'],
]
const en = [
  ['Purpose', 'Wanted.pi is an independent marketplace for buyers, sellers, tenants, landlords, service providers and customers. Pi Network does not operate it. This document is neither an investment offer nor a token launch.'],
  ['How it works', 'For example, request a home repair, compare offers and discuss the work. Search by location and category for land, apartments for sale or rent, vehicles and electronics. All Listings combines these categories. Listings marked DEMO are examples with no offer to sell.'],
  ['Identity and trust', 'Participants sign in with Pi. A Pi account does not establish ownership or service quality. Verify claims independently. Never share identity documents, banking details or wallet recovery words during testing.'],
  ['Data flow', 'The server verifies the Pi session. Testnet server APIs use Supabase for profiles, requests, offers, listings, favorites, messages and reviews. Browser language preferences do not identify accounts. Separate app registrations may not share the same profile.'],
  ['Payment limits', 'The optional Testnet check uses 0.001 Test-Pi with user approval. It does not purchase a listing, order a service or transfer real value. Live app-to-user payouts are disabled. No escrow, refund or buyer protection is guaranteed.'],
  ['Before Mainnet', 'The release plan includes verifying data isolation, account access controls, Pi sign-in and payments, moderation and support before live commerce. This document does not imply domain or ecosystem approval.'],
]

const groups = [
  ['Ev Hizmetleri', 'Home services',
    'Temizlikçi, bahçıvan veya ev yardımcısı ararken alanı, işin sıklığını ve gerekli malzemeleri belirtin. Çocuk ve yaşlı bakımında saatleri ve görevleri netleştirin.',
    'For cleaning, gardening or household help, describe the space, frequency and supplies. For childcare or elder care, agree on hours and responsibilities.'],
  ['Nakliyat ve Depolama', 'Moving and storage',
    'Evden eve nakliyat, ofis taşıma, moto kurye ve depolama için eşya miktarını, katları ve taşıma mesafesini yazın. Paketleme ve kurulumun fiyata dahil olup olmadığını sorun.',
    'For movers, couriers and storage providers, list the load, floors and distance. Ask whether packing and assembly are included.'],
  ['Tadilat, Dekorasyon ve İnşaat', 'Renovation, decoration and construction',
    'Boyacı, marangoz, fayans veya çatı ustası için ölçüleri ve mevcut durumu tarif edin. İşçilik, malzeme ve temizlik kalemlerini ayrı ayrı karşılaştırın.',
    'Give painters, carpenters, tilers and roofers the measurements and current condition. Compare labor, materials and cleanup separately.'],
  ['Teknik Servis ve Ustalar', 'Technical services and repairs',
    'Elektrikçi, tesisatçı, klima servisi veya oto tamircisine arızanın belirtisini ve varsa model bilgisini iletin. Servis, parça ve işçilik ücretlerini netleştirin.',
    'Tell an electrician, plumber, AC technician or mechanic what went wrong and include the model if relevant. Clarify callout, parts and labor charges.'],
  ['Sağlık ve Bakım', 'Health and care',
    'Evde hemşirelik, hasta bakımı, fizyoterapi ve veterinerlik gibi hizmetlerde ihtiyaç türünü ve uygun saatleri belirtin. Açık talebe sağlık raporu eklemeyin. Uzmanın yetkisini ayrıca kontrol edin.',
    'For home nursing, personal care, physiotherapy or veterinary services, describe the type of help and preferred hours. Keep medical records out of public requests and check credentials independently.'],
  ['Eğitim ve Akademik', 'Education and academic support',
    'Matematik, İngilizce veya yazılım derslerinde başlangıç seviyenizi ve öğrenme hedefinizi belirtin. Eğitmen ders süresini, yöntemini ve materyalleri açıklayabilir.',
    'For mathematics, English or programming lessons, share your current level and learning goal. Tutors can specify lesson length, teaching method and materials.'],
  ['Profesyonel ve Dijital', 'Professional and digital services',
    'Yazılımcı, grafik tasarımcı, çevirmen, avukat veya muhasebeci ararken beklenen çıktıyı ve teslim tarihini belirtin. Örneğin bir web sitesi için sayfa sayısını ve revizyon kapsamını yazın.',
    'For developers, designers, translators, lawyers or accountants, specify the deliverable and deadline. For a website, include the number of pages and expected revisions.'],
  ['Güzellik, Giyim ve Etkinlik', 'Beauty, clothing and events',
    'Terzi, kuaför, makyaj uzmanı, fotoğrafçı veya düğün planlayıcısı için tarih, süre ve kişi sayısını paylaşın. Fotoğraf çekiminde kaç düzenlenmiş kare teslim edileceğini sorun.',
    'For tailoring, hair, makeup, photography or wedding planning, give the date, duration and number of people. For photography, agree on the number of edited images.'],
]

function serviceSteps(en: boolean) {
  const steps = en ? [
    ['Request a service', [
      'Sign in with Pi. Add your name and location, then choose the service you need.',
      'Describe the work, preferred date and budget. Give enough detail for a quote without posting your full address.',
      'Compare offers by scope, price and timing. Choose one to open a job and use its messages to confirm the details.',
      'Check the result before marking the job complete. Rate the work and describe your experience.']],
    ['Offer a service', [
      'Enter your name, business or individual provider name and profession. Describe your experience and select the services you offer.',
      'Review open requests. Check the location, date, budget and scope before quoting.',
      'Send a price and a short message explaining what is included, what costs extra and when you can finish.',
      'If selected, confirm the scope in job messages. Agree on changes before doing additional work. An accepted quote is not proof of payment.']],
  ] as const : [
    ['Hizmet Al · Talep nasıl oluşturulur?', [
      'Pi ile giriş yapın. Profilinize adınızı ve konumunuzu ekleyin. İhtiyacınıza uygun hizmeti seçin.',
      'Yapılacak işi, tercih ettiğiniz tarihi ve bütçenizi yazın. Teklif vermeye yetecek ayrıntıları paylaşın, açık adresinizi talebe eklemeyin.',
      'Teklifleri kapsam, fiyat ve süre açısından karşılaştırın. Bir teklifi seçtiğinizde iş kaydı açılır. Ayrıntıları işin mesaj bölümünde netleştirin.',
      'Teslim edilen işi kontrol edin. Tamamlandığında işi kapatıp puan ve yorumla deneyiminizi paylaşın.']],
    ['Hizmet Ver · Nasıl teklif verilir?', [
      'Adınızı, firma veya şahıs adınızı ve mesleğinizi girin. Deneyiminizi anlatın ve sunduğunuz hizmetleri seçin.',
      'Açık talepleri inceleyin. Teklif vermeden önce konumu, tarihi, bütçeyi ve işin kapsamını kontrol edin.',
      'Fiyatınızı ve kısa bir açıklama gönderin. Fiyata dahil olan işleri, ek masrafları ve teslim süresini belirtin.',
      'Teklifiniz seçilirse işin mesaj bölümünde kapsamı teyit edin. Ek işlere başlamadan önce değişiklikleri konuşun. Teklifin seçilmesi ödeme yapıldığı anlamına gelmez.']],
  ] as const
  return steps
}

function Street(){
  return <svg viewBox="0 0 360 166" aria-hidden="true" className="street">
    <circle cx="261" cy="67" r="56" fill="#ffcf78"/>
    <path fill="#bfe9dc" d="M0 113Q88 34 182 102T360 78V166H0Z"/>
    <g fill="#fff" stroke="#15374d" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M51 155V69l40-33 40 33v86zM110 155V88h79v67zM183 155V48h60v107zM242 155V92l33-27 34 27v63z"/>
      <path fill="#15785d" d="M41 71l50-42 49 42-7 7-42-35-43 35zM232 93l43-36 44 36-6 6-38-31-36 31z"/>
      <path fill="#cce7ff" d="M68 89h21v23H68zM68 125h21v30H68zM126 119h22v36h-22zM156 119h21v20h-21zM262 110h27v21h-27z"/>
      <path fill="#ff9660" d="M108 87h81l7 17c0 9-14 12-19 3-4 8-15 8-19 0-6 8-15 8-20 0-4 8-15 8-19 0-5 9-18 6-18-3z"/>
      {[61,88,115].map(y=><path key={y} fill="#8bd8bd" d={`M195 ${y}h12v15h-12zM218 ${y}h12v15h-12z`}/>)}
      {[30,331].map(x=><g key={x}><ellipse fill="#46ba87" cx={x} cy="115" rx="17" ry="29"/><path d={`M${x} 110v45`}/></g>)}
      <path d="M7 155H353M45 162h97m65 0h81"/>
      <path fill="#1267cf" d="M144 36a23 23 0 1 1 46 0q0 13-23 39-23-26-23-39z"/><circle cx="167" cy="36" r="8"/>
    </g>
  </svg>
}

export default async function Whitepaper({searchParams}:{searchParams:Promise<{lang?:string;page?:string}>}){
  const q=await searchParams
  const english=q.lang==='en'
  const t=(a:string,b:string)=>english?b:a
  const info=english?en:tr
  const steps=serviceSteps(english)
  const marketPages = [
    [
      t('Alım satım nasıl işler?', 'Buying and selling'),
      t('İlan sahibi', 'Seller'),
      t('Ürünü veya taşınmazı ilgili kategoride listeleyin. Güncel fotoğraflar ekleyin. Fiyatı, para birimini, yaklaşık konumu ve varsa kusurları belirtin.', 'Choose the right category, add current photos and describe the asking price, currency, approximate location and any defects.'),
      t('Alıcı', 'Buyer'),
      t('Tüm İlanlar bölümünde arama yapın. Aynı para birimindeki fiyatları karşılaştırın. İlgilendiğiniz ilanı favorilere ekleyin ve gerçek ilanın sahibine mesajla sorularınızı iletin.', 'Search All Listings and compare prices in the same currency. Save a favorite and message the owner of a real listing with questions.'),
      t('Pi cinsinden fiyat, satıcının talebidir. İlanı açmak veya mesaj göndermek ödeme başlatmaz. DEMO İLAN etiketli örnekler satışa açık değildir.', 'A price in Pi is an asking price. Viewing a listing or sending a message does not start a payment. Demo listings are not for sale.')
    ], [
      t('Daire kiralama', 'Renting an apartment'),
      t('Kiraya veren', 'Landlord'),
      t('Aylık kira, aidat ve depozitoyu ayrı yazın. Oda sayısını, alanı, ısıtma türünü, eşya durumunu ve taşınmaya uygun tarihi belirtin.', 'List monthly rent, building fees and deposit separately. Include the room count, floor area, heating, furnishings and move-in date.'),
      t('Kiracı', 'Tenant'),
      t('Evi görmeden önce hangi giderlerin kiraya dahil olduğunu sorun. Eşyalı dairelerde teslim edilecek eşyaları ve durumlarını birlikte kayda alın.', 'Ask which costs the rent covers before visiting. For furnished homes, record the inventory and condition together.'),
      t('Örnek mesaj · “İlanınızdaki 2+1 daireye eylül başında taşınabilir miyim? Isınma aidata dahil mi?” Wanted.pi kira sözleşmesi düzenlemez veya depozito tutmaz.', 'Sample message · “Can I move into the two-bedroom apartment in early September? Do building fees include heating?” Wanted.pi does not issue leases or hold deposits.')
    ], [
      t('Daire alım satımı', 'Apartment sales'),
      t('Satış ilanı', 'Sale listing'),
      t('Net ve brüt alanı ayırın. Katı, bina yaşını, oda sayısını ve kullanım durumunu açıklayın. Fotoğraflarda kişisel belgelerin görünmemesine dikkat edin.', 'Distinguish usable and gross floor area. Describe the floor, building age, rooms and occupancy. Keep personal documents out of photos.'),
      t('Alıcının karşılaştırması', 'Comparing homes'),
      t('Aynı mahalledeki daireleri aynı alan ölçüsüne göre karşılaştırın. Aidatı, tadilat ihtiyacını ve teslim tarihini ayrıca değerlendirin.', 'Compare nearby homes using the same measure of floor area. Consider building fees, renovation needs and handover dates separately.'),
      t('Örnek · İki daire de 100 m² görünebilir. Birinin net, diğerinin brüt alanı verilmişse metrekare fiyatları doğrudan karşılaştırılamaz. Uygulama tapu devri yapmaz.', 'Example · Two listings may both say 100 m². If one uses gross area and the other usable area, their unit prices are not directly comparable. The app does not transfer title.')
    ], [
      t('Arsa alım satımı', 'Land sales'),
      t('Parseli tarif edin', 'Describe the plot'),
      t('İlçe, mahalle, yüzölçümü, ada ve parsel bilgilerini girin. İmar ve tapu durumunu açıklayın. Hisseli satışta fiyatın hangi payı kapsadığını açıkça yazın.', 'Include the district, neighborhood, area, block and parcel numbers. Describe zoning and title. For a fractional interest, specify which share the price covers.'),
      t('Metrekare fiyatını okuyun', 'Read the unit price'),
      t('Uygulama ilan fiyatını girilen alana böler. Örneğin tamamı 2.000 Pi olarak listelenen 500 m² bir parselde sonuç 4 Pi/m² olur.', 'The app divides the asking price by the area entered. A full 500 m² plot listed for 2,000 Pi works out to 4 Pi/m².'),
      t('Bu hesap bir değerleme değildir. Harita işareti kesin parsel sınırını göstermez. İmar, mülkiyet ve sınır bilgilerini ilgili resmî kayıtlardan kontrol edin.', 'This calculation is not an appraisal. A map pin cannot establish parcel boundaries. Check zoning, ownership and boundaries against official records.')
    ], [
      t('Araç alım satımı', 'Vehicle sales'),
      t('Satıcı için', 'For sellers'),
      t('Marka, model, yıl, kilometre, yakıt ve vites bilgilerini ekleyin. Boya, değişen parça ve bilinen hasarları belirtin. Fotoğraflarda plakayı gizleyin.', 'Add make, model, year, mileage, fuel and transmission. Disclose known damage, repainting and replaced parts. Hide the license plate in photos.'),
      t('Alıcı için', 'For buyers'),
      t('Aynı modelin farklı yıllarını ve donanım paketlerini karşılaştırın. Bakım geçmişini sorun. Aracın durumunu bağımsız bir incelemeyle kontrol edin.', 'Compare model years and trim levels. Ask for the service history and arrange an independent inspection.'),
      t('Örnek mesaj · “Son bakım hangi kilometrede yapıldı? İlanda belirtilen hasar hangi parçaları etkiledi?” İlan sahibine mesaj göndermek aracı rezerve etmez.', 'Sample message · “At what mileage was the last service? Which parts were affected by the reported damage?” A message does not reserve the vehicle.')
    ], [
      t('Teknoloji ve elektronik', 'Technology and electronics'),
      t('Doğru ürünü bulun', 'Find the right product'),
      t('Telefon, tablet, bilgisayar, televizyon, oyun konsolu veya aksesuar seçin. Marka ve modelle aramayı daraltın. Kapasite, garanti ve kutu içeriğini karşılaştırın.', 'Choose a phone, tablet, computer, TV, console or accessory. Narrow the search by brand and model. Compare capacity, warranty and included accessories.'),
      t('Kondisyonu açıklayın', 'Describe the condition'),
      t('Satıcı, onarım geçmişini ve çalışmayan özellikleri açıklamalı. Alıcı, cihazı teslim almadan önce temel işlevleri denemeli ve hesap kilidi olup olmadığını kontrol etmeli.', 'Sellers should disclose repairs and defects. Buyers should test key functions and check for account locks before accepting a device.'),
      t('Örnek · Aynı model iki telefondan biri 128 GB, diğeri 256 GB olabilir. Fiyatla birlikte pil durumunu ve ekranın değişip değişmediğini de sorun.', 'Example · Two phones of the same model may have 128 GB and 256 GB of storage. Ask about battery condition and screen replacements as well as price.')
    ], [
      t('Takas görüşmesi', 'Discussing a trade'),
      t('Ne veriliyor, ne isteniyor?', 'What is being exchanged?'),
      t('Takas düşünüyorsanız ilanın açıklamasında hangi ürünü vereceğinizi ve karşılığında ne aradığınızı yazabilirsiniz. İki taraf da ürünlerin durumunu ve dahil olan aksesuarları belirtmeli.', 'If you are open to a trade, describe what you are offering and what you want in return. Both parties should state the condition and accessories included.'),
      t('Örnek yazışma', 'Sample conversation'),
      t('“256 GB tabletimi klavyesiyle birlikte veriyorum. Oyun konsolunuz ve iki kumanda karşılığında takas düşünür müsünüz?” Karşı taraf ürünleri ve teslim koşullarını mesajla netleştirebilir.', '“Would you trade your console and two controllers for my 256 GB tablet with its keyboard?” Both parties can clarify the items and handover arrangements in messages.'),
      t('Testnet’te özel bir takas düğmesi, otomatik eşleştirme veya garantili teslim yoktur. Bu örnek yalnızca bir görüşmedir. Test-Pi, değer farkı ödemek için kullanılamaz.', 'Testnet has no dedicated trade button, automatic matching or guaranteed delivery. This is a discussion only. Test-Pi cannot settle a difference in value.')
    ]
  ]
  const serviceTitles=english?['Overview','Request a service','Offer a service','A painting job','Home and moving','Trades and repairs','Care and education','Digital and creative work','Listing guide','Trust and data','Payments and limits']:['Genel bakış','Hizmet Al','Hizmet Ver','Örnek bir iş','Ev ve taşıma','Tadilat ve servis','Bakım ve eğitim','Dijital ve yaratıcı işler','İlan rehberi','Güven ve veriler','Ödeme ve sınırlar']
  const titles=[serviceTitles[0],...marketPages.map(row=>row[0]),...serviceTitles.slice(1,8),...serviceTitles.slice(9)]
  const current=Math.max(0,Math.min(titles.length-1,Number.parseInt(q.page||'1',10)-1||0))
  const link=(i:number,eng=english)=>'/whitepaper?lang='+(eng?'en':'tr')+'&page='+(i+1)
  const brand=<strong>Wanted<span>.pi</span></strong>
  const blocks=(from:number)=><>{info.slice(from,from+2).map(([title,text])=><section key={title}><h3>{title}</h3><p>{text}</p></section>)}</>
  const sheets=[
    <div key="intro"><h1>{t('İlan ve hizmet','Listings and services')}<br/><span>{t('pazarı','marketplace')}</span></h1>
      <Street/><p className="motto">Arayan bulur, çalışan kazanır.</p>
      <p>{info[0][1]}</p>
      <p className="note">{t('Daire kiralama, arsa, araç ve elektronik alım satımı, takas görüşmeleri ve sekiz meslek grubunda hizmet alma ve verme rehberi.','A guide to rentals, property, vehicles, electronics, trade discussions and eight groups of professional services.')}</p>
    </div>,
    ...marketPages.map(([title,first,a,second,b,note])=><div key={title}>
      <h2>{title}</h2>
      <section><h3>{first}</h3><p>{a}</p></section>
      <section><h3>{second}</h3><p>{b}</p></section>
      <p className="note">{note}</p>
    </div>),
    ...steps.map(([title,items],i)=><div key={title}><h2>{serviceTitles[i+1]}</h2><p className="lead">{i===0?t('İhtiyacınızı anlatın, size uygun teklifi seçin.','Describe your needs and choose a suitable quote.'):t('Uzmanlığınızı tanıtın, işin kapsamını netleştirin.','Present your skills and define the work.')}</p>
      <ol>{items.map((item,j)=><li key={item}><b>0{j+1}</b>{item}</li>)}</ol></div>),
    <div key="example"><h2>{t('İki oda, bir teklif','Two rooms, one quote')}</h2>
      <section><h3>{t('Hizmet alan','Customer')}</h3><p>{t('“Cumartesi iki boş odanın duvarları boyanacak. Yaklaşık 55 m² duvar yüzeyi var. Tavanlar hariç. Boyayı ben alacağım.”','“I need two empty rooms painted on Saturday. About 55 m² of wall surface, no ceilings. I will supply the paint.”')}</p></section>
      <section><h3>{t('Boya ustası','Painter')}</h3><p>{t('“Teklifime zemini koruma, iki kat boya ve temizlik dahil. İki gün sürecek. Alçı onarımı ayrıca fiyatlandırılır.”','“My quote covers floor protection, two coats and cleanup. Allow two days. Plaster repairs cost extra.”')}</p></section>
      <p className="note">{t('Karar vermeden önce pazar günü eve girişin mümkün olup olmadığını ve alçı onarımı gerekip gerekmediğini konuşun. Bu örnek gerçek bir ilan değildir.','Before accepting, check Sunday access and whether plaster repairs are needed. This example is not a live listing.')}</p></div>,
    ...[0,2,4,6].map((k,i)=><div key={k}><h2>{serviceTitles[i+4]}</h2><p className="lead">{t('Meslek grupları','Service groups')} · {k+1}–{k+2} / 8</p>
      {groups.slice(k,k+2).map(g=><section key={g[0]}><h3>{g[english?1:0]}</h3><p>{g[english?3:2]}</p></section>)}</div>),
    <div key="trust"><h2>{serviceTitles[9]}</h2>{blocks(2)}</div>,
    <div key="pay"><h2>{serviceTitles[10]}</h2>{blocks(4)}
      <p className="note"><a href={'/privacy?lang='+t('tr','en')}>{t('Gizlilik','Privacy')}</a> · <a href={'/terms?lang='+t('tr','en')}>{t('Koşullar','Terms')}</a> · <a href="mailto:kocmustafa414@gmail.com">{t('Destek','Support')}</a></p></div>
  ]
  return <main className="wpBook" lang={t('tr','en')}>
    <nav><details><summary>{t('İçindekiler','Contents')}</summary><div>{titles.map((s,i)=><a key={s} href={link(i)}>{i+1}. {s}</a>)}</div></details><a href={link(current,!english)}>{t('English','Türkçe')}</a></nav>
    {sheets.map((sheet,i)=><article key={titles[i]} className={i===current?'selected':''}>
      <header><a href="/">{brand}</a><small>{t('BEYAZ KÂĞIT','WHITE PAPER')} · 1.3</small></header>
      {sheet}
      <footer><small>TESTNET · {t('TASLAK','DRAFT')}</small><b>{i+1} / {titles.length}</b></footer>
    </article>)}
    <nav>{current>0?<a href={link(current-1)}>← {t('Geri','Back')}</a>:<a href="/">{t('Ana sayfa','Home')}</a>}
      <a className="next" href={link((current+1)%titles.length)}>{titles[(current+1)%titles.length]} →</a></nav>
  </main>
}
