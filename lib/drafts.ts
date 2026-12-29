const starters:Record<string,[string,string]>={
 land:['Arsanın yüzölçümü, imar durumu ve yol bağlantısı hakkında bilgi almak için mesaj gönderebilirsiniz.','Message me about the plot size, zoning and road access.'],
 sale:['Daireyi görmek veya bina, kat ve oda bilgilerini öğrenmek için mesaj gönderebilirsiniz.','Message me for a viewing or details about the building, floor and rooms.'],
 rent:['Taşınmayı düşündüğünüz tarihi belirtirseniz kira koşullarını ve evi görme saatlerini konuşabiliriz.','Let me know your preferred move-in date so we can discuss the rental terms and arrange a viewing.'],
 vehicle:['Aracın kilometresi, bakım geçmişi ve ekspertiz hakkında sorularınızı iletebilirsiniz.','Message me with questions about mileage, service history or inspection.'],
 electronics:['Ürünün modeli, durumu ve kutu içeriği hakkında sorularınızı iletebilirsiniz.','Ask me about the model, condition and included accessories.'],
 swap:['Merhaba, ilanınızla ilgileniyorum. Takas için şu ürünü önermek istiyorum: ','Hello, I’m interested in your listing. I’d like to offer this item in exchange: '],
 delivery:['Teslimat seçeneklerini ve masrafları birlikte netleştirebiliriz.','We can discuss delivery options and costs together.'],
 shipping:['Gönderim yapacağım ülke: ','I would ship from: '],
 listing:['İlanla ilgili sorularınızı mesajla iletebilirsiniz.','Please message me with any questions about this listing.']
}
export function starter(category:string,en:boolean){
 return (Object.hasOwn(starters,category)?starters[category]:starters.listing)[en?1:0]
}
export function appendText(current:string,extra:string,limit:number){
 const next=current+(current&&!current.endsWith('\n')?'\n':'')+extra
 return next.length<=limit?next:null
}
