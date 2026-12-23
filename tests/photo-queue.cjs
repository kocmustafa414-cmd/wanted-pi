const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const api={}
new Function('exports','require',ts.transpile(fs.readFileSync('app/photos.tsx','utf8'),{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,require)
const batch={id:'demo',files:api.queuePhotos(Array(50).fill('test'))}
let count=0
const ids=[]
global.fetch=async(url,o)=>{
 const p=JSON.parse(o.body)
 ids.push(p.photo)
 if(++count===12)throw Error()
 return Response.json({ok:true})
}
async function test(){
 const left=await api.upload('mock',batch,()=>{})
 assert.equal(left.files.length,39)
 assert.equal(await api.upload('mock',left,()=>{}),null)
 assert.equal(ids[11],ids[12])
 assert.equal(new Set(ids).size,50)
 console.log('PASS queue resumes 50 images')
}
test().catch(e=>{console.error(e);process.exitCode=1})
