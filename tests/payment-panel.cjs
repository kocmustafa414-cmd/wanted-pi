const ts=require('typescript'),fs=require('fs'),assert=require('node:assert/strict')
const React=require('react'),render=require('react-dom/server').renderToStaticMarkup
function load(path){
 const exports={}
 new Function('exports','require',ts.transpile(fs.readFileSync(path,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}))(exports,k=>k==='./risk'?require('./load-risk.cjs'):require(k))
 return exports
}
const ui=load('app/payments.tsx')
const api=load('lib/mainnet-profile.ts')
async function test(){
 const pin={origin:'https://wanted-mainnet.vercel.app',project:'a'.repeat(20),appId:'wantedpi9750.pinet.com'}
 const env={WANTED_MAINNET_APP_ID:pin.appId,WANTED_MAINNET_SERVER_KEY:'sb_secret_test',WANTED_MAINNET_ID_KEY:'a'.repeat(64),WANTED_MAINNET_INCOMING_WALLET:'G'+'A'.repeat(55)}
 const body=JSON.stringify({action:'history',subject:'forged'})
 const req=new Request(pin.origin+'/api/market',{method:'POST',body,headers:{origin:pin.origin,authorization:'Bearer mock','content-type':'application/json','content-length':String(body.length)}})
 const response=await api.profileRequest(req,pin,env,async(url,options)=>{
  if(url.endsWith('/me'))return Response.json({uid:'alice'})
  assert.ok(url.endsWith('/wanted_mainnet_history'))
  const args=JSON.parse(options.body)
  assert.deepEqual(Object.keys(args),['subject'])
  assert.match(args.subject,/^[a-f0-9]{64}$/)
  return Response.json([])
 },true)
 assert.equal(response.status,200)
 const data=await response.json()
 assert.equal(data.enabled,false)
 assert.equal(data.recipient,'GAAAA…AAAAA')
 for(const en of [true,false]){
  const panel=render(React.createElement(ui.default,{en,token:'test_secret'}))
  assert.ok(panel.includes(en?'Payments off':'Tahsilat kapalı'))
  assert.ok(!panel.includes('test_secret'))
  const summary=orders=>render(React.createElement(ui.PaymentSummary,{en,data:{...data,orders}}))
  assert.ok(summary([]).includes(en?'No orders':'Henüz siparişin yok'))
  const html=summary([{id:'sample',state:'pending',units:1,created_at:'2026-12-22',purpose:'QA'}])
  assert.ok(html.includes(en?'0.0000001 Pi':'0,0000001 Pi'))
  assert.ok(html.includes(en?'Do not pay again':'Tekrar ödeme yapma'))
 }
 console.log('PASS authenticated history route, masked address, disabled checkout and TR/EN rendered panels')
}
test().catch(e=>{console.error(e);process.exitCode=1})
