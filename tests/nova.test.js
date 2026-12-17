const test=require('node:test'),assert=require('node:assert/strict'),E=require('../game/engine'),pilot=require('./pilot')
const {B,N,V,D}=E,day='20261218'
function profile(){
 const bonds=B.load(null,day)
 return {hero:0,crystals:0,bonds,nova:N.load(null,bonds),depth:D.load(null,day),voyage:V.load(null,day),training:[0,0,0,0,0]}
}
function game(trial='abyss',opts={},emit=()=>{}){
 const {bonds,nova}=profile()
 return E.create('c',opts.seed??12,emit,-1,{bonds,nova,trial,day,...opts})
}
function run(g,hz=60,fire=false){
 let n=0
 while(!g.s.over&&!g.s.choices&&n++<hz*32){
  pilot(g)
  if(fire&&g.s.link===4&&!g.s.boss?.armor)g.cast()
  g.advance(1/hz)
 }
 assert.ok(g.s.over||g.s.choices)
 return g.s
}
test('all 15 combinations fuse on the existing input, apply distinct effects and consume charge',()=>{
 const names=new Set()
 for(let hero=0;hero<5;hero++)for(let pet=0;pet<3;pet++){
  const {bonds,nova}=profile();bonds.pet=pet
  const g=game('chapter',{hero,bonds,nova,chapter:6}),s=g.s
  while(s.link<4&&!s.over){pilot(g);g.advance(1/60)}
  assert.equal(s.link,4);assert.equal(s.energy,100)
  s.shield=0
  assert.ok(g.cast());assert.equal(s.link,0);assert.ok(s.fused);assert.equal(s.fusions,1);assert.ok(!g.cast())
  names.add(N.fusionName(s))
  if(pet===0)assert.equal(s.shield,1)
  if(pet===1)assert.equal(s.energy,25)
  if(pet===2)assert.ok(s.magnet>=s.duration)
 }
 assert.equal(names.size,15)
})
test('normal casts work before fusion, disabled modes have no legend, link or pet effects',()=>{
 const g=game('chapter',{chapter:4});g.s.energy=100;assert.ok(g.cast());assert.ok(!g.s.fused)
 for(const trial of ['','dragon','rings','secret','duel']){
  const {bonds,nova}=profile();N.drop(nova,51)
  const s=E.create('d',20261218,()=>{},-1,{trial,bonds,nova}).s
  assert.equal(s.link,undefined);assert.equal(s.item,undefined);assert.equal(s.pet,undefined)
 }
})
test('18 unique drops, permanent affix choice, no implicit replacements and fallback dust',()=>{
 for(let seed=1;seed<=60;seed++){
  const {nova:z,bonds:p,depth:d}=profile(),seen=new Set()
  for(let k=0;k<18;k++){
   const {i,j}=N.drop(z,seed+k*37);seen.add(i+':'+j)
   if(k===2)assert.ok(z.book.every(r=>r.mask))
  }
  assert.equal(seen.size,18);assert.equal(N.drop(z,1),null)
  assert.ok(N.equip(z,1,4));assert.equal(N.load(z,p).book[1].chosen,4)
  const s={tour:N.stage(p,0),won:true,seed:3}
  assert.equal(N.bank(z,s,p,d).dust,5);assert.equal(N.bank(z,s,p,d),undefined);assert.equal(d.dust,5)
 }
})
test('item and affix modifiers alter charge, cast length, stars, rings, opening and break energy',()=>{
 for(let j=0;j<6;j++){
  const z=profile().nova
  z.book[0]={mask:1<<j,chosen:j};assert.ok(N.equip(z,0,j))
  const s={energy:40,combo:5,bonus:0,pet:2,magnet:0,duration:2,active:2}
  const n=N.attach(s,z,x=>s.energy+=x,()=>{})
  n.block();assert.equal(s.link,2)
  n.clear({kind:'window'});n.ring();n.cast();n.star()
  assert.equal(s.energy,40+[15,0,0,24,10,0][j])
  assert.equal(s.duration,j===2?2.6:2)
  assert.equal(s.bonus,20+(j===1?80:j===5?35:0))
 }
 for(const item of [1,2]){
  const s={energy:0,pet:1,bonus:0,active:1,duration:1,combo:1},z=profile().nova
  z.active=item
  const n=N.attach(s,z,x=>s.energy+=x,()=>{})
  s.link=4;n.cast();n.star();assert.equal(s.bonus,item===2?18:0);assert.equal(s.energy,item===1?45:25)
 }
})
test('corrupt or locked builds cannot partially update a profile and snapshots never share talent arrays',()=>{
 const a=profile(),z=a.nova
 assert.equal(N.load({book:[{mask:99}],active:0},a.bonds).active,-1)
 assert.ok(!N.equip(z,0,0))
 const r=N.snapshot(a),original=JSON.stringify(a)
 for(const bad of [{hero:4},{pet:1},{tree:[1,1,0]},{gear:5},{suit:0},{item:0,trait:0},{hero:-1},{tree:[0,0,-1]}]){
  assert.ok(!N.apply(a,{...r,...bad},E));assert.equal(JSON.stringify(a),original)
 }
 for(let i=0;i<3;i++)assert.ok(N.apply(a,N.build(a,i,E),E))
 assert.deepEqual(r.tree,[0,0,0]);assert.ok(N.apply(a,r,E))
 a.bonds.trees[0][1]=1;assert.equal(r.tree[1],0)
})
test('full profiles restore exact crafted set, relic, hero, pet, affix and talents',()=>{
 const a=profile();a.crystals=100;a.depth.best=8;a.depth.made=31;a.training.fill(300)
 a.voyage.marks.fill(3);a.voyage.claims=6
 for(let i=0;i<18;i++)N.drop(a.nova,86+i)
 for(let i=0;i<3;i++){
  const r=N.build(a,i,E)
  assert.equal(r.hero,[0,3,1][i]);assert.equal(r.pet,i);assert.equal(r.suit,[2,1,3][i])
  assert.ok(N.apply(a,r,E));assert.ok(N.equip(a.nova,i,5-i))
  a.nova.slots[i]=N.snapshot(a)
 }
 const copy=JSON.parse(JSON.stringify(a))
 for(let i=2;i>=0;i--){
  const saved=copy.nova.slots[i]
  assert.ok(N.apply(copy,saved,E));assert.deepEqual(N.snapshot(copy),saved)
 }
})
test('four rotating maps, five heroes, three pets, three stops with and without casting',()=>{
 const courses=new Set()
 for(const day of ['20261218','20270114','20270212','20270314']){
  for(let stop=0;stop<3;stop++)for(let hero=0;hero<5;hero++)for(let pet=0;pet<3;pet++)for(const cast of [false,true]){
   const bonds=B.load(null,day);bonds.pet=pet
   const g=game('expedition',{stop,hero,bonds,day})
   courses.add(g.s.island.course)
   const s=run(g,[30,60,120][pet],cast)
   assert.ok(s.won,s.tour.name+' '+hero+' '+pet);assert.equal(s.impacts,0)
   if(cast)assert.ok(s.fusions)
  }
 }
 assert.equal(courses.size,12)
})
test('season first clears only pay in sequence, no cross-season or duplicate loot',()=>{
 const {nova:z,bonds:p,depth:d}=profile()
 const s={seed:12,won:true,tour:N.stage(p,1)}
 assert.ok(!N.bank(z,s,p,d));s.tour=N.stage(p,0);s.won=false;assert.ok(!N.bank(z,s,p,d))
 s.won=true;assert.ok(N.bank(z,s,p,d).loot);assert.ok(!N.bank(z,s,p,d))
 s.tour=N.stage(p,1);B.reset(p,'20270111');assert.ok(!N.bank(z,s,p,d))
 assert.equal(d.dust,2);assert.equal(z.cleared,0);assert.ok(z.active>=0)
})
test('three boss mutations rotate, 18 floors pay once and agree at 30/60/120 Hz',()=>{
 const results=[30,60,120].map(hz=>{
  const {bonds,nova,depth}=profile(),g=game('abyss',{bonds,nova,seed:90})
  const types=[]
  for(let n=1;n<=18;n++){
   const s=run(g,hz);assert.equal(s.floors,n)
   D.bank(depth,s);B.settle(bonds,s,day)
   const drop=N.bank(nova,s,bonds,depth)
   if(n%3===0){
    types.push(s.boss.type);assert.equal(s.boss.hp,0);assert.ok(drop.loot)
    assert.equal(N.bank(nova,s,bonds,depth),undefined)
   }else assert.equal(drop,undefined)
   assert.equal(s.earned,depth.dust)
   if(n<18)assert.ok(g.pick(2))
  }
  assert.deepEqual(types,[0,1,2,0,1,2])
  return [g.s.score,g.s.earned,g.s.defeats,nova.book]
 })
 assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2])
 console.log('abyss',results[0].slice(0,3))
})
test('armor blocks active damage, life drain heals on contact and missing weak-point rings can lose a floor',()=>{
 for(const seed of [0,1,2]){
  const g=game('abyss',{seed,hero:seed===2?0:3}),s=g.s
  for(let i=0;i<2;i++){run(g);assert.ok(g.pick(2))}
  const b=s.boss;assert.equal(b.type,seed)
  if(seed===0){
   s.energy=100;s.link=4;assert.ok(g.cast());assert.equal(b.hp,b.max);assert.equal(b.armor,3)
  }
  if(seed===1){
   b.hp-=2;while(!s.impacts&&s.time<s.until)g.advance(1/60)
   assert.equal(b.hp,b.max-1)
  }
  if(seed===2){
   const ctl={s,jump:()=>g.jump(),slide:()=>g.slide()}
   while(!s.over&&!s.choices){
    const next=s.items.find(o=>!o.done&&o.at>=s.time)
    if(next?.kind!=='ring')pilot(ctl)
    g.advance(1/60)
   }
   assert.equal(s.floors,2);assert.ok(s.mutantFailed);assert.equal(s.rings,0)
  }
 }
})
