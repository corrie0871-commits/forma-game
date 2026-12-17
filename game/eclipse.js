// All progression is local. The ghost track is versioned independently of save migrations.
;(function(root){
const forms=[
 ['云翼灵兔','助阵时获得 1.4 秒无敌','破盾每级回 8 能量','合体时额外回复 1 心'],
 ['烁雷灵狐','助阵为下次大招加 0.5 秒','合体每级多回 6 能量','合体追击额外造成 1 伤害'],
 ['月冕星鳐','助阵再吸星 1.5 秒','合体每星每级多 6 分','每连 10 星再得 120 分']
]
const costs=[5,10,18]
const valid=i=>Number.isInteger(i)&&i>=0&&i<3
const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0
const track=731115
function validGhost(g){
 if(g?.seed!==track||!safe(g.score)||!safe(g.ticks)||g.ticks>7200||
    !Array.isArray(g.frames)||g.frames.length!==2*(1+Math.ceil(g.ticks/12)))return false
 return g.frames.every((n,i)=>i%2?safe(n)===n&&n<=(g.frames[i+2]??g.score):Number.isInteger(n)&&n>=-1&&n<=256)
   &&g.frames[g.frames.length-1]===g.score
}
function load(raw,p,z){
 let awake=0
 const ranks=forms.map((_,i)=>{
   if(p.xp[i]>=80&&(safe(raw?.awake)&(1<<i)))awake|=1<<i
   return z.book[i].mask?Math.min(3,safe(raw?.ranks?.[i])):0
 })
 return {awake,ranks,wins:safe(raw?.wins),ghost:validGhost(raw?.ghost)?raw.ghost:null}
}
function awaken(m,p,i){
 if(!valid(i)||p.xp[i]<80||m.awake&(1<<i))return false
 m.awake|=1<<i
 return true
}
function temper(m,z,d,i){
 if(!valid(i)||!z.book[i].mask||m.ranks[i]>=3||d.dust<costs[m.ranks[i]])return false
 d.dust-=costs[m.ranks[i]++]
 return true
}
function attach(s,m,fill){
 s.awake=!!(m.awake&(1<<s.pet))
 s.rank=m.ranks[s.item]||0
 s.resonance=s.awake&&s.item===s.pet&&s.rank>=2
 return {
  assist(){
   if(!s.awake||s.path)return
   if(s.pet===0)s.inv=Math.max(s.inv,1.4)
   if(s.pet===1)s.petTime=(s.petTime||0)+.5
   if(s.pet===2)s.magnet+=1.5
  },
  block(){if(s.item===0)fill(8*s.rank)},
  fusion(){
   if(!s.fused)return
   if(s.item===1)fill(6*s.rank)
   if(s.resonance&&s.pet===0)s.hp=Math.min(3,s.hp+1)
  },
  star(){
   if(s.item===2&&s.fused&&s.active)s.bonus+=6*s.rank
   if(s.pet===2&&s.resonance&&s.combo%10===0)s.bonus+=120
  }
 }
}
// Two risky pairings and a free recovery. Only the upcoming floor is affected.
const omens=[
 ['封魔 × 引力','禁用大招，全程吸星 · 过关 +4 砂',4],
 ['碎盾 × 满月','护盾失效，能量充满 · 过关 +3 砂',3],
 ['禁刃 × 星火','大招不破障，手动越障 +80 分 · +3 砂',3],
 ['疾风 × 守望','密集攻势，获得护盾 · 过关 +5 砂',5],
 ['安宁祝福','回复 1 心，满心时获得护盾',0]
]
function checkpoint(s){
 s.omenDust=omens[s.omen]?.[2]||0
 s.omen=null;s.offers=null
 if(s.floors%4!==1)return
 const round=(s.floors-1)/4
 const i=((s.seed>>>0)+round)%4
 s.offers=[i,(i+1+((s.seed>>>5)%3))%4,4]
}
function choose(s,index){
 const id=s.omen=s.offers[index]
 s.boon=-1;s.choices=null;s.offers=null
 if(id===1){s.shield=0;s.energy=100}
 if(id===3)s.shield=1
 if(id===4){if(s.hp<3)s.hp++;else s.shield=1}
 return id
}
const stages=[
 ['碎月',0,4,2,['CSGWSG','WSCGSW'],1.52],
 ['封星',10.8,5,0,['LMSWGCSW','HLSWCGWS'],1.35],
 ['日冕',23.2,6,3,['SWGWSGC','WGSWCGS'],1.23]
]
function phase(s,i){
 const b=s.boss
 b.phase=i+1;b.armor=stages[i][3];b.sealed=i===1;b.missed=0
 b.floor=[11,6,0][i];b.shift=s.time;s.stage=[1,2,3][i]
}
function hint(b){
 return stages[b.phase-1][0]+' · '+(b.hp===b.floor?'蓄力转形':b.sealed?'穿任一环解封':b.armor?'手动破甲 ×'+b.armor:'全力反击！')
}
function finish(m,s,d){
 if(s.trial==='eclipse'&&s.won&&!s.paidCrown){
  s.paidCrown=true
  const prize=(m.wins++?3:12)+(s.impacts===0?2:0)
  d.dust+=prize;return prize
 }
 return 0
}
function record(m,s){
 if(!s.replay||!s.over||s.score<=(m.ghost?.score||0)||!validGhost(s.replay))return false
 m.ghost=s.replay;return true
}
function sample(s){
 const g=s.replay
 g.ticks++
 if(g.ticks%12===0)g.frames.push(s.slide>0&&!s.y?-1:Math.round(s.y),s.score)
}
function seal(s){
 const g=s.replay
 if(g.ticks%12)g.frames.push(s.slide>0&&!s.y?-1:Math.round(s.y),s.score)
 g.score=s.score
}
// Both scores use the same completed 100 ms interval. Do not compare a live frame
// with a stale PB sample. After the recorded run ends, freeze its final score.
function difference(g,live){
 const tick=live.ticks
 if(tick>=g.ticks)return (live.score??live.frames[live.frames.length-1])-g.score
 const i=2*Math.floor(tick/12)+1
 return live.frames[i]-g.frames[i]
}
function pose(g,t){
 if(!g)return null
 const tick=Math.min(t*120,g.ticks),i=Math.floor(tick/12)*2,f=g.frames
 const a=f[i],b=f[i+2]??a,k=(tick-i*6)/Math.min(12,g.ticks-i*6||12)
 return {done:t*120>g.ticks,y:Math.max(0,a)*(1-k)+Math.max(0,b)*k,slide:(k<.5?a:b)<0,score:k>=1?f[i+3]:f[i+1]}
}
const api={forms,costs,track,load,awaken,temper,attach,omens,checkpoint,choose,stages,phase,hint,finish,record,sample,seal,pose,difference}
if(typeof module!=='undefined')module.exports=api;else root.Eclipse=api
})(typeof window==='undefined'?{}:window)
