const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),{V,D}=E,pilot=require('./pilot')
const day='20261218',profile=()=>D.load(null,day)
const play=(trial,opts={},emit=()=>{})=>E.create('c',opts.seed||1,emit,-1,{trial,day,...opts})
function run(g,hz=30,limit=30){
 const s=g.s
 while(!s.over&&!s.choices&&s.elapsed<limit){pilot(g);g.advance(1/hz)}
 return s
}
test('two independent branches converge only after the campaign and both islands',()=>{
 const d=profile(),v=V.load({marks:[3,2,1]},day)
 assert.ok(!D.unlocked(v,d,0));v.marks[2]++;assert.ok(D.unlocked(v,d,0))
 v.marks.fill(2);assert.ok(D.unlocked(v,d,1));assert.ok(!D.unlocked(v,d,2))
 for(const i of [1,0,2]){
   assert.ok(D.unlocked(v,d,i))
   const s=run(play('rift',{route:i}))
   assert.ok(s.won);assert.equal(D.settle(d,s,day).dust,4+2*i)
   assert.equal(D.settle(d,s,day).dust,1)
   assert.equal(D.settle(d,{...s,won:false},day).dust,0)
   if(i===1)assert.ok(!D.unlocked(v,d,2))
 }
 assert.equal(d.islands,7);assert.equal(d.dust,21)
})
test('all five recipes require both relics and dust, equip for free, and preserve originals',()=>{
 const d=profile(),v=V.load({marks:Array(12).fill(3),claims:6,gear:1},day)
 const snapshot=JSON.stringify(v)
 for(const [i,s] of D.sets.entries()){
   d.dust=s[3]-1;assert.ok(!D.forge(d,v,V,i));d.dust++
   assert.ok(!D.forge(d,V.load(null,day),V,i))
   assert.ok(D.forge(d,v,V,i));assert.equal(d.dust,0);assert.equal(d.suit,i)
   assert.ok(D.forge(d,v,V,i));assert.equal(d.suit,-1);assert.ok(D.forge(d,v,V,i))
   d.best=5;d.dust=20;assert.ok(!D.shine(d,i));d.best=6;assert.ok(D.shine(d,i))
   d.dust=20;assert.ok(!D.shine(d,i));assert.equal(d.dust,20)
 }
 assert.equal(JSON.stringify(v),snapshot);assert.deepEqual(D.load(d,day),d)
 assert.equal(D.load({suit:0,made:0,dust:-50,glow:31},day).suit,-1)
})
test('suits affect actual energy, healing, shield, score, magnet and cast duration',()=>{
 const stage=(suit,chapter)=>play('chapter',{suit,chapter})
 const tide=stage(0,3);assert.equal(tide.s.energy,80)
 while(tide.s.time<2.2)tide.advance(1/30)
 assert.equal(tide.s.hp,2);assert.equal(run(tide).hp,3)
 const storm=stage(1,6);run(storm,30,5.3);assert.equal(storm.s.extraTime,1)
 assert.ok(storm.cast());assert.equal(storm.s.duration,3.6);assert.equal(storm.s.extraTime,0)
 const ice=stage(2,8);assert.equal(ice.s.shield,1)
 while(ice.s.time<2.2)ice.advance(1/30)
 assert.equal(ice.s.shield,0);assert.equal(run(ice).shield,1)
 const plain=run(play('chapter',{gear:4,chapter:0})),flame=run(stage(3,0))
 assert.equal(flame.score-plain.score,Math.floor(flame.stars/10)*180)
 const moon=stage(4,0);run(moon,60,5.2);assert.ok(moon.cast());assert.equal(moon.s.magnet,3);assert.equal(moon.s.duration,3.6)
 for(const trial of ['dragon','secret','rings','duel','']){
   const s=E.create('d',5,()=>{},-1,{trial,suit:4,gear:3}).s
   assert.equal(s.suit,-1);assert.equal(s.shield,0)
 }
})
test('24 weekly schedules × 5 heroes can win without casting and cannot skip armor',()=>{
 const rows=new Set()
 for(let i=0;i<24;i++){
   const date=E.daily(Date.parse('2026-12-14T00:00:00Z')+i*7*86400000)
   const w=D.week(date);rows.add(w.type+D.weeklyRow(w,0)+D.weeklyRow(w,1))
   for(let hero=0;hero<5;hero++){
    const stages=[]
    const g=play('weekly',{day:date,hero},type=>{if(type==='armor')stages.push(g.s.boss.phase)})
    const s=run(g,[30,60,120][i%3])
    assert.ok(s.won);assert.equal(s.impacts,0);assert.deepEqual(stages,[1,2])
   }
 }
 assert.equal(rows.size,24)
})
test('weekly rewards pay each milestone once and do not leak across Beijing Monday',()=>{
 const d=profile(),s=run(play('weekly'))
 assert.equal(D.settle(d,{...s,boss:{hp:6},won:false},day).dust,2)
 assert.equal(D.settle(d,{...s,impacts:1},day).dust,6)
 assert.equal(D.settle(d,s,day).dust,3)
 assert.equal(D.settle(d,s,day).dust,0);assert.equal(d.crowns,1)
 const ms=Date.parse('2026-12-20T16:00:00Z')
 assert.equal(D.week(E.daily(ms-1)).id,s.week.id)
 assert.equal(D.settle(d,s,E.daily(ms)).dust,0)
 assert.equal(d.paid,0);assert.equal(d.weekBest,0);assert.equal(d.dust,11)
 const next=run(play('weekly',{day:E.daily(ms)}))
 assert.equal(D.settle(d,next,E.daily(ms)).dust,11);assert.equal(d.crowns,2)
})
test('abyss pauses safely, saves each floor once, and allows deliberate exit',()=>{
 const d=profile(),g=play('abyss',{},type=>{if(type==='floor')D.bank(d,g.s)})
 const s=run(g);assert.equal(s.floors,1);assert.equal(d.dust,2);assert.equal(D.bank(d,s),0)
 const before=JSON.stringify(s);g.advance(.1);assert.ok(!g.cast()&&!g.slide()&&!g.jump()&&!g.pick(3))
 assert.equal(JSON.stringify(s),before);assert.ok(g.pick(2));assert.ok(!g.pick(1));assert.ok(!g.leave())
 run(g,30,40);assert.equal(s.floors,2);assert.equal(d.dust,s.boon===4?6:5)
 assert.ok(g.leave());assert.ok(s.won);assert.ok(!g.leave());assert.equal(D.settle(d,s,day).dust,0)
})
test('an abyss defeat preserves banked dust, without awarding the unfinished floor',()=>{
 const d=profile(),g=play('abyss',{},type=>{if(type==='floor')D.bank(d,g.s)})
 run(g);g.pick(2)
 while(!g.s.over&&!g.s.choices)g.advance(1/30)
 assert.equal(g.s.hp,0);assert.equal(d.best,1);assert.equal(d.dust,2)
 assert.equal(D.settle(d,g.s,day).dust,0)
})
test('60 floors at 30, 60 and 120 Hz have bounded objects, matching results and solvable elite rings',()=>{
 const rows=[]
 for(const hz of [30,60,120]){
   const d=profile(),g=play('abyss',{seed:321},type=>{if(type==='floor')D.bank(d,g.s)})
   for(let n=1;n<=60;n++){
     const s=run(g,hz,1000)
     assert.equal(s.floors,n);assert.equal(s.impacts,0);assert.ok(s.items.length<20)
     assert.equal(s.rings,Math.floor(n/3)*2)
     if(n<60){assert.ok(g.pick(n%3));assert.ok(s.items.length<65)}
   }
   rows.push([d.best,d.dust,d.score,g.s.rings]);assert.ok(g.leave())
 }
 assert.deepEqual(rows[1],rows[0]);assert.deepEqual(rows[2],rows[0])
})
