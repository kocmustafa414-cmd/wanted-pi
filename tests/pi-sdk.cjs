const assert=require('node:assert/strict')
const req=require('node:module').createRequire(require.resolve('pi-backend'))
const stellar=req('stellar-sdk')
const sdk=new (require('pi-backend').default)('offline',stellar.Keypair.random().secret())
const utils=req('./utils')
const id='synthetic-1', tx='a'.repeat(64)
const dto={network:'Pi Testnet',identifier:id,amount:0.001,direction:'app_to_user',user_uid:'tester'}
const calls=[]
utils.getAxiosClient=()=>({
  async post(path,data){
    calls.push(path)
    if(path==='/v2/payments'){
      assert.equal(data.payment.uid,'tester')
      return {data:dto}
    }
    assert.equal(path,'/v2/payments/'+id+'/complete')
    assert.equal(data.txid,tx)
    return {data:{...dto,status:{transaction_verified:true,developer_completed:true}}}
  },
  async get(){return {data:dto}}
})
sdk.getHorizonClient=network=>{assert.equal(network,'Pi Testnet');return {}}
sdk.buildA2UTransaction=async(_,data)=>{assert.equal(data.amount,0.001);return {}}
sdk.submitTransaction=async()=>tx
async function run(){
  const p=await sdk.createPayment({amount:0.001,uid:'tester',memo:'Testnet simulation',metadata:{mode:'simulation'}})
  assert.equal(p,id)
  assert.equal((await sdk.getPayment(id)).network,'Pi Testnet')
  assert.equal(await sdk.submitPayment(p),tx)
  const done=await sdk.completePayment(p,tx)
  assert.equal(done.status.developer_completed,true)
  assert.equal(calls.length,2)
  console.log('PASS Pi SDK offline contract')
}
run().catch(()=>{console.error('SDK simulation failed');process.exitCode=1})
