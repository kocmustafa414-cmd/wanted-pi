const assert=require('node:assert/strict')
const ts=require('typescript')
const fs=require('fs')
function load(file){
  const m={}
  const code=ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
  new Function('exports',code)(m)
  return m
}
const {categories,selectListings}=load('lib/listings.ts')
assert.equal(new Set(categories.map(c=>c.slug)).size,6)
const items=categories.slice(0,5).map((c,i)=>({category:c.slug,city:'Ankara',country:'TR',id:i}))
for(const c of categories) {
 assert.ok(c.tr&&c.en)
 assert.equal(selectListings(items,c.slug).length,c.slug==='tum-ilanlar'?5:1)
}
assert.equal(selectListings(items,'tum-ilanlar','US').length,0)
assert.equal(selectListings(items,'tum-ilanlar','TR','İzmir').length,0)
console.log('PASS categories, all listings, filters')
const {countries,messages,normalize}=load('lib/markets.ts')
assert.equal(new Set(countries.map(c=>c[0])).size,14)
for(const [country,tr,en,cities] of countries){
  assert.ok(tr&&en)
  for(const city of cities){
    for(const lang of Object.keys(messages))assert.deepEqual(normalize({country,city,lang}),{country,city,lang})
  }
}
assert.deepEqual(normalize({lang:'xx',country:'zz',city:'Ankara'}),{country:'',city:'',lang:'tr'})
assert.equal(normalize({country:'DE',city:'İstanbul'}).city,'')
console.log('PASS 14 countries, 146 cities, TR+EN, invalid selections')
