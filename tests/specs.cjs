const assert=require('node:assert/strict'),ts=require('typescript'),fs=require('fs')
require.extensions['.ts']=(m,file)=>m._compile(ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),file)
const {attributes,slugFor,pack,unpack,matchesSpec,rows}=require('../lib/specs')
for(const category of ['land','sale','rent','vehicle','electronics']){
 const fields=attributes(slugFor(category))
 assert.ok(fields.length>5)
 const l={category,title:'Wanted',location:'Ankara',description:'Example'}
 const data={}
 for(const f of fields){
  data[f.key]=f.options?.[0][0]??String(f.min??'Sample')
  l['spec_'+f.key]=data[f.key]
 }
 pack(l)
 assert.deepEqual(unpack(category,l.description),{text:'Example',data})
 assert.equal(rows(category,data,true).length,fields.length)
 assert.ok(matchesSpec(l,'Ankara Wanted',data))
 const n=fields.find(f=>f.min!==undefined)
 if(n)assert.ok(!matchesSpec(l,'',{['min'+n.key]:String(n.min+1)}))
 assert.equal(unpack(category,'legacy').text,'legacy')
 console.log(category,fields.length)
}
