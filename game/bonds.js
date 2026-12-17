// One local profile, shared by Canvas and WeChat. Run counters are deltas at each checkpoint.
;(function(root){
const pets=[
 ['绒团','#8bf6d7','风铃守护','初始伙伴','青禾 · 守护 · 雪境守望','已有盾得 120 分，带霜晶盾再加 60 分'],
 ['电尾','#ffbf68','闪电接力','通过 1-3 或深渊 2 层','绯羽 · 雷鸣 · 雷霆脉冲','装备脉冲芯片，过蓝门再回 10 能量'],
 ['星鳐','#9fccff','星海牵引','通过 2-3 或深渊 4 层','弥音 · 星轨 · 星火燎原','冷却 5 秒，装备流光羽再加 60 分']
]
const trees=[
 ['守护',['回风','破盾吸星|3 秒'],['蓄势','破盾回复|30 能量'],['余生','每局免死一次']],
 ['雷鸣',['回流','开大返还|12 能量'],['导雷','过蓝门回复|12 能量'],['超载','助阵使下次大招|延长 0.6 秒']],
 ['星轨',['星芒','每连 5 星|加 45 分'],['牵引','穿环吸星|2 秒'],['续星','每连 10 星|可漏 1 星']]
]
const goals=[['拾取黄星',150],['手动越障',35],['伙伴助阵',6],['累计通过深渊',5],['完成奇遇',12],['击败首领',5]]
const affinity=[
  [0,'青禾 · 有盾助阵再回 12 能量'],[2,'弥音 · 助阵延长吸星 1 秒'],
  [0,'澜 · 缺心时每 3 次助阵回 1 心'],[1,'绯羽 · 助阵为下次大招加 0.4 秒'],
  [2,'朔月 · 助阵时每连 1 星加 5 分，上限 100']
]
const themes=[['初雪星邮','#96ecff'],['桃花来信','#ff9ec3'],['青岚之约','#6ff7c4'],['暮光巡游','#ffbc64']]
const layers=['星尘','流翼','星环']
const thresholds=[0,24,80]
const safe=x=>Number.isSafeInteger(x)&&x>=0?x:0
const level=x=>thresholds.filter(n=>x>=n).length
const points=x=>1+Number(x>=90)+Number(x>=300)
const available=(p,h,x)=>points(x)-p.trees[h].reduce((a,b)=>a+b,0)
const owns=(v,d,i)=>i===0||i===1&&(v.marks[2]>0||d.best>=2)||i===2&&(v.marks[5]>0||d.best>=4)
function skill(i,l){
 return ['首次连越 4 障得盾，之后每 '+(11-2*l)+' 障','每手动越障 3 次，回 '+(10+8*l)+' 能量','每连 '+(9-l)+' 星，吸星 2 秒并加 80 分'][i]
}
function cycle(day){
 const date=Date.UTC(+day.slice(0,4),+day.slice(4,6)-1,+day.slice(6))
 const n=(date-Date.UTC(2026,11,14))/86400000,id=Math.floor(n/28)
 return {id,theme:(id%4+4)%4,left:28-(n-28*id)}
}
function reset(p,day){
 const season=cycle(day)
 if(p.id!==season.id){p.id=season.id;p.progress=goals.map(()=>0)}
 p.theme=season.theme;p.left=season.left
}
function load(raw,day,training=[],v,d){
 const p={pet:v&&owns(v,d,raw?.pet)?raw.pet:0,xp:pets.map((_,i)=>Math.min(80,safe(raw?.xp?.[i]))),
  trees:Array.from({length:5},(_,h)=>{
   let n=points(training[h])
   return trees.map((_,i)=>{const k=Math.min(n,safe(raw?.trees?.[h]?.[i]));n-=k;return k})
  }),wardrobe:themes.map((_,i)=>Math.min(3,safe(raw?.wardrobe?.[i]))),wear:-1,
  id:raw?.id,progress:goals.map(([,goal],i)=>Math.min(goal,safe(raw?.progress?.[i])))}
 if(Number.isInteger(raw?.wear)&&p.wardrobe[raw.wear])p.wear=raw.wear
 reset(p,day);return p
}
function learn(p,h,x,i,r){
 const branch=p.trees[h]
 if(!Number.isInteger(i)||!Number.isInteger(r)||!trees[i]||r<1||r>3)return false
 if(r<=branch[i])branch[i]=r-1
 else if(r===branch[i]+1&&available(p,h,x)>0)branch[i]=r
 else return false
 return true
}
function attach(s,p,wears,emit,fill){
 const [guard,volt,star]=p.trees[s.hero],pet=p.pet
 const linked=p.trees[s.hero][affinity[s.hero][0]]>0
 Object.assign(s,{pet,bond:level(p.xp[pet]),assists:0,manual:0,events:0,treats:0,paidCounts:[],bondXP:0,petChain:0})
 let saved=false,grace=false,nextPull=0
 function assist(){
  if(pet===0){
   if(s.shield)s.bonus+=wears(3)?180:120
   else s.shield=1
  }else if(pet===1)fill(10+8*s.bond)
  else {s.magnet=Math.max(s.magnet,2);s.bonus+=wears(4)?140:80}
  if(volt===3)s.petTime=.6
  s.assists++
  if(linked){
   if(s.hero===0&&s.shield)fill(12)
   if(s.hero===1)s.magnet=Math.min(8,s.magnet+1)
   if(s.hero===2&&s.assists%3===0)s.hp=Math.min(3,s.hp+1)
   if(s.hero===3)s.petTime=volt===3?1:.4
   if(s.hero===4)s.bonus+=Math.min(100,5*s.combo)
  }
  emit('assist',pet)
 }
 return {
  clear(o){
   if(o.blown)return
   s.manual++;s.petChain++
   if(o.kind==='window')fill((volt>=2?12:0)+(pet===1&&wears(2)?10:0))
   if(pet===0&&s.petChain>=(s.assists?11-2*s.bond:4)){s.petChain=0;assist()}
   if(pet===1&&s.manual%3===0)assist()
  },
  star(){
   if(star&&s.combo%5===0)s.bonus+=45
   if(star===3&&s.combo%10===0)grace=true
   if(pet===2&&s.elapsed>=nextPull&&s.combo%(9-s.bond)===0){nextPull=s.elapsed+5;assist()}
  },
  miss(){if(grace)grace=false;else s.combo=0},
  ring(){if(star>=2)s.magnet=Math.max(s.magnet,2)},
  block(){if(guard)s.magnet=Math.max(s.magnet,3);if(guard>=2)fill(30)},
  cast(){if(volt)fill(12)},
  hurt(){
   grace=false
   if(!s.hp&&guard===3&&!saved){saved=true;s.hp=1;emit('rescue')}
  }
 }
}
const encounters=[
 ['云端商队',['燃心交易','消耗 1 心，下层通过多得 5 星砂'],['能量交易','消耗 40 能量，下层通过多得 3 星砂'],['免费补给','获得护盾，已有盾则回复 1 心']],
 ['月影试炼',['无瑕契约','下层零碰撞，多得 5 星砂'],['封印契约','下层不开大，多得 3 星砂'],['借月之光','回满能量，前 5 秒吸星']],
 ['流星驿站',['伙伴点心','通过下层，伙伴额外获得 12 亲密度'],['流星追逐','下层拾取 20 星，多得 4 星砂'],['星光休憩','回复 1 心并获得 25 能量']]
]
// Independent from the course generator. A shuffled bag with no adjacent repeats.
function encounter(seed,floor){
 if(floor%2)return null
 const n=floor/2-1
 let z=(seed^Math.imul(1+Math.floor(n/3),0x9e3779b1))>>>0
 z=Math.imul(z^(z>>>16),0x7feb352d)>>>0
 const start=(seed>>>0)%3
 return (start+(n%3)*(1+((z>>>20)&1)))%3
}
function can(s,i){return s.encounter!==0||i===2||(i===0?s.hp>1:s.energy>=40)}
function choose(s,i){
 if(!encounters[s.encounter]||!Number.isInteger(i)||i<0||i>2||!can(s,i))return false
 const code=s.encounter*3+i
 s.pact=code;s.pactCasts=s.casts;s.encounter=null;s.boon=-1;s.choices=null
 if(code===0)s.hp--
 if(code===1)s.energy-=40
 if(code===2){if(s.shield)s.hp=Math.min(3,s.hp+1);else s.shield=1}
 if(code===5){s.energy=100;s.magnet=Math.max(5,s.magnet)}
 if(code===8){s.hp=Math.min(3,s.hp+1);s.energy=Math.min(100,s.energy+25)}
 return true
}
function checkpoint(s){
 const code=s.pact
 s.eventDust=0
 if(code!=null){
  s.events++
  if(code===6)s.treats+=12
  if(code===0||code===3&&s.impacts===s.floorHits)s.eventDust=5
  if(code===1||code===4&&s.casts===s.pactCasts)s.eventDust=3
  if(code===7&&s.stars-s.floorStars>=20)s.eventDust=4
  s.pact=null
 }
 s.encounter=encounter(s.seed,s.floors)
}
const completed=p=>goals.filter(([,goal],i)=>p.progress[i]>=goal).length
function settle(p,s,day){
 if(!p||s.pet==null||s.practice)return
 reset(p,day)
 const totals=[s.stars,s.manual,s.assists,s.floors||0,s.events,s.defeats,s.treats,s.rings]
 const delta=totals.map((n,i)=>n-(s.paidCounts[i]||0))
 s.paidCounts=totals
 const old=p.xp[s.pet],xp=Math.min(80-old,delta[1]+delta[6]+delta[7]*2)
 p.xp[s.pet]+=xp;s.bondXP+=xp;s.bond=level(p.xp[s.pet])
 p.progress=p.progress.map((n,i)=>Math.min(goals[i][1],n+delta[i]))
 const prize=Math.floor(completed(p)/2)
 if(prize>p.wardrobe[p.theme]){p.wardrobe[p.theme]=prize;s.prize=themes[p.theme][0]+' · '+layers[prize-1]}
 return {xp,up:s.bond>level(old),prize:s.prize}
}
const api={affinity,pets,trees,goals,themes,layers,thresholds,skill,level,available,points,owns,load,learn,reset,cycle,attach,encounters,encounter,can,choose,checkpoint,completed,settle}
if(typeof module!=='undefined')module.exports=api;else root.Bonds=api
})(typeof window==='undefined'?{}:window)
