import {existsSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {examples} from '../../../lib/examples'
import credits from '../../../assets/demo-photos/credits.json'

export const runtime='nodejs'
export const dynamic='force-dynamic'
export function GET(req:Request){
 const host=req.headers.get('host')||''
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 const local=!process.env.VERCEL&&!process.env.VERCEL_ENV&&/^(localhost|127\.0\.0\.1):\d+$/.test(host)
 const base=process.env.WANTED_TESTNET_SUPABASE_URL?.replace(/\/$/,'')||''
 const testnet=host==='wanted-pi-chi.vercel.app'&&process.env.VERCEL==='1'&&
   process.env.VERCEL_ENV==='production'&&process.env.VERCEL_GIT_COMMIT_REF==='main'&&
   process.env.VERCEL_PROJECT_PRODUCTION_URL===host&&
   createHash('sha256').update(base).digest('hex')==='3eb1873213df982a50fce318dc5559339078a13b19d09cd1492ecb8be334486f'
 if((!local&&!testnet)||existsSync(join(process.cwd(),'.demo-disabled')))
   return new Response('[]',{headers:{...headers,'Content-Type':'application/json'}})
 const id=new URL(req.url).searchParams.get('id')
 if(!id)return new Response(JSON.stringify(examples),{headers:{...headers,'Content-Type':'application/json'}})
 const row=examples.find(x=>x.id===id)
 if(!row)return new Response(null,{status:404})
 const photo=credits.photos.find(p=>p.id===row.id)
 if(!photo)return new Response(null,{status:404})
 const bytes=readFileSync(join(process.cwd(),'assets','demo-photos',photo.id+'.'+photo.ext))
 return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Type':photo.ext==='jpg'?'image/jpeg':'image/'+photo.ext,'Content-Security-Policy':"default-src 'none'; sandbox"}})
}

