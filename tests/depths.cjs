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
  fs.mkdirSync('.local/screens',{recursive:true})
  const inject=async()=>{
    await p.addScriptTag({content:fs.readFileSync('tests/pilot.js','utf8').split('module.exports')[0]})
    await p.waitForLoadState('networkidle')
    await p.evaluate(()=>{tick();tick()})
  }
  await inject()
  const b=await p.locator('canvas').boundingBox()
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-deep-'+tag+'.png'})
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('forma.runner.v1')))
  const last=name=>p.evaluate(n=>formaTrace().filter(e=>e.name===n).at(-1),name)
  const key=async code=>{await p.keyboard.press(code);await p.evaluate(()=>tick())}
  const tap=async(x,y,k=1)=>{
   const pos=[b.x+b.width/2+x*k,b.y+b.height/2+y*k]
   if(phone)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos)
   await p.evaluate(()=>tick())
  }
  const k=Math.min(1.18,(b.width-15)/354,(b.height-22)/548)
  const end=Math.min(1.15,(b.width-32)/356,(b.height-30)/382)
  p.on('pageerror',e=>console.log(e.message))
  await shot('home')
  const open=async()=>{
    if(phone)await tap(b.width/2-77,28-b.height/2)
    else await key('x')
  }
  await open();await shot('hub')
  await tap(-80,174,k);await shot('locked')
  await tap(124,-245,k)
  const simulate=async(trial,route=0)=>{
    const e=await last('run_start')
    assert.equal(e?.trial,trial)
    await p.evaluate(({seed,trial,route,suit})=>{
      const g=Track.create('c',seed,()=>{},-1,{trial,route,suit})
      const ctl={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
      window.stepTo=t=>{while(!g.s.over&&!g.s.choices&&g.s.elapsed<t-.001){pilot(ctl);g.advance(1/30);tick()}}
      window.take=i=>g.pick(i)
      window.settled=()=>{for(let i=0;i<14;i++)tick()}
    },{seed:e.seed,trial,route,suit:e.suit})
  }
  const step=t=>p.evaluate(t=>stepTo(t),t)
  const settle=()=>p.evaluate(()=>settled())
  await tap(70,-86,k);await simulate('weekly')
  await step(3.8);await shot('whale');await step(15.3);await shot('rage')
  await step(27);await settle();await shot('victory')
  assert.equal((await state()).depth.paid,7);assert.equal((await state()).depth.crowns,1)
  await tap(-76,127,end);await tap(47,72,k);await simulate('abyss')
  for(let i=1;i<=6;i++){
    if(i===1){await step(2.85);await shot('run')}
    await step(110);await settle();assert.equal((await state()).depth.best,i)
    if(i<6){if(i<=2)await shot('boons'+i);await tap(0,105,k);await p.evaluate(()=>take(2))}
  }
  await tap(0,222,k);await settle();await shot('bank')
  const old=await state()
  assert.ok(old.depth.dust>=19)
  // A separate legacy profile simulates a returning player with 36 campaign stars.
  await p.evaluate(()=>{const k='forma.runner.v1',s=JSON.parse(localStorage.getItem(k));s.voyage.marks=Array(12).fill(3);localStorage.setItem(k,JSON.stringify(s))})
  await p.reload();await inject();await open()
  await tap(81,174,k);await shot('forge')
  await tap(51,224,k);await shot('crafted')
  assert.equal((await state()).depth.suit,0);assert.equal((await state()).depth.dust,old.depth.dust-4)
  await tap(-108,224,k);await shot('glow');assert.equal((await state()).depth.glow,1)
  await tap(124,-245,k);await tap(-81,174,k)
  for(let i=0;i<3;i++){
    const [x,y]=[[-90,-125],[88,-105],[0,31]][i]
    await tap(x,y,k);await shot('isle'+i)
    await tap(0,233,k);await simulate('rift',i)
    await step(4.8);await shot('route'+i);await step(24);await settle()
    assert.equal((await state()).depth.islands,(1<<(i+1))-1)
    await tap(-76,127,end)
  }
  await p.reload();await inject();await open();await shot('saved')
  assert.equal((await state()).depth.suit,0);assert.equal((await state()).depth.islands,7)
  assert.deepEqual(errors,[])
  console.log(id,'weekly, six floors, forge, 3 islands, reload OK',JSON.stringify((await state()).depth))
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
