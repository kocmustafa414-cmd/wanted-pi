export const languages={tr:'Türkçe',en:'English',de:'Deutsch',fr:'Français',ar:'العربية',zh:'中文',es:'Español',id:'Bahasa Indonesia'}
export type Lang=keyof typeof languages
export const phrases:Record<Lang,string>[]=[
 {tr:'Merhaba, ilan hâlâ geçerli mi?',en:'Hi, is this still available?',de:'Hallo, ist das noch verfügbar?',fr:'Bonjour, est-ce toujours disponible ?',ar:'مرحبًا، هل ما زال العرض متاحًا؟',zh:'你好，请问还有效吗？',es:'Hola, ¿sigue disponible?',id:'Halo, apakah masih tersedia?'},
 {tr:'Hangi hizmetler fiyata dahil?',en:'Which services are included in the price?',de:'Welche Leistungen sind im Preis enthalten?',fr:'Quels services sont inclus dans le prix ?',ar:'ما الخدمات المشمولة في السعر؟',zh:'价格包含哪些服务？',es:'¿Qué servicios incluye el precio?',id:'Layanan apa saja yang termasuk dalam harga?'},
 {tr:'Uzaktan çalışabilir miyiz?',en:'Can we work remotely?',de:'Können wir online zusammenarbeiten?',fr:'Peut-on travailler à distance ?',ar:'هل يمكننا العمل عن بُعد؟',zh:'可以远程合作吗？',es:'¿Podemos trabajar a distancia?',id:'Bisakah kita bekerja jarak jauh?'},
 {tr:'Ne zaman müsaitsin? Saat dilimini de belirtir misin?',en:'When are you available? Please include your time zone.',de:'Wann hast du Zeit? Bitte gib deine Zeitzone an.',fr:'Quand êtes-vous disponible ? Précisez votre fuseau horaire.',ar:'متى تكون متاحًا؟ يرجى تحديد منطقتك الزمنية.',zh:'你什么时候有空？请注明时区。',es:'¿Cuándo tienes disponibilidad? Indica tu zona horaria.',id:'Kapan Anda tersedia? Sertakan zona waktu Anda.'},
 {tr:'Takas düşünür müsün?',en:'Would you consider a swap?',de:'Wäre ein Tausch möglich?',fr:'Accepteriez-vous un échange ?',ar:'هل تقبل المقايضة؟',zh:'愿意考虑以物易物吗？',es:'¿Aceptarías un intercambio?',id:'Apakah Anda bersedia melakukan barter?'},
 {tr:'Başka bir ülkeye gönderim mümkün mü?',en:'Is international shipping possible?',de:'Ist internationaler Versand möglich?',fr:'Une livraison internationale est-elle possible ?',ar:'هل الشحن الدولي ممكن؟',zh:'可以跨国寄送吗？',es:'¿Es posible el envío internacional?',id:'Apakah pengiriman internasional tersedia?'},
 {tr:'Teslimat masrafını kim karşılayacak?',en:'Who will cover delivery costs?',de:'Wer übernimmt die Lieferkosten?',fr:'Qui paiera les frais de livraison ?',ar:'من سيتحمل تكاليف التوصيل؟',zh:'谁承担运费？',es:'¿Quién pagará los gastos de envío?',id:'Siapa yang menanggung biaya pengiriman?'},
 {tr:'Teşekkürler, şu anda ilgilenmiyorum.',en:'Thank you, I am not interested right now.',de:'Danke, derzeit habe ich kein Interesse.',fr:'Merci, cela ne m’intéresse pas pour le moment.',ar:'شكرًا، لست مهتمًا حاليًا.',zh:'谢谢，我暂时不感兴趣。',es:'Gracias, por ahora no me interesa.',id:'Terima kasih, saat ini saya tidak berminat.'}
]
export function phraseFor(text:string){
 return phrases.find(row=>Object.values(row).includes(text.trim()))
}
type Engine={translate:(text:string)=>Promise<string>,destroy:()=>void}
type Factory={create:(options:{sourceLanguage:Lang,targetLanguage:Lang})=>Promise<Engine>}
export function translator(){
 return (globalThis as {Translator?:Factory}).Translator
}
export async function translateLocal(text:string,source:Lang,target:Lang,api=translator()){
 const phrase=phraseFor(text)
 if(phrase)return phrase[target]
 if(!api||source===target)throw Error('unsupported')
 const model=await api.create({sourceLanguage:source,targetLanguage:target})
 try{return await model.translate(text)}finally{model.destroy()}
}
