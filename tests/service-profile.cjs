const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const api={},sharp=require(require.resolve('sharp',{paths:[require.resolve('next')]}))
new Function('exports','require',ts.transpile(fs.readFileSync('lib/mainnet-profile.ts','utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(api,k=>k==='./risk'?require('./load-risk.cjs'):k==='sharp'?sharp:require(k))
const origin='https://example.invalid',appId='xyz'
const {PGlite}=require('@electric-sql/pglite')
function load(file,resolve=require){
 const out={}
 new Function('exports','require',ts.transpile(fs.readFileSync(file,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}))(out,resolve)
 return out
}
const names=load('app/services-en.ts')
const ui=load('app/provider-fields.tsx',k=>k==='./services-en'?names:require(k))
const jobs=Object.keys(names.serviceNames)
for(const job of jobs)assert.ok(ui.template(job),job)
assert.deepEqual(ui.sortedJobs(['Şoför','Çağrı','Ütü','Avukat','Su','Avukat'],false),['Avukat','Çağrı','Su','Şoför','Ütü'])
const React=require('react'),render=require('react-dom/server').renderToStaticMarkup
const html=(job,kind,en=false)=>render(React.createElement(ui.default,{en,job,services:jobs,value:{kind},change(){},choose(){}}))
assert.match(html('Doktor','company'),/Firma adı/)
assert.match(html('Doktor','company'),/Branş/)
assert.doesNotMatch(html('Su Tesisatçısı','individual'),/Firma adı/)
assert.match(html('Su Tesisatçısı','individual'),/Acil servis/)
assert.match(html('Hasta Bakıcı','company',true),/Types of care/)
const db=new PGlite()
async function request(payload,user='a'){
 const body=JSON.stringify(payload)
 const headers={origin,authorization:'Bearer test','content-type':'application/json','content-length':String(Buffer.byteLength(body))}
 const res=await api.profileRequest(new Request(origin+'/api/profile',{method:'POST',headers,body}),{origin,appId,project:'z'.repeat(20)},{WANTED_MAINNET_APP_ID:appId,WANTED_MAINNET_ID_KEY:'c'.repeat(64),WANTED_MAINNET_SERVER_KEY:'sb_secret_mock'},async(url,o)=>{
 if(url.endsWith('/me'))return Response.json({uid:user,username:user})
 const p=JSON.parse(o.body)
 if(url.endsWith('wanted_credential'))return Response.json({branch:p.job,uploaded:false})
 assert(url.endsWith('wanted_mainnet_service_profile'))
 const result=await db.query('select public.wanted_mainnet_service_profile($1,$2,$3,$4::jsonb) as v',[p.subject,p.profile_name,p.job_title,JSON.stringify(p.details)])
 return Response.json(result.rows[0].v)
 })
 return [res.status,await res.json()]
}
async function test(){
 await db.exec('create role anon;create role authenticated;create role service_role bypassrls')
 for(const f of fs.readdirSync('supabase/migrations').sort())await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'))
 await db.exec('set role authenticated')
 await assert.rejects(db.query('select public.wanted_mainnet_service_profile(null,null,null,null)'),{code:'42501'})
 await db.exec('reset role;set role service_role')
 const login={action:'login',extended:true}
 const details={kind:'company',company:'Usta',team:'4',years:'9',scope:'7/24',area:'İzmir',phone:'+90 555 000 0000',email:'test@example.org',avatar:'data:image/webp;base64,'+(await sharp({create:{width:96,height:96,channels:3,background:'green'}}).webp().toBuffer()).toString('base64')}
 const save={action:'profession',profession:'Su Tesisatçısı',extended:true,details}
 assert.equal((await request(login))[0],200)
 assert.equal((await request(save))[0],200)
 assert.deepEqual((await request(login))[1].details,details)
 assert.deepEqual((await request(login,'b'))[1].details,{})
 for(const bad of [{avatar:'data:image/webp;base64,AAAA'},{phone:'abc'},{email:'wrong'},{company:''},{team:'0'},{years:'-1'},{owner_id:'other'},{bio:'x'.repeat(401)}])assert.equal((await request({...save,details:{...details,...bad}}))[0],400)
 assert.equal((await request({...save,profession:'Doktor'}))[0],422)
 assert.deepEqual((await request(login))[1].details,details)
 assert.equal((await request({...save,profession:'',details:{}}))[0],200)
 assert.deepEqual((await request(login))[1].details,{})
 console.log('PASS',jobs.length,'specialties, sorting, bilingual forms, validation, database, isolation and certificate gate')
}
test().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
