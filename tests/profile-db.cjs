const assert = require('node:assert/strict')
const fs = require('node:fs')
const {PGlite} = require('@electric-sql/pglite')

async function test() {
  const db = new PGlite()
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
      create table public.wanted_documents(id bigint,owner_uid text,full_name text,company text,
        profession text,document_type text,file_url text,status text,created_at timestamptz);`)
    for(const file of ['20261217_wanted_testnet_services.sql','20261218_minimize_profile.sql','20261219_profile_contacts.sql']){
      await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'))
    }
    await db.exec(fs.readFileSync('tests/services-rollback.sql','utf8'))
    for(const role of ['anon','authenticated']){
      await db.exec('set role '+role)
      await assert.rejects(db.query("select public.wanted_profile_v2(repeat('a',64),'profile','buyer','{}')"),{code:'42501'})
      await db.exec('reset role')
    }
    await db.exec("set role service_role; select public.wanted_service_v1(repeat('a',64),'profile','buyer','{\"iban\":\"old\",\"tcNo\":\"old\",\"phone\":\"old\",\"piWallet\":\"old\"}');")
    for(const actor of ['a','b']){
      const payload={fullName:actor,iban:'new',tcNo:'new',phone:'new',piWallet:'new'}
      const {rows}=await db.query("select public.wanted_profile_v2($1,'profile','buyer',$2::jsonb) as result",[actor.repeat(64),JSON.stringify(payload)])
      const profiles=rows[0].result.profile
      assert.equal(profiles.length,1)
      const {id,...visible}=profiles[0]
      assert.ok(id)
      assert.deepEqual(visible,{fullName:actor})
    }
    const {rows}=await db.query("select data from wanted_services.records where kind='profile' order by actor")
    assert.deepEqual(rows.map(r=>r.data),[{fullName:'a',iban:'old',tcNo:'old',phone:'old',piWallet:'old'},{fullName:'b'}])
    const saveContact=async args=>db.query("select public.wanted_profile_v2($1,'profile','buyer',$2::jsonb) as result",['a'.repeat(64),JSON.stringify({fullName:'a',...args})])
    const state=async actor=>(await db.query("select public.wanted_service_v1($1,'state','provider','{}') as s",[actor.repeat(64)])).rows[0].s
    await saveContact({contactEmail:'qa@example.org',contactPhone:'+12025550123'})
    await saveContact({})
    assert.equal((await state('a')).profile[0].contactEmail,'qa@example.org')
    assert.equal((await state('a')).profile[0].contactPhone,'+12025550123')
    await db.query("select public.wanted_service_v1($1,'request','buyer',$2::jsonb)",['a'.repeat(64),JSON.stringify({title:'test'})])
    const other=await state('b')
    assert.ok(other.request.length)
    assert.doesNotMatch(JSON.stringify(other),/qa@example|2025550123/)
    await saveContact({contactEmail:'',contactPhone:''})
    assert.equal((await state('a')).profile[0].contactPhone,'')
    console.log('PASS isolated PostgreSQL migrations, role denial, service lifecycle, profile minimization and legacy preservation')
  } finally { await db.close() }
}
test().catch(e=>{console.error(e.message);process.exitCode=1})
