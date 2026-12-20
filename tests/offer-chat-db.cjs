const {PGlite}=require('@electric-sql/pglite')
const assert=require('node:assert/strict'), fs=require('node:fs'), {randomUUID}=require('node:crypto')
;(async()=>{
 const db=new PGlite()
 try{
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls;create table public.wanted_documents(id bigint,owner_uid text,full_name text,company text,profession text,document_type text,file_url text,status text,created_at timestamptz)')
 for(const f of ['20261217_wanted_testnet_services.sql','20261219083315_offer_conversations.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'))
 const chat=async(u,args,mode=u==='a'?'buyer':'provider')=>(await db.query('select public.wanted_chat_v1($1,$2,$3) r',[u.repeat(64),mode,JSON.stringify(args)])).rows[0].r
 const rpc=async(u,op,args)=>(await db.query('select public.wanted_service_v1($1,$2,$3,$4) r',[u.repeat(64),op,u==='a'?'buyer':'provider',JSON.stringify(args)])).rows[0].r
 for(const role of ['anon','authenticated']){
 await db.exec('set role '+role)
 await assert.rejects(chat('a',{action:'counts'}),{code:'42501'})
 await assert.rejects(db.query('select * from wanted_services.chat'),{code:'42501'})
 await db.exec('reset role')
 }
 await db.exec('set role service_role')
 for(const u of ['a','b','c'])await rpc(u,'profile',{fullName:u})
 const rid=(await rpc('a','request',{title:'Test'})).request[0].id
 const id=(await rpc('b','offer',{id:rid,price:'1'})).offer[0].id
 const second=(await rpc('c','offer',{id:rid,price:'2'})).offer[0].id
 const msg={id,action:'send',body:'Hi',nonce:randomUUID(),photo:'/9j/AA=='}
 const first=(await chat('b',msg)).items[0]
 assert.equal((await chat('b',msg)).items.length,1)
 assert.equal((await chat('a',{action:'counts'}))[id],1)
 assert.equal((await chat('a',{id,action:'photo',messageId:first.id})).photo,msg.photo)
 await assert.rejects(chat('a',{id:second,action:'photo',messageId:first.id}))
 for(const action of ['send','photo','report','list','seen','block','unblock'])await assert.rejects(chat('c',{...msg,action}))
 await assert.rejects(chat('a',{id,action:'list'},'provider'))
 await chat('a',{id,action:'seen',seen:first.id})
 assert.deepEqual(await chat('a',{action:'counts'}),{})
 await chat('a',{id,action:'send',body:'Reply',nonce:randomUUID()})
 const jid=(await rpc('a','select',{id})).job[0].id
 await db.exec("reset role")
 await db.exec(fs.readFileSync('supabase/migrations/20261219_profile_contacts.sql','utf8'))
 await db.exec(fs.readFileSync('supabase/migrations/20261221_contact_access.sql','utf8'))
 const access=async(u,act='status',values={})=>(await db.query('select public.wanted_contact_v1($1,$2,$3,$4,$5) r',[u.repeat(64),u==='a'?'buyer':'provider',jid,act,JSON.stringify(values)])).rows[0].r
 for(const role of ['anon','authenticated']){
   await db.exec('set role '+role)
   await assert.rejects(access('a'),{code:'42501'})
   await db.exec('reset role')
 }
 await db.exec('set role service_role')
 const edit=async(contactEmail)=>db.query('select public.wanted_profile_v2($1,$2,$3,$4)',['a'.repeat(64),'profile','buyer',JSON.stringify({fullName:'A',contactEmail,contactPhone:'123456789'})])
 await edit('test@example.org')
 await assert.rejects(access('c'))
 await assert.rejects(access('b','consent',{email:true}))
 await assert.rejects(access('b','reserve',{payment:'x',revision:0}))
 const share=await access('a','consent',{email:true,phone:false})
 assert.deepEqual((await access('b')).details,{})
 const hold={payment:'p1',revision:share.revision}
 await access('b','reserve',hold)
 await assert.rejects(access('b','reserve',{...hold,payment:'p2'}))
 await access('b','cancel',hold)
 await access('b','reserve',{...hold,payment:'p2'})
 const receipt={payment:'p2',tx:'1'.repeat(64)}
 await assert.rejects(access('b','settle',{...receipt,payment:'wrong'}))
 await access('b','settle',receipt)
 assert.deepEqual((await access('b','settle',receipt)).details,{email:'test@example.org'})
 await assert.rejects(access('b','reserve',hold))
 await access('a','consent',{email:false,phone:false})
 assert.deepEqual((await access('b')).details,{})
 await access('a','consent',{phone:true})
 assert.deepEqual((await access('b')).details,{phone:'123456789'})
 await edit('new@example.org')
 assert.deepEqual((await access('b')).details,{})
 await access('a','consent',{email:true})
 await chat('a',{id,action:'block'})
 assert.deepEqual((await access('b')).details,{})
 await chat('a',{id,action:'unblock'})
 console.log('PASS consent, isolation, payment reservation, retry, revocation, profile change, blocking')
 await assert.rejects(chat('c',{...msg,id:second,nonce:randomUUID()}))
 await rpc('b','message',{id:jid,message:'Legacy'})
 assert.deepEqual((await chat('a',{id,action:'list'})).items.map(i=>i.body),['Hi','Reply','Legacy'])
 assert((await chat('b',{id,action:'report',reason:'QA'})).reported)
 await db.exec('reset role')
 await db.exec(fs.readFileSync('supabase/migrations/20261220_report_review.sql','utf8'))
 const review=async(number=null,decision=null)=>(await db.query('select public.wanted_report_review($1,$2,$3) r',[number,decision,'d'.repeat(64)])).rows[0].r
 for(const role of ['anon','authenticated']){
   await db.exec('set role '+role)
   await assert.rejects(review(),{code:'42501'})
   await db.exec('reset role')
 }
 await db.exec('set role service_role')
 const [item]=(await review()).reports
 assert.equal(item.reason,'QA')
 assert.deepEqual(Object.keys(item).sort(),['case_id','offer_id','outcome','reason','reported_at','reviewed_at'])
 await assert.rejects(review(item.case_id,'invalid'))
 assert.equal((await review(item.case_id,'escalated')).reports[0].outcome,'escalated')
 assert((await review(item.case_id,'dismissed')).conflict)
 await chat('b',{id,action:'block'})
 await assert.rejects(chat('a',{...msg,nonce:randomUUID()}))
 await assert.rejects(rpc('a','message',{id:jid,message:'blocked'}))
 assert((await chat('a',{id,action:'unblock'})).locked)
 await chat('b',{id,action:'unblock'})
 for(let i=0;i<43;i++)await rpc('b','message',{id:jid,message:String(i)})
 const latest=(await chat('a',{id,action:'list'})).items
 assert.equal(latest.length,40)
 assert.equal((await chat('b',{id,action:'list',before:latest[0].id})).items.length,6)
 await rpc('a','complete',{id:jid})
 assert.deepEqual((await access('b')).details,{})
 await assert.rejects(chat('a',{...msg,nonce:randomUUID()}))
 console.log('PASS chat roles, privacy, duplicate, counts, photos, history, reports, block, legacy, lifecycle')
 }finally{await db.close()}
})().catch(e=>{console.error(e.message,e.where);process.exitCode=1})
