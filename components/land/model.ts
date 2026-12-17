import type {Point} from './pin-map'
export const zones=[['Konut','Residential'],['Ticari','Commercial'],['Tarım','Agricultural'],['Sanayi','Industrial'],['Karma','Mixed use'],['İmarsız','Unzoned'],['Diğer','Other']]
export const deeds=[['Müstakil','Sole ownership'],['Hisseli','Shared ownership'],['Kooperatif','Cooperative'],['Diğer','Other']]
export const currencies='Pi TRY USD EUR GBP INR VND IDR KRW PHP NGN BRL AZN AED CAD AUD CHF JPY CNY'.split(' ')
export const empty={title:'',country:'',city:'',district:'',area:'',hood:'',zone:'',block:'',parcel:'',deed:'',price:'',currency:'Pi',description:'',owner:'',email:'',phone:''}
export type Data=typeof empty
export type Plot=Data & {id:string;created:number;favorite:boolean;point?:Point;photos:string[]}
export const blank={q:'',country:'',city:'',district:'',hood:'',zone:'',deed:'',currency:'',minArea:'',maxArea:'',minPrice:'',maxPrice:'',minUnit:'',maxUnit:'',photos:false,favorite:false,sort:'new'}
export function filterPlots(items:Plot[],f:typeof blank){
  const fold=(v:string)=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
  const has=(a:string,b:string)=>fold(a).includes(fold(b.trim()))
  const within=(x:number,a:string,b:string)=>(!a||x>=+a)&&(!b||x<=+b)
  return items.filter(p=>
    (!f.favorite||p.favorite)&&(!f.photos||p.photos.length)&&
    (!f.country||p.country===f.country)&&(!f.zone||p.zone===f.zone)&&(!f.deed||p.deed===f.deed)&&
    has(p.city,f.city)&&has(p.district,f.district)&&has(p.hood,f.hood)&&
    f.q.trim().split(/\s+/).every(w=>has([p.title,p.description,p.city,p.district,p.hood,p.block,p.parcel,p.block+'/'+p.parcel].join(' '),w))&&
    within(+p.area,f.minArea,f.maxArea)&&(!f.currency||p.currency===f.currency&&within(+p.price,f.minPrice,f.maxPrice)&&within(+p.price/+p.area,f.minUnit,f.maxUnit))
  ).sort((a,b)=>f.sort==='area'?+b.area-+a.area:f.currency&&f.sort==='asc'?+a.price-+b.price:f.currency&&f.sort==='desc'?+b.price-+a.price:b.created-a.created)
}
export async function database(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('wanted.land.local.v1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('plots',{keyPath:'id'})
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>resolve(req.result)
  })
}
export async function plots(change?:Plot|string){
  const db=await database()
  try{return await new Promise<Plot[]>((resolve,reject)=>{
    const tx=db.transaction('plots',change?'readwrite':'readonly')
    const store=tx.objectStore('plots')
    tx.onabort=()=>reject(tx.error)
    if(typeof change==='string')store.delete(change)
    else if(change)store.put(change)
    const read=store.getAll()
    tx.oncomplete=()=>resolve(read.result)
  })}finally{db.close()}
}
export async function compress(file:File){
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024**2)throw Error()
  const img=await createImageBitmap(file)
  try{
    const scale=Math.min(1,1440/Math.max(img.width,img.height))
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(img.width*scale))
    canvas.height=Math.max(1,Math.round(img.height*scale))
    const ctx=canvas.getContext('2d')
    if(!ctx)throw Error()
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
    return canvas.toDataURL('image/jpeg',.83)
  }finally{img.close()}
}

