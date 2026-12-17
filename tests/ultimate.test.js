const test=require('node:test'),assert=require('node:assert/strict')
const E=require('../game/engine'),A=require('../game/art'),mount=require('../game/play'),pilot=require('./pilot')
function run(g,to,move=()=>{},hz=60){
 while(!g.s.over&&g.s.elapsed<to-1e-7){move(g);g.advance(1/hz)}
}
const duel=(hero,training=0)=>E.create('c',104,()=>{},-1,{trial:'duel',hero,training})
test('players earn a cast, cannot fire twice, and daily and rings stay neutral',()=>{
 for(const g of [E.create('d',2),E.create('c',3,()=>{},-1,{trial:'rings'})]){
  run(g,8,pilot);assert.equal(g.s.energy,0);assert.equal(g.cast(),false)
 }
 const g=E.create('c',3)
 assert.equal(g.cast(),false);run(g,6,pilot)
 assert.equal(g.cast(),true);assert.equal(g.s.energy,0);assert.equal(g.cast(),false)
 run(g,10,pilot);assert.equal(g.s.active,0);assert.equal(g.s.casts,1)
})
test('wind breaks attacks and counters them, tide heals and protects without a free counter',()=>{
 const g=duel(0,300);assert.ok(g.cast());run(g,4)
 assert.equal(g.s.hp,3);assert.equal(g.s.counters,2)
 for(const [i,xp] of E.ranks.entries()){
  const tide=duel(2,xp);tide.s.hp=1;assert.ok(tide.cast())
  run(tide,2.4);assert.equal(tide.s.hp,Math.min(3,i+2));assert.equal(tide.s.counters,0)
  assert.equal(duel(0,xp).s.duration,[2.6,3.3,4][i])
 }
})
test('each music rank multiplies collected stars, not distance, and fire can finish a boss only once',()=>{
 for(const [i,xp] of E.ranks.entries()){
  const music=E.create('c',1,()=>{},0,{hero:1,training:xp});music.cast();run(music,1.1)
  assert.equal(music.s.stars,3);assert.equal(music.s.bonus,30*(i+3))
  const fire=duel(3,xp);fire.cast();assert.equal(fire.s.boss.hp,2-i)
  if(i===2){
   assert.equal(fire.s.defeats,1);assert.equal(fire.s.disarmed,5)
   run(fire,10,pilot);assert.equal(fire.s.defeats,1)
  }
 }
})
function secret(hero,training,seed,limit=3,hz=60){
 const g=E.create('c',seed,()=>{},-1,{hero,training,trial:'secret'})
 run(g,19,g=>{
  pilot(g)
  if(g.s.casts<limit&&g.s.elapsed>=3.4+6*g.s.casts)g.cast()
 },hz)
 return g.s
}
test('all secret routes work at every skill rank at 30, 60 and 120 Hz',()=>{
 for(let hero=0;hero<E.heroes.length;hero++)for(const xp of E.ranks)for(const seed of [1,890,1922])for(const hz of [30,60,120]){
  const s=secret(hero,xp,seed,3,hz)
  assert.equal(s.seals,3);assert.equal(s.won,true);assert.equal(s.hp,3)
 }
})
test('one seal fails, two win, and only the first clear grants 18 extra crystals',()=>{
 const p={xp:0,medals:0,crystals:0,training:[0,0,0,0],wins:2,runs:0,records:{duel:1}}
 const a=secret(0,0,1,1),b=secret(0,0,1,2)
 assert.equal(a.won,false);assert.equal(E.awards(a,p).first,0);assert.equal(p.wins,2)
 assert.equal(b.won,true);assert.equal(E.awards(b,p).first,18);assert.equal(p.wins,6)
 assert.equal(E.awards(b,p).first,0);assert.equal(p.records.secret,b.score)
})
function client(data){
 const noop=()=>{},c=new Proxy({canvas:{},createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})
 const g=mount({native:true,c,bay:{},load:()=>data,save:()=>assert.fail('unexpected save'),state:noop,event:noop,ready:noop,clearHash:noop,say:noop,audio:noop,vibrate:noop},E,A)
 g.resize(390,844,2);g.frame(10);return g
}
test('only a duel win opens the portal, including old player saves',()=>{
 const g=client({v:1,wins:1});g.action('arena');g.action('secret')
 assert.equal(g.inspect().phase,'arena')
 const u=client({v:1,wins:2});u.action('arena');u.action('secret');u.frame(44)
 assert.equal(u.inspect().run.trial,'secret')
})
test('guest touches preview locked heroes and freeze a cast on pause without changing the save',()=>{
 const g=client({v:1,hero:0,crystals:0});g.action('crew');g.frame(24)
 g.action(g.hit(68,598));g.frame(40);assert.equal(g.inspect().run.hero,3)
 assert.equal(g.hit(73,807),'cast');g.action('cast');g.frame(140);g.action('pause')
 const active=g.inspect().run.active;assert.ok(active>0);g.frame(3000);assert.equal(g.inspect().run.active,active)
 g.action('play');for(let i=1;i<=150;i++)g.frame(3000+i*100)
 assert.equal(g.inspect().phase,'end');assert.equal(g.inspect().stats.hero,0)
 g.action('home');g.action('play');assert.equal(g.inspect().run.hero,0)
})
