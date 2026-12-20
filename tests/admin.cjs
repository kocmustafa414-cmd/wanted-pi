const assert = require('node:assert/strict')
const {NextRequest} = require('next/server')
const {randomBytes} = require('node:crypto')
const ts = require('typescript')
const fs = require('node:fs')
const env = {}
let uid = 'outside'
let writes=0
let now=Date.now()
class TestClock extends Date {static now(){return now}}
class Pool {
  async query(sql,params){
    if(!params)return {rows:[]}
    assert.ok(sql.includes("status='pending'"))
    assert.deepEqual(params,['approved','test-file'])
    return {rowCount:++writes===1?1:0}
  }
}
const api={}
const code=ts.transpile(fs.readFileSync('lib/admin-server.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
const fakeFetch=async(url,options)=>{
  assert.equal(url,'https://api.minepi.com/v2/me')
  assert.equal(options.redirect,'error')
  assert.equal(options.headers.Authorization,'Bearer mock')
  return Response.json({uid})
}
new Function('exports','require','process','fetch','Date',code)(api,name=>name==='pg'?{Pool}:require(name),{env},fakeFetch,TestClock)
const host='wanted-pi-chi.vercel.app'
const origin='https://'+host
async function call(method,status,cookie='',headers={},data){
  const req=new NextRequest(origin+'/api/admin',{method,
    headers:{host,origin,'X-Wanted-Admin':'1',cookie,'content-type':'application/json',...headers},
    body:JSON.stringify(data)})
  const res=await api.admin(req)
  assert.equal(res.status,status,method+' got '+res.status+' expected '+status)
  assert.match(res.headers.get('cache-control'),/no-store/)
  return res.headers.get('set-cookie')||''
}
async function run(){
  const auth={authorization:'Bearer mock'}
  await call('POST',503,'',auth)
  env.WANTED_ADMIN_PI_UID='operator'
  env.WANTED_ADMIN_SESSION_KEY=randomBytes(32).toString('hex')
  await call('POST',403,'',{...auth,origin:'https://example.invalid'})
  await call('POST',403,'',{...auth,host:'example.invalid'})
  await call('POST',401)
  await call('POST',403,'',auth)
  await call('PUT',401,'role=admin')
  await call('PATCH',401)
  uid='operator'
  const set=await call('POST',200,'',auth)
  for(const attr of ['HttpOnly','Secure','SameSite=Strict','Max-Age=600'])assert.ok(set.toLowerCase().includes(attr.toLowerCase()))
  const cookie=set.split(';')[0]
  await call('PUT',401,'',{'x-review':'reports'})
  await call('PUT',503,cookie,{'x-review':'reports'})
  await call('PUT',200,cookie)
  await call('PUT',401,cookie+'x')
  const decision={decision:'approved',file:'test-file'}
  await call('PATCH',503,cookie,{},decision)
  env.WANTED_ADMIN_DATABASE_URL='postgresql://localhost/test'
  await call('PUT',503,cookie)
  env.WANTED_ADMIN_DATABASE_URL='postgresql://db.kwiedrlhjhkxvzrvwmjk.supabase.co/test'
  await call('PUT',200,cookie)
  await call('PATCH',400,cookie,{}, {file:'test-file',decision:'other'})
  await call('PATCH',403,cookie,{origin:'https://example.invalid'},decision)
  await call('PATCH',200,cookie,{},decision)
  await call('PATCH',409,cookie,{},decision)
  assert.match(await call('DELETE',200,cookie),/Max-Age=0/i)
  now+=601000
  await call('PUT',401,cookie)
  await call('PATCH',401,cookie,{},decision)
  console.log('PASS admin: closed default, Pi identity, origin, session flags, expiry, tamper, review and logout')
}
run().catch(e=>{console.error(e.message.slice(0,140));process.exitCode=1})
