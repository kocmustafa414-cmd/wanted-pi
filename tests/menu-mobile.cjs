const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await b.newPage({viewport:{width:390,height:844},locale:'tr-TR'})
 page.setDefaultTimeout(45000)
 const errors=[], payments=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('**/*',route=>{
 const u=new URL(route.request().url())
 if(u.pathname.includes('/api/pi'))payments.push(u.pathname)
 return u.hostname==='127.0.0.1'?route.continue():route.abort()
 })
 await page.goto('http://127.0.0.1:3189/',{timeout:360000,waitUntil:'domcontentloaded'})
 const menu=page.locator('button[aria-controls=landing-menu]'), nav=page.locator('#landing-menu'), modal=page.locator('dialog[open]')
 const open=async name=>{await menu.click();await nav.getByText(name,{exact:true}).click();await modal.waitFor()}
 const close=async()=>{await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'})}
 await menu.click();await nav.waitFor()
 assert.equal(await nav.locator('button').count(),15)
 for(const name of ['Profilim','WANTED ödülleri']){
  await nav.getByText(name,{exact:true}).click()
  await nav.getByText('Pi ile giriş yap',{exact:true}).waitFor()
  await nav.getByText(name,{exact:true}).click()
 }
 assert.equal(await nav.locator('#test-payment').count(),0)
 await nav.evaluate(e=>e.scrollTop=e.scrollHeight);await page.waitForTimeout(500)
 await page.screenshot({path:'../wanted-compact-tr.png'})
 await nav.getByText('Pi Test Ödeme',{exact:true}).click()
 await page.waitForTimeout(350);assert.equal(await page.evaluate(()=>document.activeElement.id),'test-payment')
 await page.evaluate(()=>window.scrollTo(0,0))
 for(const name of ['Şifreler','Ödemeler','Arkadaşına tavsiye et','Wanted.pi paylaş','Wanted ulaş','Reklam ver','Uygulamayı değerlendir']){
 await open(name)
 if(await modal.locator('textarea').count()){
 assert.equal(await modal.locator('a').count(),0)
 if(name==='Uygulamayı değerlendir')await modal.getByLabel('4/5').click()
 else await modal.locator('select').selectOption({index:1})
 await modal.locator('textarea').fill('İşlem & kontrol?')
 assert.match(await modal.locator('a').getAttribute('href'),/^mailto:.*%26/)
 }
 await close(); console.log('OK',name)
 }
 await open('Wanted sor')
 const q=modal.locator('input[type=search]')
 await q.fill('takas yapmak istiyorum')
 await modal.getByText('Takas teklifi hazırla').click()
 const fields=modal.locator('form input')
 for(let i=0;i<5;i++)await fields.nth(i).fill(['Bisiklet','Tablet','Yok','Yerinde kontrol','2099-10-10'][i])
 await modal.locator('form button').click()
 await modal.getByText('Mesaj için kopyala').waitFor()
 await fields.first().fill('Bisiklet 2');assert.equal(await modal.getByText('Mesaj için kopyala').count(),0)
 await q.fill('teslim alamadım')
 await modal.getByText(/Teslim almadıysan/).waitFor()
 await modal.getByText('İlgili bölümü aç').first().click()
 await modal.locator('textarea').waitFor()
 await close()
 await open('Wanted sor')
 await q.fill('xyzabc');await modal.getByText(/Yanıt bulunamadı/).waitFor();await close()
 await page.locator('select[aria-label="Dil / Language"]').selectOption('en')
 await page.setViewportSize({width:320,height:600});await open('Ask Wanted')
 await modal.locator('input[type=search]').fill('swap')
 await modal.getByText(/Copy your draft/).waitFor()
 assert(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 await close()
 assert.deepEqual(payments,[]);assert.deepEqual(errors,[])
 console.log('PASS TR EN 320 390, no payment calls')
 } finally{await b.close()}
})()
