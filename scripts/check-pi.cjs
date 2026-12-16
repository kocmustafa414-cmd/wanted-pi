// Sadece sunucuda çalıştırın. Anahtar ve ödeme verileri yazdırılmaz.
const fs = require('node:fs')
if (fs.existsSync('.env.local')) process.loadEnvFile('.env.local')
const key = (process.env.PI_API_KEY || process.env.PI_API_ANAHTARI)?.trim()
async function check() {
  if (!key) throw new Error('missing')
  const res = await fetch('https://api.minepi.com/v2/payments/incomplete_server_payments', {
    headers: { Authorization: 'Key ' + key },
    redirect: 'error', signal: AbortSignal.timeout(12000)
  })
  if (res.status === 401 || res.status === 403) throw new Error('denied')
  if (!res.ok || !Array.isArray((await res.json()).incomplete_server_payments)) throw new Error()
  console.log('Pi API anahtarı kabul edildi. Ağ ayrıca ödeme kaydında doğrulanır.')
}
check().catch(error => {
  console.error(error.message === 'missing' ? 'Yerel sunucu anahtarı tanımlı değil.' :
    error.message === 'denied' ? 'Pi erişimi reddetti.' : 'Pi bağlantısı doğrulanamadı.')
  process.exitCode = 1
})
