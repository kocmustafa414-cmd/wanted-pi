const assert=require('node:assert/strict')
const ts=require('typescript'),fs=require('fs'),crypto=require('node:crypto')
const path=require('path')
const source=path.resolve(__dirname,'../lib')
const origin='https://wanted-pi-chi.vercel.app'
const testEnv={NODE_ENV:'production'}
const id=crypto.randomUUID(),rev=crypto.randomUUID()
const hash=u=>crypto.createHash('sha256').update('wanted-market-v1:'+u).digest('hex')
const owner=hash('owner'),buyer=hash('buyer')
const calls=[]
let who='buyer',responses=[]
async function mock(url,opt){
 if(url==='https://api.minepi.com/v2/me')return Response.json({uid:who})
 if(url==='https://kwiedrlhjhkxvzrvwmjk.supabase.co/rest/v1/rpc/wanted_exchange'){
  const body=JSON.parse(opt.body)
  assert.equal(body.actor,buyer)
  assert.deepEqual(body.cmd,{op:'accept',id,version:1})
  return Response.json({id})
 }
 assert.ok(url.startsWith('https://kwiedrlhjhkxvzrvwmjk.supabase.co/rest/v1/market_'))
 assert.ok(!opt.headers.Authorization)
 calls.push([url,opt.method,opt.body&&JSON.parse(opt.body)])
 return Response.json(responses.shift()||[])
}
function load(file){
 if(file.startsWith('node:'))return require(file)
 const target=file+'.ts'
 const body=ts.transpile(fs.readFileSync(target,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
 const out={}
 new Function('exports','require','fetch','process',body)(out,k=>load(k.startsWith('.')?path.resolve(path.dirname(target),k):k),mock,{env:testEnv})
 return out
}
const {market}=load(path.join(source,'market-server'))
const {attributes,types,validData,match}=load(path.join(source,'market'))
const category=types[0].slug
function values(c){
 const data={country:'TR',city:'İzmir',title:'test',owner:'test',description:'test',price:'12',currency:'Pi'}
 for(const f of attributes(c))data[f.key]=f.options?.[0][0]||String(f.min??'x')
 if(c==='arac-alim-satim')Object.assign(data,{brand:"BMW",model:"320i"})
 if(c==='teknoloji-elektronik')Object.assign(data,{product:"Telefon",brand:"Apple",model:"iPhone 15"})
 return data
}
function req(action,params={},auth=true,site=origin){
 const body=JSON.stringify({...params,action})
 return market(new Request(origin+'/api/market',{method:'POST',headers:{host:new URL(origin).host,origin:site,'content-type':'application/json','content-length':String(Buffer.byteLength(body)),...(auth?{Authorization:'Bearer synthetic'}:{})},body}))
}
async function main(){
 assert.equal(types.length,5)
 for(const c of types){
  const data=values(c.slug)
  const clean=validData(c.slug,{...data,owner_id:'fake',email:'never'})
  assert.ok(clean&&!clean.owner_id&&!clean.email)
  assert.equal(validData(c.slug,{...data,price:'-1'}),null)
  const entry={category:c.slug,data:clean,photos:[]}
  assert.ok(match(entry,{city:'izmir',category:c.slug,currency:'Pi',minprice:'10'}))
  assert.ok(!match(entry,{currency:'USD'}))
  for(const f of attributes(c.slug)){
   if(f.min!==undefined)assert.ok(!match(entry,{['min'+f.key]:String(+data[f.key]+1)}))
   else assert.ok(!match(entry,{[f.key]:'__invalid__'}))
  }
 }
 assert.equal((await req('list')).status,503)
 testEnv.WANTED_TESTNET_STORAGE_KEY='sb_secret_'+'dummy'
 testEnv.WANTED_TESTNET_SUPABASE_URL='https://invalid.example'
 assert.equal((await req('list')).status,503)
 assert.equal(calls.length,0)
 testEnv.WANTED_TESTNET_SUPABASE_URL='https://kwiedrlhjhkxvzrvwmjk.supabase.co'
 assert.equal((await req('list',{},true,'https://other.invalid')).status,403)
 for(const a of ['create','send','messages','update','favorite','delete'])assert.equal((await req(a,{id},false)).status,401)
 assert.equal((await req('exchange',{op:'list'},false)).status,401)
 assert.equal((await req('exchange',{op:'list'})).status,503)
 testEnv.WANTED_TESTNET_EXCHANGE='enabled'
 assert.equal((await req('exchange',{op:'create',wanted:id,offered:id,wantedRev:rev,offeredRev:rev,days:1,terms:'offer'})).status,400)
 assert.equal((await req('exchange',{op:'counter',id,version:1,terms:'offer',days:0})).status,400)
 assert.equal((await req('exchange',{op:'accept',id,version:1,actor:owner,state:'completed'})).status,200)
 delete testEnv.WANTED_TESTNET_EXCHANGE
 const data=values(category)
 const photo=fs.readFileSync(path.join(source,'../assets/demo-photos/demo-01.jpg'))
 const jpeg='data:image/jpeg;base64,'+photo.toString('base64')
 responses=[[{id}]]
 assert.equal((await req('create',{category,data,photos:[jpeg]})).status,200)
 assert.equal(calls.at(-1)[2].photos[0],jpeg)
 assert.equal(calls.at(-1)[2].data.imageCount,'1')
 responses=[[{photos:[jpeg]}]]
 const downloaded=await market(new Request(origin+'/api/market?id='+id+'&photo=0',{headers:{host:new URL(origin).host}}))
 assert.equal(downloaded.status,200)
 assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()),photo)
 const row={id,category,data,owner_id:owner,rev}
 responses=[[row]]
 const publicRows=await (await req('list',{},false)).json()
 assert.equal(publicRows[0].mine,false)
 assert.ok(!publicRows[0].owner_id)
 for(const c of types){
  responses=[[{id}]]
  assert.equal((await req('create',{category:c.slug,owner_id:owner,data:values(c.slug),photos:[]})).status,200)
  assert.equal(calls.at(-1)[2].owner_id,buyer)
 }
 assert.equal((await req('create',{category,data,photos:['data:image/svg+xml,<svg/>']})).status,400)
 assert.equal((await req('update',{id,rev,data,category,photos:[]})).status,409)
 assert.ok(calls.at(-1)[0].includes('owner_id=eq.'+buyer+'&rev=eq.'+rev))
 assert.equal((await req('delete',{id,rev})).status,409)
 assert.ok(calls.at(-1)[0].includes('owner_id=eq.'+buyer))
 await req('favorite',{id,on:true,user_id:owner})
 assert.equal(calls.at(-1)[2].user_id,buyer)
 await req('messages')
 assert.ok(calls.at(-1)[0].includes('or=(buyer_id.eq.'+buyer+',owner_id.eq.'+buyer+')'))
 responses=[[row],[{id}]]
 assert.equal((await req('send',{id,buyer_id:owner,body:'test'})).status,200)
 assert.equal(calls.at(-1)[2].sender_id,buyer)
 who='owner';responses=[[row],[]]
 assert.equal((await req('send',{id,buyer_id:buyer,body:'test'})).status,403)
 responses=[[row],[{id}],[{id}]]
 assert.equal((await req('send',{id,buyer_id:buyer,body:'test'})).status,200)
 responses=[[{...row,photos:[]}],[{id}]]
 assert.equal((await req('update',{id,rev,category,data,photos:[]})).status,200)
 responses=[[{id}]]
 assert.equal((await req('delete',{id,rev})).status,200)
 console.log('PASS 5 category schemas, filters, 2 user roles, Testnet binding, scoped CRUD, photo rejection, messages, favorites (mock HTTP)')
}
main().catch(e=>{console.error(e);process.exitCode=1})
