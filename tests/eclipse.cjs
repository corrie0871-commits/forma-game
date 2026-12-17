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
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-eclipse-'+tag+'.png'})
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
  await tap(-107,-40,k);await shot('locked')
  await p.evaluate(()=>{
   localStorage.setItem('forma.runner.v1',JSON.stringify({v:1,depth:{best:5,dust:130},bonds:{xp:[80,80,80]},nova:{book:[{mask:1},{mask:1},{mask:1}]}}))
  })
  await p.reload();await inject();await open();await tap(-107,-40,k)
  for(let i=0;i<3;i++){
    await tap((i-1)*107,-142,k)
    await tap(58,-16,k)
    await p.evaluate(()=>{for(let a=0;a<15;a++)tick()})
    await shot('bloom'+i)
    await tap(54,115,k);await tap(54,115,k);await tap(58,-16,k)
    await p.evaluate(()=>{for(let a=0;a<25;a++)tick()})
    await shot('pair'+i)
    const data=await state()
    assert.equal(data.eclipse.ranks[i],2);assert.equal(data.nova.active,i)
    assert.equal(data.bonds.pet,i)
  }
  assert.equal((await state()).depth.dust,85)
  await tap(0,-194,k);await shot('throne');await tap(0,231,k)
  const pilotRun=async trial=>{
   const e=await last('run_start')
   assert.equal(e.trial,trial)
   await p.evaluate(({seed,trial})=>{
    const data=JSON.parse(localStorage.getItem('forma.runner.v1'))
    const E=Track,day=E.daily(),v=E.V.load(data.voyage,day),d=E.D.load(data.depth,day)
    const bonds=E.B.load(data.bonds,day,data.training,v,d),nova=E.N.load(data.nova,bonds),eclipse=E.X.load(data.eclipse,bonds,nova)
    const g=E.create('c',seed,()=>{},-1,{trial,bonds,nova,eclipse})
    const ctl={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
    window.stepTo=n=>{while(!g.s.over&&!g.s.choices&&g.s.elapsed<n-.001){
      pilot(ctl)
      if(g.s.link===4&&!g.s.boss?.armor&&!g.s.boss?.sealed&&g.cast())key('KeyF')
      g.advance(1/30);tick()
    }}
   },{seed:e.seed,trial})
  }
  const step=async n=>p.evaluate(a=>stepTo(a),n)
  await pilotRun('eclipse')
  await step(2.1);await shot('boss')
  await step(11.2);await shot('seal')
  await step(23.65);await shot('flare')
  await step(33);await shot('win')
  await step(36);await p.evaluate(()=>{for(let i=0;i<14;i++)tick()})
  await shot('reward')
  const won=await state()
  assert.equal(won.eclipse.wins,1);assert.equal(won.depth.dust,99)
  await tap(-77,127,end);await tap(107,-194,k);await shot('race')
  await tap(0,231,k);await pilotRun('ghost');await step(61)
  await p.evaluate(()=>{for(let i=0;i<12;i++)tick()})
  await shot('record')
  const pb=(await state()).eclipse.ghost
  assert.equal(pb.ticks,7200);assert.equal(pb.frames.length,1202)
  await tap(0,64,end)
  await p.evaluate(()=>{for(let i=0;i<68;i++)tick()})
  await shot('ghost')
  await p.evaluate(()=>{for(let i=0;i<240;i++)tick()})
  assert.deepEqual((await state()).eclipse.ghost,pb)
  await p.reload();await inject();await open();await tap(47,72,k)
  await pilotRun('abyss');await step(15);await shot('omens')
  await tap(0,-61,k)
  assert.ok(await last('abyss_omen'))
  assert.deepEqual(errors,[])
  console.log(id,'awaken, temper, resonance, phoenix, PB reload, omens passed',pb.score)
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
