const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),pilot=require('./pilot')
const {R,B,X,D,N,V}=E,day='20261218'
function setup(pet=0){
 const bonds=B.load(null,day)
 bonds.pet=pet;bonds.xp.fill(80)
 const nova=N.load(null,bonds),eclipse=X.load({awake:7},bonds,nova),stride=R.load(null,eclipse)
 return {bonds,nova,eclipse,stride,depth:D.load(null,day),voyage:V.load(null,day),day,hero:0,training:[0,0,0,0,0],crystals:0}
}
const game=(p,trial='abyss',seed=90)=>E.create('c',seed,()=>{},-1,{...p,training:0,trial})
function run(g,hz=30){
 for(let i=0;i<62*hz&&!g.s.over&&!g.s.choices;i++){pilot(g);g.advance(1/hz)}
 assert.ok(g.s.over||g.s.choices)
 return g.s
}
test('weather changes once, every chapter and forecast still permits all stars and bonus at 3 frame rates',()=>{
 for(let chapter=0;chapter<12;chapter++){
  const first=new Set()
  for(let visit=0;visit<12;visit++)for(const hz of [30,60,120]){
   const p=setup();p.stride.visits[chapter]=visit
   const s=run(game({...p,chapter},'chapter'),hz),msg=[chapter,visit,hz].join('/')
   assert.notEqual(s.forecast[0],s.skyId);assert.equal(s.skyId,s.forecast[1])
   first.add(s.forecast[0])
   assert.equal(V.settle(p.voyage,s,day).mark,3,msg)
   assert.equal(R.weatherPay(s,p.depth),2,msg);assert.equal(R.weatherPay(s,p.depth),0)
   assert.equal(p.depth.dust,2)
  }
  assert.ok(first.size>=2)
 }
})
test('shorter slide is specific to rain and weather tasks cannot be collected on a loss or auto-clear',()=>{
 const p=setup()
 for(const visit of [0,1]){
  p.stride.visits[3]=visit
  const g=game({...p,chapter:3},'chapter');g.slide()
  assert.equal(g.s.slide,visit?.54:.72)
  Object.assign(g.s,{changed:true,manual:1,rings:0,won:true})
  assert.equal(R.weatherPay(g.s,p.depth),0)
  g.s.won=false;g.s.manual=5;assert.equal(R.weatherPay(g.s,p.depth),0)
 }
})
test('only awakened paths are selectable and build swap restores the earned signature and pet choice',()=>{
 const p=setup(),r=R.load({mask:2,slot:0,paths:[1,0,1],visits:[-2]}, {awake:1})
 assert.equal(r.slot,-1);assert.deepEqual(r.paths,[1,0,0]);assert.equal(r.visits[0],0)
 assert.ok(!R.path(r,{awake:1},2,1));assert.ok(!R.equip(r,0));assert.ok(R.equip(r,1))
 p.stride=r
 const b=N.snapshot(p);r.slot=-1;r.paths[0]=0
 assert.ok(N.apply(p,b,E));assert.equal(r.slot,1);assert.equal(r.paths[0],1)
 assert.ok(!N.apply(p,{...b,signature:2},E));assert.ok(!R.path(r,p.eclipse,0,2))
})
test('alternate assists replace original powers, and respect shield, counter and energy rules',()=>{
 for(let pet=0;pet<3;pet++){
  const p=setup(pet);R.path(p.stride,p.eclipse,pet,1)
  const s=game(p).s;let energy=0
  const h=R.attach(s,p.stride,n=>energy+=n,()=>{})
  s.assists=2;s.shield=0;s.bonus=0
  X.attach(s,p.eclipse,()=>{}).assist();h.assist();h.block();h.clear({})
  assert.equal(energy,[22,0,15][pet]);assert.equal(s.bonus,[140,70,0][pet])
  assert.equal(!!s.bolt,pet===1);assert.equal(s.shield,Number(pet===2))
  assert.ok(!s.inv&&!s.petTime&&!s.magnet)
 }
})
test('shop costs only run tokens, caps one purchase, rotates and excludes carried treasures',()=>{
 const p=setup(),g=game(p)
 run(g);assert.equal(g.s.shop,null)
 g.pick(2);const s=run(g),tokens=s.tokens
 assert.equal(s.shop.length,3);R.cache(s);assert.equal(s.tokens,tokens)
 s.tokens=0;assert.ok(!R.buy(s,0));s.tokens=tokens
 const id=s.shop[0];assert.ok(R.buy(s,0));assert.ok(!R.buy(s,1))
 assert.equal(s.tokens,tokens-R.treasures[id][2]);assert.equal(p.depth.dust,0)
 s.floors=5;R.cache(s);assert.ok(!s.shop.includes(id));assert.equal(s.bought,null)
 s.over=true;assert.ok(!R.buy(s,0))
 assert.equal(game(p).s.relics,0);assert.equal(game(p).s.tokens,0)
})
test('all four lasting treasures and both immediate supplies take effect',()=>{
 const p=setup(),s=game(p).s;let energy=0
 const h=R.attach(s,p.stride,n=>energy+=n,()=>{})
 Object.assign(s,{floors:2,manual:9,hp:1,choices:[0],tokens:24,relics:15})
 h.ring();h.clear({blown:true});assert.equal(s.hp,1);h.clear({})
 assert.equal(s.magnet,4);assert.equal(energy,6);assert.equal(s.hp,2)
 R.cache(s);assert.equal(s.cacheDust,2);assert.deepEqual(s.shop,[4,5])
 assert.ok(R.buy(s,0));assert.equal(s.hp,3)
 s.floors=5;R.cache(s);assert.ok(R.buy(s,1));assert.equal(s.energy,100)
})
test('boss victories unlock three distinct permanent effects without duplicates, overrides or ghost buffs',()=>{
 const p=setup(),r=p.stride
 assert.ok(!R.drop(r,{trial:'weekly',won:false}))
 const abyss={trial:'abyss',floors:3,boss:{id:4,hp:0}}
 assert.ok(!R.drop(r,abyss));abyss.banked=3
 for(const s of [abyss,{trial:'weekly',won:true},{trial:'eclipse',won:true}]){
  assert.ok(R.drop(r,s));assert.ok(!R.drop(r,s))
 }
 assert.equal(r.mask,7);assert.equal(r.slot,0)
 for(let i=0;i<3;i++){
  r.slot=i
  const s=game(p).s;let energy=0
  const h=R.attach(s,r,n=>energy+=n,()=>{})
  h.ring();h.armor();h.hurt();assert.equal(s.shield,Number(i===1));s.shield=0;h.hurt()
  assert.equal(s.shield,0);assert.equal(energy,[18,0,35][i])
 }
 const race=game(p,'ghost').s
 assert.equal(race.signature,undefined);assert.equal(race.forecast,undefined)
})
test('old full PB imports completed segments and an inferior run may improve one split without overwriting it',()=>{
 const p=setup(),s=run(game(p,'ghost',X.track))
 assert.ok(X.record(p.eclipse,s))
 const r=R.load(null,p.eclipse),old=[...r.bests]
 assert.equal(old.reduce((a,b)=>a+b,0),s.score)
 const other={...s.replay,frames:s.replay.frames.slice(),ticks:1200,score:old[0]+20}
 other.frames=other.frames.slice(0,202);other.frames[201]=other.score
 assert.equal(X.record(p.eclipse,{...s,replay:other,score:other.score}),false)
 assert.deepEqual(R.improve(r,other).improved,[true,false,false,false])
 assert.deepEqual(r.bests,[old[0]+20,...old.slice(1)])
 assert.deepEqual(R.load(r,p.eclipse).bests,r.bests)
 assert.deepEqual(R.load({...r,track:42},p.eclipse).bests,old)
})
