// Persistent discoveries and session-only treasure never share a currency.
;(function(root){
const branches=[
 [['云翼','助阵无敌 1.4 秒'],['回风','助阵回 22 能量，破盾得 140 分']],
 [['烁雷','助阵为下次大招加 0.5 秒'],['霆击','助阵后下次反击 +1 伤害，越障加 70 分']],
 [['月冕','助阵吸星延长 1.5 秒'],['潮汐','助阵回 15 能量，每两次助阵得盾']]
]
const uniques=[
 ['棱镜鳞','深渊变异首领','每次穿环回 18 能量'],
 ['星鲸核','每周星鲸','首次失去生命后获得护盾'],
 ['日冕羽','终极蚀日凰','每次手动破完护甲，立刻回 35 能量']
]
const treasures=[
 ['引潮石','穿环后吸星 4 秒',2],
 ['烬火芯','手动越障回 6 能量',3],
 ['月光匣','每手动越过 9 障回复 1 心',4],
 ['星砂秤','无碰撞过层再得 2 星砂',4],
 ['冰晶露','立即回 1 心，满心则得盾',2],
 ['电容瓶','立即充满大招能量',2]
]
const skies=[
 ['晴空','手动越障 +30 分','#ffbb70'],
 ['阵雨','滑铲缩短至 0.54 秒，过红门 +100 分','#79caff'],
 ['逆风','越障回能减半，手动越障 +75 分','#9fe4cc'],
 ['流雪','穿环判定收窄，穿环 +150 分','#ccd7ff']
]
const marks=[10,24,40,60]
const names=['海湾','樱谷','港湾','雪境']
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0
function segments(g){
 let prior=0
 return marks.map(t=>{
  if(!g||g.ticks<t*120)return 0
  const end=g.frames[t*20+1],value=end-prior
  prior=end;return value
 })
}
function load(raw,m){
 const mask=safe(raw?.mask)&7,slot=raw?.slot
 const old=segments(m.ghost)
 return {mask,slot:Number.isInteger(slot)&&uniques[slot]&&mask&(1<<slot)?slot:-1,
  paths:branches.map((_,i)=>raw?.paths?.[i]===1&&(m.awake&(1<<i))?1:0),
  bests:old.map((n,i)=>Math.max(n,raw?.track===731115?safe(raw.bests?.[i]):0)),
  track:731115,visits:Array.from({length:12},(_,i)=>safe(raw?.visits?.[i])%12)}
}
function improve(r,g){
 const before=r.bests.slice(),scores=segments(g)
 r.bests=scores.map((n,i)=>Math.max(n,before[i]))
 return {before,scores,improved:scores.map((n,i)=>n>before[i])}
}
function path(r,m,i,j){
 if(!Number.isInteger(i)||!branches[i]||!(m.awake&(1<<i))||![0,1].includes(j))return false
 r.paths[i]=j;return true
}
function equip(r,i){
 if(!Number.isInteger(i)||!uniques[i]||!(r.mask&(1<<i)))return false
 r.slot=r.slot===i?-1:i;return true
}
function drop(r,s){
 const i=s.trial==='abyss'&&s.floors&&s.floors%3===0&&s.boss?.id===4&&!s.boss.hp&&s.banked===s.floors?0:
    s.won&&s.trial==='weekly'?1:s.won&&s.trial==='eclipse'?2:-1
 if(i<0||r.mask&(1<<i))return
 r.mask|=1<<i
 if(r.slot<0)r.slot=i
 s.unique=i;return uniques[i][0]
}
// The forecast is fixed at the start. Training chapters do not introduce an
// unfamiliar timing window until the relevant obstacle is on the route.
function forecast(i,visit){
 const pool=i===0?[0,2]:[2,4,7,9].includes(i)?[0,3,2]:i>=3?[0,1,2]:[0,2]
 const n=(i+visit)%pool.length
 return [pool[n],pool[(n+1+(visit%2&&pool.length===3?1:0))%pool.length]]
}
function attach(s,r,fill,emit){
 s.path=s.awake?r.paths[s.pet]:0;s.signature=r.slot;s.relics=0;s.tokens=0
 if(s.level){
  s.forecast=forecast(s.chapter,r.visits[s.chapter])
  s.changeAt=(s.level.times[Math.floor(s.level.times.length/2)]+s.level.times[Math.floor(s.level.times.length/2)-1])/2
  s.skyId=s.forecast[0];s.manualAtChange=0;s.weatherDust=0
 }
 return {
  tick(){
   if(!s.forecast||s.changed||s.time<s.changeAt)return
   s.changed=true;s.skyId=s.forecast[1];s.manualAtChange=s.manual+s.rings;emit('weather',s.skyId)
  },
  assist(){
   if(!s.path)return
   if(s.pet===0)fill(22)
   if(s.pet===1)s.bolt=true
   if(s.pet===2){fill(15);if(s.assists%2===0)s.shield=1}
  },
  clear(o){
   if(o.blown)return
   if(s.skyId===0)s.bonus+=30
   if(s.skyId===1&&o.kind==='bar')s.bonus+=100
   if(s.skyId===2)s.bonus+=75
   if(s.path&&s.pet===1)s.bonus+=70
   if(s.relics&2)fill(6)
   if(s.relics&4&&s.manual%9===0)s.hp=Math.min(3,s.hp+1)
  },
  ring(){
   if(s.skyId===3)s.bonus+=150
   if(s.signature===0)fill(18)
   if(s.relics&1)s.magnet=Math.max(4,s.magnet)
  },
  hurt(){if(s.signature===1&&!s.repaired&&s.hp>0){s.shield=1;s.repaired=true}},
  block(){if(s.path&&s.pet===0)s.bonus+=140},
  armor(){if(s.signature===2)fill(35)}
 }
}
function weatherPay(s,d){
 if(!s.forecast||!s.won||s.weatherDust||!s.changed||(s.level.boss!=null?s.impacts>0:s.manual+s.rings-s.manualAtChange<2))return 0
 d.dust+=2;s.weatherDust=2;return 2
}
function cache(s){
 if(!s.floors||s.cached===s.floors)return
 s.cached=s.floors;s.unique=null
 const clean=s.floorHits===s.impacts
 s.tokens+=1+Number(clean)+s.rings-s.floorRings
 s.cacheDust=clean&&(s.relics&8)?2:0
 s.shop=null;s.bought=null
 if(s.floors%3!==2)return
 const pool=[0,1,2,3].filter(i=>!(s.relics&(1<<i)))
 const offset=((s.seed>>>0)+Math.floor(s.floors/3)*7)%Math.max(1,pool.length)
 s.shop=pool.slice(offset).concat(pool.slice(0,offset)).slice(0,2)
 s.shop.push(4+(s.seed+s.floors)%2)
 if(s.shop.length===1)s.shop=[4,5]
}
function buy(s,j){
 if(s.trial!=='abyss'||s.over||!s.choices||!s.shop||s.bought!=null||!Number.isInteger(j))return false
 const i=s.shop[j],item=treasures[i]
 if(!item||s.tokens<item[2]||s.relics&(1<<i))return false
 s.tokens-=item[2];s.bought=i
 if(i<4)s.relics|=1<<i
 if(i===4){if(s.hp<3)s.hp++;else s.shield=1}
 if(i===5)s.energy=100
 return true
}
const api={branches,uniques,treasures,skies,marks,names,segments,load,improve,path,equip,drop,forecast,attach,weatherPay,cache,buy}
if(typeof module!=='undefined')module.exports=api;else root.Stride=api
})(typeof window==='undefined'?{}:window)
