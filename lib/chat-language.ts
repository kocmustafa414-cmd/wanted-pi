export const languages={tr:'Türkçe',en:'English',zh:'中文'}
export type Lang=keyof typeof languages
export const phrases:Record<Lang,string>[]=[
 {tr:'Merhaba müsaitseniz görüşme yapabiliriz',en:'Hello, we can talk if you are available.',zh:'您好，如果您方便，我们可以聊聊。'},
 {tr:'Fiyata ulaşım dahil mi?',en:'Does the price include travel?',zh:'价格包含交通费吗？'},
 {tr:'Merhaba, teklifinizle ilgileniyorum. İşe ne zaman başlayabilirsiniz?',en:'Hello, I’m interested in your offer. When could you start?',zh:'您好，我对您的报价感兴趣。您什么时候可以开始？'},
 {tr:'Fiyata malzeme ve ulaşım dahil mi?',en:'Does the price include materials and travel?',zh:'价格包含材料费和交通费吗？'},
 {tr:'Teslimat tarihi ve masrafları hakkında bilgi verebilir misiniz?',en:'Could you share the delivery date and costs?',zh:'可以告知交货日期和费用吗？'},
 {tr:'Daireyi görmek için ne zaman randevu alabilirim?',en:'When can I arrange a viewing of the apartment?',zh:'我什么时候可以预约看房？'},
  {
    "tr": "Merhaba, ilan hâlâ geçerli mi?",
    "en": "Hi, is this still available?",
    "zh": "你好，请问还有效吗？"
  },
  {
    "tr": "Hangi hizmetler fiyata dahil?",
    "en": "Which services are included in the price?",
    "zh": "价格包含哪些服务？"
  },
  {
    "tr": "Uzaktan çalışabilir miyiz?",
    "en": "Can we work remotely?",
    "zh": "可以远程合作吗？"
  },
  {
    "tr": "Ne zaman müsaitsin? Saat dilimini de belirtir misin?",
    "en": "When are you available? Please include your time zone.",
    "zh": "你什么时候有空？请注明时区。"
  },
  {
    "tr": "Takas düşünür müsün?",
    "en": "Would you consider a swap?",
    "zh": "愿意考虑以物易物吗？"
  },
  {
    "tr": "Başka bir ülkeye gönderim mümkün mü?",
    "en": "Is international shipping possible?",
    "zh": "可以跨国寄送吗？"
  },
  {
    "tr": "Teslimat masrafını kim karşılayacak?",
    "en": "Who will cover delivery costs?",
    "zh": "谁承担运费？"
  },
  {
    "tr": "Teşekkürler, şu anda ilgilenmiyorum.",
    "en": "Thank you, I am not interested right now.",
    "zh": "谢谢，我暂时不感兴趣。"
  },
  {
    "tr": "Daire hâlâ kiralık mı?",
    "en": "Is the apartment still for rent?",
    "zh": "这套公寓还在出租吗？"
  },
  {
    "tr": "Aylık kira ne kadar?",
    "en": "How much is the monthly rent?",
    "zh": "每月租金是多少？"
  },
  {
    "tr": "Depozito ne kadar?",
    "en": "How much is the deposit?",
    "zh": "押金是多少？"
  },
  {
    "tr": "Evet, hâlâ kiralık.",
    "en": "Yes, it is still for rent.",
    "zh": "是的，还在出租。"
  },
  {
    "tr": "Görüntülü görüşmeyle evi görebilir miyim?",
    "en": "Can I see the apartment by video call?",
    "zh": "可以通过视频通话看房吗？"
  },
  {
    "tr": "Teklifinizi aldım, teşekkür ederim.",
    "en": "Thank you, I received your offer.",
    "zh": "谢谢，我收到了您的报价。"
  }
]
export function phraseFor(text:string){
 const clean=(s:string)=>s.toLowerCase().normalize('NFD').replace(/ı/g,'i').replace(/[^\p{L}\p{N}]/gu,'')
 const key=clean(text)
 return phrases.find(row=>Object.values(row).some(v=>clean(v)===key))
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
