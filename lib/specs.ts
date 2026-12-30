import {products} from './catalog'
export const zones=[['Konut','Residential'],['Ticari','Commercial'],['Tarım','Agricultural'],['Sanayi','Industrial'],['Karma','Mixed use'],['İmarsız','Unzoned'],['Diğer','Other']]
export const deeds=[['Müstakil','Sole ownership'],['Hisseli','Shared ownership'],['Kooperatif','Cooperative'],['Diğer','Other']]
export type Field={key:string;tr:string;en:string;options?:string[][];min?:number;max?:number;optional?:boolean}
const field=(key:string,tr:string,en:string,options?:string[][],optional=false):Field=>({key,tr,en,options,optional})
const num=(key:string,tr:string,en:string,min=0,max=1e9):Field=>({key,tr,en,min,max})
const area=num('area','Alan (m²)','Area (m²)',0.01)
const apartment=[num('area','Net alan (m²)','Interior area (m²)',0.01),field('rooms','Oda sayısı','Rooms',['1+0','1+1','2+0','2+1','2+2','3+1','3+2','4+1','4+2','5+1','5+2','6+'].map(v=>[v,v])),
 num('floor','Bulunduğu kat','Floor',-10,200),num('age','Bina yaşı','Building age',0,500),
 field('furnished','Eşya durumu','Furnishing',[['Eşyalı','Furnished'],['Eşyasız','Unfurnished'],['Kısmi','Partly furnished']]),
 field('heat','Isıtma','Heating',[['Merkezi','Central'],['Kombi','Individual boiler'],['Klima','Air conditioning'],['Diğer','Other']])]
const brand=[field('brand','Marka','Brand'),field('model','Model','Model')]
const condition=field('condition','Durum','Condition',[['Yeni','New'],['İkinci el','Used'],['Yenilenmiş','Refurbished']])
const fields:Record<string,Field[]>={
 'satilik-arsa':[area,field('zone','İmar durumu','Zoning',zones),field('deed','Tapu durumu','Title deed',deeds),field('block','Ada no','Block no.',undefined,true),field('parcel','Parsel no','Parcel no.',undefined,true)],
 'satilik-daire':[...apartment,field('deed','Tapu durumu','Title deed',[['Kat mülkiyeti','Condominium'],['Kat irtifakı','Construction servitude'],['Hisseli','Shared'],['Diğer','Other']]),field('loan','Krediye uygun','Mortgage eligible',[['Evet','Yes'],['Hayır','No'],['Bilinmiyor','Unknown']])],
 'kiralik-daire':[...apartment,num('deposit','Depozito','Deposit'),num('dues','Aylık aidat','Monthly fees'),field('term','Kira süresi','Lease',[['Uzun dönem','Long term'],['Kısa dönem','Short term']])],
 'arac-alim-satim':[field('vehicle','Araç tipi','Vehicle type',[['Otomobil','Car'],['Motosiklet','Motorcycle'],['Ticari','Commercial'],['Kamyon','Truck'],['Minibüs','Minibus'],['Karavan','Camper'],['Traktör','Tractor'],['Tekne','Boat'],['Diğer','Other']]),...brand,num('year','Model yılı','Model year',1886,new Date().getFullYear()+1),num('km','Kilometre','Mileage (km)'),field('fuel','Yakıt','Fuel',[['Benzin','Petrol'],['Dizel','Diesel'],['Elektrik','Electric'],['Hibrit','Hybrid'],['LPG','LPG'],['Diğer','Other']]),field('gear','Vites','Transmission',[['Manuel','Manual'],['Otomatik','Automatic'],['Yarı otomatik','Semi-automatic']]),field('body','Kasa tipi','Body style',[['Sedan','Sedan'],['Hatchback','Hatchback'],['SUV','SUV'],['Coupé','Coupé'],['Station wagon','Estate'],['Minivan','Minivan'],['Pickup','Pickup'],['Diğer','Other']]),field('color','Renk','Color',[['Beyaz','White'],['Siyah','Black'],['Gri','Grey'],['Mavi','Blue'],['Kırmızı','Red'],['Yeşil','Green'],['Sarı','Yellow'],['Kahverengi','Brown'],['Diğer','Other']]),field('damage','Hasar durumu','Damage history',[['Hasarsız','No damage'],['Lokal boyalı','Partial paint'],['Boyalı','Repainted'],['Parça değişmiş','Replaced parts'],['Ağır hasarlı','Major damage'],['Bilinmiyor','Unknown']]),condition],
 'teknoloji-elektronik':[field('product','Ürün türü','Product type',products),...brand,condition,field('warranty','Garanti','Warranty',[['Var','Active'],['Yok','None']]),field('delivery','Teslimat','Delivery',[['Elden','Pickup'],['Kargo','Shipping'],['Her ikisi','Both']])]
}
const choice=(key:string,tr:string,en:string,options=[['Evet','Yes'],['Hayır','No']])=>field(key,tr,en,options,true)
const quantity=(key:string,tr:string,en:string,max:number,min=0)=>({...num(key,tr,en,min,max),optional:true})
const flatExtras=[
 quantity('bathrooms','Banyo sayısı','Bathrooms',30,1),
 choice('lift','Asansör','Elevator'),choice('balcony','Balkon','Balcony'),
 choice('parking','Otopark','Parking',[['Açık','Outdoor'],['Kapalı','Indoor'],['Yok','None']]),
 choice('estate','Site içinde','Gated complex'),
 choice('kitchen','Mutfak','Kitchen',[['Açık','Open plan'],['Kapalı','Separate']])]
