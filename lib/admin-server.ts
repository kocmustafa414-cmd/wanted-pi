import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

const cookie = '__Host-wanted-admin'
const origin = 'https://wanted-pi-chi.vercel.app'
const ttl = 600
let db: Pool | undefined

function reply(status: number, session?: string, data:Record<string,unknown>={}) {
  const response = NextResponse.json({ok:status===200,...data}, {
    status, headers:{'Cache-Control':'private, no-store', 'Vary':'Cookie, Origin'}
  })
  if (session !== undefined) response.cookies.set(cookie,session,{
    path:'/', secure:true, httpOnly:true, sameSite:'strict', maxAge:session ? ttl : 0
  })
  return response
}

// Only the Testnet administrator can authorize a pending document decision.
// Use a separate PostgreSQL role limited to this table, never the payment role.
async function review(file?: string, decision?: string) {
  const url = process.env.WANTED_ADMIN_DATABASE_URL
  if (!url) return file ? reply(503) : reply(200,undefined,{connected:false,documents:[]})
  const target = new URL(url)
  if (target.protocol!=='postgresql:' || target.search || target.hash) return reply(503)
  const ref='kwiedrlhjhkxvzrvwmjk'
  if(target.hostname!=='db.'+ref+'.supabase.co' &&
    !(target.hostname.endsWith('.pooler.supabase.com')&&target.username.endsWith('.'+ref)))return reply(503)
  db ??= new Pool({connectionString:url,ssl:{rejectUnauthorized:true},max:2,
    connectionTimeoutMillis:5000,statement_timeout:5000})
  if (!file) {
    const docs = await db.query(`
      SELECT full_name AS "fullName", company, profession, document_type AS "documentType",
             file_url AS "fileUrl", status
      FROM public.wanted_documents WHERE status IN ('pending','approved','rejected')
      ORDER BY (status='pending') DESC, file_url LIMIT 200
    `)
    return reply(200,undefined,{connected:true,documents:docs.rows.map((d,i)=>({...d,id:i+1}))})
  }
  const result = await db.query(`
    UPDATE public.wanted_documents SET status=$1
    WHERE file_url=$2 AND status='pending'
      AND (SELECT count(*) FROM public.wanted_documents WHERE file_url=$2)=1
  `,[decision,file])
  return reply(result.rowCount===1 ? 200 : 409)
}

export async function admin(req: NextRequest) {
  if (req.headers.get('origin')!==origin || req.headers.get('host')!==new URL(origin).host ||
    req.headers.get('x-wanted-admin')!=='1' ||
    (req.headers.has('sec-fetch-site') && req.headers.get('sec-fetch-site')!=='same-origin'))
    return reply(403)
  if (req.method==='DELETE') return reply(200,'')
  const uid = process.env.WANTED_ADMIN_PI_UID?.trim()
  const secret = process.env.WANTED_ADMIN_SESSION_KEY
  if (!uid || !secret || !/^[a-f0-9]{64}$/i.test(secret)) return reply(503)
  const sign = (value:string) => createHmac('sha256',Buffer.from(secret,'hex'))
    .update(JSON.stringify([origin,uid,value])).digest('base64url')
  const now = Math.floor(Date.now()/1000)
  try {
    if (req.method==='POST') {
      const auth = req.headers.get('authorization') || ''
      if (!/^Bearer [^\s,]{1,4096}$/.test(auth)) return reply(401)
      const result = await fetch('https://api.minepi.com/v2/me',{
        headers:{ Authorization:auth }, cache:'no-store', redirect:'error', signal:AbortSignal.timeout(8000)
      })
      if (!result.ok || (await result.json()).uid!==uid) return reply(403)
      const payload = (now+ttl)+'.'+randomBytes(24).toString('hex')
      return reply(200,payload+'.'+sign(payload))
    }
    const raw = req.cookies.get(cookie)?.value || ''
    if (!/^\d{10}\.[a-f0-9]{48}\.[\w-]{43}$/.test(raw)) return reply(401,'')
    const [exp,nonce,mac] = raw.split('.')
    if (+exp <= now || +exp > now+ttl ||
        !timingSafeEqual(Buffer.from(mac),Buffer.from(sign(exp+'.'+nonce)))) return reply(401,'')
    if(req.headers.get('x-review')==='reports'){
      const base=process.env.WANTED_TESTNET_SUPABASE_URL?.replace(/\/$/,'')
      const key=process.env.WANTED_TESTNET_STORAGE_KEY
      if(base!=='https://kwiedrlhjhkxvzrvwmjk.supabase.co'||!key?.startsWith('sb_secret_'))return reply(503)
      let id=null,decision=null
      if(req.method==='PATCH'){
        if(req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>512)return reply(400)
        const input=await req.json().catch(()=>null)
        if(!Number.isSafeInteger(input?.id)||input.id<1||!['dismissed','escalated'].includes(input.decision))return reply(400)
        id=input.id
        decision=input.decision
      }else if(req.method!=='PUT')return reply(405)
      const response=await fetch(base+'/rest/v1/rpc/wanted_report_review',{
        method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
        body:JSON.stringify({case_number:id,decision,operator_hash:createHmac('sha256',secret).update('review:'+uid).digest('hex')}),
        cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)
      })
      if(!response.ok)return reply(503)
      const data=await response.json()
      if(data.conflict)return reply(409)
      return Array.isArray(data.reports)?reply(200,undefined,{reports:data.reports}):reply(503)
    }
    if(req.method==='PUT'&&req.headers.has('x-document')){
      const path=req.headers.get('x-document')||''
      if(!/^[a-f0-9]{64}\/[a-f0-9-]{36}\.(pdf|png|jpg)$/.test(path))return reply(400)
      const base=process.env.WANTED_TESTNET_SUPABASE_URL?.replace(/\/$/,'')
      const key=process.env.WANTED_TESTNET_STORAGE_KEY
      if(base!=='https://kwiedrlhjhkxvzrvwmjk.supabase.co'||!key?.startsWith('sb_secret_'))return reply(503)
      const docs=await review()
      if(!docs.ok||!(await docs.json()).documents?.some((d:{fileUrl:string})=>d.fileUrl===path))return reply(403)
      const obj=await fetch(base+'/storage/v1/object/authenticated/wanted-documents/'+path,{headers:{apikey:key},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)})
      if(!obj.ok)return reply(404)
      return new Response(obj.body,{headers:{'Cache-Control':'private, no-store','Content-Disposition':'attachment','Content-Type':'application/octet-stream','X-Content-Type-Options':'nosniff'}})
    }
    if (req.method==='PUT') return await review()
    if (req.method!=='PATCH') return reply(405)
    if (req.headers.get('content-type')!=='application/json' ||
        Number(req.headers.get('content-length'))>2048) return reply(400)
    const body = await req.json().catch(()=>null)
    if (typeof body?.file!=='string' || !body.file || body.file.length>1024 ||
        !['approved','rejected'].includes(body.decision)) return reply(400)
    return await review(body.file,body.decision)
  } catch {
    return reply(503)
  }
}
