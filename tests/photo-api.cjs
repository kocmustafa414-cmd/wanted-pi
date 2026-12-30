const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const api={},sharp=require(require.resolve('sharp',{paths:[require.resolve('next')]}))
new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-profile.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,k=>k==='./risk'?require('./load-risk.cjs'):k==='sharp'?sharp:require(k))
const origin='https://example.invalid',appId='xyz'
let saved
async function post(images){
 const body=JSON.stringify({action:'photos',photo:'00000000-0000-4000-8000-000000000001',id:'00000000-0000-0000-0000-000000000000',images})
 const headers={origin,authorization:'Bearer test','content-type':'application/json','content-length':String(body.length)}
 return (await api.profileRequest(new Request(origin+'/api/market',{method:'POST',headers,body}),{origin,appId,project:'z'.repeat(20)},{WANTED_MAINNET_APP_ID:appId,WANTED_MAINNET_ID_KEY:'c'.repeat(64),WANTED_MAINNET_SERVER_KEY:'sb_secret_mock'},async(url,o)=>{
 if(url.endsWith('/me'))return Response.json({uid:'test'})
 saved=JSON.parse(o.body).payload.images
 return Response.json({})
 },true)).status
}
async function test(){
 const data=(await sharp({create:{height:1000,width:1100,channels:3,background:'green'}}).withMetadata().jpeg().toBuffer()).toString('base64')
 assert.equal(await post([data]),200)
 assert.equal(saved.length,1)
 const m=await sharp(Buffer.from(saved[0],'base64')).metadata()
 assert.equal(m.exif,undefined);assert.equal(m.width,1000)
 assert.equal(await post(['/9j/AAAA']),400)
 assert.equal(await post(Array(4).fill(data)),400)
 assert.equal(await post([]),400)
 console.log('PASS single upload, JPEG validation, metadata removal, resize, clear')
}
test().catch(e=>{console.error(e);process.exitCode=1})
