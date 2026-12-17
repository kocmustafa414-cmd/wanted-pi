// Read-only. Never accepts or loads a signing seed.
async function run(){
  const sdk=require('pi-backend')
  const Pi=sdk.default||sdk
  const stellar=require('node:module').createRequire(require.resolve('pi-backend'))('stellar-sdk')
  const instance=new Pi('offline',stellar.Keypair.random().secret())
  for(const name of ['createPayment','getPayment','submitPayment','completePayment','getIncompleteServerPayments']){
    if(typeof instance[name]!=='function')throw Error('SDK')
  }
  console.log('SDK 0.1.3 API yüzeyi uyumlu')
  const address=process.env.PI_TESTNET_WALLET_PUBLIC_KEY
  const key=process.env.PI_API_KEY||process.env.PI_API_ANAHTARI
  const read=async(url,headers={})=>{
    const res=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error()
    return res.json()
  }
  if(!key)console.log('API yetkisi doğrulanamadı: yerel sunucu anahtarı yok')
  else {
    const result=await read('https://api.minepi.com/v2/payments/incomplete_server_payments',{Authorization:'Key '+key})
    if(!Array.isArray(result.incomplete_server_payments))throw Error()
    console.log('API okuma yetkisi var. Bekleyen işlem sayısı',result.incomplete_server_payments.length)
  }
  if(!address)console.log('Cüzdan kontrolü bekliyor: Testnet açık adresi tanımlı değil')
  else {
    if(!/^G[A-Z2-7]{55}$/.test(address))throw Error()
    const account=await read('https://api.testnet.minepi.com/accounts/'+address)
    if(account.account_id!==address)throw Error()
    console.log('Testnet hesabı bulundu. Brüt bakiye en az 0,005 mi?',Number(account.balances.find(x=>x.asset_type==='native')?.balance)>=0.005)
  }
  console.log('İmzalama yetkisi, rezerv, masraflar ve eşleştirme doğrulanmadı. Transfer kapalı.')
}
run().catch(()=>{console.error('SDK veya salt okunur kontrol başarısız. Gönderim kapalı.');process.exitCode=1})
