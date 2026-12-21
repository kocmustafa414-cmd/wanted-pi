const {PGlite}=require('@electric-sql/pglite'),assert=require('node:assert/strict')
const db=new PGlite()
async function test(){
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema wanted_services;
 create table wanted_services.records(actor text,kind text,data jsonb,created_at timestamptz);
 create table wanted_services.chat(sender text,sent_at timestamptz);
 create table market_listings(owner_id text,category text,created_at timestamptz default now());
 create table market_messages(sender_id text,created_at timestamptz);
 create table market_trades(author_key text,updated_at timestamptz);
 create table market_favorites(user_id text);
 create function public.wanted_profile_v2(text,text,text,jsonb) returns jsonb language sql as 'select $4';
 insert into market_listings(owner_id,category) select repeat('c',64),category from unnest(array['satilik-arsa','satilik-arsa','satilik-daire','kiralik-daire','arac-alim-satim','teknoloji-elektronik']) category;`)
 await db.exec(require('fs').readFileSync('supabase/migrations/20261221000100_rewards.sql','utf8'))
 const get=async (task=null,user='a',market='c')=>(await db.query('select public.wanted_rewards_v1($1,$2,$3) result',[user.repeat(64),market.repeat(64),task])).rows[0].result
 for(const role of ['anon','authenticated','service_role']){
 await db.exec('set role '+role)
 await assert.rejects(db.query('select * from wanted_rewards.tasks'),{code:'42501'})
 if(role!=='service_role')await assert.rejects(get(),{code:'42501'})
 }
 assert.equal((await get()).tasks.length,5)
 await assert.rejects(get('provider'),{code:'42501'})
 for(const role of ['buyer','provider','buyer'])await db.query("select public.wanted_reward_profile(repeat('a',64),'profile',$1,$2)",[role,{profession:'Painter'}])
 assert.equal((await get()).balance,0)
 for(const {key} of (await get()).tasks){await get(key);await get(key)}
 assert.equal((await get()).balance,30)
 assert.equal((await get(null,'b','d')).tasks.length,0)
 await assert.rejects(get('satilik-arsa','b','d'),{code:'42501'})
 console.log('PASS roles, isolation, duplicate claims, 7 tasks and 30 points')
}
test().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
