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
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-nova-'+tag+'.png'})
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
  await tap(-107,130,k);await shot('map')
  await tap(-48,-96,k);await shot('blocked')
  await tap(0,231,k)
  const run=async(stop,pet)=>{
   const e=await last('run_start')
   assert.equal(e.trial,'expedition');assert.equal(e.stop,stop);assert.equal(e.pet,pet)
   await p.evaluate(({seed,stop})=>{
    const saved=JSON.parse(localStorage.getItem('forma.runner.v1'))||{}
    const E=Track,day=E.daily(),v=E.V.load(saved.voyage,day),d=E.D.load(saved.depth,day)
    const bonds=E.B.load(saved.bonds,day,saved.training||[],v,d),nova=E.N.load(saved.nova,bonds)
    const hero=saved.hero||0
    const g=E.create('c',seed,()=>{},-1,{trial:'expedition',hero,stop,bonds,nova,training:saved.training?.[hero],suit:d.suit,gear:v.gear,day})
    const ctl={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
    window.stepTo=n=>{while(!g.s.over&&g.s.elapsed<n-.001){
     pilot(ctl)
     if(g.s.link===4&&!g.s.boss?.armor&&g.cast())key('KeyF')
     g.advance(1/30);tick()
     if(n===99&&g.s.fusions&&g.s.time-g.s.fuseAt>.35)return
    }}
   },{seed:e.seed,stop})
   if(stop===2){await p.evaluate(()=>stepTo(2.5));await shot('boss')}
   await p.evaluate(()=>stepTo(99))
   const fusion=await last('fusion');assert.equal(fusion.pet,pet)
   await shot('link'+pet)
   await p.evaluate(()=>{stepTo(32);for(let i=0;i<14;i++)tick()})
   await shot('end'+stop)
   const data=await state()
   assert.equal(data.nova.cleared,stop+1)
   assert.equal(data.nova.book.filter(r=>r.mask).length,stop+1)
  }
  await tap(0,231,k);await run(0,0)
  await tap(76,127,end);await shot('first')
  await tap(0,232,k);assert.equal((await state()).nova.active,-1)
  await tap(0,232,k);assert.notEqual((await state()).nova.active,-1)
  // Use an isolated returning profile for the remaining two alternate fusions.
  await p.evaluate(()=>{const k='forma.runner.v1',s=JSON.parse(localStorage.getItem(k));s.depth.best=4;s.crystals=120;s.training.fill(300);s.voyage.marks=Array(12).fill(3);localStorage.setItem(k,JSON.stringify(s))})
  await p.reload();await inject();await key('l');await shot('builds')
  await tap(109,-31,k);assert.equal((await state()).nova.slots[0].hero,0)
  for(const i of [1,2]){
   await tap(109,-65+i*88,k)
   assert.equal((await state()).bonds.pet,i)
   await tap(-107,-193,k);await shot('map'+i);await tap(0,231,k);await run(i,i)
   await tap(76,127,end);await shot('loot'+i)
   await tap(107,-193,k)
  }
  await tap(109,-65,k)
  const data=await state()
  assert.equal(data.hero,0);assert.equal(data.bonds.pet,0)
  assert.deepEqual(data.bonds.trees[0],data.nova.slots[0].tree)
  await p.reload();await inject();await key('n');await shot('saved')
  assert.equal((await state()).nova.cleared,3)
  assert.deepEqual(errors,[])
  console.log(id,'three seasonal stops, all pet fusions, mutant, legend equip, save/swap and reload passed')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
