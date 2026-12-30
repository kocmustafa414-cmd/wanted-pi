const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
require.extensions['.ts']=(m,file)=>m._compile(ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),file)
const {suggest}=require('../lib/wanted-guide')
for(const q of ['takas','swap','ilan','payment'])assert.ok(suggest(q).length,q)
const src=fs.readFileSync('app/mainnet-login.tsx','utf8')
const block=src.slice(src.indexOf('    function arm()'),src.indexOf('    const nav='))
for(const [panel,menu,page,want] of [
 ['ask',true,'all','panel'],[null,true,'all','menu'],[null,false,'all','home'],[null,false,'','confirm']
]){
 const history={state:{},pushState(state){this.state=state}}
 const pendingExit={current:false},leaving={current:false},events=[]
 const {pop,navigate,warn}=new Function('history','pendingExit','panel','menu','page','leaving','setPanel','setMenu','goHome','setExit','nav',
 ts.transpile(block,{target:ts.ScriptTarget.ES2022})+';return {pop,navigate,warn}')(
 history,pendingExit,panel,menu,page,leaving,()=>events.push('panel'),()=>events.push('menu'),()=>events.push('home'),v=>events.push(v?'confirm':'stay'),{currentEntry:{index:1}})
 const e={navigationType:'traverse',destination:{index:0,sameDocument:true},cancelable:true,preventDefault(){this.defaultPrevented=true}}
 navigate(e)
 assert.equal(e.defaultPrevented,true)
 assert.deepEqual(events,[want])
 if(want!=='confirm')continue
 for(let i=0;i<3;i++){history.state={};pop();navigate(e);assert.ok(history.state.wantedGuard)}
 assert.deepEqual(events,['confirm'])
 const unload={preventDefault(){this.stopped=true}}
 warn(unload)
 assert.equal(unload.stopped,true)
 pendingExit.current=false
 history.state={}
 pop()
 assert.deepEqual(events,['confirm','confirm'])
 leaving.current=true
 const approved={preventDefault(){throw Error('approved exit blocked')}}
 warn(approved)
 history.state={}
 pop()
 assert.deepEqual(events,['confirm','confirm'])
}
assert.ok(src.includes('onCancel={event=>event.preventDefault()}'))
console.log('PASS menu, back, repeated back, pending unload, stay and approved exit')
