const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),{B,V,D}=E,pilot=require('./pilot')
const day='20261218',fresh=()=>B.load(null,day)
function play(g,hz=60){
 while(!g.s.choices&&!g.s.over){pilot(g);g.advance(1/hz)}
 return g.s
}
test('legacy migration, malformed saves, both unlock paths and per-runner point caps',()=>{
 const v=V.load(null,day),d=D.load(null,day)
 assert.equal(fresh().pet,0)
 const raw={pet:2,trees:[[3,3,3],[1,1,1],[4],[-1,9]],xp:[10000,NaN,'7'],wear:1}
 const p=B.load(raw,day,[0,90,300,0],v,d)
 assert.deepEqual(p.trees,[[1,0,0],[1,1,0],[3,0,0],[0,1,0],[0,0,0]])
 assert.equal(p.pet,0);assert.equal(p.wear,-1);assert.deepEqual(p.xp,[80,0,0])
 for(const i of [1,2]){
  const j=i*3-1
  assert.ok(!B.owns(v,d,i));v.marks[j]=1;assert.ok(B.owns(v,d,i));v.marks[j]=0
  d.best=i*2;assert.ok(B.owns(v,d,i))
 }
 assert.equal(B.load(raw,day,[],v,d).pet,2)
})
test('talents respect prerequisites, free subtree refunds and separate runners',()=>{
 const p=fresh()
 assert.ok(!B.learn(p,0,300,1,2))
 for(const n of [1,2,3])assert.ok(B.learn(p,0,300,1,n))
 assert.ok(!B.learn(p,0,300,0,1))
 assert.ok(B.learn(p,0,300,1,2))
 assert.ok(B.learn(p,0,300,2,1))
 assert.ok(B.learn(p,1,0,0,1));assert.equal(B.available(p,1,0),0)
 assert.deepEqual(p.trees.slice(0,2),[[0,1,1],[1,0,0]])
})
function unit(hero,pet,tree,gear=-1,xp=0){
 const p=fresh(),s={hero,shield:0,energy:0,magnet:0,hp:2,bonus:0,combo:0}
 p.trees[hero]=tree;p.pet=pet;p.xp[pet]=xp
 const a=B.attach(s,p,i=>i===gear,()=>{},n=>s.energy+=n)
 return {s,a,clear:(n,o={})=>{for(let i=0;i<n;i++)a.clear(o)}}
}
test('bunny first shield, repeat interval, frost synergy and one rescue per run',()=>{
 const {s,a,clear}=unit(0,0,[3,0,0],3,80)
 clear(4,{blown:true});assert.equal(s.manual,0)
 clear(4);assert.equal(s.shield,1);assert.equal(s.energy,12)
 clear(4);assert.equal(s.assists,1);clear(1);assert.equal(s.bonus,180)
 a.block();assert.equal(s.energy,54);assert.equal(s.magnet,3)
 s.hp=0;a.hurt();assert.equal(s.hp,1);s.hp=0;a.hurt();assert.equal(s.hp,0)
})
test('fox plus chip stacks with voltage, refund works during an actual ultimate',()=>{
 for(const [xp,gain] of [[0,18],[24,26],[80,34]]){
  const {s,clear}=unit(3,1,[0,3,0],2,xp)
  clear(1,{kind:'window'});clear(2);assert.equal(s.energy,22+gain);assert.equal(s.petTime,1)
 }
 const p=fresh();p.pet=1;p.trees[3]=[0,3,0]
 const g=E.create('c',33,()=>{},-1,{trial:'chapter',chapter:6,hero:3,training:300,bonds:p,suit:1})
 while(!g.s.assists&&!g.s.over){pilot(g);g.advance(1/60)}
 assert.ok(g.cast());assert.equal(g.s.energy,12)
 assert.equal(g.s.duration,4);assert.equal(g.s.petTime,0)
})
test('manta supports combo and ring routes, one miss is protected, active hero changes perk',()=>{
 for(const hero of [1,2,4]){
  const {a,s}=unit(hero,2,hero===2?[1,0,2]:[0,0,3],4,80)
  for(let i=1;i<=18;i++){s.elapsed=i;s.combo=i;a.star()}
  assert.equal(s.assists,3)
  assert.equal(s.bonus,3*(140+45)+(hero===4?180:0))
  if(hero===1)assert.equal(s.magnet,5)
  if(hero===2)assert.equal(s.hp,3)
  s.magnet=0;a.ring();assert.equal(s.magnet,2)
  a.miss();assert.equal(s.combo,hero===2?0:18);a.miss();assert.equal(s.combo,0)
 }
})
test('odd floors keep camp, each bag of three encounters covers all scenes, blocked purchases are atomic',()=>{
 for(let seed=0;seed<100;seed++){
  const ids=Array.from({length:30},(_,i)=>B.encounter(seed,(i+1)*2))
  for(let i=0;i<30;i+=3)assert.equal(new Set(ids.slice(i,i+3)).size,3)
  assert.ok(ids.every((x,i)=>!i||x!==ids[i-1]));assert.equal(B.encounter(seed,1),null)
 }
 const s={encounter:0,hp:1,energy:39,choices:[1,2,4]},before=JSON.stringify(s)
 assert.ok(!B.choose(s,0));assert.ok(!B.choose(s,1));assert.equal(JSON.stringify(s),before)
 assert.ok(B.choose(s,2));assert.ok(!B.choose(s,2));assert.equal(s.shield,1)
})
test('all nine event outcomes, failed contracts and no double checkpoint payout',()=>{
 for(let id=0;id<9;id++){
  const s={seed:2,encounter:Math.floor(id/3),hp:2,energy:40,casts:0,impacts:0,floorHits:0,stars:20,floorStars:0,events:0,treats:0,
   elite:false,floors:3,banked:2,rings:0,floorRings:0,score:0,earned:0}
  assert.ok(B.choose(s,id%3));assert.equal(s.hp,id===0?1:id===8?3:2)
  assert.equal(s.energy,id===1?0:id===5?100:id===8?65:40)
  const fail={...s,impacts:1,casts:1,stars:19};B.checkpoint(fail)
  if([3,4,7].includes(id))assert.equal(fail.eventDust,0)
  B.checkpoint(s);assert.equal(s.events,1);assert.equal(s.treats,id===6?12:0)
  assert.equal(s.eventDust,[5,3,0,5,3,0,0,4,0][id])
  const d=D.load(null,day)
  assert.equal(D.bank(d,s),2+s.eventDust);assert.equal(D.bank(d,s),0)
 }
})
test('28-day Beijing boundary resets goals but preserves equipped rewards and all XP',()=>{
 const p=fresh(),s={pet:0,stars:150,manual:35,assists:0,floors:0,events:0,defeats:0,treats:0,rings:0,bondXP:0,paidCounts:[]}
 B.settle(p,s,day);assert.equal(p.wardrobe[0],1);assert.equal(s.bond,2)
 s.assists=6;s.floors=5;B.settle(p,s,day);assert.equal(p.wardrobe[0],2)
 s.events=12;s.defeats=5;B.settle(p,s,day);assert.equal(p.wardrobe[0],3)
 p.wear=0
 const midnight=Date.parse('2027-01-10T16:00:00Z')
 assert.equal(B.cycle(E.daily(midnight-1)).left,1)
 const next=E.daily(midnight);B.settle(p,s,next)
 assert.equal(p.left,28);assert.equal(p.theme,1);assert.equal(B.completed(p),0)
 assert.equal(p.xp[0],35);assert.equal(p.wear,0);assert.equal(p.wardrobe[0],3)
 assert.equal(B.load(p,next).wear,0)
})
test('ranked daily, classic, dragon, practice and special trials do not inherit companion boosts',()=>{
 const p=fresh();p.pet=2;p.trees[0]=[0,0,3]
 for(const [mode,trial,practice] of [['d','',-1],['c','',-1],['c','dragon',-1],['c','rings',-1],['c','duel',-1],['c','',1]]){
  const g=E.create(mode,55,()=>{},practice,{trial,bonds:p})
  assert.equal(g.s.pet,undefined);assert.equal(B.settle(p,g.s,day),undefined)
 }
})
test('30/60/120 Hz, all three loadouts and 18 floors preserve event order, scores, XP and dust',()=>{
 for(let i=0;i<3;i++){
  const results=[30,60,120].map(hz=>{
   const p=fresh(),d=D.load(null,day),hero=[0,3,1][i],seq=[]
   p.pet=i;p.trees[hero][i]=3
   const g=E.create('c',123,()=>{},-1,{trial:'abyss',hero,suit:[2,1,3][i],training:300,bonds:p})
   for(let n=1;n<=18;n++){
    const s=play(g,hz);assert.equal(s.floors,n)
    D.bank(d,s);B.settle(p,s,day);seq.push(s.encounter)
    if(n<18)assert.ok(g.pick(2))
   }
   assert.ok(g.leave());assert.equal(B.settle(p,g.s,day).xp,0)
   assert.ok(g.s.assists>0);assert.equal(p.xp[i],80)
   return [g.s.score,d.dust,g.s.assists,seq]
  })
  assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2])
  console.log(B.pets[i][0],results[0].slice(0,3))
 }
})
test('manta cannot chain pulls during the five-second lockout',()=>{
 const {a,s}=unit(1,2,[0,0,3],4,80)
 for(const [combo,time] of [[6,1],[12,2],[18,5.9],[24,6]]){s.elapsed=time;s.combo=combo;a.star()}
 assert.equal(s.assists,2)
})
