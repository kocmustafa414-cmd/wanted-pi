# Wanted.pi Testnet menüsü · yerel aday

## Değişiklik kaydı

- Paylaşım ve test ödemesi tek satıra indirildi. Ödeme kısayolu yalnızca ana sayfadaki kartı gösterir.
- Parola ve giriş rehberi, ödeme durum bilgisi, paylaşım ve davet ayrıldı.
- Destek, değerlendirme ve reklam için kullanıcı onaylı e-posta taslakları açılır. Teslim ve reklam yayını takip edilmez.
- Wanted sor, cihazdaki iki dilli örneklerden ilgili yanıtı bulur. Her sürümde lib/wanted-guide.ts içindeki releases dizisine onaylanan yeniliği ve soru örneklerini ekle. Kullanıcı sorguları, özel mesajlar, kimlik belgeleri ve ödeme verileri eğitim amacıyla toplanmaz.
- Takas önerisi mesaj için kopyalanır. Kullanıcılar arası resmî teklif kaydı veya ödeme oluşmaz.

## Tek kaynak ve yayın sırası

GitHub main üzerindeki web kodu Vercel Testnet kaynağıdır. Takas için 20261219_wanted_exchange.sql yalnızca yerel testte uygulandı. Canlıda önce market_listings şemasının id ve rev için uuid, owner_id için metin kullandığını ve hizmet rolünün yetkilerini kontrol et. Onay ve yedekten sonra yalnızca Wanted Testnet projesine uygula. Sunucu tarafında WANTED_TESTNET_EXCHANGE=enabled ayarı olmadan takas çağrıları kapalı kalır. Açık rezervasyon veya itiraz varsa veritabanı korumasını kaldırma. Supabase kullanıcı verilerini tutar. Uygulama kodunu oraya kopyalama. App Studio’nun ayrı oturum ve API bağlantılarını koru.

1. Yerelde node tests/guide.cjs ve mevcut ödeme, yetki, ilan, hizmet, A2U ve Studio testlerini çalıştır. Playwright ve Chrome ile 127.0.0.1 port 3189 üzerinde node tests/menu-mobile.cjs çalıştır.
2. PowerShell 7 ile scripts/studio-menu.ps1 -BaseZip <onaylı-13.zip> -OutputZip <yeni-ad.zip> çalıştır. Araç menüyü, yardımcıyı ve takas panelini taşır. Web sunucusu kodu ve SQL pakete girmez. Girdi özeti değişirse karşılaştırmadan kabul etme.
3. Önizlemeyi ve iki derlemeyi kontrol et. Yayın onayından sonra Vercel Testnet sürümünü doğrula. App Studio yüklemesi ayrı bir adımdır. PiNet kimliğini, gerçek iframe kaynağını ve yeni menüyü yeniden doğrula. Adres değişirse yalnızca doğrulanmış adres için Testnet izin listesini ve Vercel ayarını eşleştir. Önceki paketi geri dönüş için sakla.
4. İlanları, gerçek Pi Browser oturumunu ve rol ayrımını kontrol et. Kişisel verileri günlüğe yazma.

## Ticaret ve takas için sonraki işlem modeli

| Durum | Gerekli kontrol |
| --- | --- |
| Taslak | Ürünler, kusurlar, varsa farkı kimin karşılayacağı, inceleme ve son tarih |
| Teklif gönderildi | Farklı iki kullanıcı, aktif gerçek ilan, sunucuda kimlik ve sahiplik denetimi |
| Karşı teklif | Yeni sürüm, önceki onayların düşmesi, paralel güncellemenin engellenmesi |
| Kabul | Aynı koşullara iki tarafın onayı, tek etkin rezervasyon |
| Red, geri çekme veya süre sonu | Bekleyen teklifin kapanması ve rezervasyonun bırakılması |
| Teslim | İki tarafın ayrı teyidi, inceleme ve uyuşmazlık kaydı |
| İtiraz | İşlemi durdurma, yetkili inceleme, sınırlı saklama ve olay geçmişi |

Teklif, karşı teklif, iptal, rezervasyon, itiraz kaydı ve karşılıklı teslim teyidi yerel test sürümüne eklendi. İtirazı sonuçlandıracak yetkili ekranı ve saklama süresi henüz uygulanmadı. İtiraz halinde iki ilan kilitli kalır. Takaslarım en fazla 100 kaydı getirir. Tamamlanan takasların ilanları listeden çıkar. node tests/exchange.cjs yalıtılmış PostgreSQL testini, node tests/exchange-mobile.cjs yerel Pi benzetimli akışı çalıştırır. Test-Pi satın alma, devir, emanet veya iade işlemi yapmaz.

İncelenen örnekler

- https://www.ebay.com/help/selling/listings/listing-basics?id=4144
- https://help.offerup.com/hc/en-us/articles/360032334971-Best-practices-for-buying
- https://www.homeexchange.com/blog/finalising-exchange-guarantees-homeexchange/
- https://minepi.com/blog/app-studio-code/
