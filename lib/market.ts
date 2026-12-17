import {catalog,models,products} from './catalog'
import {citiesFor,districtsFor} from './geography'
import {categories} from './listings'
import {countries} from './markets'
import {currencies,deeds,zones} from '../components/land/model'
export const types=categories.slice(0,5)
export const all='tum-ilanlar'
export type Field={key:string;tr:string;en:string;options?:string[][];min?:number;max?:number;optional?:boolean}
const field=(key:string,tr:string,en:string,options?:string[][],optional=false):Field=>({key,tr,en,options,optional})
const num=(key:string,tr:string,en:string,min=0,max=1e9):Field=>({key,tr,en,min,max})
const area=num('area','Alan (m²)','Area (m²)',0.01)
const apartment=[num('area','Net alan (m²)','Interior area (m²)',0.01),field('rooms','Oda sayısı','Rooms',['1+0','1+1','2+1','3+1','4+1','5+1','6+'].map(v=>[v,v])),
 num('floor','Bulunduğu kat','Floor',-10,200),num('age','Bina yaşı','Building age',0,500),
 field('furnished','Eşya durumu','Furnishing',[['Eşyalı','Furnished'],['Eşyasız','Unfurnished'],['Kısmi','Partly furnished']]),
 field('heat','Isıtma','Heating',[['Merkezi','Central'],['Kombi','Individual boiler'],['Klima','Air conditioning'],['Diğer','Other']])]
