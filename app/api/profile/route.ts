import {profileReady,profileRequest,verifiedBinding} from '../../../lib/mainnet-profile'
export function GET(req:Request){
 return new Response(JSON.stringify({ready:profileReady(new URL(req.url).origin,verifiedBinding,process.env)}),
  {headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})
}
export const runtime='nodejs'
export function POST(req:Request){return profileRequest(req,verifiedBinding,process.env,fetch)}
