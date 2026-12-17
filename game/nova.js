// No platform dependencies. Loot and map generation never consume the obstacle RNG.
;(function(root){
const legends=[
 ['苍穹壁垒','每次破盾，合体蓄力 +2','#86f2d0'],
 ['赤曜之心','合体时额外返还 20 能量','#ffb667'],
 ['银河羽冠','合体期间每颗黄星额外 +18 分','#b6c5ff']
]
const traits=[['晨光','开场能量 +15'],['棱镜','穿环额外 +80 分'],['流火','合体延长 0.6 秒'],['回声','破盾回 24 能量'],['逐电','过蓝门回 10 能量'],['星链','每连 5 星 +35 分']]
const mutations=[
 ['晶甲螳','手动破甲 3 次','先躲三击，破甲再开大','#77f8da'],
 ['噬焰蛾','撞击使它回血','每次碰撞首领回 1 血','#ff957c'],
 ['星蚀蜂','穿环追击','穿环重击 2 血，优先穿环','#d2adff']
]
const links=[['苍岚','得盾 · 有盾时回 1 心'],['雷霆','返 25 能量 · 追击 2 血'],['星河','全程吸星 · 每星 +20 分']]
const endings=['破阵','交响','回澜','天落','双生']
const fusionName=s=>links[s.pet][0]+endings[s.hero]
const maps=[
 ['雪邮列车','霜桥','冰晶栈道','极夜钟楼','CMCSLGHMC','WSGWMCSWGS','WGSMLWSCGHWS'],
 ['花间急行','樱堤','蝶舞回廊','千花之巅','LCSMCHGSL','GWSLCWGWCS','GSWHCSMWGLSW'],
 ['风之航线','云礁','风眼','天穹之门','GMLSHCMCG','SWGCWHSWCG','SLWGMCSWHGWC'],
 ['余晖环岛','日落港','熔金航道','暮光王庭','MSCHGLSMC','WLSGWCSHGW','CGWLSWHGMCWS']
]
function stage(p,i){
 const row=maps[p.theme],course=row[4+i],gap=[1.66,1.48,1.36][i]
 return {id:p.id,theme:p.theme,index:i,name:row[1+i],course,gap,area:[3,1,0,2][p.theme],
  key:['rings','precise','defeats'][i],goal:[3,3,1][i],duration:Math.ceil(3+(course.length-1)*gap),variant:(p.theme+Math.abs(p.id))%3}
}
function mutant(type,depth){
 const max=[6,6,9][type]+Number(depth>=6)+Number(depth>=12&&type!==2)
 return {id:4,type,max,hp:max,phase:1,hit:-1,armor:type===0?3:0,damage:0}
}
const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
function reset(z,p){
 if(z.season!==p.id){z.season=p.id;z.cleared=0}
}
function load(raw,p){
 const z={season:raw?.season,cleared:valid(raw?.cleared,4)?raw.cleared:0,active:-1,
  slots:[0,1,2].map(i=>raw?.slots?.[i]||null),
  book:legends.map((_,i)=>{
   const r=raw?.book?.[i],mask=valid(r?.mask,64)?r.mask:0
   return {mask,chosen:valid(r?.chosen,6)&&mask&(1<<r.chosen)?r.chosen:traits.findIndex((_,j)=>mask&(1<<j))}
  })}
 if(valid(raw?.active,3)&&z.book[raw.active].mask)z.active=raw.active
 reset(z,p);return z
}
function equip(z,i,j){
 if(!valid(i,3)||!valid(j,6)||!(z.book[i].mask&(1<<j)))return false
 z.active=i;z.book[i].chosen=j;return true
}
// Reward all three items before expanding their libraries. Exact duplicates are excluded.
function drop(z,seed){
 let pool=z.book.flatMap((r,i)=>r.mask?[]:[i])
 if(!pool.length)pool=z.book.flatMap((r,i)=>r.mask===63?[]:[i])
 if(!pool.length)return null
 let n=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0
 n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0
 const i=pool[n%pool.length],r=z.book[i],fresh=!r.mask
 const choices=traits.flatMap((_,j)=>r.mask&(1<<j)?[]:[j])
 const j=choices[(n>>>12)%choices.length]
 r.mask|=1<<j
 if(fresh)r.chosen=j
 if(z.active<0&&z.book.filter(x=>x.mask).length===1&&fresh)z.active=i
 return {i,j,fresh,name:legends[i][0]+' · '+traits[j][0]}
}
function bank(z,s,p,d){
 if(!z||s.practice)return
 reset(z,p)
 const tour=s.tour
 if(tour){
  if(!s.won||tour.id!==z.season||tour.index!==z.cleared)return
  z.cleared++
 }else if(s.trial!=='abyss'||s.floors%3||!s.floors||s.boss?.hp!==0||s.paidBoss===s.floors)return
 else s.paidBoss=s.floors
 const loot=drop(z,s.seed^Math.imul(tour?tour.index+1:s.floors,2654435761))
 const dust=(tour?[2,3,6][tour.index]:2)+(loot?0:3)
 d.dust+=dust
 if(!tour){s.earned+=dust;s.lastDust+=dust}
 return {loot,dust}
}
function snapshot(stats){
 const {hero,bonds:p,depth:d,voyage:v,nova:z}=stats
 return {...(stats.stride?{path:stats.stride.paths[p.pet],signature:stats.stride.slot}:{}),hero,pet:p.pet,tree:[...p.trees[hero]],suit:d.suit,gear:v.gear,item:z.active,trait:z.book[z.active]?.chosen??-1}
}
function validBuild(stats,r,E){
 if(!r)return false
 const {hero:h,pet,tree,suit,gear,item,trait}=r,{voyage:v,depth:d,nova:z}=stats
 if(r.path!==undefined&&(!stats.stride||![0,1].includes(r.path)||r.path&&!(stats.eclipse.awake&(1<<pet))))return false
 if(r.signature!==undefined&&(!stats.stride||r.signature!==-1&&(!valid(r.signature,3)||!(stats.stride.mask&(1<<r.signature)))))return false
 if(!valid(h,5)||!(h===4?E.V.moon(v):stats.crystals>=E.heroes[h].cost)||!E.B.owns(v,d,pet))return false
 if(!Array.isArray(tree)||tree.length!==3||!tree.every(k=>valid(k,4))||tree.reduce((x,y)=>x+y,0)>E.B.points(stats.training[h]))return false
 return (suit===-1||valid(suit,5)&&!!(d.made&(1<<suit)))&&(gear===-1||valid(gear,6)&&E.V.owns(v,gear))&&
  (item===-1&&trait===-1||valid(item,3)&&valid(trait,6)&&!!(z.book[item].mask&(1<<trait)))
}
function build(stats,i,E){
 const saved=stats.nova.slots[i]
 if(validBuild(stats,saved,E))return saved
 const h=[0,3,1][i],hero=stats.crystals>=E.heroes[h].cost?h:0
 const tree=[0,0,0];tree[i]=E.B.points(stats.training[hero])
 const item=stats.nova.book[i].mask?i:stats.nova.active
 const suit=[2,1,3][i],gear=[3,2,4][i]
 return {hero,pet:E.B.owns(stats.voyage,stats.depth,i)?i:0,tree,
  suit:stats.depth.made&(1<<suit)?suit:-1,gear:E.V.owns(stats.voyage,gear)?gear:stats.voyage.gear,
  item,trait:stats.nova.book[item]?.chosen??-1}
}
function apply(stats,r,E){
 if(!validBuild(stats,r,E))return false
 if(r.path!==undefined)stats.stride.paths[r.pet]=r.path
 if(r.signature!==undefined)stats.stride.slot=r.signature
 stats.hero=r.hero;stats.bonds.pet=r.pet;stats.bonds.trees[r.hero]=[...r.tree]
 stats.depth.suit=r.suit;stats.voyage.gear=r.gear
 if(r.item<0)stats.nova.active=-1
 else equip(stats.nova,r.item,r.trait)
 return true
}
function attach(s,z,fill,emit){
 const item=z.active,trait=z.book[item]?.chosen??-1
 Object.assign(s,{item,trait,link:0,fused:false,fusions:0})
 if(trait===0)s.energy=Math.min(100,s.energy+15)
 function gain(n){
  const before=s.link
  s.link=Math.min(4,before+n)
  if(before<4&&s.link===4)emit('linkReady')
 }
 return {
  clear(o){if(!o.blown){gain(1);if(trait===4&&o.kind==='window')fill(10)}},
  assist(){gain(1)},
  ring(){gain(1);if(trait===1)s.bonus+=80},
  block(){if(item===0)gain(2);if(trait===3)fill(24)},
  star(){if(trait===5&&s.combo%5===0)s.bonus+=35
   if(s.fused&&s.active>0)s.bonus+=(item===2?18:0)+(s.pet===2?20:0)},
  cast(){
   s.fused=s.link===4
   if(!s.fused)return
   s.link=0;s.fusions++;s.fuseAt=s.time
   if(trait===2){s.active+=.6;s.duration+=.6}
   if(item===1)fill(20)
   if(s.pet===0){
    if(s.shield){if(s.hp<3)s.hp++;else s.bonus+=180}
    s.shield=1
   }else if(s.pet===1)fill(25)
   else s.magnet=Math.max(s.magnet,s.duration)
   emit('fusion',s.pet)
  }
 }
}
const api={legends,traits,links,mutations,maps,stage,mutant,load,reset,equip,bank,drop,snapshot,validBuild,build,apply,attach,fusionName}
if(typeof module!=='undefined')module.exports=api;else root.Nova=api
})(typeof window==='undefined'?{}:window)
