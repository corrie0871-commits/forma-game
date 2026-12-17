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
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-voyage-'+tag+'.png'})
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
  await shot('home');await key('a');await shot('map')
  await tap(111,-207,k);await shot('tasks');await tap(0,-207,k);await shot('gear')
  await tap(-111,-207,k);await tap(85,45,k);await shot('locked')
  await tap(78,241,k);assert.ok(!await last('run_start'))
  await tap(-82,-99,k);await tap(78,241,k)
  for(let i=0;i<12;i++){
   const e=await last('run_start')
   assert.equal(e?.chapter,i)
   await p.evaluate(({seed,i})=>{
    const g=Track.create('c',seed,()=>{},-1,{trial:'chapter',chapter:i})
    const ctl={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
    window.playTo=t=>{while(!g.s.over&&g.s.elapsed<t-.001){pilot(ctl);g.advance(1/30);tick()}}
   },{seed:e.seed,i})
   if([0,2,5,7,9,10,11].includes(i)){
    await p.evaluate(t=>playTo(t),i===11?12.6:i===2?3.1:4.3)
    await shot('run'+i)
   }
   await p.evaluate(()=>{playTo(24);for(let j=0;j<12;j++)tick()})
   const result=await last('chapter_end')
   assert.equal(result?.won,true);assert.equal(result.mark,3)
   if([0,5,11].includes(i))await shot('end'+i)
   if(!i){
    await tap(0,32,end);await tap(0,249,k);assert.equal((await state()).voyage.gear,0)
    await tap(-111,-207,k);await tap(0,125,k);await tap(78,241,k)
   }else if(i<11)await tap(0,87,end)
  }
  const stats=await state()
  assert.equal(stats.voyage.marks.join(''),'333333333333')
  await tap(0,32,end);await shot('moon');await tap(0,232,k);assert.equal((await state()).hero,4)
  await shot('complete')
  await tap(111,-207,k);await shot('claim')
  const expected=await p.evaluate(()=>Track.V.quests(Track.daily()).map((q,i)=>({...q,i})).filter((q,i)=>Track.V.ready(JSON.parse(localStorage.getItem('forma.runner.v1')).voyage,i)))
  assert.ok(expected.length>=2)
  for(const {i} of expected)await tap(96,-77+i*102,k)
  const paid=await state();assert.equal(paid.voyage.claims,expected.length)
  assert.equal(paid.crystals,stats.crystals+expected.reduce((n,q)=>n+q.prize,0))
  await shot('claimed');await tap(0,-207,k);await tap(-80,148,k);await tap(0,251,k);await shot('owned')
  assert.equal((await state()).voyage.gear,4)
  await p.reload();await inject();await key('a');await shot('restored')
  assert.equal((await state()).hero,4);assert.equal((await state()).voyage.gear,4)
  await tap(130,-246,k);await key('r');await key('1');await key('f')
  await p.evaluate(()=>{for(let i=0;i<16;i++)tick()});await shot('twin')
  assert.equal((await last('ultimate')).hero,4)
  await p.reload();await inject();await key('a');await tap(111,-207,k)
  if(expected.length<3){
   const id=[0,1,2].find(i=>!expected.some(q=>q.i===i))
   await tap(96,-77+id*102,k)
   assert.ok(await last('bounty_start'));assert.ok(await last('run_start'))
  }
  assert.deepEqual(errors,[])
  console.log(id,stats.voyage.marks.join(''),paid.voyage.claims,'hero, relic and reload OK')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
