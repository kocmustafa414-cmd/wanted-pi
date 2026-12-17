const assert=require('node:assert/strict')
const ts=require('typescript')
const fs=require('fs')
require.extensions['.ts']=(m,file)=>m._compile(ts.transpile(fs.readFileSync(file,'utf8'),{esModuleInterop:true,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),file)
const {examples}=require('../lib/examples')
const {match,validData,types}=require('../lib/market')
const {photos}=require('../assets/demo-photos/credits.json')
assert.equal(photos.length,39)
const {citiesFor,districtsFor}=require('../lib/geography')
const {vehicles,tech,catalog,models}=require('../lib/catalog')
const {GET}=require('../app/api/examples/route')
const {countries}=require('../lib/markets')
const tr=citiesFor('TR')
assert.equal(tr.length,81)
assert.equal(tr.reduce((s,c)=>s+new Set(districtsFor('TR',c)).size,0),973)
for(const [code,,,cities] of countries)for(const city of cities)assert.ok(districtsFor(code,city).length,city)
assert.equal(examples.length,39)
assert.equal(new Set(examples.map(r=>r.id)).size,39)
for(const r of examples){
 assert.ok(r.demo&&!r.mine&&r.data.owner==='Wanted.pi Demo')
 assert.ok(validData(r.category,r.data),r.id+' '+r.data.city+' '+r.data.district)
 const photo=photos.find(p=>p.id===r.id)
 assert.ok(photo && (photo.generated || (photo.url && photo.license && photo.author)))
 const bytes=fs.readFileSync('assets/demo-photos/'+r.id+'.'+photo.ext)
 assert.ok(bytes.length>10000)
 assert.equal(bytes[0],photo.ext==='jpg'?255:137)
 assert.ok(match(r,{category:r.category,city:r.data.city,currency:r.data.currency}))
}
const count=q=>examples.filter(e=>match(e,q)).length
assert.deepEqual(types.map(t=>count({category:t.slug})),[5,5,5,13,11])
assert.equal(count({q:'izmir urla 128/7'}),1)
assert.equal(count({country:'TR',city:'İzmir',district:'Urla',minarea:'551'}),0)
assert.equal(count({currency:'Pi',maxprice:'500',category:'teknoloji-elektronik'}),2)
assert.equal(count({category:'kiralik-daire',furnished:'Eşyalı'}),2)
assert.equal(count({category:'satilik-daire',rooms:'4+1',minfloor:'10'}),1)
assert.equal(count({category:'arac-alim-satim',brand:'Tesla',fuel:'Elektrik',maxkm:'29000'}),1)
assert.equal(count({category:'arac-alim-satim',damage:'Hasarsız',color:'Mavi',body:'Sedan'}),1)
assert.equal(count({q:'apple iphone 15'}),1)
assert.equal(count({category:'teknoloji-elektronik',product:'Tablet',brand:'Samsung'}),1)
assert.equal(count({category:'teknoloji-elektronik',product:'Telefon',brand:'Sony'}),0)
assert.ok(!models(vehicles,'BMW').includes('Clio'))
assert.equal(Object.keys(tech).length,6)
assert.ok(models(catalog('teknoloji-elektronik','Bilgisayar'),'Dell').includes('XPS 13'))
assert.equal(validData(examples[15].category,{...examples[15].data,model:'Clio'}),null)
assert.equal(validData(examples[0].category,{...examples[0].data,district:'Kadıköy'}),null)
const get=(host,path='')=>GET(new Request('http://'+host+'/api/examples'+path,{headers:{host}}))
async function check(){
 assert.deepEqual(await get('wanted-pi-chi.vercel.app').json(),[])
 assert.equal((await get('localhost:3057').json()).length,39)
 assert.equal(get('localhost:3057','?id=demo-02').headers.get('Content-Type'),'image/jpeg')
 assert.equal(get('localhost:3057','?id=unknown').status,404)
 const host='wanted-pi-chi.vercel.app'
 const valid={VERCEL:'1',VERCEL_ENV:'production',VERCEL_GIT_COMMIT_REF:'main',
  VERCEL_PROJECT_PRODUCTION_URL:host,WANTED_TESTNET_SUPABASE_URL:'https://kwiedrlhjhkxvzrvwmjk.supabase.co'}
 Object.assign(process.env,valid)
 assert.deepEqual(await get(host).json(),examples)
 for(const row of examples){
  const photo=get(host,'?id='+row.id)
  assert.match(photo.headers.get('Content-Type'),/^image\/(jpeg|png)$/)
  assert.ok((await photo.arrayBuffer()).byteLength>10000)
 }
 for(const [domain,override] of [
  ['localhost:3057',{}],['wanted-mainnet.vercel.app',{}],['other.invalid',{}],
  [host,{VERCEL_GIT_COMMIT_REF:'mainnet'}],[host,{VERCEL_ENV:'preview'}],
  [host,{VERCEL_PROJECT_PRODUCTION_URL:'other.invalid'}],[host,{WANTED_TESTNET_SUPABASE_URL:''}],
  [host,{WANTED_TESTNET_SUPABASE_URL:'https://other.invalid'}]
 ]){
  Object.assign(process.env,valid,override)
  for(const suffix of ['','?id=demo-16'])assert.deepEqual(await get(domain,suffix).json(),[])
 }
 console.log('PASS demo: 39 entries, 5 categories, 81 provinces, 973 districts, 14 countries, catalogs, search, filters, isolation')
}
check().catch(e=>{console.error(e);process.exitCode=1})
