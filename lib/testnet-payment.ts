const base = 'https://api.minepi.com/v2'
type Action = 'prepare' | 'approve' | 'complete' | 'recover'
const reply = (state: string, status = 200) =>
  new Response(JSON.stringify({ state, ok: status === 200 }), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  })

async function pi(path: string, authorization: string, body?: object) {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(12000)
  })
  if (!res.ok) throw new Error('Pi request rejected')
  return res.json()
}

export async function handlePayment(req: Request, action: Action) {
  const key = (process.env.PI_API_KEY || process.env.PI_API_ANAHTARI)?.trim()
  if (!key) return reply('unavailable', 503)
  const auth = req.headers.get('authorization') || ''
  if (!/^Bearer \S+$/.test(auth)) return reply('unauthorized', 401)
  const input = await req.json().catch(() => null)
  const id = input?.paymentId
  const txid = input?.txid
  if (action !== 'prepare' && (typeof id !== 'string' || !/^[\w-]{1,128}$/.test(id)))
    return reply('invalid', 400)
  if (action === 'complete' && (typeof txid !== 'string' || !/^[a-f0-9]{64}$/i.test(txid)))
    return reply('invalid', 400)
  try {
    const { uid } = await pi('/me', auth)
    if (!uid || typeof uid !== 'string') return reply('unauthorized', 401)
    const server = 'Key ' + key
    if (action === 'prepare') {
      const data = await pi('/payments/incomplete_server_payments', server)
      return Array.isArray(data.incomplete_server_payments) ? reply('ready') : reply('unavailable', 503)
    }
    const path = '/payments/' + id
    const p = await pi(path, server)
    // Eski sürümdeki etiket yalnızca doğrulanmış Testnet işlemlerini kurtarmak için geçerli.
    const type = p.metadata?.type
    if (p.identifier !== id || p.network !== 'Pi Testnet' || p.user_uid !== uid ||
        p.direction !== 'user_to_app' || p.amount !== 0.001 || p.metadata?.app !== 'wanted.pi' ||
        !(type === 'testnet-checklist-test' || (action === 'recover' && type === 'mainnet-checklist-test')))
      return reply('mismatch', 409)
    const s = p.status
    if (s?.cancelled !== false || s.user_cancelled !== false) return reply('cancelled', 409)
    const hash = p.transaction?.txid
    if (action === 'complete' && txid !== hash) return reply('mismatch', 409)
    if (s.developer_completed === true)
      return hash && s.transaction_verified === true ? reply('completed') : reply('pending', 409)
    if (s.developer_completed !== false) return reply('pending', 409)
    if (action === 'approve') {
      if (s.developer_approved === true) return reply('approved')
      if (s.developer_approved !== false || hash) return reply('pending', 409)
      const result = await pi(path + '/approve', server, {})
      return result.identifier === id && result.status?.developer_approved === true
        ? reply('approved') : reply('pending', 409)
    }
    if (!s.developer_approved || typeof hash !== 'string' || !/^[a-f0-9]{64}$/i.test(hash))
      return reply('pending', 409)
    const done = await pi(path + '/complete', server, { txid: hash })
    return done.identifier === id && done.network === 'Pi Testnet' && done.transaction?.txid === hash &&
      done.status?.developer_completed === true && done.status.transaction_verified === true
      ? reply('completed') : reply('pending', 409)
  } catch {
    return reply('unavailable', 502)
  }
}
