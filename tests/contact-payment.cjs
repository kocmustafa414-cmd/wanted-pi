const assert=require('node:assert/strict'),ts=require('typescript'),fs=require('node:fs')
const env={NODE_ENV:'production',WANTED_TESTNET_SUPABASE_URL:'https://kwiedrlhjhkxvzrvwmjk.supabase.co',WANTED_TESTNET_STORAGE_KEY:'sb_secret_synthetic',PI_API_KEY:'mock'}
const api={},origin='https://wanted-pi-chi.vercel.app'
const state={revision:1,paid:false,pending:null}
const tx='a'.repeat(64)
const p={direction:'user_to_app',network:'Pi Testnet',amount:0.1,user_uid:'p',identifier:'p1',metadata:{type:'contact-test-v1',app:'wanted.pi',job:'3',revision:'1'},status:{developer_approved:false,developer_completed:false,cancelled:false,user_cancelled:false}}
let approved=0
async function mock(url,opts){
 if(url.endsWith('/me'))return Response.json({uid:'p'})
 if(url.endsWith('/rpc/wanted_contact_v1')){
  const {act,args,who}=JSON.parse(opts.body)
  assert.match(who,/^[a-f0-9]{64}$/)
  if(act==='reserve')state.pending=args.payment
  if(act==='settle'){assert.equal(args.tx,tx);state.paid=true}
  return Response.json(state)
 }
 if(url.endsWith('/approve')){approved++;p.status.developer_approved=true}
 if(url.endsWith('/complete')){p.status.developer_completed=true;p.status.transaction_verified=true}
 return Response.json(p)
}
new Function('exports','require','fetch','process',ts.transpile(fs.readFileSync('app/api/provider/route.ts','utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(api,require,mock,{env})
async function send(action='approve',args={},mode='provider'){
 const body=JSON.stringify({op:'contact',mode,args:{action,job:3,payment:'p1',...args}})
 const headers={origin,host:new URL(origin).host,authorization:'Bearer test','content-type':'application/json','content-length':String(body.length)}
 return (await api.POST(new Request(origin+'/api/provider',{method:'POST',headers,body}))).status
}
;(async()=>{
 assert.equal(await send(),503)
 env.WANTED_TESTNET_CONTACT_PAYMENTS='enabled'
 assert.equal(await send('settle',{tx}),403)
 assert.equal(await send('approve',{},'buyer'),403)
 for(const [k,v] of Object.entries({amount:1,network:'wrong',user_uid:'other',direction:'app_to_user',metadata:{...p.metadata,job:'2'}})){
  const prev=p[k];p[k]=v;assert.notEqual(await send(),200);p[k]=prev
 }
 assert.equal(approved,0)
 assert.equal(await send(),200)
 assert.equal(await send(),200)
 assert.equal(approved,1)
 assert.equal(await send('verify'),409)
 p.transaction={txid:tx}
 assert.equal(await send('verify',{tx:'b'.repeat(64)}),409)
 assert.equal(state.paid,false)
 assert.equal(await send('verify',{tx}),200)
 assert.equal(state.paid,true)
 assert.equal(await send(),409)
 console.log('PASS contact default off, wrong role, value, network, payer, job, transaction, duplicate, settlement')
})().catch(e=>{console.error(e.message);process.exitCode=1})
