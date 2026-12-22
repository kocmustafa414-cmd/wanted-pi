const {check}=require('./../scripts/pi-key-check.cjs')
const assert=require('node:assert/strict')
const env={VERCEL_ENV:'production',WANTED_MAINNET_PI_API_KEY:'dummy'}
async function test(){
 let calls=0
 const send=async(url,options)=>{
  calls++
  assert.equal(url,'https://api.minepi.com/v2/payments/incomplete_server_payments')
  assert.equal(options.method,'GET')
  assert.equal(options.redirect,'error')
  assert.equal(options.headers.Authorization,'Key dummy')
  return Response.json({incomplete_server_payments:[]})
 }
 assert.equal(await check({...env,VERCEL_ENV:'preview'},send),'SKIPPED')
 assert.equal(await check({VERCEL_ENV:'production'},send),'MISSING')
 assert.equal(calls,0)
 assert.equal(await check(env,send),'ACCEPTED')
 assert.equal(calls,1)
 for(const status of [401,403,429,500]){
  assert.equal(await check(env,async()=>new Response(null,{status})),status===401?'UNAUTHORIZED':'INCONCLUSIVE')
 }
 assert.equal(await check(env,async()=>Response.json({})),'INCONCLUSIVE')
 assert.equal(await check(env,async()=>{throw Error('private')}),'INCONCLUSIVE')
 console.log('PASS production-only GET, missing, accepted, unauthorized, forbidden, rate limit, errors')
}
test().catch(e=>{console.error(e);process.exitCode=1})
