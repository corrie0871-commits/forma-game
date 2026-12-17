const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),V=E.V,pilot=require('./pilot')
const day='20261217'
const create=(chapter,hero=0,gear=-1)=>E.create('c',17,()=>{},-1,{trial:'chapter',chapter,hero,gear})
function finish(g,hz=60,offset=0){
 while(!g.s.over&&g.s.elapsed<25){pilot(g,offset);g.advance(1/hz)}
 return g.s
}
test('12 courses × 5 runners × 7 loadouts can be perfected without a cast',()=>{
 let n=0
 for(let hero=0;hero<5;hero++)for(let gear=-1;gear<6;gear++){
   const v=V.load(null,day)
   for(let i=0;i<12;i++){
     const s=finish(create(i,hero,gear),[30,60,120][n++%3])
     const r=V.settle(v,s,day)
     assert.equal(r.mark,3,[hero,gear,i].join('/'))
     assert.equal(r.bonus,7)
     if(i===9)assert.deepEqual(r.newRelics,[3,4])
     assert.equal(r.newMoon,i===11)
   }
   assert.equal(V.gearCount(v),5)
   assert.equal(V.stars(v),36)
 }
 assert.equal(n,420)
})
test('beginner route tolerates early and late actions and an idle player cannot win',()=>{
 for(let i=0;i<12;i++){
   for(const offset of [-.05,.05])assert.ok(finish(create(i),30,offset).won,i+' at '+offset)
   const g=create(i)
   while(!g.s.over)g.advance(1/30)
   assert.equal(g.s.won,false)
 }
})
test('first clear and better marks pay only once, losing keeps best and missing goal pays no star',()=>{
 const v=V.load(null,day),s=finish(create(0))
 const settle=patch=>V.settle(v,{...s,...patch},day)
 assert.equal(settle({won:false}).bonus,0)
 assert.equal(settle({impacts:1,stars:9}).bonus,5)
 assert.equal(settle({}).bonus,2)
 assert.equal(settle({}).bonus,0)
 assert.equal(settle({impacts:1}).bonus,0)
 assert.equal(v.marks[0],3)
})
test('moon requires both thresholds and can unlock from a replay',()=>{
 const a=V.load({marks:Array(11).fill(3)},day)
 assert.equal(V.moon(a),false)
 const v=V.load({marks:[1,...Array(11).fill(2)]},day)
 assert.equal(V.moon(v),false)
 const r=V.settle(v,{...finish(create(0)),impacts:1},day)
 assert.equal(V.stars(v),24);assert.ok(r.newMoon)
 assert.equal(V.settle(v,finish(create(0)),day).newMoon,false)
})
test('Beijing daily reset, expiry, no double claim, nonconsecutive six claims and no practice',()=>{
 const midnight=Date.parse('2026-12-17T16:00:00Z')
 assert.equal(E.daily(midnight-1),day);assert.equal(E.daily(midnight),'20261218')
 let a=V.load(null,day)
 function full(date){
  const s={trial:'duel',won:true,stars:50,cleared:12,score:8888,slides:5,casts:3,rings:10,precise:5,defeats:2,rushes:5}
  V.settle(a,{...s,practice:true},date);assert.deepEqual(a.progress,[0,0,0])
  V.settle(a,s,date);V.settle(a,s,date)
 }
 full(day);assert.equal(V.claim(a,0,'20261218'),0)
 for(const date of ['20261218','20261222']){
   full(date)
   for(let i=0;i<3;i++){
     assert.equal(V.claim(a,i,date),4+2*i)
     a=V.load(JSON.parse(JSON.stringify(a)),date)
     assert.equal(V.claim(a,i,date),0)
   }
   assert.equal(V.owns(a,5),date==='20261222')
   V.reset(a,String(+date+1))
 }
 assert.equal(a.claims,6);assert.equal(a.paid,0)
})
test('every daily task has a reachable route for new and returning players',()=>{
 const keys=new Set()
 for(let i=1;i<=31;i++){
   const date='202612'+String(i).padStart(2,'0')
   const tasks=V.quests(date)
   assert.equal(new Set(tasks.map(q=>q.key)).size,3)
   for(const q of tasks)keys.add(q.key)
 }
 assert.equal(keys.size,10)
 for(const key of keys)for(const n of [0,12]){
   const target=V.route(V.load({marks:Array(n).fill(2)},day),key)
   if(target.trial==='chapter')assert.ok(target.chapter<=n)
   const g=E.create('c',1,()=>{},-1,target)
   if(key==='casts')g.cast()
   const s=finish(g)
   assert.ok(key==='wins'?s.won:s[key]>0,key)
 }
})
test('equipment is restricted to adventure and has observable effects',()=>{
 for(const trial of ['','duel','rings','dragon','secret']){
   const s=E.create('d',17,()=>{},-1,{trial,gear:3,hero:4}).s
   assert.equal(s.gear,-1);assert.equal(s.shield,0)
   if(!trial)assert.equal(s.skills,false)
 }
 assert.equal(create(0,0,0).s.energy,80)
 const bell=create(3,0,1);bell.slide();assert.equal(bell.s.magnet,1.5)
 const chip=create(6,0,2)
 while(!chip.s.precise&&chip.s.elapsed<3){pilot(chip);chip.advance(1/60)}
 assert.equal(chip.s.energy,100)
 const plain=create(6);while(plain.s.elapsed<chip.s.elapsed){pilot(plain);plain.advance(1/60)}
 assert.ok(plain.s.energy<chip.s.energy)
 assert.equal(create(0,0,3).s.shield,1)
 assert.ok(finish(create(0,0,4)).score>finish(create(0)).score)
 assert.equal(create(0,4,5).s.duration,4)
 assert.ok(finish(create(0,4)).ability>0)
})
