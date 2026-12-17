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
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-bond-'+tag+'.png'})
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
  await tap(-107,224,k);await shot('pets')
  await tap(107,-110,k);await shot('locked')
  await tap(0,-193,k);await tap(-107,-38,k)
  assert.deepEqual((await state()).bonds.trees[0],[1,0,0])
  await tap(-87,232,k)
  assert.deepEqual((await state()).bonds.trees[0],[0,0,0])
  // A local fixture gives this player enough training to test all three ranks.
  await p.evaluate(()=>{
   const key='forma.runner.v1',s=JSON.parse(localStorage.getItem(key))
   s.training[0]=300;s.depth.best=4;s.voyage.marks=Array(12).fill(3)
   s.bonds.xp[1]=23
   localStorage.setItem(key,JSON.stringify(s))
  })
  await p.reload();await inject();await key('j')
  await tap(0,-114,k);await tap(0,232,k);await shot('fox')
  assert.equal((await state()).bonds.pet,1)
  await tap(0,-193,k)
  for(const y of [-38,36,110])await tap(0,y,k)
  assert.deepEqual((await state()).bonds.trees[0],[0,3,0]);await shot('tree')
  await tap(107,-193,k);await shot('season')
  await tap(124,-245,k);await tap(47,72,k)
  const e=await last('run_start')
  assert.equal(e.trial,'abyss');assert.equal(e.pet,1)
  await p.evaluate(({seed})=>{
   const g=Track.create('c',seed,()=>{},-1,{trial:'abyss'})
   const ctl={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
   window.stepTo=t=>{while(!g.s.over&&!g.s.choices&&g.s.elapsed<t-.001){pilot(ctl);g.advance(1/30);tick()}}
   window.take=i=>g.pick(i)
   window.settled=()=>{for(let i=0;i<14;i++)tick()}
  },e)
  const step=t=>p.evaluate(t=>stepTo(t),t)
  const settle=()=>p.evaluate(()=>settled())
  for(let i=1;i<=7;i++){
   if(i===1){await step(3.6);await shot('run')}
   await step(150);await settle()
   if(i%2===0)await shot(i===2?'event':'event'+i)
   if(i<7){await tap(0,105,k);await p.evaluate(()=>take(2))}
  }
  const saved=await state()
  assert.equal(saved.depth.best,7);assert.equal(saved.bonds.progress[4],3)
  assert.ok(saved.bonds.xp[1]>=24);assert.ok(saved.bonds.wardrobe[saved.bonds.theme]>=2)
  await tap(0,222,k);await settle();await shot('bank')
  assert.deepEqual((await state()).bonds,saved.bonds)
  await tap(-76,127,end);await tap(107,224,k)
  await tap((saved.bonds.theme-1.5)*79,177,k);await shot('earned')
  assert.equal((await state()).bonds.wear,saved.bonds.theme)
  await p.reload();await inject();await shot('glow')
  await open();await tap(47,72,k);await p.evaluate(()=>{for(let i=0;i<27;i++)tick()});await shot('wings')
  assert.equal((await last('run_start')).pet,1)
  assert.deepEqual(errors,[])
  console.log(id,'seven floors, events, pet growth, respec, season, wardrobe and reload passed')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
