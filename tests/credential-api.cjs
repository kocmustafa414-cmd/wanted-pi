const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const api={},sharp=require(require.resolve('sharp',{paths:[require.resolve('next')]}))
new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-profile.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,k=>k==='./risk'?require('./load-risk.cjs'):k==='sharp'?sharp:require(k))
const origin='https://example.invalid',appId='xyz'
let stored=false,owner,submitted=0
const id='00000000-0000-4000-8000-000000000001'
async function request(payload,market=true,user='a'){
 const body=JSON.stringify(payload)
 const headers={origin,authorization:'Bearer test','content-type':'application/json','content-length':String(Buffer.byteLength(body))}
 return api.profileRequest(new Request(origin+(market?'/api/market':'/api/profile'),{method:'POST',headers,body}),{origin,appId,project:'z'.repeat(20)},{WANTED_MAINNET_APP_ID:appId,WANTED_MAINNET_ID_KEY:'c'.repeat(64),WANTED_MAINNET_SERVER_KEY:'sb_secret_mock'},async(url,o)=>{
 if(url.endsWith('/me'))return Response.json({uid:user,username:'user'})
 const p=JSON.parse(o.body)
 if(url.endsWith('wanted_credential')){
  if(p.photo){owner=p.subject;stored=p.photo}
  return Response.json({branch:p.target?'Doktor':p.job,uploaded:p.subject===owner&&(!!p.target||p.job==='Doktor')})
 }
 if(url.endsWith('wanted_mainnet_checkout'))submitted++
 if(url.endsWith('wanted_alerts'))return Response.json([{kind:'message',title:'Hello',id,event:id,document:'private'}])
 return Response.json({name:'user',profession:'Doktor'})
 },market)
}
async function test(){
 const offer={action:'offer',price:'1',id},job={action:'profession',profession:'Doktor'}
 assert.equal((await request(job,false)).status,422)
 assert.equal((await request(offer)).status,422)
 assert.equal(submitted,0)
 assert.equal((await request({action:'credential',job:'Doktor',photo:'YWJj'})).status,400)
 const photo=(await sharp({create:{height:1600,width:1600,channels:3,background:'green'}}).withMetadata().jpeg().toBuffer()).toString('base64')
 assert.equal((await request({action:'credential',job:'Doktor',photo})).status,200)
 assert.equal((await sharp(Buffer.from(stored,'base64')).metadata()).exif,undefined)
 assert.equal((await request(job,false)).status,200)
 assert.equal((await request({...job,profession:'Avukat'},false)).status,422)
 assert.equal((await request(offer,true,'b')).status,422)
 assert.equal((await request(offer)).status,200)
 assert.equal(submitted,1)
 assert.deepEqual(await (await request({action:'alerts'})).json(),[{kind:'message',title:'Hello',id,event:id}])
 console.log('PASS profile, quote, file, metadata, user isolation, alerts')
}
test().catch(e=>{console.error(e);process.exitCode=1})
