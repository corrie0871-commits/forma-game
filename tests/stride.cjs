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
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-stride-'+tag+'.png'})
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
  await open()
  await tap(0,256,k);await shot('empty')
  await tap(115,-234,k)
  await p.evaluate(()=>{
    localStorage.setItem('forma.runner.v1',JSON.stringify({v:1,depth:{best:6,dust:12},bonds:{xp:[80,80,80]},eclipse:{awake:7},voyage:{marks:Array(12).fill(3)}}))
  })
  await p.reload();await inject();await open()
  await tap(-107,-40,k)
  for(const i of [2,1,0]){
   await tap((i-1)*107,-142,k)
   await tap(98,-92,k)
   await p.evaluate(()=>{for(let i=0;i<37;i++)tick()})
   await shot('path'+i)
   assert.equal((await state()).stride.paths[i],1)
  }
  await tap(-81,231,k)
  const prepare=async trial=>{
   const e=await last('run_start')
   assert.equal(e.trial,trial)
   await p.evaluate(({seed,trial,chapter})=>{
    const data=JSON.parse(localStorage.getItem('forma.runner.v1'))
    const E=Track,day=E.daily(),v=E.V.load(data.voyage,day),d=E.D.load(data.depth,day)
    const bonds=E.B.load(data.bonds,day,data.training,v,d),nova=E.N.load(data.nova,bonds),eclipse=E.X.load(data.eclipse,bonds,nova)
    const g=E.create('c',seed,()=>{},-1,{trial,bonds,nova,eclipse,stride:E.R.load(data.stride,eclipse),chapter})
    const ctl={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
    window.go=n=>{while(!g.s.over&&!g.s.choices&&g.s.time<n-.001){pilot(ctl);g.advance(1/30);tick()}}
    window.choose=i=>g.pick(i)
   },e)
  }
  const go=n=>p.evaluate(n=>go(n),n)
  await prepare('abyss')
  for(let i=0;i<3;i++){
    await go(100)
    assert.equal((await last('abyss_floor')).floor,i+1)
    if(i===1){
      await shot('camp');await tap(98,-243,k);await shot('market')
      await tap(104,-112,k);const bought=await last('treasure');assert.ok(bought)
      await tap(104,-2,k);assert.equal(await p.evaluate(()=>formaTrace().filter(e=>e.name==='treasure').length),1)
      await shot('bought');await tap(115,-234,k)
    }
    if(i!==2){await tap(0,105,k);await p.evaluate(()=>choose(2))}
  }
  await shot('drop')
  assert.equal((await state()).stride.slot,0)
  await tap(0,222,k);await p.evaluate(()=>{for(let j=0;j<12;j++)tick()})
  await tap(-76,127,end);await tap(0,256,k);await shot('collection')
  await tap(104,-112,k);assert.equal((await state()).stride.slot,-1)
  await tap(104,-112,k);assert.equal((await state()).stride.slot,0)
  await p.reload();await inject();await key('a');await tap(82,-107,k);await tap(-109,125,k);await shot('map')
  await tap(78,241,k);await prepare('chapter')
  const first=(await last('run_start')).forecast
  await go(3.8);await shot('before')
  await go(10);await shot('rain')
  assert.equal((await last('weather_change')).sky,first[1])
  await go(25);await p.evaluate(()=>{for(let j=0;j<12;j++)tick()});await shot('bonus')
  assert.equal((await last('chapter_end')).dust,2)
  await tap(76,145,end)
  assert.notDeepEqual((await last('run_start')).forecast,first)
  await p.reload();await inject();await open();await tap(107,-40,k);await tap(0,231,k)
  await prepare('ghost');await go(60.1)
  await p.evaluate(()=>{for(let j=0;j<14;j++)tick()})
  await shot('split')
  const data=await state()
  assert.equal(data.stride.bests.reduce((a,b)=>a+b,0),data.eclipse.ghost.score)
  assert.deepEqual(data.stride.paths,[1,1,1])
  await tap(-77,126,end);await shot('splits')
  assert.deepEqual(errors,[])
  console.log(id,'paths, shop limit, unique, forecast, reward, ghost splits OK',data.stride.bests)
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
