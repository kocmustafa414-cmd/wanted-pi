const {PGlite}=require('@electric-sql/pglite'),fs=require('fs'),assert=require('node:assert/strict')
const db=new PGlite()
async function test(){
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
 for(const f of fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'))
 await db.exec(`set search_path=wanted_mainnet,public;
 insert into profiles(owner_id,display_name) select repeat(x,64),x from unnest(array['a','b','c']) t(x);
 insert into requests(buyer,title) select repeat('a',64),'Req'||i from generate_series(1,65)i;
 insert into offers(request_id,buyer,provider,amount_pi) select id,buyer,repeat('b',64),1 from requests limit 1;
 update offers set created_at=null;
 insert into point_claims values(repeat('b',64),'buyer',5,now());`)
 const query=async(x,last)=>(await db.query('select public.wanted_mainnet_archive($1,$2,$3) as result',[x.repeat(64),last?.dt??null,last?.k??null])).rows[0].result
 for(const role of ['anon','authenticated']){
 await db.exec('set role '+role);await assert.rejects(query('a'),{code:'42501'});await db.exec('reset role')}
 await db.exec('set role service_role')
 let rows=[]
 do{let p=await query('a',rows.at(-1));rows.push(...p.slice(0,30));if(p.length<=30)break}while(rows.length<100)
 assert.equal(new Set(rows.map(x=>x.k)).size,66)
 assert(rows.at(-1).k.startsWith('received:'))
 assert.equal((await query('b')).length,2)
 assert.deepEqual(await query('c'),[])
 const api={},ts=require('typescript')
 new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-profile.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,k=>k==='./risk'?require('./load-risk.cjs'):require(k))
 const origin='https://example.invalid', appId='local'
 const req=async(key)=>{
 const body=JSON.stringify({action:'archive',subject:'a'.repeat(64),key})
 const headers={origin,authorization:'Bearer test','content-type':'application/json','content-length':String(body.length)}
 return api.profileRequest(new Request(origin+'/api/market',{method:'POST',headers,body}),{origin,appId,project:'z'.repeat(20)},
 {WANTED_MAINNET_APP_ID:appId,WANTED_MAINNET_ID_KEY:'c'.repeat(64),WANTED_MAINNET_SERVER_KEY:'sb_secret_mock'},async(url,opts)=>{
 if(url.endsWith('/me'))return Response.json({uid:'mockUser'})
 assert(url.endsWith('/wanted_mainnet_archive'))
 const args=JSON.parse(opts.body)
 assert.notEqual(args.subject,'a'.repeat(64))
 assert.equal(args.cursor_key,key)
 return Response.json([])
 },true)
 }
 assert.equal((await req('sent:123')).status,200)
 assert.equal((await req('invalid')).status,400)
 console.log('PASS archive pagination, unknown dates, isolation, permissions')
}
test().catch(e=>{console.error(e.message,e.position);process.exitCode=1}).finally(()=>db.close())
