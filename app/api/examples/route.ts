import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {examples} from '../../../lib/examples'
import credits from '../../../assets/demo-photos/credits.json'

export const runtime='nodejs'
export const dynamic='force-dynamic'
export function GET(req:Request){
 const host=req.headers.get('host')||''
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 if(process.env.VERCEL||! /^(localhost|127\.0\.0\.1):\d+$/.test(host)||existsSync(join(process.cwd(),'.demo-disabled')))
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

