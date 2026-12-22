const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript')
const {PGlite}=require('@electric-sql/pglite')
const api={}
new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-payments.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,require)
const config={appId:'wantedpi9750.pinet.com',apiKey:'fixture',wallet:'G'+'A'.repeat(55),salt:'1'.repeat(64)}
const subject=require('node:crypto').createHmac('sha256',Buffer.from(config.salt,'hex')).update(JSON.stringify(['wanted-mainnet',config.appId,'alice'])).digest('hex')
const db=new PGlite()
async function run(){
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of ['supabase/migrations/0001_wanted_mainnet.sql','supabase/migrations/20261222070418_mainnet_receipts.sql','supabase/migrations/20261222075835_payment_history.sql'])await db.exec(fs.readFileSync(f,'utf8'))
 await db.query("insert into wanted_mainnet.profiles(owner_id,display_name) values($1,'QA')",[subject])
 const [{id:order},{id:other}]=(await db.query("insert into wanted_mainnet.pi_orders(owner_id,purpose,units) select $1,'fixture',5000000 from generate_series(1,2) returning id",[subject])).rows
 const ledger=async x=>(await db.query('select public.wanted_mainnet_receipt($1,$2,$3,$4) r',[x.subject,x.order_key,x.payment,x.proof])).rows[0].r
 const key={subject,order_key:order,payment:null,proof:null}
 const history=async owner=>(await db.query('select public.wanted_mainnet_history($1) h',[owner])).rows[0].h
 for(const role of ['anon','authenticated','service_role']){
  await db.exec('set role '+role)
  if(role!=='service_role')await assert.rejects(history(subject),{code:'42501'})
  await assert.rejects(db.query('select * from wanted_mainnet.pi_orders'),{code:'42501'})
  if(role!=='service_role')await assert.rejects(ledger(key),{code:'42501'})
 }
 await assert.rejects(ledger({...key,subject:'2'.repeat(64)}),{code:'42501'})
 const payment='mock_123',txid='a'.repeat(64)
 const p={identifier:payment,amount:0.5,to_address:config.wallet,network:'Pi Network',direction:'user_to_app',user_uid:'alice',metadata:{order},transaction:null,
 status:{developer_approved:false,developer_completed:false,user_cancelled:false,cancelled:false,transaction_verified:false}}
 let override={},posts=0,offline=true
 async function send(url,opts){
  if(url==='https://api.minepi.com/v2/me'){
   assert.equal(opts.headers.Authorization,'Bearer session')
   return Response.json({uid:'alice'})
  }
  assert.equal(opts.headers.Authorization,'Key fixture')
  if(opts.method==='POST'){
   posts++
   if(url.endsWith('/approve'))p.status.developer_approved=true
   else{
    assert.ok(url.endsWith('/complete'))
    assert.deepEqual(JSON.parse(opts.body),{txid})
    p.status.developer_completed=true
    p.status.transaction_verified=true
    p.transaction.verified=true
    if(offline)throw Error('offline')
   }
  }
  return Response.json({...p,...override})
 }
 const act=(action,args={},cfg=config)=>api.reconcile(cfg,'session',{order,payment,action,...args},ledger,send)
 await assert.rejects(act('approve',{},null),/disabled/)
 for(override of [{user_uid:'bob'},{identifier:'other'},{amount:0.5000001},{direction:'app_to_user'},{network:'Pi Testnet'},{metadata:{order:other}},{to_address:'other'},{status:{...p.status,user_cancelled:true}},{status:{...p.status,cancelled:true}}])await assert.rejects(act('approve'),/mismatch/)
 override={}
 assert.equal(posts,0)
 assert.equal((await ledger(key)).payment,null)
 assert.equal(await act('approve'),'approved')
 assert.equal(await act('approve'),'approved')
 await assert.rejects(act('approve',{payment:'other'}),/order/)
 assert.equal(posts,1)
 p.transaction={txid,verified:false}
 await assert.rejects(act('complete',{txid:'b'.repeat(64)}),/transaction/)
 await assert.rejects(act('complete',{txid}),/offline/)
 assert.equal((await ledger(key)).proof,null)
 offline=false
 override={status:{...p.status,transaction_verified:false}}
 await assert.rejects(act('recover'),/unconfirmed/)
 override={}
 assert.equal(await act('recover'),'paid')
 assert.equal(await act('complete',{txid}),'paid')
 assert.equal(posts,2)
 assert.equal((await ledger(key)).proof,txid)
 await assert.rejects(ledger({...key,order_key:other,payment}),{code:'23505'})
 await ledger({...key,order_key:other,payment:'second'})
 await assert.rejects(ledger({...key,order_key:other,payment:'second',proof:txid}),{code:'23505'})
 const rows=await history(subject)
 assert.deepEqual(await history('2'.repeat(64)),[])
 assert.equal(rows.length,2)
 assert.equal(rows.find(x=>x.id===order).state,'paid')
 assert.equal(rows.find(x=>x.id===other).state,'pending')
 assert.equal(rows[0].units,5000000)
 assert.ok(rows.every(x=>!('owner_id' in x||'txid' in x||'payment_id' in x)))
 console.log('PASS private payment history')
 console.log('PASS offline Pi fixtures: roles, ownership, disabled, mismatch, approval, completion, interruption, verified recovery, replay')
}
run().catch(e=>{console.error(e.message,e.where||'',e.stack?.split('\n').filter(x=>x.includes('payments.cjs')).slice(-2));process.exitCode=1}).finally(()=>db.close())
