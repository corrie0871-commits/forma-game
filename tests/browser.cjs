// Optional real-browser smoke test. Supply Playwright + Google Chrome separately.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs')
const url=process.argv[2]||'http://127.0.0.1:4176/forma-game/'
const out='.local/screens';fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [name,width,height] of [['desktop',1366,850],['mobile',390,844]]){
  const phone=name==='mobile',page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?2:1})
  const errors=[];page.on('pageerror',err=>errors.push(err.message))
  const shot=async id=>page.screenshot({path:out+'/'+name+id+'.png'})
  const tap=async(x,y)=>{
    const b=await page.locator('canvas').boundingBox()
    const p=[b.x+x*b.width,b.y+y*b.height]
    if(phone)await page.touchscreen.tap(...p);else await page.mouse.click(...p)
  }
  const phase=async t=>page.locator('#alternate').getByText(t,{exact:true}).waitFor({state:'attached',timeout:13000})
  const res=await page.goto(url);assert.equal(res.status(),200)
  await page.waitForFunction(()=>window.formaTrace?.().some(e=>e.name==='first_paint'))
  await page.waitForTimeout(200);await shot('')
  await page.locator('#help').click();await phase('知道了');await page.keyboard.press('Space')
  await page.locator('#audio').click();await page.locator('#audio').click()
  if(phone)await page.locator('#d').tap()
  await page.waitForTimeout(120);await tap(phone?.5:.17,phone?.407:.545);await phase('暂停')
  await page.waitForTimeout(1050);await shot('-run')
  await page.keyboard.press('p');await phase('继续跑');await page.waitForTimeout(150)
  await page.keyboard.press('p');await phase('暂停')
  await page.waitForTimeout(500);await tap(.33,.69);await page.waitForTimeout(300);await tap(.43,.69)
  await page.waitForTimeout(100);await shot('-jump');await phase('原路再战')
  await page.waitForTimeout(410);await shot('-end')
  const events=await page.evaluate(()=>window.formaTrace())
  console.log(name,events.filter(e=>['first_paint','first_star','run_end'].includes(e.name)))
  assert.equal(events.filter(e=>e.name==='run_end').length,1)
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('forma.runner.v1')).runs===1))
  await tap(phone?.694:.601,phone?.703:.784)
  await page.locator('dialog[open]').waitFor({timeout:2200})
  await shot('-share')
  const link=await page.locator('#url').inputValue()
  assert.match(link,/#run=[cd]\.\d+\.\d+$/)
  assert.equal(await page.locator('#card').evaluate(el=>el.naturalWidth),1000)
  await page.keyboard.press('Escape');await page.keyboard.press('Enter');await phase('暂停')
  assert.ok(await page.evaluate(()=>window.formaTrace().some(e=>e.name==='replay'&&e.same)))
  await page.goto(url.split('?')[0]+'?reload=1#'+link.split('#')[1])
  await page.waitForFunction(()=>window.formaTrace?.().some(e=>e.name==='challenge_open'))
  await page.waitForTimeout(100);await tap(phone?.5:.17,phone?.407:.545);await phase('暂停')
  assert.ok(await page.evaluate(()=>window.formaTrace().some(e=>e.name==='run_start'&&e.challenge)))
  assert.deepEqual(errors,[]);await page.close()
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
