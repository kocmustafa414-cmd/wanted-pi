export const dynamic='force-dynamic'
export function POST(){return new Response(JSON.stringify({error:'payments_disabled'}),{status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}
export const GET=POST
