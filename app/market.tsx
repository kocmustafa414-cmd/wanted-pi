'use client'
import {useState} from 'react'
import {Search, Briefcase, Map, Building2, Home, Car, Laptop, LayoutGrid, MessagesSquare} from 'lucide-react'

const categories=[
 ['buyer','Hizmet Al',Search],['provider','Hizmet Ver',Briefcase],
 ['land','Satılık Arsa',Map],['sale','Satılık Daire',Building2],['rent','Kiralık Daire',Home],
 ['vehicle','Araç Alım Satım',Car],['electronics','Teknoloji ve Elektronik',Laptop],
 ['all','Tüm İlanlar',LayoutGrid],['threads','Mesajlar',MessagesSquare]
] as const
type Row={id:string,title:string,mine:boolean,price:string,category:string,description:string,location:string,accepted:boolean,closed:boolean}
type Msg={mine:boolean,message_body:string,message_id:string}
type Board={requests:Row[],offers:Row[],threads:Row[],listings:Row[]}
const input='w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900'
const button='rounded-xl bg-emerald-800 text-white px-4 py-3 font-semibold disabled:opacity-50'
const card='rounded-2xl border border-slate-200 bg-white p-4 space-y-3 break-words'
export default function Market({services,token,logout}:{services:string[],token:string,logout:()=>void}){
 const [page,open]=useState('')
 const [board,set]=useState<Board>()
 const [busy,wait]=useState(false)
 const [note,say]=useState('')
 const [thread,select]=useState('')
 const [messages,show]=useState<Msg[]>([])
 const [search,filter]=useState('')
 async function run(action:string,fields:Record<string,string>={}){
  if(busy)return false
  wait(true);say('')
  try{
   const r=await fetch('/api/market',{method:'POST',cache:'no-store',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({...fields,action})})
   if(r.status===401){logout();return false}
   if(!r.ok){
    say(r.status===403?'Bu işlem için yetkin yok. Teklif için mesleğini profiline kaydet.':r.status===409?'İşlem zaten yapılmış olabilir. Yenile.':r.status===400?'Alanları ve Pi tutarını kontrol et.':'İşlem doğrulanamadı. Tekrar göndermeden önce yenile.')
    return false
   }
   const data=await r.json()
   if(action==='chat'){show(data);select(fields.id)}
   else set(data)
   if(action==='contact'){open('threads');say('Mesajlardan ilgili ilanı aç.')}
   if(action==='accept')say('Teklif seçildi. Mesajlardan görüşebilirsin.')
   return true
  }catch{say('Bağlantı kesildi. Yenileyerek kontrol et.');return false}
  finally{wait(false)}
 }
 function form(action:string,id=''){
  return async(e:React.FormEvent<HTMLFormElement>)=>{
   e.preventDefault()
   const el=e.currentTarget
   const values=Object.fromEntries(new FormData(el)) as Record<string,string>
   if(values.price)values.price=values.price.replace(',','.')
   if(action==='request')values.title=values.service+' · '+values.title
   if(await run(action,{...values,...(id?{id}:{})}))el.reset()
  }
 }
 const price=<input className={input} name="price" required inputMode="decimal" placeholder="Tutar (Pi)" aria-label="Pi tutarı"/>
 const listings=board?.listings.filter(l=>(page==='all'||l.category===page)&&[l.title,l.location,l.description].join(' ').toLocaleLowerCase('tr').includes(search.toLocaleLowerCase('tr')))
 const buyer=page==='buyer'
 return <fieldset disabled={busy} className="mt-5 space-y-3 text-left min-w-0">
 {!page?categories.map(([key,label,Icon])=><button key={key} className={card+' w-full flex items-center gap-3 font-semibold'} onClick={()=>{open(key);set(undefined);filter('');run('browse')}}><Icon className="text-emerald-700"/>{label}<span className="ml-auto">›</span></button>):<>
 <div className="flex justify-between"><button onClick={()=>{open('');select('');say('')}}>← Menü</button><button onClick={()=>thread?run('chat',{id:thread}):run('browse')}>Yenile</button></div>
 <h2 className="text-xl font-bold">{categories.find(c=>c[0]===page)?.[1]}</h2>
 {busy&&<p>İşleniyor…</p>}{note&&<p role="status">{note}</p>}
 {board&&(page==='threads'?thread?<>
 <button onClick={()=>select('')}>← Görüşmeler</button>
 <h3>{board.threads.find(t=>t.id===thread)?.title}</h3>
 {[...messages].reverse().map(m=><p key={m.message_id} className={card}>{m.mine?'Sen':'Karşı taraf'} · {m.message_body}</p>)}
 <form onSubmit={form('chat',thread)}><textarea className={input} name="content" placeholder="Mesajın" maxLength={2000} required/><button className={button}>Gönder</button></form>
 </>:board.threads.length?board.threads.map(t=><button className={card+' w-full'} key={t.id} onClick={()=>run('chat',{id:t.id})}>{t.title} ›</button>):<p>Henüz görüşmen yok.</p>
 :buyer||page==='provider'?<>
 {buyer?<form className={card} onSubmit={form('request')}>
 <select name="service" aria-label="Hizmet" className={input}>{services.map(s=><option key={s}>{s}</option>)}</select>
 <input className={input} name="title" required maxLength={60} placeholder="İhtiyacın ve ilçen"/>
 <small>Talep üyelere görünür. İletişim bilgisi ekleme.</small>
 <button className={button}>Talep oluştur</button></form>:<p>Teklif için mesleğini profiline kaydet.</p>}
 <h3 className="font-bold">{buyer?'Açık taleplerim':'Açık talep pazarı'}</h3>
 {!board.requests.some(r=>r.mine===buyer)&&<p>Açık talep yok.</p>}
 {board.requests.filter(r=>r.mine===buyer).map(r=><article key={r.id} className={card}>{r.title}
 {!buyer&&<form onSubmit={form('offer',r.id)}>{price}<button className={button}>Teklif ver</button></form>}</article>)}
 <h3 className="font-bold">{buyer?'Gelen teklifler':'Tekliflerim'}</h3>
 {board.offers.filter(o=>o.mine===buyer).map(o=><article key={o.id} className={card}><p>{o.title} · {o.price} Pi</p>
 {o.accepted?'Seçildi · Mesajlar bölümüne git':o.closed?'Talep kapandı':buyer?<button className={button} onClick={()=>run('accept',{id:o.id})}>Teklifi seç ve sohbet başlat</button>:'Yanıt bekliyor'}</article>)}
 </>:<>
 <input className={input} value={search} onChange={e=>filter(e.target.value)} placeholder="Başlık veya konum ara"/>
 {page!=='all'&&<details className={card}><summary>+ İlan ver</summary><form className="space-y-2" onSubmit={form('publish')}>
 <input type="hidden" name="category" value={page}/>
 <input name="title" className={input} minLength={3} maxLength={120} required placeholder="Başlık"/>
 <input name="location" className={input} required maxLength={150} placeholder="İl ve ilçe"/>
 <textarea name="description" className={input} required maxLength={4000} placeholder="Açıklama"/>{price}
 <p>Üyelere görünür. Kişisel bilgi ekleme.</p><button className={button}>İlanı yayımla</button></form></details>}
 {!listings?.length&&<p>Eşleşen ilan yok.</p>}
 {listings?.map(l=><article className={card} key={l.id}><strong>{l.title} · {l.price} Pi</strong><p>{l.location}</p><p>{l.description}</p><button className={button} onClick={()=>run(l.mine?'close':'contact',{id:l.id})}>{l.mine?'İlanı kapat':'Mesaj yaz'}</button></article>)}
 </>)}
 </>}
 </fieldset>
}
