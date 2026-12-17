// Scripted keyboard and touch run on the real Canvas. The clock is synthetic, not a benchmark.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=process.argv[2]||'http://127.0.0.1:4176/forma-game/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [id,width,height] of [['rush',390,844],['arena',1366,850],['tiny',320,568]]){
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
  await p.waitForLoadState('networkidle')
  const b=await p.locator('canvas').boundingBox(),k=Math.min(1.13,(b.width-22)/354,(b.height-22)/506)
  const tap=async(x,y)=>{
   const coords=[b.x+b.width/2+x*k,b.y+b.height/2+y*k]
   if(phone)await p.touchscreen.tap(...coords);else await p.mouse.click(...coords)
   await p.evaluate(()=>tick())
  }
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('forma.runner.v1')))
  const open=async code=>p.evaluate(code=>{tick();key(code);tick()},code)
  await p.evaluate(()=>{tick();tick()});await shot('home')
  await open('KeyH');await shot('team');await tap(106,-32);assert.equal(await state(),null)
  await open('Escape');await open('KeyT');await shot('menu')
  for(const type of ['rings','duel']){
    await tap(64,type==='duel'?153:-31)
    const seed=await p.evaluate(()=>formaTrace().filter(e=>e.name==='run_start').at(-1).seed)
    assert.ok(seed)
    await p.evaluate(({type,seed})=>{
      const g=Track.create('c',seed,()=>{},-1,{trial:type,hero:type==='rings'?0:1})
      window.playTo=t=>{
       const controls={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
       while(!g.s.over&&g.s.elapsed<t-.001){pilot(controls);g.advance(1/30);tick()}
      }
    },{type,seed})
    for(const t of type==='rings'?[2.85,6.05,20]:[2.96,5.98,14.15,18.57,24]){
     await p.evaluate(t=>playTo(t),t);await shot(type+t)
    }
    const result=await p.evaluate(()=>formaTrace().filter(e=>e.name==='run_end').at(-1))
    console.log(id,type,result?.result,result?.rings,result?.defeats,result?.crystals,errors)
    assert.equal(result?.result,'finish')
    if(type==='rings'){
      assert.equal(result.rings,12);assert.equal((await state()).crystals,10)
      await p.evaluate(()=>{for(let j=0;j<10;j++)tick()})
      const scale=Math.min(1.15,(b.width-32)/356,(b.height-30)/382)
      await tap(0,scale/k);await tap(110,-32);await shot('unlocked')
      assert.equal((await state()).hero,1)
      await p.reload();await p.addScriptTag({content:fs.readFileSync('tests/pilot.js','utf8').split('module.exports')[0]});await p.evaluate(()=>{tick();tick()});assert.equal((await state()).hero,1)
      await open('KeyT')
    }else{assert.equal(result.defeats,2);assert.equal((await state()).wins,3)}
  }
  assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
