// Shared rules for the islands, forge, abyss and weekly encounter. Dates are Beijing YYYYMMDD.
;(function(root){
const routes=[
 ['潮音礁','LMCHSMLGCH',1.6,'rings',5,'通过 1-3 且累计 7 星',3,7,0],
 ['镜花庭','SWGWSCSWGWSC',1.41,'precise',4,'通过 3-3 且累计 18 星',9,18,1],
 ['星陨城','GMSWHGLWCSMGWH',1.31,'rings',5,'前两岛通关 · 主线通关且 24 星',12,24,2]
].map(([name,course,gap,key,goal,hint,reach,stars,area])=>({name,course,gap,key,goal,hint,reach,stars,area,duration:Math.ceil(3.3+gap*(course.length-1))}))
function unlocked(v,d,i){
 const r=routes[i]
 return !!r&&v.marks[r.reach-1]>0&&v.marks.reduce((a,b)=>a+b,0)>=r.stars&&(i<2||(d.islands&3)===3)
}
const sets=[
 ['潮汐回响',0,1,4,'每滑过两道红门，回 1 心','#75edda'],
 ['雷霆脉冲',0,2,7,'每过两道蓝门，下次开大 +1 秒','#89d8ff'],
 ['雪境守望',1,3,9,'连续无碰撞越障 8 次获得护盾','#d9bdff'],
 ['星火燎原',2,4,12,'每连拾 10 星，额外加 180 分','#ffb57a'],
 ['永夜流光',3,5,15,'每次开大时吸星 3 秒','#f6a9d2']
]
const boons=[
 ['补给','回复 1 心，满心时获得护盾'],['冰甲','立即获得一层护盾和 25 能量'],
 ['满月','回满能量，下层大招延长 1 秒'],['潮引','下层前 7 秒持续吸星并回 40 能量'],
 ['踏刃','下层无碰撞，额外获得 2 枚星砂'],['逐光','下层收集 22 颗黄星，额外获得 1 枚星砂']
]
const waves=[
 ['潮汐','SCGSWSGC','WSGSCWGS','#50f8e5'],
 ['焰浪','GWSCSGWG','SGWGWSCG','#ff9676'],
 ['寒霜','WCSWGCSW','GWSWCSGW','#c1a4ff']
]
const dayMs=86400000
function week(day){
 const n=Date.UTC(+day.slice(0,4),+day.slice(4,6)-1,+day.slice(6,8))/dayMs
 const id=Math.floor((n-4)/7),type=(id%3+3)%3
 return {id,type,name:waves[type][0]+'星鲸',left:7-(n-4-id*7),seed:id+91283}
}
function weeklyRow(w,phase){
 const row=waves[w.type][phase+1]
 const turn=Math.floor(w.id/3)*(phase?3:1)%row.length
 return row.slice(turn)+row.slice(0,turn)
}
function rollover(d,day){
 const id=week(day).id
 if(d.week>=id)return false
 d.week=id;d.weekBest=0;d.paid=0
 return true
}
function load(raw,day){
 const n=x=>Number.isSafeInteger(x)&&x>=0?x:0
 const d={dust:n(raw?.dust),made:n(raw?.made)&31,suit:-1,islands:n(raw?.islands)&7,
  best:n(raw?.best),score:n(raw?.score),crowns:n(raw?.crowns),week:n(raw?.week),weekBest:n(raw?.weekBest),paid:n(raw?.paid)&7}
 d.glow=n(raw?.glow)&d.made
 if(Number.isInteger(raw?.suit)&&sets[raw.suit]&&(d.made&(1<<raw.suit)))d.suit=raw.suit
 rollover(d,day);return d
}
function shine(d,i){
 if(!Number.isInteger(i)||!sets[i]||!(d.made&(1<<i))||d.glow&(1<<i)||d.best<6||d.dust<20)return false
 d.dust-=20;d.glow|=1<<i;d.suit=i
 return true
}
function forge(d,v,V,i){
 const set=sets[i]
 if(!set||!Number.isInteger(i))return false
 if(!(d.made&(1<<i))){
  if(d.dust<set[3]||!V.owns(v,set[1])||!V.owns(v,set[2]))return false
  d.dust-=set[3];d.made|=1<<i
 }
 d.suit=d.suit===i?-1:i
 return true
}
// A floor contains one of several rhythms. After a high jump allow time to land.
function floor(n,rand,fast=false){
 const elite=n%3===0,patterns=n<=2?['CSCGWS','WCSCGS','SGCWSC']:elite?['GSWSGWCS','WGSWCGWS','SWGWSGWC']:['SWCGWSG','WCGSWCS','GWSGCSW','SGWCGSW']
 let row=patterns[Math.floor(rand()*patterns.length)]
 // Seeded splits keep later runs varied even after the speed limit is reached.
 if(n>=4){
   const cut=1+Math.floor(rand()*(row.length-1))
   row=row.slice(cut)+row.slice(0,cut)
   if(n>=7&&rand()<.5)row=Array.from(row).reverse().join('')
 }
 if(elite)row=row.slice(0,2)+'LMH'[Math.floor(rand()*3)]+row.slice(2,6)+'HML'[Math.floor(rand()*3)]+row.slice(6)
 const gap=Math.max(1.04,1.68-(fast?.24:0)-.06*(n-1)-(elite?.06:0))
 const beats=[];let at=1.85
 for(const kind of row){
   beats.push([at,kind])
   at+=Math.max(gap+(n>=7?.16*rand():0),'GH'.includes(kind)?1.35:'SL'.includes(kind)?1.02:1.14)
 }
 // At the spacing cap, a final precision gate keeps Gale meaningful.
 // Append after generation so the next floor draws the same seed.
 if(fast&&n>=10)beats.push([at,'W'])
 return {beats,elite,duration:beats[beats.length-1][0]+.88}
}
function bank(d,s){
 if(s.banked>=s.floors)return 0
 const clean=s.impacts===s.floorHits
 const wager=(s.boon===4&&clean?2:s.boon===5&&s.stars-s.floorStars>=22?1:0)
 const prize=1+Number(clean)+Number(s.elite)*2+wager+s.rings-s.floorRings+(s.eventDust||0)+(s.omenDust||0)+(s.cacheDust||0)
 s.banked=s.floors;s.lastDust=prize;s.earned+=prize
 d.dust+=prize;d.best=Math.max(d.best,s.floors);d.score=Math.max(d.score,s.score)
 return prize
}
function settle(d,s,day){
 rollover(d,day)
 let dust=0,badge=false
 if(s.trial==='rift'&&s.won){
  dust=(d.islands&(1<<s.route))?1:4+s.route*2
  d.islands|=1<<s.route
 }
 if(s.trial==='weekly'&&s.week.id===d.week){
   d.weekBest=Math.max(d.weekBest,s.score)
   for(const [i,met] of [s.boss?.hp<=6,s.won,s.won&&!s.impacts].entries()){
     if(!met||d.paid&(1<<i))continue
     d.paid|=1<<i;dust+=[2,6,3][i]
     if(i===1){badge=true;d.crowns++}
   }
 }
 if(s.trial==='abyss')d.score=Math.max(d.score,s.score)
 d.dust+=dust
 return {dust,badge}
}
const rank=n=>n>=20?'星海领主':n>=12?'深渊行者':n>=6?'破浪者':n>=3?'寻星者':'初航者'
function next(n){
 const goal=[3,6,12,20].find(x=>x>n)
 return goal?'通过 '+goal+' 层获得称号「'+rank(goal)+'」':'挑战新纪录 · 目标 '+(n+1)+' 层'
}
const api={weeklyRow,shine,rank,next,routes,unlocked,sets,boons,waves,week,rollover,load,forge,floor,bank,settle}
if(typeof module!=='undefined')module.exports=api;else root.Depths=api
})(typeof window==='undefined'?{}:window)
