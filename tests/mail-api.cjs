const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const api={}
new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-profile.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,k=>k==='./risk'?require('./load-risk.cjs'):require(k))
const origin='https://example.invalid',appId='xyz'
let digest,code,posted
async function post(data,enabled=true){
 const body=JSON.stringify(data)
 const headers={origin,authorization:'Bearer test','content-type':'application/json','content-length':String(body.length)}
 return api.profileRequest(new Request(origin+'/api/market',{method:'POST',headers,body}),{origin,appId,project:'z'.repeat(20)},{WANTED_CONTACT_EMAIL:enabled?'enabled':'',WANTED_MAINNET_APP_ID:appId,WANTED_MAINNET_ID_KEY:'c'.repeat(64),WANTED_MAINNET_SERVER_KEY:'sb_secret_mock',RESEND_API_KEY:'mock',WANTED_MAIL_FROM:'mock@example.invalid'},async(url,o)=>{
 if(url.endsWith('/me'))return Response.json({uid:'test'})
 const p=JSON.parse(o.body)
 if(url.endsWith('_mail')){
 if(p.issue)digest=p.digest_in
 return Response.json(digest===p.digest_in)
 }
 if(url==='https://api.resend.com/emails'){code=p.text.slice(0,6);return Response.json({})}
 posted=p.payload;return Response.json({})
 },true)
}
async function test(){
 const email='example@example.invalid'
 assert.equal((await post({action:'mailSend',email},false)).status,403)
 assert.equal((await post({action:'request',phone:'05321234567',share:'yes',dial:'TR'},false)).status,403)
 assert.equal((await post({action:'request'},false)).status,200)
 assert.equal((await post({action:'order',product:'quote_v1',charge:true},false)).status,503)
 assert.equal((await post({action:'mailSend',email})).status,200)
 assert.equal((await post({action:'mailCheck',email,code:'000000'})).status,400)
 assert.equal((await post({action:'mailCheck',email,code})).status,200)
 for(const [dial,phone,expected] of [['CN','13812345678','+8613812345678'],['TR','05321234567','+905321234567']]){
 assert.equal((await post({action:'request',dial,phone,share:'yes'})).status,200)
 assert.equal(posted.phone,expected)
 assert.equal((await post({action:'request',dial,phone})).status,400)
 }
 console.log('PASS mock mail, consent, CN and TR')
}
test().catch(e=>{console.error(e);process.exit(1)})
