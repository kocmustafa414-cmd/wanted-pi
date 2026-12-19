const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict')
const out={}
new Function('require','exports',ts.transpileModule(fs.readFileSync('components/service-profile.tsx','utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText)(require,out)
const React=require('react'),render=require('react-dom/server').renderToStaticMarkup
for(const [job,expected] of [['Elektrikçi','Arıza'],['Özel Ders','Konu'],['Ev Temizliği','yüzeyler'],['Web','Platform'],['Yeni meslek','Yapılacak iş']]){
 const props={job,value:'abc\n\ndef',en:false}
 assert(render(React.createElement(out.ServiceDetails,props)).includes(expected),job)
 assert(render(React.createElement(out.ServiceDetails,{...props,provider:true,en:true})).includes('Professional profile'))
}
let value='abc\n\ndef'
for(const i of [0,1])out.ServiceDetails({job:'Elektrik',value,en:false,change:v=>value=v}).props.children[2].props.children[i].props.onClick()
assert.equal(value,'abc\n\ndef\nUzaktan')
assert(render(React.createElement(out.ProfessionFields,{profile:{profession:'Web',about:'Original'},services:[],en:true})).includes('Original'))
console.log('PASS 12')
