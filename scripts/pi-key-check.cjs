// Build log only. Never print credentials, exceptions or Pi response data.
async function check(env,send){
 if(env.VERCEL_ENV!=='production')return 'SKIPPED'
 const key=env.WANTED_MAINNET_PI_API_KEY
 if(!key)return 'MISSING'
 if(/\s/.test(key))return 'CHECK_WHITESPACE'
 try{
  const res=await send('https://api.minepi.com/v2/payments/incomplete_server_payments',{
   method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(7000),
   headers:{Authorization:'Key '+key}
  })
  if(res.status===401)return 'UNAUTHORIZED'
  if(res.status===200 && Array.isArray((await res.json())?.incomplete_server_payments))return 'ACCEPTED'
 }catch{}
 return 'INCONCLUSIVE'
}
module.exports={check}
if(require.main===module)check(process.env,globalThis.fetch).then(status=>console.log('PI_KEY_CHECK '+status))
