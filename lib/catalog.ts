export const vehicles: Record<string,string[]> = {
 BMW:['118i','320i','520i','X1','X3','X5','i4','iX'],
 Mercedes:['A 180','C 200','E 220 d','GLA 200','GLC 300','Vito','EQS'],
 Audi:['A1','A3','A4','A5','A6','Q2','Q3','Q5','e-tron'],
 Volkswagen:['Polo','Golf','Passat','Jetta','T-Roc','Tiguan','Transporter','ID.4'],
 Renault:['Clio','Megane','Captur','Austral','Kangoo','Zoe'],
 Fiat:['Egea','500','Panda','Tipo','Doblo','Fiorino'],
 Ford:['Fiesta','Focus','Puma','Kuga','Ranger','Transit'],
 Toyota:['Corolla','Yaris','C-HR','RAV4','Hilux','Prius'],
 Hyundai:['i10','i20','i30','Bayon','Tucson','Kona','IONIQ 5'],
 Honda:['Civic','Jazz','HR-V','CR-V','City','PCX 125','CB500F'],
 Peugeot:['208','308','408','508','2008','3008','5008','Rifter'],
 Opel:['Corsa','Astra','Insignia','Mokka','Crossland','Grandland'],
 Tesla:['Model 3','Model Y','Model S','Model X'],
 Togg:['T10X','T10F'],Skoda:['Fabia','Octavia','Superb','Kodiaq'],Kia:['Rio','Sportage','Stonic','EV6'],
 Nissan:['Juke','Qashqai','X-Trail','Micra'],Dacia:['Duster','Sandero','Jogger'],Volvo:['S60','XC40','XC60','XC90'],
 BYD:['Atto 3','Seal','Dolphin'],Mazda:['3','CX-5','MX-5'],Suzuki:['Swift','Vitara','Jimny'],Yamaha:['NMAX','MT-07','XMAX']
}
export const tech:Record<string,Record<string,string[]>>={
 Telefon:{
 Apple:['iPhone 13','iPhone 14','iPhone 15','iPhone 15 Pro','iPhone 16','iPhone 16 Pro','iPhone 17'],
 Samsung:['Galaxy A55','Galaxy S23','Galaxy S24','Galaxy S24 Ultra','Galaxy S25','Galaxy Z Flip6'],
 Xiaomi:['Redmi Note 13','14','14 Ultra','15'],Huawei:['P60 Pro','Pura 70','Mate 60'],Oppo:['Reno11','Reno12','Find X7'],
 Google:['Pixel 8','Pixel 9'],Honor:['90','Magic6 Pro'],OnePlus:['12','13'],Sony:['Xperia 1 V','Xperia 5 V']
 },
 Tablet:{Apple:['iPad','iPad Air','iPad mini','iPad Pro'],Samsung:['Galaxy Tab A9','Galaxy Tab S9','Galaxy Tab S10+'],Lenovo:['Tab M10','Tab P12'],Huawei:['MatePad 11','MatePad Pro'],Xiaomi:['Pad 6','Pad 7'],Oppo:['Pad Air','Pad 2'],Microsoft:['Surface Pro 9','Surface Pro 11']},
 Bilgisayar:{Apple:['MacBook Air M2','MacBook Air M3','MacBook Pro M3','iMac'],Lenovo:['ThinkPad T14','IdeaPad 5','Legion 5','Yoga Slim 7'],HP:['Pavilion 15','Victus 16','EliteBook 840','Envy x360'],Asus:['Zenbook 14','Vivobook 15','ROG Strix G16'],Dell:['XPS 13','XPS 15','Inspiron 15','Latitude 5440'],Huawei:['MateBook D 15','MateBook X Pro'],Acer:['Aspire 5','Nitro 5'],MSI:['Katana 15','Modern 14'],Samsung:['Galaxy Book4','Galaxy Book3 Pro']},
 Televizyon:{Samsung:['Q60D','S90C','Q80D'],Sony:['BRAVIA X90L','BRAVIA 8'],LG:['OLED C3','OLED C4','QNED80'],Xiaomi:['TV A Pro 55','TV P1'],TCL:['C745','C805'],Philips:['Ambilight 55','OLED808']},
 'Oyun konsolu':{Sony:['PlayStation 4','PlayStation 5','PlayStation 5 Slim','PlayStation 5 Pro'],Microsoft:['Xbox Series S','Xbox Series X','Xbox One'],Nintendo:['Switch','Switch OLED','Switch 2'],Valve:['Steam Deck','Steam Deck OLED'],Asus:['ROG Ally','ROG Ally X']},
 Aksesuar:{Apple:['AirPods Pro 2','Magic Keyboard','Apple Pencil'],Samsung:['Galaxy Buds3','Galaxy Watch6'],Sony:['WH-1000XM5','DualSense'],Logitech:['MX Master 3S','K380'],Xiaomi:['Smart Band 8','Redmi Buds 5'],Huawei:['FreeBuds 5','Watch GT 4'],JBL:['Flip 6','Tune 510BT'],Canon:['RF 50mm','RF 24-105mm']}
}
export const products=[['Telefon','Phone'],['Tablet','Tablet'],['Bilgisayar','Computer'],['Televizyon','Television'],['Oyun konsolu','Game console'],['Aksesuar','Accessory']]
Object.assign(vehicles,{
 Volvo:['XC40','XC60','XC90','S60','EX30'],Kia:['Picanto','Rio','Sportage','EV6'],Skoda:['Fabia','Octavia','Superb','Kodiaq'],Dacia:['Duster','Sandero','Jogger'],Citroen:['C3','C4','Berlingo'],Seat:['Ibiza','Leon','Arona'],Suzuki:['Swift','Vitara','V-Strom 650'],Yamaha:['NMAX','XMAX','MT-07','R25'],Kawasaki:['Ninja 400','Z650'],Vespa:['Primavera','GTS'],Isuzu:['D-Max','NPR'],Iveco:['Daily','S-Way'],MAN:['TGX','TGS'],Scania:['R 450','S 500'],'Diğer':['Diğer']})
