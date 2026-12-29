const assert=require('node:assert/strict'),ts=require('typescript'),api={}
new Function('exports',ts.transpile(require('fs').readFileSync('lib/drafts.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api)
for(const lang of [true,false]){
 const texts=['land','sale','rent','vehicle','electronics','swap','shipping','delivery'].map(k=>api.starter(k,lang))
 assert.equal(new Set(texts).size,8)
 for(const s of texts)assert.equal(api.appendText('A',s,1000),'A\n'+s)
}
assert.equal(api.appendText('abc','x',4),null)
assert.equal(api.appendText('','xyz',3),'xyz')
console.log('PASS listing and swap drafts, limits and preservation')
