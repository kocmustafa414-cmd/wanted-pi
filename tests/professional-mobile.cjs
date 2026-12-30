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
 ].join(';')+';window.exports={};'+transpile('components/professional.tsx')})
 await p.evaluate(()=>{
  const root=window.reactRoot=mods.client.createRoot(document.querySelector('#root')),h=mods.react.createElement
  const job={id:1,sector:'Tadilat',title:'Salon boyama',description:'Duvar ve tavan boyası',budget:'12 Pi',date:'3 gün içinde',location:'Ankara'}
  window.calls=[]
  window.show=(name,en=false)=>root.render(h(exports[name],{en,requests:[job],onOffer:()=>show('Quote'),request:job,onSave:async o=>{calls.push(o);await new Promise(r=>setTimeout(r,400))}}))
  function Profile(){const [professional,choose]=mods.react.useState(false);return h(exports.ProfileHeader,{en:false,profile:{fullName:'Örnek Profil',location:'Ankara'},professional,choose})}
  root.render(h(Profile))
 })
 await p.getByText('Hizmet Ver').click()
 await p.getByText(/Eksik alanlar/).waitFor()
 await p.evaluate(()=>show('JobList'))
 await p.getByRole('searchbox').fill('İzmir')
 await p.getByText(/bulunamadı/).waitFor()
 await p.getByRole('searchbox').fill('ankara')
 if(process.env.WANTED_PREVIEW)await p.screenshot({path:'../../work/wanted-open-requests.png'})
 await p.getByText('Teklif hazırla').click()
 for(const unit of ['WANTED','OUSD','USDT','Pi']){
  await p.getByLabel('Teklif birimi').selectOption(unit)
  const field=p.getByLabel('Toplam teklif ('+unit+')')
  assert.equal(await field.inputValue(),'')
  await field.fill('1,2')
 }
 const price=p.getByLabel('Toplam teklif (Pi)')
 await price.fill('-2')
 await p.getByRole('alert').waitFor()
 for(const value of ['0','1.2.3','0,00000001','1e2','2.']){await price.fill(value);await p.getByRole('alert').waitFor()}
 await price.fill('10,5')
 await p.getByLabel('Tahmini iş süresi').fill('2 gün')
 await p.getByRole('textbox').last().fill('İşçilik dahil, boya hariç.')
 for(const width of [320,390,430]){
  await p.setViewportSize({width,height:844})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.setViewportSize({width:390,height:844})
 if(process.env.WANTED_PREVIEW)await p.screenshot({path:'../../work/wanted-quote.png',fullPage:true})
 await p.getByText('Teklifi önizle').click()
 await p.getByText('Düzenle').click()
 assert.equal(await price.inputValue(),'10,5')
 await p.getByText('Teklifi önizle').click()
 await p.getByText('Teklifi gönder').evaluate(btn=>{btn.click();btn.click()})
 assert.deepEqual(await p.evaluate(()=>calls),[{price:'10.5 Pi',message:'İşçilik dahil, boya hariç.\nTahmini süre: 2 gün'}])
 await p.evaluate(()=>show('JobList',true))
 await p.getByText('Prepare offer').waitFor()
 console.log('PASS profile, jobs, quote, mobile, double submit, EN')
 await p.addScriptTag({content:'window.exports={};((exports)=>{'+transpile('lib/chat-language.ts')+'})(window.exports);mods["../lib/chat-language"]=window.exports;window.exports={};(()=>{'+transpile('components/chat-tools.tsx')+'})();mods["./chat-tools"]=window.exports;window.exports={};(()=>{'+transpile('components/contact-access.tsx')+'})();mods["./contact-access"]=window.exports;window.exports={};(()=>{'+transpile('components/offer-chat.tsx')+'})();'})
 await p.evaluate(()=>{
  const h=mods.react.createElement
  const root=window.reactRoot
  const state={items:[],blocked:false,locked:false,reported:false}
  window.calls=[]
  const call=async a=>{
   calls.push(a.action)
   if(a.action==='send')state.items.push({id:1,body:a.body,stamp:new Date().toISOString(),mine:true,image:!!a.photo})
   if(a.action==='block'||a.action==='unblock')state.locked=state.blocked=a.action==='block'
   if(a.action==='report')state.reported=true
   return structuredClone(state)
  }
  root.render(h(exports.ChatContext.Provider,{value:{counts:new Map(),call,en:false,refresh:()=>{}}},h(exports.Conversation,{id:2})))
 })
 await p.getByText('Mesajlaş',{exact:true}).click()
 await p.getByPlaceholder('Mesaj yaz…').fill('Merhaba müsaitseniz görüşme yapabiliriz')
 await p.getByText(/Hello, we can talk/).waitFor()
 await p.getByPlaceholder('Mesaj yaz…').fill('Merhaba')
 await p.locator('input[type=file]').setInputFiles('assets/demo-photos/demo-01.jpg')
 await p.getByText('Kaldır',{exact:true}).waitFor()
 await p.getByText('Gönder',{exact:true}).evaluate(n=>{n.click();n.click()})
 await p.getByText('Merhaba',{exact:true}).waitFor()
 await p.getByText('Fotoğrafı göster').waitFor()
 assert.equal(await p.evaluate(()=>calls.filter(a=>a==='send').length),1)
 if(process.env.WANTED_PREVIEW)await p.screenshot({path:'../../work/wanted-chat.png',fullPage:true})
 await p.getByText('Güvenlik ve şikâyet').click()
 await p.getByText('Kişiyi engelle').click()
 await p.getByText('Bu sohbet yalnızca okunabilir.').waitFor()
 await p.getByText('Engeli kaldır').click()
 await p.getByPlaceholder('Mesaj yaz…').waitFor()
 await p.getByPlaceholder('Şikâyet nedeni').fill('Test')
 await p.getByText('Şikâyet gönder').click()
 await p.getByText('Şikâyetin kaydedildi.').waitFor()
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('PASS mobile chat, photo, double tap, block, report')
 const source=read('app/page.tsx')
 const pick=name=>{
  const a=source.indexOf('function '+name+'(')
  assert(a>0)
  return source.slice(a,source.indexOf('\n}',a)+2)
 }
 const parts=['BuyerIncomingOffers','ProviderOffers','OfferCard','ActiveJobsPanel','OfferDetail'].map(pick).join('\n')
 const fragment=ts.transpileModule(parts,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
 await p.addScriptTag({content:'(()=>{const {Conversation,JobContact}=window.exports;const EscrowMiniPanel=()=>null;'+fragment+';Object.assign(window.exports,{BuyerIncomingOffers,ProviderOffers,OfferDetail})})();'})
 await p.evaluate(()=>{
  window.present=(name,active)=>{
   const offer={id:28,requestTitle:'QA',company:'QA',status:active?'selected':'pending',message:'Hello'}
   const h=mods.react.createElement
   const value={counts:new Map([[28,2]]),call:async a=>{window.opened=a.id;return {items:[],locked:false}},en:false,refresh:()=>{}}
   value.buyer=name==='BuyerIncomingOffers'
   value.contact=async a=>{
    window.choice=a
    return {active:true,revision:1,enabled:true,email:!value.buyer,details:value.buyer?{email:'qa@example.org',phone:'123456789'}:{}}
   }
   window.opened=0
   window.reactRoot.render(h(exports.ChatContext.Provider,{value,key:name+String(active)},h(exports[name],{t:{},offer,offers:[offer],jobs:active?[{id:91,offerId:28,status:'started'}]:[]})))
  }
 })
 for(const [view,active] of [['ProviderOffers',false],['BuyerIncomingOffers',false],['OfferDetail',false],['BuyerIncomingOffers',true],['ProviderOffers',true]]){
  await p.evaluate(([name,accepted])=>window.present(name,accepted),[view,active])
  console.log(view,active)
  const button=p.locator('button[aria-expanded=false]').filter({hasText:'Mesajlaş'})
  await button.waitFor();assert.equal(await button.getByRole('status').innerText(),'2')
  await button.click()
  await p.getByPlaceholder('Mesaj yaz…').waitFor()
  assert.equal(await p.evaluate(()=>window.opened),28)
  const check=p.getByText('İletişim durumunu kontrol et',{exact:true})
  assert.equal(await check.count(),active?1:0)
  if(active){
   await check.click()
   if(view==='BuyerIncomingOffers'){
    await p.getByLabel('qa@example.org').check()
    await p.getByText('İzni kaydet').click()
    await p.getByText('Paylaşım tercihin kaydedildi.').waitFor()
    assert.deepEqual(await p.evaluate(()=>window.choice),{job:91,action:'consent',email:true,phone:false})
   }else{
    await p.getByText(/0,1 Test Pi ile aç/).waitFor()
    assert.equal(await p.getByText('qa@example.org').count(),0)
   }
  }
 }
 console.log('PASS pending buyer, provider, detail and accepted chats use same offer')
}finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
