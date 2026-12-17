// All campaign state lives in the existing device save. Entries are ordered, from coast to summit.
;(function(root){
const levels=[
 // name, course, interval, objective, minimum, extra star target, optional boss
 ['初见海风','CCCCC',2.05,'stars',8,18],
 ['灯塔飞越','CGCCGCG',1.82,'cleared',5,25],
 ['浪尖星桥','CMCHGMH',1.76,'rings',3,4],
 ['花雨低廊','SCSGSSCG',1.72,'slides',3,29],
 ['樱间飞环','LSMCHSLGM',1.63,'rings',4,5],
 ['狐面追逐','SCGSGC',1.58,'defeats',1,21,0],
 ['蓝光隧道','WCWSWCGWW',1.52,'precise',4,34],
 ['错层天桥','WMGSLWHMCW',1.49,'rings',3,4],
 ['霓虹连锁','WSGCWSCWGSC',1.42,'max',18,42],
 ['极光长廊','LGMWCHSWLGMH',1.38,'rings',5,6],
 ['雪夜枭袭','WGSWCSGW',1.37,'defeats',1,30,1],
 ['烬日之巅','SGWCSGWCGSWG',1.34,'defeats',1,46,2]
].map(([name,course,gap,key,goal,extra,boss],i)=>{
 const times=Array.from(course,(_,j)=>1.95+j*gap+(boss===2&&j>=6?2:0))
 return {name,course,times,key,goal,extra,boss,area:Math.floor(i/3),code:(1+Math.floor(i/3))+'-'+(1+i%3),duration:Math.ceil(times[times.length-1]+1.5)}
})
const labels={max:'连拾黄星',stars:'拾星',cleared:'越障',rings:'穿环',slides:'滑过红门',precise:'通过蓝门',defeats:'击破首领'}
const secondary=l=>l.key==='rings'?'rings':'stars'
function goalText(l,s,bonus=false){
 const key=bonus?secondary(l):l.key,n=bonus?l.extra:l.goal
 return labels[key]+' '+(s?s[key]+' / ':'')+n
}
const stars=a=>a.marks.reduce((n,x)=>n+x,0)
const frontier=a=>a.marks.filter(Boolean).length
const moon=a=>frontier(a)===levels.length&&stars(a)>=24
const relics=[
 ['朝阳罗盘','开局多 40 能量','通过 1-1',a=>a.marks[0]>0],
 ['落樱铃','滑铲吸星 1.5 秒','通过 2-1',a=>a.marks[3]>0],
 ['脉冲芯片','每过蓝门回 35 能量','通过 3-1',a=>a.marks[6]>0],
 ['霜晶盾','开局自带一层护盾','通过 4-1',a=>a.marks[9]>0],
 ['流光羽','黄星得分增加 30%','累计 30 颗关卡星',a=>stars(a)>=30],
 ['月光沙漏','大招延长 1 秒','累计领取 6 份悬赏',a=>a.claims>=6]
]
const owns=(a,i)=>!!relics[i]&&relics[i][3](a)
const gearCount=a=>relics.filter(r=>r[3](a)).length
const pool=[
 [['stars',30,'收集黄星'],['cleared',9,'越过障碍'],['score',1200,'累计得分']],
 [['slides',3,'滑过红门'],['casts',2,'释放大招'],['rings',5,'穿越星环'],['precise',3,'通过蓝门']],
 [['wins',2,'冒险或挑战胜利'],['defeats',1,'击破任一首领'],['rushes',3,'触发流星时间']]
]
function quests(day){
 const i=Date.UTC(+day.slice(0,4),+day.slice(4,6)-1,+day.slice(6,8))/86400000
 return pool.map((row,j)=>{
  const [key,goal,title]=row[(i+j+Math.floor(i/(j+4)))%row.length]
  return {key,goal,title,prize:4+j*2}
 })
}
// Route to a short unlocked stage, or an open challenge that teaches the same skill.
function route(a,key){
 const stage={slides:3,precise:6,defeats:5,stars:1,cleared:6,rushes:6,score:1}[key]||0
 if(key==='rings')return {trial:'rings'}
 if(key==='casts'||stage>frontier(a)&&['slides','precise','defeats'].includes(key))return {trial:'duel'}
 return {trial:'chapter',chapter:stage<=frontier(a)?stage:0}
}
function reset(a,day){
 if(a.day>=day)return false
 a.day=day;a.progress=[0,0,0];a.paid=0
 return true
}
function load(raw,day){
 const n=x=>Number.isSafeInteger(x)&&x>=0?x:0
 const a={marks:[],claims:n(raw?.claims),gear:-1,day:'',progress:[],paid:0}
 for(let i=0;i<levels.length;i++){
  const m=n(raw?.marks?.[i])
  a.marks.push(m<=3&&(!i||a.marks[i-1])?m:0)
 }
 if(Number.isInteger(raw?.gear)&&owns(a,raw.gear))a.gear=raw.gear
 reset(a,day)
 if(raw?.day===day){
   a.paid=n(raw.paid)&7
   a.progress=quests(day).map((q,i)=>Math.min(q.goal,n(raw.progress?.[i])))
 }
 return a
}
function ready(a,i){
 const q=quests(a.day)[i]
 return !!q&&!(a.paid&(1<<i))&&a.progress[i]>=q.goal
}
function claim(a,i,day){
 reset(a,day)
 if(!Number.isInteger(i)||!ready(a,i))return 0
 a.paid|=1<<i;a.claims++
 return quests(a.day)[i].prize
}
function settle(a,s,day){
 if(s.practice)return {}
 reset(a,day)
 const before=moon(a),old=relics.map(r=>r[3](a))
 let mark=0,first=false,better=0
 if(s.level&&s.won){
   const i=s.chapter,prev=a.marks[i]
   mark=1+Number(!s.impacts)+Number(s[secondary(s.level)]>=s.level.extra)
   first=!prev;better=Math.max(0,mark-prev)
   a.marks[i]=Math.max(mark,prev)
 }
 const tasks=quests(a.day),newRelics=relics.map((_,i)=>i).filter(i=>!old[i]&&owns(a,i))
 tasks.forEach(({key,goal},j)=>{
   const value=key==='wins'?Number(!!s.trial&&s.won):s[key]
   a.progress[j]=Math.min(goal,a.progress[j]+(value||0))
 })
 return {mark,better,first,bonus:(first?4:0)+better,newMoon:!before&&moon(a),newRelics,
   available:tasks.filter((q,i)=>ready(a,i)).length}
}
const api={levels,goalText,stars,frontier,moon,relics,owns,gearCount,route,quests,reset,load,claim,ready,settle}
if(typeof module!=='undefined')module.exports=api;else root.Voyage=api
})(typeof window==='undefined'?{}:window)
