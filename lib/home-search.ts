export const fold=(s:string)=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
export function matches(text:string,q:string){
 const haystack=fold(text)
 return fold(q).split(/\s+/).every(part=>haystack.includes(part))
}
const synonyms:Record<string,string>={
 'Hasta Bakıcı':'hasta bakımı hasta bakıcısı evde bakım yatılı gündüz gece refakatçi patient care caregiver',
 'Hasta Refakatçisi':'hasta bakımı refakatçi patient care companion',
 'Yaşlı Bakımı':'hasta bakımı yaşlı bakıcı elder care patient care',
 'Evde Hemşire':'hasta bakımı evde bakım hemşirelik patient care home nurse',
 'Engelli Bakımı':'hasta bakımı engelli bakıcı disability care patient care',
 'Çocuk Bakıcısı':'çocuk bakımı dadı nanny childcare',
 'Bebek Bakıcısı':'bebek bakımı dadı babysitter',
 'Boya Badana':'boyacı ev boyama painter',
 'Ev Temizliği':'temizlikçi ev temizliği cleaner',
 'Su Tesisatçısı':'su tesisatı musluk tamiri plumber',
 'Yazılımcı':'yazılım programcı software'
}
export function serviceMatch(name:string,english:string,query:string){
 return matches([name,english,synonyms[name]||''].join(' '),query)
}
export const categoryWords:Record<string,string>={
 land:'satılık arsa tarla arazi emlak land for sale plot',
 rent:'kiralık daire ev konut emlak kira apartment home for rent rental',
 sale:'satılık daire ev konut emlak apartment home for sale',
 vehicle:'araç araba otomobil oto motosiklet satılık car vehicle for sale',
 electronics:'telefon bilgisayar teknoloji elektronik laptop phone computer electronics',
 all:'tüm ilanlar all listings', threads:'mesajlar sohbet messages chat'
}
