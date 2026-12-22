const assert=require('node:assert/strict'),ts=require('typescript'),api={}
new Function('exports',ts.transpile(require('fs').readFileSync('lib/chat-language.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api)
;(async()=>{
 for(const row of api.phrases)for(const source in api.languages)for(const target in api.languages){
  assert.ok(row[source])
  assert.equal(await api.translateLocal(row[source],source,target),row[target])
 }
 assert.equal(api.phraseFor('unknown'),undefined)
 await assert.rejects(api.translateLocal('unknown','de','en',null))
 let disposed=false
 await assert.rejects(api.translateLocal('test','tr','en',{create:async()=>({translate:async()=>{throw Error()},destroy:()=>{disposed=true}})}))
 assert.ok(disposed)
 console.log('PASS quick messages, unsupported devices and model cleanup')
})().catch(e=>{console.error(e);process.exitCode=1})
