const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
require.extensions['.ts']=(m,file)=>m._compile(ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),file)
const {suggest}=require('../lib/wanted-guide')
for(const q of ['takas','swap','ilan','payment'])assert.ok(suggest(q).length,q)
const src=fs.readFileSync('app/mainnet-login.tsx','utf8')
const block=src.slice(src.indexOf('    function arm()'),src.indexOf("    window.addEventListener('popstate'"))
const history={state:{},pushState(state){this.state=state}}
for(const [exit,panel,menu,page,want] of [
 [false,'ask',true,'all','panel'],[false,null,true,'all','menu'],
 [false,null,false,'all','home'],[false,null,false,'','confirm'],[true,null,false,'','stay']
]){
 let result=''
 const pop=new Function('history','exit','panel','menu','page','leaving','setPanel','setMenu','goHome','setExit',block+'return pop')(
 history,exit,panel,menu,page,{current:false},()=>result='panel',()=>result='menu',()=>result='home',v=>result=v?'confirm':'stay')
 history.state={}
 pop()
 assert.equal(result,want)
 assert.ok(history.state.wantedGuard)
}
assert.ok(src.includes('history.go('))
console.log('PASS bilingual help, panel, menu, home, exit prompt, stay')
