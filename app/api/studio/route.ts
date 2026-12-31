import {createHash} from 'node:crypto'
import {market} from '../../../lib/market-server'
import {POST as provider} from '../provider/route'
import {GET as examples} from '../examples/route'

export const runtime='nodejs'
export const dynamic='force-dynamic'
const target='https://wanted-pi-chi.vercel.app'
const deny=()=>new Response(null,{status:403,headers:{'Cache-Control':'no-store',Vary:'Origin'}})

function trusted(req:Request){
 // PiNet serves the verified Testnet frames. The legacy setting grants no request access.
 const configured=process.env.WANTED_TESTNET_STUDIO_ORIGIN
 const frames=['https://demo-kzmo9sx8whwhxdukygs3.vusercontent.net','https://demo-kzmnshxqisqfcxbimb8l.vusercontent.net','https://demo-kzmgtcuihypr19c7259w.vusercontent.net','https://demo-kzmg31ff7fam21xuvxin.vusercontent.net','https://demo-kzmlob03jluteaht1hdt.vusercontent.net','https://demo-kzmleipqk35g8it4mpnd.vusercontent.net']
 const origin=req.headers.get('origin')
 if(!origin||!frames.includes(origin))return
 const base=process.env.WANTED_TESTNET_SUPABASE_URL?.replace(/\/$/,'')||''
 // Published Wanted.pi Testnet iframe, Pi app 69fba79b3b147335caa919e2. Fail closed on changes.
 if((!frames.includes(configured||'')&&configured!=='https://demo-kzmgo1bxhoo8ibie14cv.vusercontent.net')||
    req.headers.has('cookie')||req.headers.get('host')!==new URL(target).host||
    process.env.VERCEL!=='1'||process.env.VERCEL_ENV!=='production'||
    process.env.VERCEL_PROJECT_PRODUCTION_URL!==new URL(target).host||
    process.env.VERCEL_GIT_COMMIT_REF!=='main'||
    createHash('sha256').update(base).digest('hex')!=='3eb1873213df982a50fce318dc5559339078a13b19d09cd1492ecb8be334486f')return
 const q=new URL(req.url).searchParams
 if([...q.keys()].length!==1)return
 const resource=q.get('resource')
 if(resource!=='market'&&resource!=='provider'&&resource!=='examples')return
 const method=resource==='examples'?'GET':'POST'
 const headers=new Headers({'Access-Control-Allow-Origin':origin,'Cache-Control':'private, no-store',
  'Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers','X-Content-Type-Options':'nosniff'})
 return {headers,method,resource}
}
export function OPTIONS(req:Request){
 const t=trusted(req)
 if(!t||req.headers.get('access-control-request-method')!==t.method)return deny()
 const names=req.headers.get('access-control-request-headers')
 if(names&&names.split(',').some(n=>!['authorization','content-type'].includes(n.trim().toLowerCase())))return deny()
 t.headers.set('Access-Control-Allow-Methods',t.method)
 t.headers.set('Access-Control-Allow-Headers','Authorization, Content-Type')
 return new Response(null,{status:204,headers:t.headers})
}
async function handle(req:Request){
 const t=trusted(req)
 if(!t||t.method!==req.method)return deny()
 // Dispatch in-process only after origin validation. Never forward cookies or arbitrary URLs.
 const headers=new Headers({host:new URL(target).host,origin:target})
 for(const name of ['authorization','content-type','content-length']){
  const value=req.headers.get(name)
  if(value)headers.set(name,value)
 }
 const init:RequestInit & {duplex?:'half'}={method:req.method,headers}
 if(req.method==='POST'){init.body=req.body;init.duplex='half'}
 const internal=new Request(target+'/api/'+t.resource,init)
 const result=await (t.resource==='examples'?examples(internal):t.resource==='market'?market(internal):provider(internal))
 t.headers.set('Content-Type','application/json; charset=utf-8')
 return new Response(result.body,{status:result.status,headers:t.headers})
}
export const GET=handle
export const POST=handle
