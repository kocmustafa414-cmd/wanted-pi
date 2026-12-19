const {chromium}=require('playwright')
const {PGlite}=require('@electric-sql/pglite')
const {randomUUID}=require('node:crypto')
const fs=require('node:fs')
const assert=require('node:assert/strict')
async function main(){
 const db=new PGlite()
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create table public.market_listings(id uuid primary key, owner_id text,rev uuid);')
 await db.exec(fs.readFileSync('supabase/migrations/20261219_wanted_exchange.sql','utf8'))
 const items=['Telefon','Tablet'].map(title=>({id:randomUUID(),rev:randomUUID(),category:'teknoloji-elektronik',data:{title,city:'İzmir',description:'Yerel test',price:'1',currency:'Pi',owner:'Test',country:'TR'},created_at:new Date().toISOString(),photos:[]}))
 const keys=['a'.repeat(64),'b'.repeat(64)]
 for(const [i,r] of items.entries())await db.query('insert into market_listings(id,owner_id,rev) values($1,$2,$3)',[r.id,keys[i],r.rev])
 const p=await b.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(45000)
 let user=1
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',d=>d.accept())
 await p.addInitScript(()=>{window.Pi={init:async()=>{},authenticate:async()=>({accessToken:'local-simulation'})}})
 await p.route('**/*',async r=>{
  const req=r.request(),url=new URL(req.url())
  if(url.hostname!=='127.0.0.1')return r.abort()
  if(url.pathname==='/api/examples')return r.fulfill({json:[]})
  if(url.pathname==='/api/market'){
   const {action,...cmd}=req.postDataJSON()
   if(action==='list')return r.fulfill({json:items.map((it,i)=>({...it,mine:i===user&&!!req.headers().authorization}))})
   if(action==='messages')return r.fulfill({json:[]})
   assert.equal(action,'exchange')
   const res=await db.query('select wanted_exchange($1,$2) result',[keys[user],JSON.stringify(cmd)])
   return r.fulfill({json:res.rows[0].result})
  }
  if(url.pathname.startsWith('/api/'))throw Error('Unexpected request')
  return r.continue()
 })
 const url='http://127.0.0.1:3189/ilanlar/tum-ilanlar'
 const click=name=>p.getByText(name,{exact:true}).first().click()
 await p.goto(url+'#'+items[0].id,{timeout:360000,waitUntil:'domcontentloaded'})
 await click('Pi ile giriş')
 await click('Takas teklifi')
 const form=p.locator('form').filter({hasText:'Takas öner'})
 await form.locator('select').first().selectOption(items[1].id)
 await form.locator('textarea').fill('Yalnızca yerel simülasyon')
 await click('Takas öner')
 await p.getByText(/Yanıt bekliyor/).first().waitFor()
 user=0
 await p.goto(url+'?user=owner#messages',{timeout:100000,waitUntil:'domcontentloaded'})
 await click('Pi ile giriş')
 await click('Takaslarım')
 await click('Kabul et ve ayır')
 await p.getByText(/Ayrıldı/).first().waitFor()
 await click('Teslim aldım')
 await p.getByText(/Karşı taraf bekleniyor/).waitFor()
 user=1
 await p.goto(url+'?user=buyer#messages',{timeout:100000,waitUntil:'domcontentloaded'})
 await click('Pi ile giriş')
 await click('Takaslarım')
 await p.getByText(/Diğer taraf teslimi/).waitFor()
 await click('Teslim aldım')
 await p.getByText(/Teslim tamamlandı/).first().waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS 390px, simulated Pi, real temporary PostgreSQL, create/reserve/confirm twice')
 }finally{await b.close();await db.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
