const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),pilot=require('./pilot')
const profile=()=>({crystals:0,training:[0,0,0,0],wins:0,records:{rings:0,duel:0},runs:0,xp:0,medals:0})
function run(trial,hero=0,training=0,seed=3333,mode='c',offset=0){
 const events=[]
 const g=E.create(mode,seed,(k,v)=>events.push([k,v?.id??v]),-1,{trial,hero,training})
 while(!g.s.over&&g.s.time<60){pilot(g,offset);g.advance(1/60)}
 return {s:g.s,events}
}
test('100 course seeds allow all 12 rings and both boss defeats within the limits',()=>{
 for(let i=1;i<=100;i++){
  const seed=i*375791
  for(const trial of ['rings','duel']){
   const {s}=run(trial,0,0,seed,'c',(i%3-1)*.06)
   assert.equal(s.hp,3);assert.ok(s.won);assert.ok(s.over)
   assert.equal(Math.round(s.elapsed),E.trials[trial].duration)
   if(trial==='rings')assert.equal(s.rings,12)
   else{assert.equal(s.bossMask,3);assert.equal(s.defeats,2);assert.equal(s.counters,10)}
  }
 }
})
test('a shielded impact is not a counterattack and surviving alone cannot beat a boss',()=>{
 const g=E.create('c',1,()=>{},-1,{trial:'duel'})
 g.s.shield=1
 for(let i=0;i<23;i++)g.advance(.1)
 assert.equal(g.s.hp,3);assert.equal(g.s.shield,0);assert.equal(g.s.boss.hp,4)
 for(let i=0;i<240;i++)g.advance(.1)
 assert.equal(g.s.won,false);assert.equal(g.s.defeats,0);assert.equal(g.s.counters,0)
})
test('nine rings pass and eight fail. Missing rings grants no free crystals',()=>{
 for(const n of [0,8,9]){
  const g=E.create('c',91,()=>{},-1,{trial:'rings'})
  while(!g.s.over){if(g.s.rings<n)pilot(g);g.advance(1/60)}
  assert.equal(g.s.rings,n);assert.equal(g.s.won,n===9)
  assert.equal(E.awards(g.s,profile()).crystals,Math.floor(n/3)+(n===9?6:0))
 }
})
test('first-win rewards are unique, unlocks automatic, and only the active runner trains',()=>{
 const p=profile(),a=run('rings').s
 const first=E.awards(a,p);assert.equal(first.first,6);assert.deepEqual(first.newHeroes,['弥音'])
 assert.equal(p.crystals,10);assert.equal(E.awards(a,p).first,0)
 const duel=run('duel',1).s
 assert.equal(E.awards(duel,p).first,12)
 assert.equal(p.wins,3);assert.equal(p.crystals,40);assert.equal(p.training[0],72)
 assert.equal(p.training[1],E.xpFor(duel));assert.equal(p.training[2],0)
 assert.equal(p.records.duel,duel.score);assert.equal(E.awards(duel,p).first,0)
})
test('daily runs use identical rules and score across all heroes and tiers',()=>{
 const baseline=run('',0,0,41,'d').s
 for(let i=0;i<E.heroes.length;i++)for(const xp of [0,90,300]){
  const {s}=run('',i,xp,41,'d')
  assert.equal(s.ability,0);assert.equal(s.score,baseline.score);assert.equal(s.defeats,2)
 }
})
test('shield, magnet, healing and earlier boss defeats have distinct effects',()=>{
 const a=run('duel',0,300).s,b=run('duel',1,300).s
 assert.equal(a.shield,1);assert.equal(a.ability,1);assert.ok(b.ability>=5)
 const heal=E.create('c',77,()=>{},1,{hero:2,training:300})
 heal.s.hp=2
 for(let i=0;i<120;i++){pilot(heal);heal.advance(1/60)}
 assert.equal(heal.s.hp,3);assert.equal(heal.s.ability,1)
 const finisher=run('duel',3,300).s
 assert.equal(finisher.counters,5);assert.equal(finisher.defeats,2)
 assert.equal(E.awards(a,profile()).crystals,E.awards(finisher,profile()).crystals)
})
test('trial finishes do not inflate daily completion or first-lap entries',()=>{
 const r=require('../scripts/metrics').summarize([{name:'run_end',trial:'rings',result:'finish'},{name:'stage',trial:'duel',area:3,lap:1}])
 assert.equal(r.completedDaily,0);assert.equal(r.trialWins,1);assert.deepEqual(r.stageEntries,[0,0,0])
})
