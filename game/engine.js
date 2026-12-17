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
  const heroes=[
    {name:'青禾',skill:'风盾',cost:0,color:'#c2f670',rate:[6,5,4],desc:n=>'每圈越过 '+n+' 个障碍，获得护盾'},
    {name:'弥音',skill:'引力',cost:8,color:'#ffabc9',rate:[10,8,6],desc:n=>'每拾取 '+n+' 颗黄星，自动吸星 2 秒'},
    {name:'澜',skill:'回潮',cost:40,color:'#83e9ff',rate:[3,2,1],desc:n=>'每滑过 '+n+' 道红门，回复一颗心'},
    {name:'绯羽',skill:'追击',cost:100,color:'#ffb369',rate:[3,2,1],desc:n=>'每反击 '+n+' 次，追加 1 点伤害'}
  ]
  // Active skills share one input. Strength is read from the selected runner's own XP.
  const moves=[
    {name:'青岚破阵',duration:[2.6,3.3,4],describe:i=>[2.6,3.3,4][i]+' 秒穿障反击',notes:[392,587,784,988,1175,1568]},
    {name:'星律狂想',duration:[5,5,5],describe:i=>'吸星 ×'+(3+i)+' · 持续 5 秒',notes:[659,988,830,1318,988,1661,1976]},
    {name:'沧海回澜',duration:[3,3,3],describe:i=>'回 '+(1+i)+' 心 · 无敌 3 秒',notes:[988,784,523,659,784,1046,1568]},
    {name:'焰羽天落',duration:[2,2,2],describe:i=>'破障 2 秒 · 首领 −'+(2+i),notes:[196,294,392,587,784,1175,1568]}
  ]
  const ranks=[0,90,300],rank=xp=>ranks.filter(v=>xp>=v).length
  const trials={rings:{name:'星环试炼',duration:20,first:6},duel:{name:'双王连战',duration:24,first:12},secret:{name:'星蚀秘境',duration:18,first:18}}
  const bosses=['花面狐','极夜枭']
  const xpFor=s=>s.practice?0:(s.cleared+s.disarmed)*3+s.sky*4+Math.floor(s.stars/4)+count(s.medals)*12+(s.hp&&s.mode==='d'&&!s.trial?20:0)+s.defeats*12+s.rings*3
  function awards(s,stats){
    if(s.practice)return {xp:0,crystals:0,newHeroes:[],first:0}
    const xp=xpFor(s),id=s.trial==='rings'?1:s.trial==='duel'?2:s.trial==='secret'?4:0
    const first=id&&s.won&&!(stats.wins&id)?trials[s.trial].first:0
    const crystals=Math.floor((s.cleared+s.disarmed)/2)+count(s.medals)*2+s.defeats*4+Math.floor(s.rings/3)+first
    const newHeroes=heroes.filter(h=>stats.crystals<h.cost&&stats.crystals+crystals>=h.cost).map(h=>h.name)
    const oldRank=rank(stats.training[s.hero])
    stats.xp+=xp;stats.crystals+=crystals;stats.training[s.hero]+=xp
    stats.medals|=s.medals;stats.runs++
    if(s.won)stats.wins|=id
    if(id)stats.records[s.trial]=Math.max(stats.records[s.trial]||0,s.score)
    return {xp,crystals,newHeroes,first,promoted:rank(stats.training[s.hero])>oldRank}
  }
  function zone(t){const n=t%60;return n<10?0:n<24?1:n<40?2:3}
  function distance(t){
    // Integral of a continuous speed ramp; spawn times remain identical at all frame rates.
    const a=Math.min(t,10),b=Math.min(50,Math.max(0,t-10)),d=Math.max(0,t-60)
    return 214*a+1.375*a*a+241.5*b+1.385*b*b+380*d+Math.min(45,d)**2*.55+Math.max(0,d-45)*49.5
  }
  function create(mode,seed,emit=()=>{},practice=-1,opts={}){
    const trial=practice<0&&Object.prototype.hasOwnProperty.call(trials,opts.trial)?opts.trial:''
    const hero=heroes[opts.hero]?opts.hero:0,tier=rank(opts.training||0)
    const rate=heroes[hero].rate[tier-1],skills=trial!=='rings'&&(!!trial||practice>=0||mode==='c')
    let z=seed>>>0
    function rand(){ z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296 }
    const s={seed,mode,time:0,dist:0,y:0,v:0,jumps:0,hp:3,inv:0,stars:0,combo:0,max:0,
      charge:0,rush:0,rushes:0,sky:0,lastHit:null,bonus:0,score:0,items:[],over:false,shield:0,cleared:0,acc:0,speed:214}
    const offset=marks[practice]||0
    Object.assign(s,{stage:zone(offset),slide:0,medals:0,lapMask:0,perfect:0,lap:1,practice:practice>=0,offset,slides:0,precise:0,elapsed:0})
    Object.assign(s,{trial,hero,tier,skills,magnet:0,ability:0,boss:null,defeats:0,bossMask:0,counters:0,disarmed:0,lapClears:0,rings:0,won:false})
    Object.assign(s,{energy:skills?(trial||s.practice?100:40):0,active:0,duration:moves[hero].duration[tier-1],casts:0,seals:0,portals:[],victory:null})
    if(trial)s.stage=trial==='secret'?3:trial==='rings'?2:1
    s.time=offset;s.dist=distance(offset)
    let lap=0,buffer=0,planned=-1
    function add(kind,x,y=0,more={}){s.items.push({kind,x,y,...more})}
    if(!offset&&!trial)for(let j=0;j<3;j++)add('star',100+j*48,26)
    function beat(t,kind,area,prize,attack){
      // C = cone, D = two cones, G = tall gate, S = slide, W = precision window.
      const x=distance(t),pair=kind==='D',high=kind==='G',low=kind==='S'
      const obj=({C:'cone',G:'gate',D:'cone',S:'bar',W:'window'})[kind]
      add(obj,x,0,{at:t,prize,attack})
      if(pair)add('cone',x+73,0,{at:t+.21,tail:true})
      const delta=area>=2?50:42
      for(let j=-2;j<=2;j++)add('star',x+j*delta+(pair?32:0),low?14:(high?153:104)-j*j*13)
      if(prize==='crest')add('crest',x+12,189,{area})
      else if(prize==='sky')add('sky',x+14,184)
      else if(prize==='shield')add('shield',x+38,178)
    }
    // A missed or shielded attack never damages a boss. Each pattern allows one mistake.
    function wave(id,base,stamp){
      const pattern=id?['WSGSWCG','SGWCWSG','GWSCWSG']:['SCGSG','GSSCG','CSGSG']
      const move=pattern[Math.floor(rand()*pattern.length)]
      const at=id?[0,1.65,3.23,4.72,6.13,7.45,9.35]:[0,1.68,3.31,4.79,6.35]
      for(let i=0;i<move.length;i++){
        const time=base+at[i]
        if(time>=offset)beat(time,move[i],id?3:1,stamp&&i===move.length-1?'crest':undefined,id)
      }
    }
    if(trial==='rings'){
      const seq=['MHLHMLHMHLHM','MLHMHLMHLMLH','MHMLHMLHLHMH','MLHMLHMHLMHL'][Math.floor(rand()*4)]
      for(let i=0;i<12;i++){
        const at=1.95+i*1.48,band=seq[i]
        add('ring',distance(at),{L:16,M:120,H:176}[band],{band,at})
      }
    }
    if(trial==='duel'){wave(0,2,false);wave(1,13,false)}
    if(trial==='secret'){
      // The player must save a cast for each eclipse. Portals are independent of collision order.
      s.portals=[4,10,16].map(at=>({at,done:false}))
      const course=['SCGWSGCS','GWSCGSWC','CWGSCWGS'][Math.floor(rand()*3)]
      ;[1.45,2.95,5.1,6.65,8.4,11.1,12.7,14.4].forEach((at,i)=>beat(at,course[i],3))
    }
    function plan(){
      if(trial)return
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
          const start=marks[area],end=area===1?16:area===3?49:step-1.65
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
          if(area===1||area===3)wave(area===3?1:0,base+end,true)
          else row(end,'G','crest')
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
    let nextBoss=-1
    function ability(){
      s.ability++;emit('ability',hero)
    }
    function encounter(){
      if(trial==='rings'||trial==='secret')return
      const local=s.time%60
      if(trial==='duel'&&s.time>=11&&s.stage===1){s.stage=3;emit('stage',3)}
      const id=trial==='duel'?(s.stage===1?0:1):
        local>=14.45&&local<24?0:local>=47.4&&local<60?1:-1
      if(id===nextBoss)return
      nextBoss=id
      if(id<0){s.boss=null;return}
      const max=id?6:4
      s.boss={id,hp:max,max,hit:-1,phase:1,damage:0}
      emit('boss',id)
    }
    function fill(n){
      if(!skills||s.energy===100||(s.active>0&&trial!=='secret'))return
      s.energy=Math.min(100,s.energy+n)
      if(s.energy===100)emit('ready',hero)
    }
    function cast(){
      if(!skills||s.over||s.active>0||s.energy!==100)return false
      s.energy=0;s.active=s.duration;s.casts++
      if(hero===1)s.magnet=Math.max(s.magnet,s.duration)
      if(hero===2){s.hp=Math.min(3,s.hp+tier);s.inv=Math.max(s.inv,s.duration)}
      emit('cast',hero)
      if(hero===3&&trial==='duel'&&!s.boss)encounter()
      if(hero===3&&s.boss?.hp)strike(s.boss,tier+1)
      return true
    }
    function clear(o){
      fill(trial==='secret'?50:20)
      s.cleared++;s.lapClears++
      if(o.kind==='bar')s.slides++
      if(o.kind==='window')s.precise++
      if(skills&&hero===0&&s.lapClears===rate){s.shield=1;ability()}
      if(skills&&hero===2&&o.kind==='bar'&&s.slides%rate===0&&s.hp<3){s.hp++;ability()}
      charge();emit('clear',o)
      const b=s.boss
      if(!b||b.hp<=0||o.attack!==b.id)return
      s.counters++
      const extra=skills&&hero===3&&s.counters%rate===0&&b.hp>1
      if(extra)ability()
      strike(b,extra?2:1)
    }
    function strike(b,damage){
      b.hit=s.time;b.damage=Math.min(b.hp,damage)
      b.hp=Math.max(0,b.hp-b.damage);s.bonus+=b.phase===2?80:40
      if(b.hp<=b.max/2)b.phase=2
      emit('counter',b)
      if(!b.hp){
        s.bonus+=b.id?450:250;s.defeats++;s.bossMask|=1<<b.id
        // Disarm the rest of this wave. Keep its star arcs, including the crest jump.
        for(const item of s.items)if(item.attack===b.id&&!item.done&&item.at>s.time&&item.at-s.time<10){item.disarmed=true;s.disarmed++}
        s.victory={at:s.time,id:b.id};emit('defeat',b.id)
      }
    }
    function tick(){
      s.active=Math.max(0,s.active-step)
      if(s.active<1e-8)s.active=0
      s.magnet=Math.max(0,s.magnet-step)
      s.rush=Math.max(0,s.rush-step)
      if(s.rush<1e-8)s.rush=0
      s.elapsed+=step;s.time=offset+s.elapsed
      const pos=distance(s.time)
      s.speed=(pos-s.dist)/step;s.dist=pos;s.slide=Math.max(0,s.slide-step)
      if(!trial&&!s.practice&&zone(s.time)!==s.stage&&!(mode==='d'&&s.time>=60)){
        s.stage=zone(s.time)
        if(s.stage===0){s.lap++;s.lapMask=0;s.lapClears=0}
        emit('stage',s.stage)
      }
      encounter()
      for(const p of s.portals)if(!p.done&&s.time+1e-7>=p.at){
        p.done=true;p.lit=s.active>0
        if(p.lit){s.seals++;s.bonus+=300}
        emit('portal',p.lit)
      }
      s.inv=Math.max(0,s.inv-step);buffer=Math.max(0,buffer-step)
      s.v-=920*step;s.y+=s.v*step
      if(s.y<=0){if(s.jumps)emit('land');s.y=s.v=s.jumps=0;if(buffer){buffer=0;jump()}}
      plan()
      for(const o of s.items){
        if(o.done||o.disarmed)continue
        const dx=o.x-s.dist
        if(o.kind==='ring'){
          if(Math.abs(dx)<24&&(o.band==='L'?s.slide>0&&s.y<4:o.band==='H'?s.y>=134:s.y>=58&&s.y<=115)){
            o.done=true;s.rings++;s.bonus+=100;emit('ring',o)
          }else if(dx< -24){o.done=true;emit('ring_miss',o)}
        }else if(o.kind==='crest'){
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
          if(Math.abs(dx)<23&&((o.y>s.y-15&&o.y<s.y+61)||((s.rush>0||s.magnet>0)&&o.kind==='star'))){
            o.done=true
            if(o.kind==='shield'){s.shield=1;emit('shield',o)}
            else {
              s.stars++;s.combo++;fill(2);
              if(skills&&hero===1&&s.stars%rate===0){s.magnet=Math.max(2,s.magnet);ability()}
              s.max=Math.max(s.max,s.combo)
              const points=(s.combo%5===0?50:10)*(hero===1&&s.active>0?2+tier:s.rush>0?2:1);s.bonus+=points;emit('star',{...o,points})
            }
          }else if(dx< -24&&!o.missed){s.combo=0;o.missed=true}
        }else if(s.active>0&&(hero===0||hero===3)&&dx<(hero===3?106:29)){
          o.done=true;o.blown=true;emit('shatter',o);clear(o)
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
        }else if(dx< -23){o.done=true;clear(o)}
      }
      while(s.items.length&&s.items[0].x<s.dist-400)s.items.shift()
      s.score=Math.floor((s.dist-distance(offset))/10)+s.bonus
      if(!s.hp||(trial?s.elapsed+1e-7>=trials[trial].duration:s.practice?s.time+1e-7>=marks[practice+1]:mode==='d'&&s.time+1e-7>=length)){
        s.over=true;s.won=!!s.hp&&(trial==='rings'?s.rings>=9:trial==='duel'?s.bossMask===3:trial==='secret'?s.seals>=2:true)
        emit('end',s.won?'finish':s.hp?'short':'collision')
      }
    }
    function advance(dt){
      s.acc+=Math.max(0,Math.min(.1,dt))
      while(s.acc+1e-10>=step&&!s.over){s.acc-=step;tick()}
    }
    return {s,jump,slide,cast,advance}
  }
  const cues=Object.fromEntries(moves.map((m,i)=>['ult'+i,m.notes]))
  cues.victory=[523,659,784,1046,784,1046,1318,1568]
  const api={cues,distance,heroes,moves,bosses,trials,ranks,rank,awards,daily,parseLink,create,length,marks,areas,medals,kits,locks,xpLevels,level,count,owns,xpFor,titles,zone}
  if(typeof module!=='undefined')module.exports=api
  else root.Track=api
})(typeof window==='undefined'?{}:window)
