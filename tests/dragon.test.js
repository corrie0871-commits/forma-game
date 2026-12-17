const assert=require('node:assert/strict'),test=require('node:test')
const E=require('../game/engine'),pilot=require('./pilot')
const play=(seed=401,hero=0,training=0,emit)=>E.create('c',seed,emit,-1,{trial:'dragon',hero,training})
function choose(g,j){
 const slot=g.s.choices.findIndex(id=>Math.floor(id/4)===j)
 assert.equal(g.pick(slot),true)
}
function run(g,t,path=[0,0,0],hz=30,cast=false){
 const s=g.s
 while(!s.over&&s.elapsed<t-1e-6){
  if(s.choices)choose(g,path[s.picks.length])
  if(cast&&s.boss&&!s.boss.armor&&s.boss.hp>(s.boss.phase===1?5:0))g.cast()
  pilot(g);g.advance(1/hz)
 }
 return s
}
test('seeded offers have one of each family and no card repeats across rounds',()=>{
 const seen=new Set(),deals=new Set()
 for(let i=0;i<80;i++){
  const seed=i*375791+41,rows=E.deck(seed)
  assert.deepEqual(rows,E.deck(seed));assert.equal(new Set(rows.flat()).size,9)
  for(const row of rows)assert.deepEqual(row.map(id=>Math.floor(id/4)).sort(),[0,1,2])
  for(const id of rows.flat())seen.add(id)
  deals.add(rows.flat().join(','))
 }
 assert.equal(seen.size,12);assert.ok(deals.size>70)
})
test('draft freezes time, inputs and energy. Duplicate and invalid selections have no effect',()=>{
 const g=play()
 for(const at of [0,9,18]){
  run(g,at)
  assert.ok(g.s.choices)
  assert.ok(!g.cast()&&!g.jump()&&!g.slide()&&!g.pick(-1)&&!g.pick(3)&&!g.pick(.5))
  const before=JSON.stringify(g.s)
  for(let j=0;j<40;j++)g.advance(.1)
  assert.equal(JSON.stringify(g.s),before);choose(g,1);assert.ok(!g.pick(1))
 }
 assert.ok(g.s.evolved&&g.s.overdrive);assert.equal(g.s.energy,100)
})
test('all 27 family paths can win for all runners and each level without firing the ultimate',()=>{
 for(let i=0;i<27;i++)for(let hero=0;hero<E.heroes.length;hero++)for(const xp of E.ranks){
  const path=[i%3,Math.floor(i/3)%3,Math.floor(i/9)],g=play(3331+i*762831,hero,xp)
  const s=run(g,38,path,[30,60,120][i%3])
  assert.ok(s.won);assert.equal(s.hp,3);assert.equal(s.defeats,1)
  assert.equal(s.evolved,new Set(path).size<3);assert.equal(s.rainbow,!s.evolved)
  assert.equal(s.overdrive,new Set(path).size===1)
  assert.equal(s.duration,E.moves[hero].duration[s.tier-1]+Number(s.overdrive)+Number(s.picks.includes(2)))
 }
})
test('every runner must break both sets of armor by hand. A premature fire cast cannot pierce it',()=>{
 for(let i=0;i<4;i++){
  const breaks=[],g=play(3,i,300,(k,d)=>{if(k==='armor')breaks.push(d)})
  run(g,18.1);assert.equal(g.s.boss.armor,2);assert.ok(g.cast())
  assert.equal(g.s.boss.hp,10)
  run(g,27);assert.equal(g.s.boss.hp,5)
  run(g,28.1);assert.equal(g.s.boss.armor,2)
  run(g,38);assert.deepEqual(breaks,[1,2]);assert.ok(g.s.won)
 }
})
test('evolutions change real casts and rainbow grants a shield and score multiplier',()=>{
 const wind=play()
 run(wind,18.2);assert.ok(wind.cast());assert.equal(wind.s.energy,35)
 const fire=play(71,3,300);run(fire,21.6);assert.equal(fire.s.boss.hp,8);fire.cast()
 assert.equal(fire.s.boss.hp,5)
 const tide=play(71,2);run(tide,21.6);tide.cast()
 for(let i=0;i<15;i++)tide.advance(.1)
 assert.equal(tide.s.hp,3);assert.ok(tide.s.boss.hp<8)
 const music=play(71,1);run(music,21.6);music.cast();run(music,24.3)
 assert.ok(music.s.song>=5);assert.ok(music.s.boss.hp<=5)
 const rainbow=play();run(rainbow,18.2,[0,1,2])
 assert.equal(rainbow.s.shield,1)
 assert.equal(rainbow.s.score,Math.floor((Math.floor(rainbow.s.dist/10)+rainbow.s.bonus)*1.25))
 assert.equal(play().s.picks.length,0)
})
test('streak only follows completed expeditions, defeat resets the chain, earned outfits persist',()=>{
 const p={xp:0,runs:0,crystals:0,records:{},wins:7,training:[0,0,0,0],medals:0}
 const win=run(play(),38),fail=play()
 choose(fail,0)
 while(!fail.s.over){if(fail.s.choices)choose(fail,0);fail.advance(.1)}
 assert.equal(fail.s.won,false)
 assert.equal(E.awards(win,p).first,24);assert.equal(p.wins,15)
 E.awards({...win,trial:'duel'},p);assert.equal(p.streak,1)
 assert.equal(E.awards(win,p).outfit,'星纱');assert.ok(!E.owns(p,7))
 assert.equal(E.awards(win,p).outfit,'龙焰');assert.equal(p.streak,3)
 E.awards(fail.s,p);assert.equal(p.streak,0);assert.equal(p.bestStreak,3)
 assert.ok(E.owns(p,6)&&E.owns(p,7));assert.equal(E.awards(win,p).first,0)
 assert.equal(E.awards(win,p).outfit,'')
})
test('dragon balance sample uses the same course, deck family and cast rule across heroes',()=>{
 for(let hero=0;hero<E.heroes.length;hero++){
  let wins=0,seconds=0,score=0
  for(let i=0;i<60;i++){
   const s=run(play(123771*i+77,hero,300),38,Array(3).fill(i%3),30,true)
   wins+=Number(s.won);seconds+=s.victory.at;score+=s.score
  }
  assert.equal(wins,60)
  console.log(E.heroes[hero].name,'defeat seconds',(seconds/60).toFixed(2),'mean score',Math.round(score/60))
 }
})
test('moon evolution attracts stars and doubles a counter only after manual armor break',()=>{
 const g=play(401,4,300)
 run(g,18.2,[1,1,1]);assert.equal(g.s.evolved,true)
 assert.ok(g.cast());assert.ok(g.s.magnet>0)
 run(g,20.3);assert.equal(g.s.boss.armor,1);assert.equal(g.s.boss.hp,9)
 run(g,21.7);assert.equal(g.s.boss.armor,0);assert.equal(g.s.boss.hp,8)
 run(g,23.1);assert.equal(g.s.boss.hp,6)
})
