const assert = require('node:assert/strict')
const ts = require('typescript')
const fs = require('node:fs')
const code = ts.transpile(fs.readFileSync('lib/testnet-payment.ts', 'utf8'), {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022
})
const api = {}, env = {}, hash = 'a'.repeat(64)
const payment = {
  identifier: 'abc', network: 'Pi Testnet', user_uid: 'user', direction: 'user_to_app',
  amount: 0.001, metadata: { app: 'wanted.pi', type: 'testnet-checklist-test' },
  status: { cancelled: false, user_cancelled: false, developer_approved: true,
    developer_completed: false, transaction_verified: false },
  transaction: { txid: hash }
}
let record, rejectKey, writes, count = 0
async function mock(url, options) {
  const path = new URL(url).pathname
  if (path === '/v2/me') {
    assert.equal(options.headers.Authorization, 'Bearer mock')
    return Response.json({ uid: 'user' })
  }
  assert.equal(options.headers.Authorization, 'Key fake')
  if (rejectKey) return new Response('private', { status: 401 })
  if (path.endsWith('/incomplete_server_payments')) return Response.json({ incomplete_server_payments: [] })
  if (options.method === 'GET') return Response.json(record)
  writes.push(path)
  const done = path.endsWith('/complete')
  if (done) assert.deepEqual(JSON.parse(options.body), { txid: hash })
  return Response.json({ ...record, status: { ...record.status, developer_approved: true,
    developer_completed: done, transaction_verified: done } })
}
new Function('exports','process','fetch',code)(api,{env},mock)
async function test(action, state, changes = {}, body = {}, write = '', auth = true) {
  record = { ...payment, ...changes }
  writes = []
  const req = new Request('https://example.invalid/', {
    method: 'POST', headers: auth ? { authorization: 'Bearer mock' } : {},
    body: JSON.stringify({ paymentId: 'abc', txid: hash, ...body })
  })
  const res = await api.handlePayment(req, action)
  const result = await res.json()
  assert.equal(result.state, state, action)
  assert.deepEqual(writes, write ? ['/v2/payments/abc/' + write] : [])
  assert.equal(JSON.stringify(result).includes('private'), false)
  count++
}
async function run() {
  await test('prepare','unavailable')
  env.PI_API_KEY = 'fake'
  await test('prepare','unauthorized',{}, {}, '',false)
  rejectKey = true
  await test('prepare','unavailable')
  rejectKey = false
  await test('prepare','ready')
  await test('approve','invalid',{}, {paymentId:'../bad'})
  await test('approve','approved',{transaction:null,status:{...payment.status,developer_approved:false}}, {},'approve')
  await test('approve','approved')
  await test('complete','invalid',{}, {txid:''})
  await test('complete','mismatch',{}, {txid:'b'.repeat(64)})
  await test('complete','completed',{}, {},'complete')
  await test('recover','completed',{metadata:{app:'wanted.pi',type:'mainnet-checklist-test'}}, {},'complete')
  await test('recover','pending',{transaction:null})
  await test('recover','cancelled',{status:{...payment.status,user_cancelled:true}})
  await test('recover','completed',{status:{...payment.status,developer_completed:true,transaction_verified:true}})
  for (const change of [{network:'Pi Network'},{amount:1},{user_uid:'other'},{direction:'app_to_user'},{metadata:{}}])
    await test('recover','mismatch',change)
  console.log(count + ' ödeme simülasyonu geçti.')
}
run().catch(e=>{console.error(e);process.exitCode=1})

// Gerçek SDK, tarayıcı veya ağ kullanmadan tıklama ve kurtarma sırasını denetle.
async function ui() {
  const source = fs.readFileSync('app/page.tsx', 'utf8')
  const fn = source.slice(source.indexOf('  async function startPiTestPayment'),source.indexOf('  function updateProfile'))
  const js = ts.transpile(fn, {target:ts.ScriptTarget.ES2022})
  for (const mode of ['pending','late','decline','double','denied']) {
    const calls = []
    let callback, created = 0, confirmations = 0
    const sdk = {
      async authenticate(scopes, cb) {
        callback = cb
        if (mode === 'pending') cb({identifier:'abc'})
        return {accessToken:'mock'}
      },
      createPayment() { created++ }
    }
    const browser = { Pi:sdk, confirm(){confirmations++;return mode !== 'decline'} }
    async function fake(url) {
      const action = url.split('/').pop()
      calls.push(action)
      if (mode === 'late' && action === 'prepare') callback({identifier:'abc'})
      return Response.json({ok: mode !== 'denied',state:action === 'recover'?'completed':'ready'})
    }
    const noop = ()=>{}
    const start = new Function('window','paymentBusy','setBusy','setPiPaymentStatus','ensurePiSdkReady','fetch',
      js+';return startPiTestPayment')(browser,{current:false},noop,noop,noop,fake)
    await Promise.all([start(),start()])
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(created, mode === 'double' ? 1 : 0)
    assert.equal(confirmations, ['double','decline'].includes(mode) ? 1 : 0)
    assert.deepEqual(calls, mode==='pending'?['recover']:mode==='late'?['prepare','recover']:['prepare'])
  }
  console.log('5 arayüz simülasyonu geçti.')
}
ui().catch(e=>{console.error(e);process.exitCode=1})