vehicles.Honda.push('PCX','Forza 250','CBR 650R')
const added:[string,string,Record<string,string[]>][]=[
 ['Akıllı saat','Smartwatch',{Apple:['Watch SE','Watch Series 10','Watch Ultra 2'],Samsung:['Galaxy Watch7'],Huawei:['Watch GT 5'],Garmin:['Forerunner 265']}],
 ['Fotoğraf makinesi','Camera',{Canon:['EOS R6','EOS R50'],Sony:['Alpha 7 IV','ZV-E10'],Nikon:['Z6 II','Z50'],Fujifilm:['X-T5']}],
 ['Kulaklık','Headphones',{Apple:['AirPods Pro 2','AirPods Max'],Sony:['WH-1000XM5'],Samsung:['Galaxy Buds3'],JBL:['Tune 510BT']}],
 ['Monitör','Monitor',{Samsung:['Odyssey G5'],LG:['UltraGear'],Dell:['UltraSharp']}],
 ['Drone','Drone',{DJI:['Mini 4 Pro','Air 3','Avata 2'],Autel:['EVO Nano']}],
 ['Robot süpürge','Robot vacuum',{Roborock:['S8','Q Revo'],Xiaomi:['S10','X20+'],Dreame:['L10s Ultra']}],
 ['Yazıcı','Printer',{HP:['LaserJet','DeskJet'],Epson:['EcoTank'],Canon:['PIXMA']}],
 ['Diğer elektronik','Other electronics',{}]]
for(const [tr,en,group] of added){products.push([tr,en]);tech[tr]=group}
for(const group of Object.values(tech))group['Diğer']=['Diğer']
export function catalog(category:string,product=''):Record<string,string[]>{
 if(category==='arac-alim-satim')return vehicles
 if(category!=='teknoloji-elektronik')return {}
 if(product)return Object.hasOwn(tech,product)?tech[product]:{}
 const result:Record<string,string[]>={}
 for(const group of Object.values(tech))for(const [brand,models] of Object.entries(group))result[brand]=[...new Set([...(result[brand]||[]),...models])]
 return result
}
export function models(group:Record<string,string[]>,brand:string){
 return Object.hasOwn(group,brand)?group[brand]:[]
}
