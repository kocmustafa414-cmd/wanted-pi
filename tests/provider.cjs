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
 if(url.endsWith('/rpc/wanted_service_v1')||url.endsWith('/rpc/wanted_reward_profile'))
  return Response.json({profile:[{fullName:'QA',tcNo:'legacy',iban:'legacy',phone:'legacy',piWallet:'legacy'}]})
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
 const data={op:'profile',mode:'buyer',args:{fullName:'QA',phone:'000',services:[],owner_uid:'spoof'}}
 assert.equal((await send(data,false)).status,401)
 assert.equal((await send(data,true,'https://invalid.example')).status,403)
 assert.equal((await send(data)).status,503)
 env.WANTED_TESTNET_STORAGE_KEY='sb_secret_'+'dummy'
 const card=(patch={})=>send({op:'profile',mode:'provider',args:{fullName:'QA',profession:'Doktor',company:'QA',services:[],about:'wp27:'+JSON.stringify({kind:'individual',version:1,bio:'a'.repeat(2000),...patch})}})
 assert.equal((await card()).status,200)
 assert.equal((await card({avatar:'https://example.invalid'})).status,400)
 assert.equal((await card({phone:'private'})).status,400)
 calls.length=0
 for(const table of ['wanted_documents','wanted_escrows','wanted_wallets','market_listings'])
  assert.equal((await send({table,payload:{}})).status,400)
 assert.equal(calls.length,0)
 const saved=await send({...data,args:{...data.args,iban:'blocked',tcNo:'blocked',piWallet:'blocked'}})
 assert.equal(saved.status,200)
 assert.ok(calls[0][0].endsWith('/rpc/wanted_reward_profile'))
 assert.deepEqual((await saved.json()).state.profile,[{fullName:'QA'}])
 const {who:owner,args}=JSON.parse(calls[0][1].body)
 assert.ok(['iban','tcNo','phone','piWallet'].every(key=>!(key in args)))
 assert.ok(owner&&!args.owner_uid)
 for(const extra of [{contactEmail:'bad'},{contactPhone:'0'},{contactPhone:'abcdefg'},{contactEmail:123}]){
  assert.equal((await send({...data,args:{...data.args,...extra}})).status,400)
 }
 const contacts={contactEmail:'qa@example.org',contactPhone:'+12025550123'}
 assert.equal((await send({...data,args:{...data.args,...contacts}})).status,200)
 assert.equal(JSON.parse(calls.at(-1)[1].body).args.contactEmail,contacts.contactEmail)
 assert.equal(JSON.parse(calls.at(-1)[1].body).args.contactPhone,contacts.contactPhone)
 for(const op of ['wallet','approve','payment','escrow','__proto__'])assert.equal((await send({...data,op})).status,400)
 for(const op of ['offer','review','message','select','complete','ignore'])assert.equal((await send({...data,op,args:{id:-1}})).status,400)
 assert.equal((await send({...data,op:'request',args:{job:'Demo',title:'Test',phone:'private',status:'completed'}})).status,200)
 assert.ok(!JSON.parse(calls.at(-1)[1].body).args.phone)
 assert.ok(!JSON.parse(calls.at(-1)[1].body).args.status)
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
 const chat={op:'chat',mode:'buyer',args:{action:'send',nonce:require('node:crypto').randomUUID(),body:'hello',id:12,who:'spoof',recipient:'spoof'}}
 assert.equal((await send(chat,false)).status,401)
 assert.equal((await send(chat,true,'https://invalid.example')).status,403)
 for(const bad of [{id:0},{body:''},{body:'x'.repeat(2001)},{photo:'<svg>'},{nonce:'bad'},{action:'delete'},{action:'seen',seen:-1},{action:'report',reason:''}]){
  assert.equal((await send({...chat,args:{...chat.args,...bad}})).status,400)
 }
 assert.equal((await send(chat)).status,200)
 assert.ok(calls.at(-1)[0].endsWith('/rpc/wanted_chat_v1'))
 const sent=JSON.parse(calls.at(-1)[1].body)
 assert.match(sent.who,/^[a-f0-9]{64}$/)
 assert.equal(sent.args.recipient,undefined)
 assert.equal(sent.args.who,undefined)
 const reward={op:'rewards',mode:'buyer',args:{claim:'buyer',who:'spoof',market_id:'spoof',points:999}}
 assert.equal((await send(reward,false)).status,401)
 assert.equal((await send(reward,true,'https://invalid.example')).status,403)
 assert.equal((await send({...reward,args:{claim:'bonus'}})).status,400)
 assert.equal((await send(reward)).status,200)
 assert.ok(calls.at(-1)[0].endsWith('/rpc/wanted_rewards_v1'))
 const digest=s=>require('node:crypto').createHash('sha256').update(s+uid).digest('hex')
 assert.deepEqual(JSON.parse(calls.at(-1)[1].body),{who:digest('wanted-provider-v1:'),market_id:digest('wanted-market-v1:'),claim_task:'buyer'})
 console.log('PASS reward server identity, claims and chat API')
 console.log('PASS provider: simulated Pi, private uploads, isolation and denied tables')
}
run().catch(e=>{console.error(e.message.slice(0,150));process.exitCode=1})

