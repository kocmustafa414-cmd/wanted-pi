const http = require('node:http')
const fs = require('node:fs')
const {timingSafeEqual, createHash} = require('node:crypto')
const {add,list,simulate,reconcile} = require('./engine.cjs')
const origin='http://127.0.0.1:4317'
const schema=fs.readFileSync(__dirname+'/schema.sql','utf8')
const digest=s=>createHash('sha256').update(s).digest()
async function database(url) {
  if(!url) {
    const {PGlite}=require('@electric-sql/pglite')
    const db=new PGlite('./.a2u-local')
    await db.exec(schema)
    return db
  }
  const u=new URL(url)
  if(!['postgres:','postgresql:'].includes(u.protocol)||u.search||!u.pathname.endsWith('_testnet')) throw Error('config')
  const {Pool}=require('pg')
  const pool=new Pool({connectionString:url,max:3,connectionTimeoutMillis:5000,
    ssl:['localhost','127.0.0.1'].includes(u.hostname)?false:{rejectUnauthorized:true}})
  if(process.argv.includes('--migrate')) await pool.query(schema)
  return pool
}
function server(db,adminHash) {
  const panel=fs.readFileSync(__dirname+'/panel.html')
  const script=fs.readFileSync(__dirname+'/panel.js')
  let failures=0,reset=Date.now()+60000
  return http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    const send=(status,data,type='application/json')=>{
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8'})
      res.end(Buffer.isBuffer(data)?data:JSON.stringify(data))
    }
    if('http://'+req.headers.host!==origin || (req.headers.origin && req.headers.origin!==origin))return send(403,{})
    if(req.method==='GET'&&req.url==='/')return send(200,panel,'text/html')
    if(req.method==='GET'&&req.url==='/panel.js')return send(200,script,'text/javascript')
    if(req.method!=='POST'||req.url!=='/api/a2u'||req.headers['content-type']!=='application/json')return send(404,{})
    if(Date.now()>reset){failures=0;reset=Date.now()+60000}
    if(failures>=10)return send(429,{})
    const auth=req.headers.authorization||''
    if(!auth.startsWith('Bearer ')||!timingSafeEqual(digest(auth.slice(7)),adminHash)){failures++;return send(401,{})}
    try {
      let raw=''
      for await(const chunk of req){raw+=chunk;if(raw.length>512)return send(413,{})}
      const {action,slot}=JSON.parse(raw)
      if(action==='init') {
        for(let i=1;i<=5;i++){
          try { await add(db,i,'demo-user-'+i,'demo-wallet-'+i) }
          catch(e){if(e.code!=='23505')throw e}
        }
      } else if(action==='simulate')await simulate(db,slot)
      else if(action==='reconcile')await reconcile(db,slot)
      else if(action!=='list')return send(403,{})
      send(200,{live:false,rows:await list(db)})
    } catch {send(409,{error:'blocked'})}
  })
}
module.exports={server,database,schema,digest}
if(require.main===module) (async()=>{
  if(process.env.A2U_ENABLED && process.env.A2U_ENABLED!=='false')throw Error()
  const hash=process.env.A2U_ADMIN_SHA256||''
  if(!/^[a-f0-9]{64}$/.test(hash))throw Error()
  const db=await database(process.env.A2U_TEST_DATABASE_URL)
  const app=server(db,Buffer.from(hash,'hex'))
  app.on('error',()=>{console.error('Yerel port kullanılamıyor.');process.exit(1)})
  app.listen(4317,'127.0.0.1',()=>console.log(origin+' • Yalnızca simülasyon'))
})().catch(()=>{console.error('Panel kapalı. Yerel yönetici ve Testnet veritabanı ayarlarını kontrol edin.');process.exitCode=1})
