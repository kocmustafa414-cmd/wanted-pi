const fs=require('fs'),assert=require('node:assert/strict'),{PGlite}=require('@electric-sql/pglite')
async function test(){
 const db=new PGlite()
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
 for(const f of fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'))
 await db.exec("insert into wanted_mainnet.profiles(owner_id,display_name,profession) select repeat(x,64),x,'QA' from unnest(array['a','b','c']) t(x);set role service_role")
 const call=async(x,p)=>(await db.query('select public.wanted_mainnet_market($1,$2) as result',[x.repeat(64),JSON.stringify(p)])).rows[0].result
 const mail=async(issue,digest)=>(await db.query("select public.wanted_mainnet_mail(repeat('a',64),'a@example.org',$1,$2) as result",[digest,issue])).rows[0].result
 const phone='+8613812345678'
 const post={action:'publish',title:'Test',description:'Test',category:'rent',city:'Berlin',country:'DE',mode:'local',price:'3',phone}
 await assert.rejects(call('a',post),{code:'42501'})
 assert(await mail(true,'hash'));assert(!await mail(true,'hash'));assert(!await mail(false,'wrong'));assert(await mail(false,'hash'))
 const request={action:'request',title:'QA · Help',mode:'remote',phone}
 const id=(await call('a',request)).requests[0].id
 assert(!JSON.stringify(await call('b',{action:'browse'})).includes(phone))
 assert.equal((await call('b',{action:'browse',filters:{branch:'Other'}})).requests.length,0)
 assert.equal((await call('b',{action:'offer',id,price:'2'})).offers[0].phone,phone)
 const quote=(await call('a',{action:'browse'})).offers[0]
 const thread=(await call('a',{action:'accept',id:quote.id})).threads[0].id
 const chat=async(who,body,lang)=>(await db.query('select * from public.wanted_mainnet_chat_lang($1,$2,$3,$4)',[who.repeat(64),thread,body,lang])).rows
 await chat('a','你好','zh')
 assert.equal((await chat('b',null,null))[0].source_lang,'zh')
 await assert.rejects(chat('c',null,null),{code:'42501'})
 await assert.rejects(chat('a','test','fr'),{code:'23514'})
 assert(!JSON.stringify(await call('c',{action:'browse'})).includes(phone))
 for(let i=0;i<5;i++){
 const board=await call('a',post);assert.equal(board.free,4-i)
 assert.equal(board.listings[0].phone,phone)
 await call('a',{action:'close',id:board.listings[0].id})
 }
 await assert.rejects(call('a',post),{code:'PT402'})
 await db.exec("reset role;insert into wanted_mainnet.pi_orders(owner_id,purpose,units,payment_id,txid,paid_at) values(repeat('a',64),'listing_publish_v1',1,'mock',repeat('a',64),now());set role service_role")
 await call('a',post);await assert.rejects(call('a',post),{code:'PT402'})
 const buy=async(p,on=true)=>(await db.query("select public.wanted_mainnet_checkout(repeat('b',64),$1,$2) as r",[JSON.stringify(p),on])).rows[0].r
 const order={action:'order',product:'quote_v1'}
 await assert.rejects(buy(order),{code:'42501'})
 let offer
 for(let i=0;i<5;i++){
  const title='QA · Work '+i
  const req=(await call('a',{action:'request',title,mode:'remote'})).requests.find(r=>r.title===title)
  offer={action:'offer',id:req.id,price:'3'}
  if(i<4)assert.equal((await buy(offer,false)).quoteFree,3-i)
 }
 await assert.rejects(buy(offer),{code:'PT402'})
 await assert.rejects(buy(order,false),{code:'42501'})
 const key=(await buy(order)).order
 assert.equal((await buy(order)).order,key)
 await db.exec("reset role;update wanted_mainnet.pi_orders set payment_id='quote',txid=repeat('b',64),paid_at=now() where purpose='quote_v1' and units=1000000;set role service_role")
 assert.equal((await buy(offer)).quoteCredit,false)
 await assert.rejects(buy(offer),{code:'PT402'})
 console.log('PASS 5 free quotes and 0.1 Pi credit')
 console.log('PASS contacts, branch, free limit, single-use receipt')
 await db.close()
}
test().catch(e=>{console.error(e.message,e.stack.slice(0,450));process.exit(1)})
