const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),pilot=require('./pilot')
const {X,B,N,D}=E,day='20261218'
function setup(pet=0,up=false){
 const bonds=B.load(null,day),depth=D.load(null,day)
 bonds.pet=pet
 if(up)bonds.xp[pet]=80
 const nova=N.load(up?{active:pet,book:[{mask:1},{mask:1},{mask:1}]}:null,bonds)
 const eclipse=X.load(up?{awake:7,ranks:[3,3,3]}:null,bonds,nova)
 return {bonds,depth,nova,eclipse}
}
function game(trial,opt=setup(),seed=17,emit=()=>{}){
 return E.create('c',seed,emit,-1,{trial,...opt})
}
function run(g,hz=30,control=pilot){
 for(let i=0;i<62*hz&&!g.s.over&&!g.s.choices;i++){control(g);g.advance(1/hz)}
 assert.ok(g.s.over||g.s.choices)
 return g.s
}
test('legacy profile needs earned XP and an owned legend, upgrades spend exactly once and preserve affixes',()=>{
 const {eclipse:m,bonds:p,nova:z,depth:d}=setup()
 assert.equal(X.awaken(m,p,0),false)
 p.xp[0]=80;assert.ok(X.awaken(m,p,0));assert.ok(!X.awaken(m,p,0))
 d.dust=32;assert.ok(!X.temper(m,z,d,0));z.book[0]={mask:15,chosen:2}
 assert.ok(X.temper(m,z,d,0));assert.ok(X.temper(m,z,d,0));assert.ok(!X.temper(m,z,d,0))
 assert.equal(d.dust,17);d.dust++
 assert.ok(X.temper(m,z,d,0));assert.ok(!X.temper(m,z,d,0))
 assert.equal(d.dust,0);assert.deepEqual(z.book[0],{mask:15,chosen:2})
 assert.deepEqual(X.load({awake:7,ranks:[7,3,3],wins:-1,ghost:{}},p,z),m)
})
test('evolved assist, legendary scaling, resonance and mismatch all have distinct effects',()=>{
 for(let pet=0;pet<3;pet++){
  const opt=setup(pet,true),s=game('eclipse',opt).s
  assert.equal(s.resonance,true)
  let energy=0
  const h=X.attach(s,opt.eclipse,n=>energy+=n)
  s.fused=true;s.active=1;s.hp=1;s.combo=10
  h.assist();h.fusion();h.block();h.star()
  if(!pet){assert.equal(s.inv,1.4);assert.equal(s.hp,2);assert.equal(energy,24)}
  if(pet===1){assert.equal(s.petTime,.5);assert.equal(energy,18)}
  if(pet===2){assert.equal(s.bonus,138);assert.equal(s.magnet,1.5)}
  opt.eclipse.ranks[pet]=1;assert.ok(!game('chapter',{...opt,chapter:0}).s.resonance)
  opt.nova.active=(pet+1)%3;assert.ok(!game('abyss',opt).s.resonance)
  for(const trial of ['','dragon','ghost','duel'])assert.equal(game(trial,opt).s.awake,undefined)
 }
})
test('three locked phases survive burst damage across all 15 pairings and all eight patterns',()=>{
 const seen=new Set()
 for(let seed=1;seed<=50000&&seen.size<8;seed+=137){
  const pattern=game('eclipse',setup(),seed).s.items.filter(o=>o.at).map(o=>o.band||o.kind).join()
  if(seen.has(pattern))continue
  seen.add(pattern)
  for(let hero=0;hero<5;hero++)for(let pet=0;pet<3;pet++){
   const changes=[]
   const g=game('eclipse',{...setup(pet,true),hero,training:300},seed,t=>{
    if(t==='transform')changes.push(g.s.boss.hp)
   })
   const s=run(g,30,g=>{pilot(g);if(g.s.link===4&&!g.s.boss.armor)g.cast()})
   assert.deepEqual(changes,[11,6]);assert.equal(s.defeats,1);assert.ok(s.won);assert.equal(s.impacts,0)
  }
 }
 assert.equal(seen.size,8)
})
test('ignoring both seal rings cannot be bypassed even with maxed equipment',()=>{
 const g=game('eclipse',{...setup(1,true),hero:3,training:300})
 const s=run(g,60,g=>{if(g.s.boss?.phase!==2||g.s.time>14.15)pilot(g);if(!g.s.boss.armor)g.cast()})
 assert.equal(s.won,false);assert.equal(s.boss.hp,11);assert.ok(s.boss.sealed);assert.equal(s.boss.phase,2);assert.ok(s.time<15)
})
test('unupgraded clear, first, repeat, flawless and duplicate settlement',()=>{
 const {eclipse:m,depth:d}=setup()
 for(const prize of [14,5]){
  const s=run(game('eclipse'))
  assert.ok(s.won);assert.equal(X.finish(m,s,d),prize);assert.equal(X.finish(m,s,d),0)
 }
 const lost=run(game('eclipse'),30,()=>{})
 assert.ok(!lost.won);assert.equal(X.finish(m,lost,d),0)
 assert.equal(m.wins,2);assert.equal(d.dust,19)
})
test('each risky floor pays only when cleared, has a safe option and expires before the next encounter',()=>{
 for(let id=0;id<4;id++){
  const opt=setup(),g=game('abyss',opt,id+4),s=run(g)
  D.bank(opt.depth,s)
  assert.equal(s.offers[0],id);assert.equal(new Set(s.offers).size,3);assert.equal(s.offers[2],4)
  assert.ok(!g.pick(3));assert.ok(g.pick(0));assert.equal(s.omen,id)
  if(id===0){assert.ok(!g.cast());g.advance(.1);assert.ok(s.magnet>0)}
  if(id===1){assert.equal(s.energy,100);assert.equal(s.shield,0)}
  if(id===3)assert.equal(s.shield,1)
  run(g);assert.equal(s.floors,2)
  assert.equal(s.omen,null);assert.equal(s.omenDust,X.omens[id][2])
  assert.equal(D.bank(opt.depth,s),2+X.omens[id][2]);assert.equal(D.bank(opt.depth,s),0)
  g.pick(2);run(g);assert.equal(s.omenDust,0)
 }
})
test('fast rhythm tightens beat spacing, keeps a landing gap, no route RNG drift',()=>{
 for(let n=2;n<24;n+=4){
  const a=D.floor(n,()=>.13),b=D.floor(n,()=>.13,true)
  assert.deepEqual(a.beats.map(x=>x[1]),b.beats.slice(0,a.beats.length).map(x=>x[1]))
  if(n>=10){assert.equal(b.beats.length,a.beats.length+1);assert.equal(b.beats.at(-1)[1],'W')}
  else assert.ok(b.duration<a.duration)
  for(let i=1;i<b.beats.length;i++)assert.ok(b.beats[i][0]-b.beats[i-1][0]>=1.0199)
 }
})
test('fixed 60 s track, aligned scoring, bounded replay and poorer retries cannot replace PB',()=>{
 const opt=setup(1,true),m=opt.eclipse
 const s=run(game('ghost',opt,144))
 assert.equal(s.seed,X.track);assert.equal(s.skills,false);assert.ok(s.won)
 assert.ok(X.record(m,s));assert.equal(m.ghost.frames.length,1202)
 assert.ok(JSON.stringify(m.ghost).length<8000)
 const same=game('ghost',setup(),9824)
 run(same,30,g=>{if(g.s.time)assert.equal(X.difference(m.ghost,g.s.replay),0);pilot(g)})
 assert.deepEqual(same.s.replay,m.ghost)
 assert.ok(!X.record(m,same.s))
 const worse=run(game('ghost'),30,()=>{})
 assert.ok(!X.record(m,worse))
 assert.ok(X.pose(worse.replay,60).done)
 assert.equal(X.pose(worse.replay,60).score,worse.score)
 assert.equal(X.load({...m,ghost:{...m.ghost,frames:[0,0]}},opt.bonds,opt.nova).ghost,null)
 assert.deepEqual(X.load(JSON.parse(JSON.stringify(m)),opt.bonds,opt.nova).ghost,m.ghost)
})
test('telemetry separates first ghost runs, improvements and successive phases',()=>{
 const r=require('../scripts/metrics').summarize([{name:'ghost_finish',oldBest:0,improved:true},{name:'ghost_finish',oldBest:42,improved:true},
  {name:'run_start',trial:'eclipse'},{name:'phoenix_phase',trial:'eclipse',phase:2},{name:'abyss_omen',id:4}])
 assert.equal(r.ghostEnds,2);assert.equal(r.ghostImprovements,1);assert.deepEqual(r.phoenixStages,[1,1,0]);assert.deepEqual(r.omens,[0,0,0,0,1])
})