const more:Record<string,Field[]>={
 'satilik-arsa':[choice('road','Yol erişimi','Road access',[['Asfalt','Paved'],['Stabilize','Gravel'],['Toprak','Dirt road'],['Yok','None']]),
 choice('power','Elektrik bağlantısı','Electricity connected'),choice('water','Su bağlantısı','Water connected'),
 choice('slope','Arazi eğimi','Terrain',[['Düz','Flat'],['Az eğimli','Gentle slope'],['Eğimli','Sloping']]),
 quantity('frontage','Yol cephesi (m)','Road frontage (m)',100000)],
 'satilik-daire':[...flatExtras,choice('occupancy','Kullanım durumu','Occupancy',[['Boş','Vacant'],['Kiracılı','Tenanted'],['Ev sahibi oturuyor','Owner occupied']])],
 'kiralik-daire':[...flatExtras,choice('pets','Evcil hayvan kabulü','Pets allowed'),choice('available','Hemen taşınılabilir','Available now')],
 'arac-alim-satim':[quantity('hp','Motor gücü (HP)','Power (HP)',5000,1),quantity('cc','Motor hacmi (cc)','Displacement (cc)',50000),
 choice('inspection','Ekspertiz raporu','Inspection report'),choice('records','Bakım kayıtları','Service records'),choice('trade','Takas teklifi kabulü','Open to swaps'),
 choice('drive','Çekiş','Drive',[['Önden','Front-wheel drive'],['Arkadan','Rear-wheel drive'],['4x4','All-wheel drive']])],
 'teknoloji-elektronik':[choice('invoice','Fatura','Invoice'),choice('box','Orijinal kutu','Original box'),
 quantity('months','Kalan garanti (ay)','Warranty left (months)',240),
 quantity('storage','Depolama (GB)','Storage (GB)',100000,1),quantity('ram','RAM (GB)','RAM (GB)',4096,1),
 quantity('battery','Pil sağlığı (%)','Battery health (%)',100),
 choice('repair','Onarım gördü','Previously repaired')]
}
export const extras=(slug:string)=>Object.hasOwn(more,slug)?more[slug]:[]
export const attributes=(slug:string)=>Object.hasOwn(fields,slug)?[...fields[slug],...extras(slug)]:[]
export function highlights(slug:string,d:Values,en:boolean){
 const keys:Record<string,string[]>={
 'satilik-arsa':['zone','deed','road','power','water'],
 'satilik-daire':['rooms','floor','heat','parking','lift'],
 'kiralik-daire':['rooms','furnished','term','pets','lift'],
 'arac-alim-satim':['km','fuel','gear','inspection'],
 'teknoloji-elektronik':['condition','storage','ram','warranty','invoice','delivery']}
 return (keys[slug]||[]).flatMap(k=>{
  const a=attributes(slug).find(x=>x.key===k)
  if(!a||!d[k])return []
  const value=a.options?.find(o=>o[0]===d[k])?.[en?1:0]||d[k]
  if(['storage','ram','km'].includes(k))return [value+(k==='km'?' km':k==='ram'?' GB RAM':' GB')]
  return [['floor','power','water','lift','inspection','invoice','pets','warranty','parking'].includes(k)?(en?a.en:a.tr)+': '+value:value]
 }).slice(0,4)
}
export type Values=Record<string,string>

const slugs:Values={land:'satilik-arsa',sale:'satilik-daire',rent:'kiralik-daire',vehicle:'arac-alim-satim',electronics:'teknoloji-elektronik'}
export const slugFor=(page:string)=>Object.hasOwn(slugs,page)?slugs[page]:''
const marker='\n\n— WANTED · Özellikler / Specs —\n'
export function pack(values:Values){
 const lines:string[]=[]
 for(const a of attributes(slugFor(values.category))){
  const key='spec_'+a.key
  const v=values[key]?.trim()
  delete values[key]
  if(v)lines.push(a.tr+': '+v)
 }
 if(lines.length)values.description=values.description.trimEnd()+marker+lines.join('\n')
}
export function unpack(category:string,text:string){
 const slug=slugFor(category), fields=attributes(slug)
 const i=text.lastIndexOf(marker)
 const data:Values={}
 if(i>=0)for(const line of text.slice(i+marker.length).split('\n')){
  const a=fields.find(f=>line.startsWith(f.tr+': '))
  if(!a||data[a.key])return {text,data:{} as Values}
  data[a.key]=line.slice(a.tr.length+2)
 }
 return {text:i<0?text:text.slice(0,i),data}
}
export function rows(category:string,data:Values,en:boolean){
 return attributes(slugFor(category)).filter(a=>data[a.key]).map(a=>[en?a.en:a.tr,a.options?.find(o=>o[0]===data[a.key])?.[en?1:0]||data[a.key]])
}
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
export function matchesSpec(l:{category:string,title:string,description:string,location:string},q:string,f:Values){
 const {data,text}=unpack(l.category,l.description)
 const hay=norm([l.title,l.location,text,...rows(l.category,data,true).flat(),...rows(l.category,data,false).flat()].join(' '))
 return norm(q).split(/\s+/).every(w=>hay.includes(w))&&attributes(slugFor(l.category)).every(a=>{
  const v=data[a.key]
  if(a.min!==undefined)return (!f['min'+a.key]||Number(v)>=Number(f['min'+a.key]))&&(!f['max'+a.key]||Number(v)<=Number(f['max'+a.key]))
  return !f[a.key]||!!v&&(a.options?v===f[a.key]:norm(v).includes(norm(f[a.key])))
 })
}
