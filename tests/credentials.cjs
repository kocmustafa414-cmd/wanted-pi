const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict'),{PGlite}=require('@electric-sql/pglite')
function load(p){
 const out={}
 new Function('exports',ts.transpile(fs.readFileSync(p,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(out)
 return out
}
async function test(){
 for(const base of ['./',]){
 const {needsCertificate}=load(base+'lib/risk.ts')
 for(const job of ['Hasta Bakıcı','Doktor','Avukat','Veteriner','Hemşire','Elektrikçi','Doğalgaz'])assert(needsCertificate(job),job)
 assert(!needsCertificate('Terzi'))
 assert(load(base+'lib/chat-language.ts').phraseFor('Merhaba, müsaitseniz görüşme yapabiliriz!').en.includes('talk'))
 }
 const db=new PGlite()
 try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of fs.readdirSync('supabase/migrations').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'))
 const a='a'.repeat(64),b='b'.repeat(64)
 await db.query("insert into wanted_mainnet.profiles(owner_id,display_name) values($1,'a'),($2,'b')",[a,b])
 const query=async(sql,args)=>(await db.query(sql,args)).rows[0].v
 const credential=(user,job,photo=null)=>query('select public.wanted_credential($1,$2,$3,null) v',[user,job,photo])
 await db.exec('set role anon')
 await assert.rejects(credential(a,'Doktor'),{code:'42501'})
 await db.exec('set role service_role')
 assert(!(await credential(a,'Doktor')).uploaded)
 assert((await credential(a,'Doktor','YWJj')).uploaded)
 assert(!(await credential(b,'Doktor')).uploaded)
 assert(!(await credential(a,'Veteriner')).uploaded)
 await db.exec('reset role')
 const id=await query("insert into wanted_mainnet.requests(buyer,title) values($1,'Doktor · Test') returning id v",[b])
 await db.query('insert into wanted_mainnet.offers(request_id,buyer,provider,amount_pi) values($1,$2,$3,1)',[id,b,a])
 const alerts=user=>query('select public.wanted_alerts($1) v',[user])
 assert.equal((await alerts(b))[0].kind,'offer')
 assert.equal((await alerts(a)).length,0)
 const thread=await query("insert into wanted_mainnet.threads(offer_id,buyer,provider) select id,buyer,provider from wanted_mainnet.offers where request_id=$1 returning id v",[id])
 await db.query("insert into wanted_mainnet.messages(thread_id,sender_role,body) values($1,'provider','Merhaba')",[thread])
 assert((await alerts(b)).some(x=>x.kind==='message'&&x.id===thread))
 assert.equal((await alerts(a)).length,0)
 assert.equal((await alerts('c'.repeat(64))).length,0)
 console.log('PASS')
 }finally{await db.close()}
}
test().catch(e=>{console.error(e.message);process.exitCode=1})
