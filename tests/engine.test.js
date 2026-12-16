const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine.js')
test('Beijing midnight changes the daily course',()=>{
 assert.equal(E.daily(Date.parse('2026-12-15T15:59:59Z')),'20261215')
 assert.equal(E.daily(Date.parse('2026-12-15T16:00:00Z')),'20261216')
})
test('challenge parser rejects invalid dates, large seeds and injected text',()=>{
 assert.deepEqual(E.parseLink('#run=d.20261216.458'),{mode:'d',seed:20261216,target:458})
 for(const bad of ['#run=d.20260230.1','#run=c.0.2','#run=c.4294967296.40','#run=c.1.1<script>','#run=d.1.34','#run=c.2.-1'])assert.equal(E.parseLink(bad),null)
})
test('30, 60 and 120 Hz agree on the same course and first star',()=>{
 const results=[30,60,120].map(fps=>{
  const events=[],g=E.create('c',88,(k,d)=>{if(k==='star')events.push(g.s.time)})
  for(let i=0;i<fps*3;i++)g.advance(1/fps)
  assert.ok(events[0]<.5);assert.equal(g.s.hp,2);return g.s
 })
 for(const s of results){s.acc=0;assert.deepEqual(s,results[0])}
})
test('second jump helps, third rejected, landing restores jumps',()=>{
 const g=E.create('c',13);g.jump();for(let i=0;i<4;i++)g.advance(.1)
 assert.ok(g.jump());assert.equal(g.jump(),false)
 g.advance(.1);assert.ok(g.s.y>120)
 for(let i=0;i<10;i++)g.advance(.1)
 assert.equal(g.s.jumps,0);assert.ok(g.jump())
})
test('unattended run ends once, no endless negative health',()=>{
 let n=0;const g=E.create('c',123,k=>{if(k==='end')n++})
 for(let i=0;i<1000;i++)g.advance(.1)
 assert.equal(n,1);assert.equal(g.s.hp,0);assert.equal(g.jump(),false)
})
test('shield blocks one impact, pair does not double-charge',()=>{
 const g=E.create('c',1);g.s.items=[{kind:'shield',x:10,y:25},{kind:'cone',x:45},{kind:'cone',x:100}]
 for(let i=0;i<10;i++)g.advance(.1)
 assert.equal(g.s.shield,0);assert.equal(g.s.hp,3)
})
test('5 star chain awards 90 points in total',()=>{
 const g=E.create('c',1);g.s.items=Array.from({length:5},(_,j)=>({kind:'star',x:(j+1)*35,y:22}))
 for(let i=0;i<10;i++)g.advance(.1)
 assert.equal(g.s.bonus,90);assert.equal(g.s.max,5)
})
test('scripted timed jumps can finish 100 seeded daily courses',()=>{
 let complete=0,hits=0
 for(let seed=1;seed<=100;seed++){
  const g=E.create('d',seed),s=g.s
  for(let i=0;i<7201&&!s.over;i++){
   const next=s.items.find(o=>!o.done&&['gate','cone'].includes(o.kind)&&o.x>s.dist)
   if(next&&!s.jumps&&(next.x-s.dist)/s.speed<(next.kind==='gate'?.57:.385))g.jump()
   if(next&&s.jumps===1&&next.kind==='gate'&&(next.x-s.dist)/s.speed<.22)g.jump()
   g.advance(1/120)
  }
  if(s.hp&&s.over)complete++
  hits+=3-s.hp
 }
 console.log({complete,hits});assert.equal(complete,100)
})
test('high gate requires more than the first jump apex',()=>{
 const g=E.create('d',1);g.s.items=[{x:100,kind:'gate',y:0}];g.jump()
 for(let j=0;j<10;j++)g.advance(.1)
 assert.equal(g.s.hp,2)
})
test('early second press clears the first high gate, even at a 90 ms interval',()=>{
 const g=E.create('d',1);g.s.items=[{x:123,kind:'gate',y:0}]
 g.jump();g.advance(.09);g.jump()
 for(let i=0;i<10;i++)g.advance(.1)
 assert.equal(g.s.hp,3);assert.equal(g.s.cleared,1)
})
test('three clean passes start a five second yellow-star magnet, then normal play resumes',()=>{
 const g=E.create('c',1),s=g.s
 s.items=[{x:-24,kind:'cone'},{x:-25,kind:'gate'},{x:-26,kind:'cone'},{x:5,y:180,kind:'star'},{x:6,y:184,kind:'sky'},{x:7,y:145,kind:'shield'}]
 g.advance(1/120)
 assert.equal(s.rush,5);assert.equal(s.rushes,1);assert.equal(s.bonus,20);assert.equal(s.sky,0);assert.equal(s.shield,0)
 for(let i=0;i<50;i++){s.items=[];g.advance(.1)}
 assert.equal(s.rush,0);s.items=[{kind:'star',x:s.dist+2,y:180}];g.advance(.05);assert.equal(s.stars,1)
})
test('optional blue stars only reward a high jump, missing one keeps the chain',()=>{
 const g=E.create('c',1),s=g.s
 s.items=[{kind:'sky',x:1,y:184}];s.combo=4;g.advance(.1)
 assert.equal(s.combo,4);assert.equal(s.sky,0)
 s.y=140;g.advance(1/120)
 assert.equal(s.sky,1);assert.equal(s.bonus,80);assert.equal(s.charge,1)
})
