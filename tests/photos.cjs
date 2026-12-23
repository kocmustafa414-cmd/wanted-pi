const {PGlite}=require('@electric-sql/pglite'),fs=require('fs'),assert=require('node:assert/strict')
const db=new PGlite()
async function test(){
 await db.exec('create role anon; create role authenticated; create role service_role bypassrls')
 for(const f of fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'))
 await db.exec("insert into wanted_mainnet.profiles(owner_id,display_name) select repeat(x,64),x from unnest(array['a','b']) t(x);set role service_role")
 const call=async(x,p)=>(await db.query('select public.wanted_mainnet_market($1,$2) as result',[x.repeat(64),JSON.stringify(p)])).rows[0].result
 const images=['/9j/2Q==']
 const item=(await call('a',{action:'publish',title:'Test',description:'Test',category:'rent',city:'Berlin',country:'DE',mode:'local',price:'3',images})).listings[0]
 assert(item.has_photos)
 const id=item.id
 const read=(position=0)=>call('b',{action:'gallery',id,position})
 assert.deepEqual((await read()).photo.data,images[0])
 const first=(await read()).photo.id
 await assert.rejects(call('b',{action:'photos',id,remove:first}),{code:'42501'})
 for(let i=1;i<=15;i++){
  const photo='00000000-0000-4000-8000-'+String(i).padStart(12,'0')
  await call('a',{action:'photos',id,images,photo})
  await call('a',{action:'photos',id,images,photo})
  assert.equal((await read(i)).photo.id,photo)
 }
 assert.equal((await read()).count,16)
 await call('a',{action:'photos',id,remove:first})
 assert.equal((await read()).count,15)
 await call('a',{action:'close',id})
 assert.equal(await read(),null)
 console.log('PASS gallery publication, ownership, removal, closure')
}
test().catch(e=>{console.error(e.message,e.where);process.exitCode=1}).finally(()=>db.close())
