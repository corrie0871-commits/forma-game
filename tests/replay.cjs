// Drive the real browser game with a reproducible input trace and a test animation clock.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const url=process.argv[2]||'http://127.0.0.1:4176/forma-game/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [name,width,height] of [['phone',390,844],['wide',1366,850],['small',320,568]]){
 const phone=name!=='wide',p=await browser.newPage({viewport:{width,height},deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   const queue=[];let t=100
   window.requestAnimationFrame=fn=>queue.push(fn)
   window.advance=ms=>{while(ms>0){const d=Math.min(1000/60,ms);ms-=d;t+=d;queue.splice(0).forEach(fn=>fn(t))}}
 })
 await p.goto(url+'#run=c.42.777')
 const advance=ms=>p.evaluate(ms=>window.advance(ms),ms)
 const jump=()=>phone?p.touchscreen.tap(155,303):p.keyboard.press('Space')
 fs.mkdirSync('.local/screens',{recursive:true})
 const shot=async tag=>p.screenshot({path:'.local/screens/'+name+'-'+tag+'.png'})
 await advance(120);await p.keyboard.press('Space');await advance(10000);await shot('goal')
 await p.keyboard.press('Enter');await advance(1700);await jump();await advance(450);await shot('first')
 await advance(1120);await jump();await advance(310);await jump();await advance(460)
 await shot('sky')
 await advance(850);await shot('marker')
 await advance(450);await jump();await advance(420);await shot('rush')
 await advance(13500);await shot('result')
 const trace=await p.evaluate(()=>window.formaTrace())
 console.log(name,trace.filter(e=>['rush','sky_star','replay','passed_marker','run_end'].includes(e.name)))
 assert.equal(errors.length,0);assert.ok(trace.some(e=>e.name==='replay'&&e.same))
 for(const type of ['sky_star','rush','passed_marker'])assert.ok(trace.find(e=>e.name===type),type)
 await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
