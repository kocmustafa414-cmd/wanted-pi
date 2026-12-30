const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript')
const {PGlite}=require('@electric-sql/pglite')
const api={}
new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-profile.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,k=>k==='./risk'?require('./load-risk.cjs'):require(k))
;(async()=>{
 const db=new PGlite()
 try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 await db.exec(fs.readFileSync('supabase/migrations/0001_wanted_mainnet.sql','utf8'))
 const rpc=async a=>(await db.query('select public.wanted_mainnet_profile($1,$2,$3) as result',[a.subject,a.profile_name,a.job_title])).rows[0].result
 const A='a'.repeat(64),B='b'.repeat(64)
 for(const role of ['anon','authenticated','service_role']){
   await db.exec('set role '+role)
   await assert.rejects(db.query('select * from wanted_mainnet.profiles'),{code:'42501'})
   if(role!=='service_role')await assert.rejects(rpc({subject:A}),{code:'42501'})
   await db.exec('reset role')
 }
 const binding={origin:'https://wanted.invalid',project:'z'.repeat(20),appId:'local'}
 const env={WANTED_MAINNET_APP_ID:'local',WANTED_MAINNET_ID_KEY:A,WANTED_MAINNET_SERVER_KEY:'sb_secret_synthetic'}
 assert.equal(api.profileReady(binding.origin,null,env),false)
 assert.equal(api.profileReady(binding.origin,binding,env),true)
 assert.equal(api.profileReady('https://other.invalid',binding,env),false)
 assert.equal(api.profileReady(binding.origin,binding,{}),false)
 assert.equal(api.verifiedBinding,null)
 const target={...api.mainnetTarget,appId:'local'}
 assert.equal(api.profileReady('https://wanted-pi-chi.vercel.app',target,env),false)
 assert.equal(api.profileReady('https://wanted-mainnet.vercel.app',target,env),true)
 assert.equal(target.project,'jylyhxdhgcgfbqzfbvyh')
 let calls=0
 async function mock(url,o){
  calls++
  if(url==='https://api.minepi.com/v2/me')return Response.json({uid:o.headers.Authorization.slice(7),username:o.headers.Authorization==="Bearer missing"?undefined:"testuser"})
  assert.equal(url,'https://'+binding.project+'.supabase.co/rest/v1/rpc/wanted_mainnet_profile')
  assert(!o.headers.Authorization)
  return Response.json(await rpc(JSON.parse(o.body)))
 }
 const send=(token,body={action:'view'},pin=binding,origin=binding.origin)=>api.profileRequest(new Request(binding.origin+'/api/profile',{method:'POST',body:JSON.stringify(body),headers:{origin,authorization:token,'content-type':'application/json','content-length':String(JSON.stringify(body).length)}}),pin,env,mock)
 assert.equal((await send('Bearer abc',{},api.verifiedBinding)).status,503)
 assert.equal((await send('')).status,401)
 assert.equal((await send('Bearer abc',{action:'view',uid:'x'})).status,400)
 assert.equal((await send('Bearer abc',{},binding,'https://invalid.example')).status,403)
 assert.equal(calls,0)
 await db.exec('set role service_role')
 assert.equal((await send('Bearer x',{action:'save',name:'Example',profession:'Design'})).status,200)
 assert.deepEqual(await (await send('Bearer y')).json(),{})
 assert.equal((await (await send('Bearer x')).json()).name,'Example')
 assert.equal((await send('Bearer x',{action:'save',name:'  ',profession:''})).status,400)
 assert.equal((await send('Bearer x',{action:'save',name:' Updated ',profession:''})).status,200)
 assert.equal((await (await send('Bearer x')).json()).name,'Updated')
 assert.deepEqual(await (await send('Bearer y')).json(),{})
 const login=async()=>await (await send('Bearer new',{action:'login'})).json()
 assert.equal((await send('Bearer missing',{action:'login'})).status,401)
 assert.equal((await send('Bearer new',{action:'login',name:'spoof'})).status,400)
 assert.equal((await login()).created,true)
 assert.equal((await (await send('Bearer new')).json()).name,'testuser')
 await send('Bearer new',{action:'profession',profession:'Designer'})
 assert.deepEqual(await login(),{created:false,username:'testuser',profession:'Designer'})
 assert.equal((await (await send('Bearer x',{action:'login'})).json()).username,'testuser')
 assert.equal((await (await send('Bearer x')).json()).name,'Updated')
 await db.exec('reset role')
 await rpc({subject:A,profile_name:'QA1'});await rpc({subject:B,profile_name:'QA2'})
 const id=(await db.query("insert into wanted_mainnet.requests(buyer,title) values($1,'Test') returning id",[A])).rows[0].id
 const offer=(provider,price,currency)=>db.query('insert into wanted_mainnet.offers(request_id,buyer,provider,amount_pi,currency) values($1,$2,$3,$4,$5)',[id,A,provider,price,currency])
 for(const args of [[A,1,'Pi'],[B,1,'USD'],[B,0,'Pi'],[B,'0.00000001','Pi']])await assert.rejects(offer(...args),{code:'23514'})
 await offer(B,'0.1','Pi')
 await assert.rejects(offer(B,'0.1','Pi'),{code:'23505'})
 console.log('PASS local SQL, role restrictions, two accounts, forged UID, closed config, Pi only, precision, duplicate offers')
 }finally{await db.close()}
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1})
