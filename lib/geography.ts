import {countries,trDistricts} from './markets'
// Non-TR menus offer suggestions and allow free entry.
const samples:Record<string,string[]>={
 'New York':['Manhattan','Brooklyn','Queens','Bronx','Staten Island'], 'Los Angeles':['Hollywood','Venice'],Chicago:['Lincoln Park','Hyde Park'],Houston:['Midtown','Montrose'],Miami:['Brickell','Downtown'],
 London:['Camden','Westminster','Greenwich'],Manchester:['Ancoats','Didsbury'],Birmingham:['Edgbaston','Selly Oak'],Liverpool:['Anfield','Everton'],Leeds:['Headingley','Holbeck'],
 Berlin:['Mitte','Pankow','Neukölln'],Hamburg:['Altona','Eimsbüttel'],München:['Maxvorstadt','Schwabing'],Köln:['Ehrenfeld','Kalk'],Frankfurt:['Westend','Sachsenhausen'],
 Paris:['Montmartre','Le Marais'],Lyon:['Croix-Rousse','Presqu’île'],Marseille:['Le Panier','Endoume'],Nice:['Cimiez','Vieux Nice'],Toulouse:['Capitole','Saint-Cyprien'],
 'New Delhi':['Chanakyapuri','Connaught Place'],Mumbai:['Bandra','Andheri'],Bengaluru:['Indiranagar','Whitefield'],Kolkata:['Park Street','Ballygunge'],Chennai:['Adyar','Mylapore'],
 'Hà Nội':['Ba Đình','Hoàn Kiếm'],'Hồ Chí Minh':['Bến Thành','Tân Định'],'Đà Nẵng':['Hải Châu','Sơn Trà'],'Hải Phòng':['Hồng Bàng','Lê Chân'],'Huế':['Phú Xuân','Thuận Hóa'],
 Jakarta:['Menteng','Gambir'],Surabaya:['Tegalsari','Wonokromo'],Bandung:['Coblong','Sumur Bandung'],Medan:['Medan Baru','Medan Kota'],Denpasar:['Denpasar Barat','Denpasar Timur'],
 Seoul:['Gangnam','Mapo'],Busan:['Haeundae','Suyeong'],Incheon:['Bupyeong','Yeonsu'],Daegu:['Suseong','Jung'],Daejeon:['Yuseong','Seo'],
 Manila:['Ermita','Malate'],'Cebu City':['Lahug','Mabolo'],'Quezon City':['Diliman','Cubao'],'Davao City':['Buhangin','Toril'],Pasig:['Kapitolyo','Santolan'],
 Lagos:['Ikeja','Lekki'],Abuja:['Wuse','Maitama'],Kano:['Fagge','Nassarawa'],Ibadan:['Bodija','Mokola'],'Port Harcourt':['Diobu','Old GRA'],
 'São Paulo':['Pinheiros','Moema'],'Rio de Janeiro':['Copacabana','Ipanema'],Brasília:['Asa Sul','Asa Norte'],Salvador:['Barra','Rio Vermelho'],Recife:['Boa Viagem','Boa Vista'],
 Bakı:['Nəsimi','Yasamal'],Gəncə:['Kəpəz','Nizami'],Sumqayıt:['Corat','Hacı Zeynalabdin'],Şəki:['Kiş','Baş Göynük'],Lənkəran:['Liman','Hirkan'],
 Dubai:['Deira','Jumeirah'],'Abu Dhabi':['Al Bateen','Al Reem Island'],Sharjah:['Al Majaz','Al Khan'],Ajman:['Al Nuaimiya','Al Rashidiya'],'Al Ain':['Al Jimi','Al Mutarad']
}
export const citiesFor=(country:string)=>countries.find(c=>c[0]===country)?.[3]||[]
export function districtsFor(country:string,city:string):string[]{
 if(!citiesFor(country).includes(city))return []
 const list=country==='TR'?trDistricts:samples
 return Object.hasOwn(list,city)?list[city]:[]
}

