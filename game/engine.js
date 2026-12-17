// All coordinates are logical track units. Fixed-step simulation is independent of screen width.
;(function (root) {
  function daily(ms=Date.now()){return new Date(ms+28800000).toISOString().slice(0,10).replace(/-/g,'')}
  function parseLink(str){
    const m=/^#run=(c|d)\.([1-9]\d{0,9})\.(0|[1-9]\d{0,6})$/.exec(str)
    if(!m||+m[2]>4294967295)return null
    if(m[1]==='d'){
      const n=m[2], date=new Date(n.slice(0,4)+'-'+n.slice(4,6)+'-'+n.slice(6,8)+'T00:00:00Z')
      if(n.length!==8||!isFinite(+date)||daily(+date)!==n)return null
    }
    return {mode:m[1],seed:+m[2],target:+m[3]}
  }
  const step=1/120, length=60
  const areas=['落日海湾','樱花山谷','霓虹港湾','极光雪境']
  const marks=[0,10,24,40,60]
  const medals=['日落','花瓣','霓虹','极光']
  const xpLevels=[0,30,90,180,300,460,660,900,1190,1550]
  const titles=['起跑新星','追风新秀','跨栏高手','海岸飞人','樱谷游侠','夜行者','霓虹猎手','星章大师','极光领跑者','天际传奇']
  const kits=['青柠','樱桃','冰蓝','紫电','流火','金翼']
  const locks=[1,2,4,6,8,0]
  const level=xp=>xpLevels.filter(n=>xp>=n).length
  const count=mask=>[1,2,4,8].filter(n=>mask&n).length
  const owns=(stats,i)=>i===5?stats.medals===15:level(stats.xp)>=locks[i]
  const xpFor=s=>s.practice?0:s.cleared*3+s.sky*4+Math.floor(s.stars/4)+count(s.medals)*12+(s.hp&&s.mode==='d'?20:0)
  function zone(t){const n=t%60;return n<10?0:n<24?1:n<40?2:3}
  function distance(t){
    // Integral of a continuous speed ramp; spawn times remain identical at all frame rates.
    const a=Math.min(t,10),b=Math.min(50,Math.max(0,t-10)),d=Math.max(0,t-60)
    return 214*a+1.375*a*a+241.5*b+1.385*b*b+380*d+Math.min(45,d)**2*.55+Math.max(0,d-45)*49.5
  }
  function create(mode,seed,emit=()=>{},practice=-1){
    let z=seed>>>0
    function rand(){ z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296 }
    const s={seed,mode,time:0,dist:0,y:0,v:0,jumps:0,hp:3,inv:0,stars:0,combo:0,max:0,
      charge:0,rush:0,rushes:0,sky:0,lastHit:null,bonus:0,score:0,items:[],over:false,shield:0,cleared:0,acc:0,speed:214}
    const offset=marks[practice]||0
    Object.assign(s,{stage:zone(offset),slide:0,medals:0,lapMask:0,perfect:0,lap:1,practice:practice>=0,offset,slides:0,precise:0,elapsed:0})
    s.time=offset;s.dist=distance(offset)
    let lap=0,buffer=0,planned=-1
    function add(kind,x,y=0,more={}){s.items.push({kind,x,y,...more})}
    if(!offset)for(let j=0;j<3;j++)add('star',100+j*48,26)
    function beat(t,kind,area,prize){
      // C = cone, D = two cones, G = tall gate, S = slide, W = precision window.
      const x=distance(t),pair=kind==='D',high=kind==='G',low=kind==='S'
      const obj=({C:'cone',G:'gate',D:'cone',S:'bar',W:'window'})[kind]
      add(obj,x,0,{at:t,prize})
      if(pair)add('cone',x+73,0,{at:t+.21,tail:true})
      const delta=area>=2?50:42
      for(let j=-2;j<=2;j++)add('star',x+j*delta+(pair?32:0),low?14:(high?153:104)-j*j*13)
      if(prize==='crest')add('crest',x+12,189,{area})
      else if(prize==='sky')add('sky',x+14,184)
      else if(prize==='shield')add('shield',x+38,178)
    }
    function plan(){
      while(planned<s.time+5){
        const group=Math.round((planned<0?0:planned-lap*60))
        const area=marks.indexOf(group)
        const base=lap*60,step=marks[area+1]
        const choose=chars=>chars[Math.floor(rand()*chars.length)]
        const row=(t,code,prize)=>{if(t+base>=offset)beat(t+base,code,area,prize)}
        if(area===0&&lap===0){
          row(2.12,'C');row(3.85,'C','sky');row(5.61+rand()*.21,'C');row(8.15,'G','crest')
        }else{
          // Fixed first cue for a new skill, followed by seeded syncopation and a high crest.
          const start=marks[area],end=step-1.65
          const tutorial=lap===0
          const pattern=tutorial?['C','S','W','G'][area]:choose('SWGD')
          let time=start+(tutorial?1.75:1.06)
          row(time,pattern)
          let prev=pattern,n=0
          while(true){
            const gap=(tutorial?[1.55,1.34,1.16,.95][area]:.88)+rand()*(tutorial?.31:.21)
            const min=prev==='G'||prev==='bonus'?1.32:['D','W','C'].includes(prev)?1.075:.79
            time+=Math.max(gap,min)+(n%4===3?.17:0)
            if(time>end-1.34)break
            let code=choose(tutorial&&area===1?'SGCD':tutorial&&area===2?'WSGDWC':'GWSDWSC')
            if(n===0)code='C'
            if(prev===code&&n>0)code=prev==='S'?'G':'S'
            if(prev==='G'&&code==='G')code='S'
            const reward=n===0&&area===1&&tutorial?'shield':code==='C'&&n%2===0?'sky':undefined
            row(time,code,reward);prev=reward?'bonus':code;n++
          }
          row(end,'G','crest')
        }
        planned=base+step
        if(area===3)lap++
        s.items.sort((a,b)=>a.x-b.x)
      }
    }
    plan()
    function slide(){
      if(s.over||s.slide>.1)return false
      s.slide=.72;buffer=0
      if(s.y>0)s.v=-900
      emit('slide');return true
    }
    function jump(){
      if(s.over)return false
      if(s.jumps>=2){if(s.y<22&&s.v<0)buffer=.09;return false}
      s.slide=0
      // A quick second tap should still lift the runner over a high gate.
      s.v=s.jumps?Math.max(324,Math.sqrt(Math.max(0,2*920*(143-s.y)))):436;s.jumps++
      emit('jump',s.jumps);return true
    }
    function charge(){
      if(s.rush>0)return
      if(++s.charge===3){
        s.charge=0;s.rush=5;s.rushes++;emit('rush')
      }
    }
    function tick(){
      s.rush=Math.max(0,s.rush-step)
      if(s.rush<1e-8)s.rush=0
      s.elapsed+=step;s.time=offset+s.elapsed
      const pos=distance(s.time)
      s.speed=(pos-s.dist)/step;s.dist=pos;s.slide=Math.max(0,s.slide-step)
      if(!s.practice&&zone(s.time)!==s.stage&&!(mode==='d'&&s.time>=60)){
        s.stage=zone(s.time)
        if(s.stage===0){s.lap++;s.lapMask=0}
        emit('stage',s.stage)
      }
      s.inv=Math.max(0,s.inv-step);buffer=Math.max(0,buffer-step)
      s.v-=920*step;s.y+=s.v*step
      if(s.y<=0){if(s.jumps)emit('land');s.y=s.v=s.jumps=0;if(buffer){buffer=0;jump()}}
      plan()
      for(const o of s.items){
        if(o.done)continue
        const dx=o.x-s.dist
        if(o.kind==='crest'){
          if(Math.abs(dx)<26&&s.y+55>=o.y){
            o.done=true;s.medals|=1<<o.area;s.lapMask|=1<<o.area;s.bonus+=150
            if(s.lapMask===15){s.bonus+=1000;s.perfect++}
            emit('crest',o)
          }
        }else if(o.kind==='sky'){
          if(Math.abs(dx)<27&&s.y+55>=o.y){
            o.done=true;s.sky++;s.bonus+=80;emit('sky',o);charge()
          }
        }else if(o.kind==='star'||o.kind==='shield'){
          if(Math.abs(dx)<23&&((o.y>s.y-15&&o.y<s.y+61)||(s.rush>0&&o.kind==='star'))){
            o.done=true
            if(o.kind==='shield'){s.shield=1;emit('shield',o)}
            else {
              s.stars++;s.combo++;s.max=Math.max(s.max,s.combo)
              const points=(s.combo%5===0?50:10)*(s.rush>0?2:1);s.bonus+=points;emit('star',{...o,points})
            }
          }else if(dx< -24&&!o.missed){s.combo=0;o.missed=true}
        }else if(Math.abs(dx)<(o.kind==='cone'?15:22)&&
          (o.kind==='bar'?!(s.slide>0&&s.y<4):
           o.kind==='window'?s.y<48||s.y>116:
           s.y<(o.kind==='gate'?112:31))){
          o.done=true
          if(s.inv<=0){
            s.inv=1.1
            if(s.shield){s.shield=0;emit('block')}
            else{s.hp--;s.combo=0;s.lastHit=o.kind;emit('hurt',o.kind)}
          }
        }else if(dx< -23){o.done=true;s.cleared++;if(o.kind==='bar')s.slides++;if(o.kind==='window')s.precise++;charge();emit('clear',o)}
      }
      while(s.items.length&&s.items[0].x<s.dist-400)s.items.shift()
      s.score=Math.floor((s.dist-distance(offset))/10)+s.bonus
      if(!s.hp||(s.practice?s.time+1e-7>=marks[practice+1]:mode==='d'&&s.time+1e-7>=length)){
        s.over=true;emit('end',s.hp?'finish':'collision')
      }
    }
    function advance(dt){
      s.acc+=Math.max(0,Math.min(.1,dt))
      while(s.acc+1e-10>=step&&!s.over){s.acc-=step;tick()}
    }
    return {s,jump,slide,advance}
  }
  const api={daily,parseLink,create,length,marks,areas,medals,kits,locks,xpLevels,level,count,owns,xpFor,titles,zone}
  if(typeof module!=='undefined')module.exports=api
  else root.Track=api
})(typeof window==='undefined'?{}:window)
