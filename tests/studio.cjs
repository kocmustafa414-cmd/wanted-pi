const ts=require('typescript'),fs=require('fs'),assert=require('node:assert/strict')
require.extensions['.ts']=(m,file)=>m._compile(ts.transpile(fs.readFileSync(file,'utf8'),{esModuleInterop:true,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),file)
const api=require('../app/api/studio/route')
const origin='https://demo-kzmo9sx8whwhxdukygs3.vusercontent.net',previous='https://demo-kzmgo1bxhoo8ibie14cv.vusercontent.net',host='wanted-pi-chi.vercel.app'
const env=process.env
Object.assign(env,{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_PRODUCTION_URL:host,VERCEL_GIT_COMMIT_REF:'main',WANTED_TESTNET_SUPABASE_URL:'https://kwiedrlhjhkxvzrvwmjk.supabase.co',WANTED_TESTNET_STORAGE_KEY:'sb_secret_synthetic'})
delete env.WANTED_TESTNET_STUDIO_ORIGIN
let calls=0
global.fetch=async(url,opt)=>{
 calls++
 if(url==='https://api.minepi.com/v2/me')return opt.headers.Authorization==='Bearer valid'?Response.json({uid:'test'}):new Response(null,{status:401})
 assert.ok(url.startsWith(env.WANTED_TESTNET_SUPABASE_URL+'/rest/v1/'))
 assert.ok(!opt.headers.Authorization)
 return Response.json(url.endsWith('/rpc/wanted_service_v1')?{}:[])
}
const run=(method='OPTIONS',resource='market',extra={},body='')=>api[method](new Request('https://'+host+'/api/studio?resource='+resource,{method,headers:{host,origin,'access-control-request-method':'POST','access-control-request-headers':'authorization, content-type','content-type':'application/json','content-length':String(body.length),...extra},body:body||undefined}))
;(async()=>{
 assert.equal((await run()).status,403)
 env.WANTED_TESTNET_STUDIO_ORIGIN='https://other.example.test'
 assert.equal((await run('OPTIONS','market',{origin:env.WANTED_TESTNET_STUDIO_ORIGIN})).status,403)
 env.WANTED_TESTNET_STUDIO_ORIGIN=previous
 assert.equal((await run('GET','examples',{origin:previous})).status,403)
 assert.equal((await run('GET','examples')).status,200)
 env.WANTED_TESTNET_STUDIO_ORIGIN=origin
 assert.equal((await run('OPTIONS','market',{origin:'https://demo-kzmgcya1a2a90xr1r0hv.vusercontent.net'})).status,403)
 assert.equal((await run('OPTIONS','provider',{origin:'https://demo-kzml2tfpbl95ynjeg18u.vusercontent.net'})).status,403)
 assert.equal((await run('OPTIONS','provider',{origin:'https://demo-kzmnn42wpjozpuojp75a.vusercontent.net'})).status,403)
 const alternate='https://demo-kzmleipqk35g8it4mpnd.vusercontent.net'
 for(const resource of ['market','provider','examples']){
  const check=await run('OPTIONS',resource,{origin:alternate,'access-control-request-method':resource==='examples'?'GET':'POST'})
  assert.equal(check.status,204)
  assert.equal(check.headers.get('access-control-allow-origin'),alternate)
 }
 assert.equal((await run('OPTIONS','market',{origin:alternate+'.example.org'})).status,403)
 const ok=await run()
 assert.equal(ok.status,204)
 assert.equal(ok.headers.get('access-control-allow-origin'),origin)
 assert.equal(ok.headers.has('access-control-allow-credentials'),false)
 for(const extra of [{origin:'null'},{origin:origin+'.example.org'},{origin:'http://wanted.example.test'},{cookie:'a=b'},{host:'example.org'},{'access-control-request-method':'DELETE'},{'access-control-request-headers':'x-admin'}]){
  const r=await run('OPTIONS','market',extra)
  assert.equal(r.status,403);assert.ok(!r.headers.has('access-control-allow-origin'))
 }
 for(const x of ['admin','pi/approve','pi/complete','market&resource=provider','a2u'])assert.equal((await run('OPTIONS',x)).status,403)
 env.VERCEL_GIT_COMMIT_REF='other'
 assert.equal((await run()).status,403)
 env.VERCEL_GIT_COMMIT_REF='main'
 assert.equal((await run('POST','provider',{origin:'https://fake.test'},'{}')).status,403)
 assert.equal((await run('POST','provider',{},'{}')).status,401)
 assert.equal(calls,0)
 assert.equal((await run('POST','market',{authorization:'Bearer invalid'},'{"action":"list"}')).status,401)
 const valid={authorization:'Bearer valid'}
 for(const [type,body] of [['market','{"action":"list"}'],['provider','{"op":"state","args":{},"mode":"buyer"}']]){
  const r=await run('POST',type,valid,body)
  assert.equal(r.status,200,type+' '+r.status)
  assert.equal(r.headers.get('access-control-allow-origin'),origin)
 }
 assert.equal((await (await run('GET','examples')).json()).length,39)
 console.log('PASS studio CORS, identity, market, provider, 39 examples')
})().catch(e=>{console.error(e);process.exitCode=1})
