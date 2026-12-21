const {PGlite}=require('@electric-sql/pglite')
const assert=require('node:assert/strict')
const db=new PGlite()
async function test(){
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
 for(const file of ['0001_wanted_mainnet','0002_market'])await db.exec(require('fs').readFileSync('supabase/migrations/'+file+'.sql','utf8'))
 await db.exec("set search_path=wanted_mainnet,public; insert into profiles(owner_id,display_name) select repeat(x,64),x from unnest(array['a','b','c']) t(x)")
 const id=async sql=>(await db.query(sql+' returning id')).rows[0].id
 const listing=await id("insert into listings(owner_id,category,title,description,location,price_pi) values(repeat('b',64),'land','Test','sample','TR',1)")
 const thread=await id("insert into threads(listing_id,buyer,provider) values('"+listing+"',repeat('a',64),repeat('b',64))")
 await assert.rejects(db.query("insert into threads(listing_id,buyer,provider) values($1,repeat('c',64),repeat('a',64))",[listing]),{code:'23503'})
 const chat=async (x,v=null)=>(await db.query('select * from public.wanted_mainnet_chat($1,$2,$3)',[x.repeat(64),thread,v])).rows
 for(const role of ['anon','authenticated','service_role']){
 await db.exec('set role '+role)
 for(const table of ['listings','favorites','photos','threads','messages'])await assert.rejects(db.query('select * from wanted_mainnet.'+table),{code:'42501'})
 if(role!=='service_role')await assert.rejects(chat('a'),{code:'42501'})
 }
 assert.equal((await chat('a','hello'))[0].mine,true)
 assert.equal((await chat('b'))[0].mine,false)
 await assert.rejects(chat('c'),{code:'42501'})
 await assert.rejects(chat('c','bad'),{code:'42501'})
 assert.equal((await chat('a')).length,1)
 const market=async(x,body)=>(await db.query('select public.wanted_mainnet_market($1,$2::jsonb) result',[x.repeat(64),JSON.stringify(body)])).rows[0].result
 await db.exec("reset role; update wanted_mainnet.profiles set profession='QA'; set role service_role")
 const rid=(await market('a',{action:'request',title:'Test job'})).requests[0].id
 const bid={action:'offer',price:'0.2',id:rid}
 await assert.rejects(market('a',bid))
 const oid=(await market('b',bid)).offers[0].id
 await assert.rejects(market('b',bid))
 assert.equal((await market('c',{action:'browse'})).offers.length,0)
 await assert.rejects(market('c',{action:'accept',id:oid}))
 assert.equal((await market('a',{action:'accept',id:oid})).threads.length,2)
 await assert.rejects(market('c',bid))
 const lid=(await market('b',{action:'publish',category:'rent',price:'3',title:'Flat',description:'Test',location:'TR'})).listings[0].id
 await assert.rejects(market('c',{action:'close',id:lid}))
 assert.equal((await market('c',{action:'contact',id:lid})).threads.length,1)
 assert.equal((await market('b',{action:'close',id:lid})).listings.length,0)
 await db.exec('set role anon')
 await assert.rejects(market('a',{action:'browse'}))
 console.log('PASS: marketplace requests, offers, acceptance, private chat, listings, ownership')
 console.log('PASS: 5 tables, 3 roles, participant access and isolation')
}
test().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
