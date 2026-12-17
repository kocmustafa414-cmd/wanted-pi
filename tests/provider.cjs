const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('node:fs')
const env = {NODE_ENV:'production',WANTED_TESTNET_SUPABASE_URL:'https://kwiedrlhjhkxvzrvwmjk.supabase.co'}
const origin='https://wanted-pi-chi.vercel.app'
const calls=[]
let uid='providerA'
async function mock(url,options){
 if(url==='https://api.minepi.com/v2/me')return Response.json({uid})
 assert.ok(url.startsWith(env.WANTED_TESTNET_SUPABASE_URL+'/'))
 assert.ok(!options.headers.Authorization)
 calls.push([url,options])
 return Response.json([])
}
const handler={}
const code=ts.transpile(fs.readFileSync('app/api/provider/route.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
new Function('exports','require','fetch','process',code)(handler,require,mock,{env})
async function send(body,auth=true,site=origin){
 const headers={host:new URL(origin).host,origin:site}
 if(auth)headers.authorization='Bearer synthetic'
 if(!(body instanceof FormData)){headers['content-type']='application/json';body=JSON.stringify(body)}
 const req=new Request(origin+'/api/provider',{method:'POST',headers,body})
 req.headers.set('content-length',String((await req.clone().arrayBuffer()).byteLength))
 return handler.POST(req)
}
async function run(){
 const data={table:'wanted_profiles',payload:{name:'QA'}}
 assert.equal((await send(data,false)).status,401)
 assert.equal((await send(data,true,'https://invalid.example')).status,403)
 assert.equal((await send(data)).status,503)
 env.WANTED_TESTNET_STORAGE_KEY='sb_secret_'+'dummy'
 for(const table of ['wanted_documents','wanted_escrows','wanted_wallets','market_listings'])
  assert.equal((await send({...data,table})).status,400)
 assert.equal(calls.length,0)
 assert.equal((await send(data)).status,201)
 const owner=JSON.parse(calls[0][1].body).owner_uid
 const f=new FormData()
 f.set('full_name','Synthetic')
 f.set('document_type','QA')
 f.set('file',new Blob(['invalid'],{type:'image/jpeg'}),'test.jpg')
 assert.equal((await send(f)).status,400)
 f.set('file',new Blob([fs.readFileSync('assets/demo-photos/demo-01.jpg')],{type:'image/jpeg'}),'private-name.jpg')
 for(const user of ['providerA','providerB']){
  uid=user
  const res=await send(f)
  assert.equal(res.status,201)
  const {fileUrl,userKey}=await res.json()
  assert.equal(userKey===owner,user==='providerA')
  assert.match(fileUrl,/^[a-f0-9]{64}\/[0-9a-f-]{36}\.jpg$/)
  assert.equal(JSON.parse(calls.at(-2)[1].body).status,'pending')
 }
 console.log('PASS provider: simulated Pi, private uploads, isolation and denied tables')
}
run().catch(e=>{console.error(e.message.slice(0,150));process.exitCode=1})

