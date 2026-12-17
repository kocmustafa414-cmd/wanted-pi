const { randomUUID, createHash } = require('node:crypto')
const hash = value => createHash('sha256').update(value).digest('hex')
const scope = "campaign='simulation-1'"
async function add(db, slot, uid, wallet) {
  if (!Number.isInteger(slot) || slot<1 || slot>5 || !uid || !wallet) throw Error('invalid')
  await db.query(`INSERT INTO wanted_a2u.payouts(id,campaign,slot,recipient_hash,wallet_hash)
    VALUES ($1,'simulation-1',$2,$3,$4)`,[randomUUID(),slot,hash(uid),hash(wallet)])
}
async function list(db) {
  return (await db.query(`SELECT slot,status,amount,updated_at FROM wanted_a2u.payouts WHERE ${scope} ORDER BY slot`)).rows
}
async function move(db,slot,from,to,payment=null,tx=null) {
  const {rows}=await db.query(`UPDATE wanted_a2u.payouts SET status=$1,updated_at=now(),
    payment_id=coalesce(payment_id,$2),txid=coalesce(txid,$3)
    WHERE ${scope} AND slot=$4 AND status=$5
    AND (slot=1 OR EXISTS(SELECT 1 FROM wanted_a2u.payouts WHERE ${scope} AND slot=1 AND status='completed'))
    RETURNING *`,[to,payment,tx,slot,from])
  if(!rows.length) throw Error('blocked')
  return rows[0]
}
// No network implementation. Only synthetic identifiers can be used here.
async function simulate(db,slot,scenario='ok') {
  if (!Number.isInteger(slot) || slot<1 || slot>5) throw Error('invalid')
  const first=await move(db,slot,'pending','creating')
  try {
    if(scenario==='createTimeout') throw Error('unknown')
    const id='sim-'+first.id
    await move(db,slot,'creating','created',id)
    await move(db,slot,'created','submitting')
    if(scenario==='submitTimeout') throw Error('unknown')
    await move(db,slot,'submitting','submitted',id,hash(id))
    if(scenario==='completeTimeout') return
    await reconcile(db,slot,receipt(first))
  } catch {
    await db.query(`UPDATE wanted_a2u.payouts SET status='review',updated_at=now()
      WHERE ${scope} AND slot=$1 AND status IN ('creating','created','submitting')`,[slot])
    throw Error('review')
  }
}
function receipt(row) {
  const identifier='sim-'+row.id
  return {identifier,network:'Pi Testnet',direction:'app_to_user',amount:0.001,
    uidHash:row.recipient_hash,walletHash:row.wallet_hash,txid:hash(identifier),
    status:{developer_completed:true,transaction_verified:true,cancelled:false,user_cancelled:false}}
}
async function reconcile(db,slot,provided) {
  const {rows:[r]}=await db.query(`SELECT * FROM wanted_a2u.payouts WHERE ${scope} AND slot=$1 AND status='submitted'`,[slot])
  if(!r) throw Error('blocked')
  const p=provided || receipt(r)
  if(p.network!=='Pi Testnet'||p.direction!=='app_to_user'||p.amount!==Number(r.amount)||
    p.uidHash!==r.recipient_hash||p.walletHash!==r.wallet_hash||p.identifier!==r.payment_id||
    p.txid!==r.txid||p.status?.transaction_verified!==true||p.status.developer_completed!==true||
    p.status.cancelled!==false||p.status.user_cancelled!==false) throw Error('mismatch')
  await move(db,slot,'submitted','completed')
}
module.exports={add,list,simulate,reconcile,receipt}
