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
 const read=()=>call('b',{action:'gallery',id})
 assert.deepEqual(await read(),images)
 await assert.rejects(call('b',{action:'photos',id,images:[]}),{code:'42501'})
 await assert.rejects(call('a',{action:'photos',id,images:Array(4).fill(images[0])}))
 await call('a',{action:'photos',id,images:[]})
 assert.deepEqual(await read(),[])
 await call('a',{action:'photos',id,images})
 await call('a',{action:'close',id})
 assert.deepEqual(await read(),[])
 console.log('PASS gallery publication, ownership, removal, closure')
}
test().catch(e=>{console.error(e.message,e.where);process.exitCode=1}).finally(()=>db.close())
