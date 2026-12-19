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
 await assert.rejects(chat('c',{...msg,id:second,nonce:randomUUID()}))
 await rpc('b','message',{id:jid,message:'Legacy'})
 assert.deepEqual((await chat('a',{id,action:'list'})).items.map(i=>i.body),['Hi','Reply','Legacy'])
 assert((await chat('b',{id,action:'report',reason:'QA'})).reported)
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
 await assert.rejects(chat('a',{...msg,nonce:randomUUID()}))
 console.log('PASS chat roles, privacy, duplicate, counts, photos, history, reports, block, legacy, lifecycle')
 }finally{await db.close()}
})().catch(e=>{console.error(e.message,e.where);process.exitCode=1})
