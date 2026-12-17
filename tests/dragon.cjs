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
  const shot=tag=>p.screenshot({path:'.local/screens/'+id+'-dragon-'+tag+'.png'})
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('forma.runner.v1')))
  const last=name=>p.evaluate(n=>formaTrace().filter(e=>e.name===n).at(-1),name)
  const key=async code=>{await p.keyboard.press(code);await p.evaluate(()=>tick())}
  const tap=async(x,y,k=1)=>{
   const pos=[b.x+b.width/2+x*k,b.y+b.height/2+y*k]
   if(phone)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos)
   await p.evaluate(()=>tick())
  }
  const book=Math.min(1.13,(b.width-22)/354,(b.height-22)/506)
  const pick=Math.min(1.15,(b.width-22)/354,(b.height-26)/490)
  const end=Math.min(1.15,(b.width-32)/356,(b.height-30)/382)
  await shot('home')
  if(phone){await key('t');await tap(0,-184,book)}else await key('r')
  const seeds=[]
  for(let round=0;round<3;round++){
    const entry=await last('run_start')
    assert.equal(entry.trial,'dragon');assert.ok(!seeds.includes(entry.seed));seeds.push(entry.seed)
    await p.evaluate(seed=>{
     const g=Track.create('c',seed,()=>{},-1,{trial:'dragon',training:JSON.parse(localStorage.getItem('forma.runner.v1'))?.training?.[0]||0})
     const controls={s:g.s,jump(){key('Space');g.jump()},slide(){key('ArrowDown');g.slide()}}
     window.playTo=(t,index)=>{
      if(index!==undefined&&!g.pick(index))throw Error('unexpected card')
      while(!g.s.over&&!g.s.choices&&g.s.elapsed<t-.001){
       if(g.s.boss?.hp&&!g.s.boss.armor&&g.s.boss.hp>(g.s.boss.phase===1?5:0)&&g.cast())key('KeyF')
       pilot(controls);g.advance(1/30);tick()
      }
     }
    },entry.seed)
    for(let j=0;j<3;j++){
     const offer=await last('draft')
     assert.equal(offer.round,j+1)
     if(!round)await shot('offer'+j)
     const family=round===0?0:round===1?j:j===2?0:2
     const i=offer.options.findIndex(card=>Math.floor(card/4)===family)
     if(phone)await tap(0,-79+83*i,pick);else await key(String(i+1))
     assert.equal((await last('pick')).card,offer.options[i])
     if(j<2)await p.evaluate(([t,i])=>playTo(t,i),[(j+1)*9,i])
     else{
      await p.evaluate(i=>playTo(19.1,i),i)
      if(!round)await shot('armor')
      for(const t of [22.1,28.6,31.8,34.4,35.8,38]){
        await p.evaluate(t=>playTo(t),t)
        if(!round)await shot('battle'+t)
      }
     }
    }
    await p.evaluate(()=>{for(let i=0;i<12;i++)tick()})
    const result=await last('run_end')
    assert.equal(result?.result,'finish')
    assert.equal(result.streak,round+1);assert.equal(result.evolved,round!==1)
    assert.equal(result.firstBonus,round?0:24)
    await shot('win'+(round+1))
    if(round<2)await tap(0,78,end)
  }
  await tap(0,1,end);await tap(79,218,book);await shot('kit')
  assert.equal((await state()).kit,7);await p.reload();await inject();await shot('saved')
  assert.equal((await state()).bestStreak,3);assert.equal((await state()).kit,7)
  console.log(id,'three wins, two evolutions, rainbow, saved outfit',errors)
  assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
