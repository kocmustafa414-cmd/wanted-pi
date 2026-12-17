import type {Entry} from './market'
// Original illustrations. Only fixed geometry and palette values are embedded.
export function illustrate(row:Entry){
 const d=row.data,i=Number(row.id.slice(5)),k=i%5
 const accent=['#247876','#c46b42','#516ea5','#397553','#975768'][k]
 const sky=['#b6d5d3','#eac4a2','#aac8e5','#caded2','#eac2c3'][k]
 const rect=(x:number,y:number,w:number,h:number,c:string,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x:number,y:number,r:number,c:string)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const path=(p:string,c:string)=>`<path d="${p}" fill="${c}"/>`
 const tree=(x:number,y:number)=>rect(x-3,y-48,6,50,'#745240')+dot(x,y-56,25,'#3b7361')+dot(x-9,y-65,16,'#629366')
 const scene=rect(0,0,760,440,'url(#sky)')+dot(140+105*k,99,47,'#fff1c9')+path('M0 220L125 95 265 205 439 115 570 183 690 100 760 180V330H0Z','#85a5a0')+path('M0 196Q170 125 395 222Q585 130 760 198V340H0Z','#537e72')
 let art=scene
 if(row.category==='satilik-arsa'){
   art+=path('M0 230Q250 190 760 222V440H0Z','#a7bb69')+path('M0 275L340 214 600 250 175 440H0Z','#759951')+path('M320 440L760 243V271L452 440Z','#f4dda5')
   art+='<g transform="translate('+((k-2)*20)+' 0)"><path d="M103 298L347 226 590 263 333 386Z" stroke="#fff" stroke-width="5" stroke-dasharray="12 6" fill="#e9de87"/>'
   for(let a=0;a<6;a++)art+=path('M'+(145+a*31)+' '+(304+a*13)+'l224 -82 -12 -3Z','#bac56a')
   art+=path('M345 283Q258 178 345 163Q432 178 345 283','#0f7651')+dot(345,207,15,'white')+'</g>'+tree(74,276)+tree(679,330)+tree(723,311)
   if(i===5)art+=path('M440 219Q570 180 760 211V232Z','#77bcd2')
 }else if(d.rooms){
   art=rect(0,0,760,440,'#eee5d9')+rect(0,321,760,119,'#cda883')+rect(0,0,760,26,'#fff9ed')
   const x=i%2?42:376
   art+=rect(x,50,341,232,'#fff',3)+'<g transform="translate('+(x+10)+' 60) scale(.42 .66)">'+scene+'</g>'+rect(x+10,219,320,54,'#a6bc8d')+rect(x+169,55,7,225,'white')+rect(x+5,195,330,6,'white')
   const a=i%2?490:116
   art+=rect(a,71,136,156,'#7b614e')+rect(a+6,77,124,144,'#fff9ec')+dot(a+68,135,41,accent)+path('M'+(a+12)+' 201l44 -60 36 28 31 -23v55Z',sky)
   art+=path('M146 328H577L706 424H39Z','#e4d6bc')
   if(d.furnished!=='Eşyasız'){
    art+=rect(139,233,435,99,accent,30)+rect(124,283,472,67,accent,19)+rect(154,342,16,20,'#6c493b')+rect(555,342,16,20,'#6c493b')
    for(let n=0;n<3;n++)art+=rect(174+124*n,246,115,49,n===k%3?sky:'#fcf1df',13)
    art+=rect(297,367,163,14,'#784c37',7)+rect(314,381,8,28,'#654132')+rect(438,381,8,28,'#654132')
   }
   art+=tree(670,345)+rect(645,316,50,48,accent,8)+rect(280+40*k,0,3,60,'#43352d')+dot(282+40*k,76,22,'#fff7c2')
 }else if(d.vehicle){
   const color:Record<string,string>={Mavi:'#2673bd',Beyaz:'#f9fafa',Gri:'#aab6bc',Kırmızı:'#cc4444',Yeşil:'#347467',Siyah:'#353e4d'}
   const high=d.body==='SUV',short=d.body==='Hatchback'
   art+=rect(0,258,760,182,'#505d66')+path('M0 383L760 370V380L0 397Z','#dfd8bd')+tree(72,258)+tree(699,270)
   art+='<ellipse cx="387" cy="344" rx="286" ry="23" fill="#20303b" opacity=".5"/><g transform="translate('+(short?44:0)+' '+(high?-12:0)+') scale('+(short ? .88 : 1)+' '+(high?1.04:1)+')">'
   const rear=high||short?'L592 163Q618 166 627 224':'L501 165L602 224'
   art+=path('M93 303L104 260Q121 235 240 223L332 160Q359 149 425 155'+rear+'L668 244L674 316L640 329H120Z',color[d.color]||accent)
   art+=path('M261 223L338 170L419 166L427 221Z M440 166L'+(high||short?'589 176L606 220':'496 174L570 220')+'H448Z','#233f51')+path('M289 213L355 175H379L337 214Z','#68899c')+rect(110,258,70,13,'#fff4ce',6)+rect(626,242,42,13,'#ee6348',4)+rect(294,304,195,6,'#526069',3)+rect(392,238,30,6,'#465a64',3)
   for(const x of [221,556])art+=dot(x,315,51,'#18232d')+dot(x,315,33,'#d1dadd')+dot(x,315,23,'#61717d')+dot(x,315,10,'#cdd9dc')
   art+='</g>'
 }else{
   art=rect(0,0,760,440,'url(#sky)')+dot(520,142,180,sky)+dot(260,430,220,'#fff7e8')+'<ellipse cx="380" cy="378" rx="245" ry="22" fill="#183c48" opacity=".16"/>'
   const screen=(x:number,y:number,w:number,h:number)=>rect(x,y,w,h,'#162336',15)+rect(x+10,y+10,w-20,h-20,'url(#screen)',9)+path('M'+(x+10)+' '+(y+h-40)+'q'+w/3+' -'+h*.77+' '+(w-20)+' -24v14H'+(x+10)+'Z','#ffffff40')
   switch(d.product){
    case 'Telefon':art+='<g transform="rotate(-12 355 220)">'+rect(235,60,153,306,accent,26)+dot(266,91,18,'#163444')+dot(266,132,18,'#163444')+dot(306,93,17,'#163444')+'</g>'+screen(352,57,166,316)+rect(404,72,62,12,'#172636',6);break
    case 'Tablet':art+=screen(179,76,402,284)+rect(215,370,313,9,'#fff',4);break
    case 'Televizyon':art+=rect(362,308,36,59,'#263947')+rect(270,360,220,12,'#263947',5)+screen(114,51,532,288);break
    case 'Oyun konsolu':art+=rect(303,53,97,312,'#192536',14)+path('M260 37L317 56 328 356 276 367Z M446 37L390 56 373 356 435 367Z','#f8fdff')+rect(397,252,5,72,'#15253c')+path('M411 366Q419 207 499 261Q588 214 593 365Q582 391 541 331H468Q415 388 411 366','#f8fcff')+dot(457,297,17,'#173243')+dot(546,297,17,'#173243');break
    case 'Aksesuar':art+='<path d="M254 270C178 3 582 3 506 270" fill="none" stroke="#233549" stroke-width="35"/>'+rect(223,207,103,154,'#1e3041',49)+rect(434,207,103,154,'#1e3041',49)+rect(250,215,58,138,accent,28)+rect(452,215,58,138,accent,28);break
    default:art+=screen(165,67,430,270)+path('M165 326H595L668 368H92Z','#8599ab')+rect(92,366,576,12,'#c9d6dc',5)+path('M184 333H576L609 350H151Z','#344257')
   }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 440" width="760" height="440"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="#fff8ec"/></linearGradient><linearGradient id="screen" x2="1" y2="1"><stop stop-color="${accent}"/><stop offset=".6" stop-color="${sky}"/><stop offset="1" stop-color="#253851"/></linearGradient></defs>${art}</svg>`
}

