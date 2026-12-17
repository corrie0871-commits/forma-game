// Scripted keyboard and touch run on the real Canvas. The clock is synthetic, not a benchmark.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=process.argv[2]||'http://127.0.0.1:4176/forma-game/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [id,width,height] of [['tour',390,844],['panorama',1366,850],['mini',320,568]]){
  const phone=id!=='panorama',p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    const q=[];let t=1000
    window.requestAnimationFrame=f=>q.push(f)
    window.tick=()=>{t+=1000/30;q.splice(0).forEach(fn=>fn(t))}
    window.key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}))
  })
  await p.goto(url)
  await p.addScriptTag({content:fs.readFileSync('tests/pilot.js','utf8').split('module.exports')[0]})
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-'+tag+'.png'})
  fs.mkdirSync('.local/screens',{recursive:true})
  await p.evaluate(()=>{tick();key('KeyB');tick()})
  await p.waitForLoadState('networkidle');await p.evaluate(()=>tick());await shot('book')
  await p.evaluate(()=>{
    key('Escape');tick();document.getElementById('d').click();tick();key('Space');tick()
    const g=Track.create('d',Number(Track.daily()))
    window.until=sec=>{
      const controls={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
      while(!g.s.over&&g.s.elapsed<sec-.001){pilot(controls);g.advance(1/30);tick()}
    }
  })
  for(const [tag,t] of [['bay',7.42],['sakura',11.57],['fox',17.16],['neon',25.24],['aurora',41.62],['owl',52.96],['final',57.62],['end',60]]){
    await p.evaluate(t=>until(t),t);await shot(tag)
  }
  const results=await p.evaluate(()=>formaTrace().filter(e=>e.name==='run_end'))
  console.log(id,results,errors)
  assert.equal(results[0]?.defeats,2);assert.equal(results[0]?.perfect,1);assert.equal(results[0]?.result,'finish')
  await p.reload();await p.evaluate(()=>{tick();key('KeyB');tick()});await p.waitForLoadState('networkidle');await p.evaluate(()=>tick())
  const b=await p.locator('canvas').boundingBox(),k=Math.min(1.13,(b.width-22)/354,(b.height-22)/506)
  const tap=async(x,y)=>{
   const coords=[b.x+b.width/2+x*k,b.y+b.height/2+y*k]
   if(phone)await p.touchscreen.tap(...coords);else await p.mouse.click(...coords)
   await p.evaluate(()=>tick())
  }
  await tap(132,164);await shot('kit')
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('forma.runner.v1')))
  const stats=await save();assert.equal(stats.kit,5);assert.equal(stats.medals,15)
  await tap(110,76);await p.evaluate(()=>{for(let i=0;i<32;i++)tick()});await shot('practice')
  await tap((b.width/2-59)/k,(b.height/2-31)/k)
  await p.evaluate(()=>{for(let i=0;i<630;i++)tick()})
  assert.ok(await p.evaluate(()=>formaTrace().some(e=>e.name==='slide'&&e.practice===3)))
  assert.deepEqual(await save(),stats);assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