const brand=[field('brand','Marka','Brand'),field('model','Model','Model')]
const condition=field('condition','Durum','Condition',[['Yeni','New'],['İkinci el','Used'],['Yenilenmiş','Refurbished']])
const fields:Record<string,Field[]>={
 'satilik-arsa':[area,field('zone','İmar durumu','Zoning',zones),field('deed','Tapu durumu','Title deed',deeds),field('block','Ada no','Block no.',undefined,true),field('parcel','Parsel no','Parcel no.',undefined,true)],
 'satilik-daire':[...apartment,field('deed','Tapu durumu','Title deed',[['Kat mülkiyeti','Condominium'],['Kat irtifakı','Construction servitude'],['Hisseli','Shared'],['Diğer','Other']]),field('loan','Krediye uygun','Mortgage eligible',[['Evet','Yes'],['Hayır','No'],['Bilinmiyor','Unknown']])],
 'kiralik-daire':[...apartment,num('deposit','Depozito','Deposit'),num('dues','Aylık aidat','Monthly fees'),field('term','Kira süresi','Lease',[['Uzun dönem','Long term'],['Kısa dönem','Short term']])],
 'arac-alim-satim':[field('vehicle','Araç tipi','Vehicle type',[['Otomobil','Car'],['Motosiklet','Motorcycle'],['Ticari','Commercial'],['Diğer','Other']]),...brand,num('year','Model yılı','Model year',1886,new Date().getFullYear()+1),num('km','Kilometre','Mileage (km)'),field('fuel','Yakıt','Fuel',[['Benzin','Petrol'],['Dizel','Diesel'],['Elektrik','Electric'],['Hibrit','Hybrid'],['LPG','LPG'],['Diğer','Other']]),field('gear','Vites','Transmission',[['Manuel','Manual'],['Otomatik','Automatic'],['Yarı otomatik','Semi-automatic']]),field('body','Kasa tipi','Body style',[['Sedan','Sedan'],['Hatchback','Hatchback'],['SUV','SUV'],['Coupé','Coupé'],['Station wagon','Estate'],['Minivan','Minivan'],['Pickup','Pickup'],['Diğer','Other']]),field('color','Renk','Color',[['Beyaz','White'],['Siyah','Black'],['Gri','Grey'],['Mavi','Blue'],['Kırmızı','Red'],['Yeşil','Green'],['Sarı','Yellow'],['Kahverengi','Brown'],['Diğer','Other']]),field('damage','Hasar durumu','Damage history',[['Hasarsız','No damage'],['Lokal boyalı','Partial paint'],['Boyalı','Repainted'],['Parça değişmiş','Replaced parts'],['Ağır hasarlı','Major damage'],['Bilinmiyor','Unknown']]),condition],
 'teknoloji-elektronik':[field('product','Ürün türü','Product type',products),...brand,condition,field('warranty','Garanti','Warranty',[['Var','Active'],['Yok','None']]),field('delivery','Teslimat','Delivery',[['Elden','Pickup'],['Kargo','Shipping'],['Her ikisi','Both']])]
}
export const attributes=(slug:string)=>Object.hasOwn(fields,slug)?fields[slug]:[]
export type Values=Record<string,string>
export type Entry={demo?:boolean;id:string;category:string;data:Values;photos:string[];rev:string;mine:boolean;favorite:boolean;created_at:string}
export type Chat={listing_id:string;buyer_id:string;body:string;created_at:string;mine:boolean}
export function validData(category:string,raw:unknown):Values|null{
 if(!attributes(category).length||!raw||typeof raw!=='object'||Array.isArray(raw))return null
 const out:Values={}
 for(const key of ['title','country','city','district','hood','owner','description','price','currency','lat','lng',...attributes(category).map(v=>v.key)]){
  const v=(raw as Values)[key]??''
  if(typeof v!=='string'||v.length>(key==='description'?4000:120))return null
  out[key]=v.trim()
 }
 if(!out.title||!out.city||!out.description||!out.owner||!countries.some(c=>c[0]===out.country)||!currencies.includes(out.currency)||!/^\d{1,14}(\.\d{1,7})?$/.test(out.price)||+out.price<=0)return null
 if((out.lat||out.lng)&&(!out.lat||!out.lng||!(Math.abs(+out.lat)<=85&&Math.abs(+out.lng)<=180)))return null
 for(const a of attributes(category)){
  const v=out[a.key]
  if(!v&&a.optional)continue
  if(!v||a.options&&!a.options.some(opt=>opt[0]===v))return null
  if(a.min!==undefined&&(!Number.isFinite(+v)||+v<a.min||+v>a.max!||(!['area','deposit','dues'].includes(a.key)&&!Number.isInteger(+v))))return null
 }
 if(out.country==='TR'&&(!citiesFor('TR').includes(out.city)||out.district&&!districtsFor('TR',out.city).includes(out.district)))return null
 if(out.brand&&!models(catalog(category,out.product),out.brand).includes(out.model))return null
 return out
}
export function match(e:Entry,f:Values){
 const d=e.data
 const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim()
 const translations=attributes(e.category).flatMap(a=>a.options?.find(opt=>opt[0]===d[a.key])||[])
 const str=norm([...Object.values(d),...translations,d.block?d.block+'/'+d.parcel:''].join(' '))
 if(f.q&&!norm(f.q).split(/\s+/).every(s=>str.includes(s)))return false
 if(f.favorite&&!e.favorite||f.mine&&!e.mine||f.photo&&!e.photos.length||f.category&&f.category!==e.category)return false
 const bounded=(k:string,v:number)=>(!f['min'+k]||v>=+f['min'+k])&&(!f['max'+k]||v<=+f['max'+k])
 if(f.currency&&(!bounded('price',+d.price)||d.area&&!bounded('unit',+d.price/+d.area)))return false
 for(const k of ['country','currency','brand','model'])if(f[k]&&f[k]!==d[k])return false
 for(const k of ['city','district','hood'])if(f[k]&&(k==='hood'?!norm(d[k]).includes(norm(f[k])):norm(d[k])!==norm(f[k])))return false
 return attributes(e.category).every(a=>a.min!==undefined?bounded(a.key,+d[a.key]):!f[a.key]||(a.options?d[a.key]===f[a.key]:norm(d[a.key]).includes(norm(f[a.key]))))
}
