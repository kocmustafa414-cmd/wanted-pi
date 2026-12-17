import type {Entry,Values} from './market'
const rows:Entry[]=[]
function add(category:string,where:string,amount:string,title:string,desc:string,specs:Values){
 const [city,district,hood]=where.split('/')
 const [price,currency]=amount.split(' ')
 const [titleTR,titleEN]=title.split('|')
 const [description,descriptionEN]=desc.split('|')
 const id='demo-'+String(rows.length+1).padStart(2,'0')
 rows.push({id,category,rev:'demo',created_at:'2026-01-01',mine:false,favorite:false,demo:true,photos:['/api/examples?id='+id],
 data:{title:titleTR,titleEN:titleEN||titleTR,description,descriptionEN,price,currency,country:'TR',city,district,hood,owner:'Wanted.pi Demo',lat:'',lng:'',...specs}})
}
const land=[
 ['İzmir/Urla/İskele','4200 Pi','Zeytinliklere komşu köşe parsel|Corner plot beside olive groves','İki sokağa cepheli, hafif eğimli konut arsası. Batı kenarında zeytin ağaçları var.|Gently sloping residential plot on two streets with olive trees on its western edge.','550','Konut','Müstakil','128','7'],
 ['Ankara/Gölbaşı/İncek','3750000 TRY','Bulvar üzerinde ticari arsa|Commercial plot on the boulevard','Geniş ön cephesi ve düz zeminiyle dikdörtgen parsel. Giriş yan yoldan.|Level rectangular site with a wide frontage and side road access.','920','Ticari','Hisseli','432','12'],
 ['Bursa/Nilüfer/Çalı','85000 EUR','Üretim alanında düz parsel|Level industrial site','Sanayi bölgesinde, geniş araç dönüş alanına açılan yol cepheli arsa.|Roadside industrial plot facing a wide turning area.','1450','Sanayi','Müstakil','209','4'],
 ['Çanakkale/Ezine/Cumhuriyet','1800 Pi','Kır yoluna cepheli tarım arazisi|Farmland on a country lane','Güneye bakan tarlanın çevresinde taş sınır ve kuru tarım alanları bulunuyor.|South-facing field with stone boundaries surrounded by dry farmland.','3600','Tarım','Müstakil','87','23'],
 ['Muğla/Milas/Kıyıkışlacık','62000 USD','Koy manzaralı yamaç arazisi|Hillside plot overlooking a bay','Doğal bitki örtüsü korunmuş eğimli arazi. İmarsız, yapı izni varsayılmamalı.|Unzoned hillside with native vegetation. No building rights are implied.','2050','İmarsız','Hisseli','312','9']
]
for(const [place,price,title,desc,area,zone,deed,block,parcel] of land)add('satilik-arsa',place,price,title,desc,{area,zone,deed,block,parcel})
const flats=[
 ['İstanbul/Kadıköy/Caferağa','11500000 TRY','Moda’da balkonlu 3+1|Three bedrooms and a balcony in Moda','Ağaçlıklı sokağa bakan geniş salon, kapalı mutfak ve iki banyo.|A large living room facing a tree-lined street, separate kitchen and two bathrooms.','123','3+1','4','12','Eşyasız','Merkezi'],
 ['Antalya/Konyaaltı/Hurma','9800 Pi','Havuzlu sitede 2+1|Two bedrooms in a complex with a pool','Güney cepheli, açık mutfaklı daire. Balkondan ortak bahçe görülüyor.|South-facing home with an open kitchen and a balcony overlooking the shared garden.','88','2+1','2','5','Eşyalı','Klima'],
 ['Ankara/Çankaya/Oran','195000 EUR','Panoramik manzaralı 4+1|Four bedrooms with panoramic views','Ayrı çalışma odası, ebeveyn banyosu ve iki araçlık otopark alanı.|Dedicated study, en suite bathroom and space for two cars.','176','4+1','11','3','Eşyasız','Merkezi'],
 ['Eskişehir/Tepebaşı/Bahçelievler','2380000 TRY','Tramvaya yakın 1+1|One bedroom near the tram','Gömme dolaplı yatak odası ve sabah ışığı alan açık mutfak.|Bedroom with fitted wardrobes and a kitchen that catches the morning light.','54','1+1','1','8','Kısmi','Kombi'],
 ['İzmir/Karşıyaka/Bostanlı','165000 USD','Teraslı dubleks 5+1|Five-bedroom duplex with terrace','Üst katta geniş teras, alt katta aile salonu ve kiler bulunuyor.|Large upper terrace, family room and pantry on the lower level.','208','5+1','6','16','Eşyasız','Kombi'],
 ['İstanbul/Beşiktaş/Abbasağa','35000 TRY','Park yanında eşyalı 1+1|Furnished home beside the park','Çalışma masası, beyaz eşya ve avluya bakan yatak odası.|Work desk, kitchen appliances and a bedroom facing the courtyard.','62','1+1','2','9','Eşyalı','Kombi','35000','1100'],
 ['Bursa/Osmangazi/Çekirge','450 Pi','Yeşil manzaralı aile dairesi|Family apartment with green views','Üç yatak odası, cam balkon ve kapalı otopark. Uzun dönem kiralık.|Three bedrooms, enclosed balcony and covered parking for a long lease.','135','3+1','5','14','Eşyasız','Merkezi','900','24'],
 ['Antalya/Muratpaşa/Şirinyalı','930 EUR','Sahile yakın ferah 2+1|Bright two-bedroom near the coast','Kısa dönem konaklamaya uygun, klima ve açık balkonlu daire.|Air conditioning and an open balcony for short stays.','98','2+1','3','7','Eşyalı','Klima','930','65'],
 ['Ankara/Yenimahalle/Kentkoop','29000 TRY','Metro yakınında 4+1|Four bedrooms near the metro','Çift cepheli salon, ayrı mutfak, giyinme odası ve depo.|Dual-aspect living room, separate kitchen, walk-in closet and storage.','158','4+1','8','2','Eşyasız','Merkezi','58000','1450'],
 ['İzmir/Bornova/Erzene','580 USD','Kampüse yakın stüdyo|Studio near campus','Açık plan stüdyo, küçük mutfak ve bisiklet parkı.|Open-plan studio with kitchenette and bicycle parking.','39','1+0','1','4','Kısmi','Klima','580','32']
]
for(const [place,price,title,desc,area,rooms,floor,age,furnished,heat,deposit,dues] of flats){
 const details:Values={area,rooms,floor,age,furnished,heat}
 if(deposit)Object.assign(details,{deposit,dues,term:price.includes('EUR')?'Kısa dönem':'Uzun dönem'})
 else Object.assign(details,{deed:+age<4?'Kat irtifakı':'Kat mülkiyeti',loan:'Evet'})
 add(deposit?'kiralik-daire':'satilik-daire',place,price,title,desc,details)
}
const cars=[
 ['BMW','320i','2022','38500','Benzin','Otomatik','Sedan','Mavi','Hasarsız','2650000 TRY','Spor koltuklar ve geri görüş kamerası|Sport seats and reversing camera'],
 ['Mercedes','C 200','2023','24100','Hibrit','Otomatik','Sedan','Beyaz','Hasarsız','48000 EUR','Cam tavan ve elektrikli koltuklar|Glass roof and power seats'],
 ['Audi','A3','2021','62000','Dizel','Otomatik','Hatchback','Gri','Lokal boyalı','16800 Pi','Sol arka çamurlukta lokal boya|Partial paint on the left rear fender'],
 ['Volkswagen','Golf','2020','79500','Benzin','Manuel','Hatchback','Kırmızı','Hasarsız','1295000 TRY','Adaptif hız sabitleme ve park sensörleri|Adaptive cruise and parking sensors'],
 ['Renault','Clio','2019','104000','Dizel','Manuel','Hatchback','Beyaz','Boyalı','820000 TRY','Sağ iki kapı boyalı, şehir içi kullanım|Repainted right doors, city use'],
 ['Fiat','Egea','2021','71000','LPG','Manuel','Sedan','Gri','Parça değişmiş','940000 TRY','Ön tampon değişmiş, geniş bagaj|Replaced front bumper and roomy trunk'],
 ['Ford','Kuga','2022','46500','Hibrit','Otomatik','SUV','Siyah','Hasarsız','31000 USD','Katlanır arka koltuklar ve tavan rayları|Folding rear seats and roof rails'],
 ['Toyota','Corolla','2024','18200','Hibrit','Otomatik','Sedan','Beyaz','Hasarsız','22000 Pi','Şerit takip sistemi ve anahtarsız giriş|Lane assist and keyless entry'],
 ['Hyundai','i20','2020','84500','Benzin','Otomatik','Hatchback','Mavi','Lokal boyalı','1070000 TRY','Bagaj kapağında lokal boya|Partial repaint on the tailgate'],
 ['Honda','Civic','2022','54000','Benzin','Otomatik','Sedan','Siyah','Hasarsız','1950000 TRY','Deri döşeme ve dijital gösterge|Leather seats and digital instruments'],
 ['Peugeot','3008','2023','32400','Dizel','Otomatik','SUV','Yeşil','Hasarsız','36500 EUR','Panoramik tavan ve kör nokta takibi|Panoramic roof and blind spot monitor'],
 ['Opel','Corsa','2021','65800','Benzin','Manuel','Hatchback','Kırmızı','Hasarsız','9900 Pi','Isıtmalı direksiyon ve koltuklar|Heated steering wheel and seats'],
 ['Tesla','Model Y','2024','29000','Elektrik','Otomatik','SUV','Beyaz','Hasarsız','43000 USD','Şarj kablosu ve kış lastiği seti|Charging cable and winter tire set']
]
cars.forEach(([brand,model,year,km,fuel,gear,body,color,damage,price,note],i)=>{
 const [tr,en]=note.split('|')
 add('arac-alim-satim',flats[i%10][0],price,year+' '+brand+' '+model+' · '+body,tr+'. '+km+' km, '+gear.toLowerCase()+' vites.|'+en+'. '+km+' km, '+(gear==='Manuel'?'manual':'automatic')+' transmission.',{brand,model,year,km,fuel,gear,body,color,damage,condition:'İkinci el',vehicle:'Otomobil'})
})
const devices=[
 ['Telefon','Apple','iPhone 15 Pro','49000 TRY','256 GB · Doğal titanyum|256 GB · Natural titanium'],
 ['Tablet','Samsung','Galaxy Tab S9','340 Pi','128 GB · S Pen ve kılıf|128 GB · S Pen and case'],
 ['Televizyon','Xiaomi','TV A Pro 55','560 USD','55 inç 4K panel, duvar aparatı|55-inch 4K panel with wall mount'],
 ['Tablet','Huawei','MatePad 11','11500 TRY','Klavye ve kalem seti|Keyboard and pen bundle'],
 ['Telefon','Oppo','Reno12','390 EUR','256 GB · Gümüş renk|256 GB · Silver finish'],
 ['Bilgisayar','Lenovo','ThinkPad T14','760 Pi','16 GB RAM ve 512 GB SSD|16 GB RAM and 512 GB SSD'],
 ['Bilgisayar','HP','Victus 16','32900 TRY','16 inç ekran, aydınlatmalı klavye|16-inch screen and backlit keyboard'],
 ['Bilgisayar','Asus','Zenbook 14','940 EUR','OLED ekran, 1 TB SSD|OLED panel and 1 TB SSD'],
 ['Bilgisayar','Dell','XPS 13','870 USD','13 inç taşınabilir bilgisayar, USB-C adaptör|13-inch ultraportable with USB-C adapter'],
 ['Oyun konsolu','Sony','PlayStation 5 Slim','480 Pi','İki kontrolcü ve disk sürücü|Two controllers and disc drive'],
 ['Aksesuar','Sony','WH-1000XM5','10800 TRY','Gürültü önleyici kulaklık ve taşıma çantası|Noise-canceling headphones and carry case']
]
devices.forEach(([product,brand,model,price,detail],i)=>{
 const [tr,en]=detail.split('|')
 add('teknoloji-elektronik',flats[(i+3)%10][0],price,brand+' '+model,tr+'. '+(i%2?'Orijinal kutusu ile teslim.':'Elden inceleme seçeneği var.')+'|'+en+'. '+(i%2?'Includes original box.':'Available for inspection in person.'),{brand,model,product,condition:['İkinci el','Yeni','Yenilenmiş'][i%3],warranty:i%3?'Var':'Yok',delivery:i%2?'Kargo':'Her ikisi'})
})
export const examples=rows

