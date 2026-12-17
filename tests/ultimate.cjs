// Scripted keyboard and touch run on the real Canvas. The clock is synthetic, not a benchmark.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=process.argv[2]||'http://127.0.0.1:4176/forma-game/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [id,width,height] of [['rush',390,844],['arena',1366,850],['tiny',320,568]]){
  const phone=id!=='arena',p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?2:1})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    const q=[];let t=1000
    window.requestAnimationFrame=f=>q.push(f)
    window.tick=()=>{t+=1000/30;q.splice(0).forEach(fn=>fn(t))}
    window.key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code}))
  })
  await p.goto(url)
  // A local test profile starts with a trained bird, but no trial wins.
  await p.evaluate(()=>localStorage.setItem('forma.runner.v1',JSON.stringify({v:1,crystals:100,hero:3,training:[0,0,0,300]})))
  await p.reload()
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
  await p.evaluate(()=>{tick();tick()})
  const step=n=>p.evaluate(n=>{while(n-->0)tick()},n)
  const cast=async()=>{
   if(phone){await p.touchscreen.tap(b.x+65,b.y+b.height-30);await step(1)}
   else await open('KeyF')
  }
  for(let i=0;i<4;i++){
   await open('KeyH');await tap(-121,-119+96*i);await step(7);await cast();await step(11)
   await shot('cast'+i)
   assert.equal(await p.evaluate(()=>formaTrace().filter(e=>e.name==='ultimate').at(-1)?.hero),i)
   await open('Escape');await tap(0,96*Math.min(1.15,(b.width-32)/356,(b.height-30)/320)/k)
   assert.equal((await state()).hero,3)
  }
  await open('KeyT');await tap(64,153)
  const play=async(type,end)=>{
   await p.evaluate(({type,end})=>{
    if(window.sim?.s.trial!==type){
     const seed=formaTrace().filter(e=>e.name==='run_start').at(-1).seed
     window.sim=Track.create('c',seed,()=>{},-1,{trial:type,hero:3,training:300})
     if(type==='duel'){key('KeyF');sim.cast()}
    }
    const controls={s:sim.s,jump(){key('Space');sim.jump()},slide(){key('ArrowDown');sim.slide()}}
    while(!sim.s.over&&sim.s.elapsed<end-.001){
     if(type==='secret'&&sim.s.elapsed>=3.4+6*sim.s.casts&&sim.cast())key('KeyF')
     pilot(controls);sim.advance(1/30);tick()
    }
   },{type,end})
  }
  await play('duel',.78);await shot('fireworks')
  await play('duel',24);await step(12);await shot('unlock-secret')
  assert.equal((await state()).wins,2)
  await open('KeyT');await shot('portal-menu');await tap(0,221)
  await play('secret',3.26);await shot('eclipse');await play('secret',3.72);await shot('portal')
  await play('secret',18);await step(10);await shot('crown')
  const last=await p.evaluate(()=>formaTrace().filter(e=>e.name==='run_end').at(-1))
  assert.equal(last.seals,3);assert.equal(last.firstBonus,18);assert.equal((await state()).wins,6)
  await p.reload();await step(3);await shot('crowned')
  assert.equal((await state()).records.secret,last.score)
  console.log(id,last.result,last.seals,last.casts,last.firstBonus,errors)
  assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
