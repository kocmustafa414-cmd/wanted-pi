const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript'),{chromium}=require('playwright')
const read=f=>fs.readFileSync(f,'utf8')
const dom=path.dirname(require.resolve('react-dom'))
const load=(name,f)=>'window.mods['+JSON.stringify(name)+']={};(function(exports,module){'+read(f)+'\n})(mods['+JSON.stringify(name)+'],{})'
const transpile=file=>ts.transpileModule(read(file),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
;(async()=>{
const css=await require('postcss')([require('@tailwindcss/postcss')()]).process(read('app/globals.css'),{from:path.resolve('app/globals.css')})
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await b.newPage({viewport:{width:360,height:800}})
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>console.log(e.message))
 await p.route('https://wanted.test/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<html></html>'}))
 await p.goto('https://wanted.test/')
 await p.setContent('<div style="background:white;padding:18px;min-height:100vh" id="root"></div>')
 await p.addStyleTag({content:css.css})
 const react=path.dirname(require.resolve('react'))
 const scheduler=path.dirname(require.resolve('scheduler',{paths:[dom]}))
 const icons=require.resolve('lucide-react')
 await p.addScriptTag({content:'window.mods={};window.require=k=>mods[k];'+[
  load('react',react+'/cjs/react.production.js'),load('react/jsx-runtime',react+'/cjs/react-jsx-runtime.production.js'),
  load('scheduler',scheduler+'/cjs/scheduler.production.js'),load('react-dom',dom+'/cjs/react-dom.production.js'),
  load('client',dom+'/cjs/react-dom-client.production.js'),load('lucide-react',icons)
 ].join(';')+';window.exports={};'+transpile('components/activity-hub.tsx')})
 await p.evaluate(()=>{
  const root=mods.client.createRoot(document.querySelector('#root'))
  window.fetch=async(url,opts)=>{
   const {action,op,mode}=JSON.parse(opts.body)
   if(action==='list')return Response.json([{mine:false,data:{title:'private'}},{mine:true,id:'abc',category:'satilik-arsa',data:{title:'Deneme arsa'}}])
   if(op==='chat')return Response.json({3:1})
   return Response.json({state:mode==='buyer'?{request:[{owner:'me',id:1,title:'Nakliye talebi'}],offer:[{id:3,requestId:1,requestTitle:'Nakliye',price:'10 Pi',status:'pending'}]}:{profile:[{profession:'Hasta Bakıcı',services:['Evde bakım']}],offer:[{id:4,requestTitle:'Boyama',price:'2 USDT',status:'pending'}]}})
  }
  window.visits=[]
  root.render(mods.react.createElement(exports.ActivityHub,{token:'test',en:false,visit:async(...args)=>{visits.push(args);return false}}))
 })
 await p.getByText('Evde bakım').waitFor()
 await p.getByText(/İlanlarım/).click()
 assert.equal(await p.getByText('private').count(),0)
 assert.equal(await p.getByText(/Deneme arsa/).getAttribute('href'),'/ilanlar/satilik-arsa#abc')
 await p.getByText(/Taleplerim/).click()
 await p.getByText('Nakliye talebi').waitFor()
 await p.getByText(/Bekleyen teklif/).click()
 await p.getByText(/Boyama/).waitFor()
 await p.getByText(/Nakliye · 10 Pi/).click()
 assert.deepEqual(await p.evaluate(()=>visits),[['test','buyer','offers',3]])
 const src=read('app/page.tsx'),discover=read('app/discover.tsx')
 const code=discover.slice(discover.indexOf('export function matches'),discover.indexOf('type Props='))+src.slice(src.indexOf('function findService'),src.indexOf('const allServices ='))
 const api={}
 new Function('exports',ts.transpile(code+'\nexport {findService}',{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}))(api)
 for(const q of ['Hasta bakımı','hasta ba','HASTA BAKIMI','hasta bakici'])assert(api.findService({title:'Hasta Bakıcı',sector:'Sağlık'},q))
 console.log('PASS profile sections, own listings, pending quote, chat target and Turkish search')
}finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
