// All coordinates are logical track units. Fixed-step simulation is independent of screen width.
;(function (root) {
  const R=typeof module!=='undefined'?require('./stride.js'):root.Stride
  const X=typeof module!=='undefined'?require('./eclipse.js'):root.Eclipse
  const N=typeof module!=='undefined'?require('./nova.js'):root.Nova
  const B=typeof module!=='undefined'?require('./bonds.js'):root.Bonds
  const D=typeof module!=='undefined'?require('./depths.js'):root.Depths
  const V=typeof module!=='undefined'?require('./voyage.js'):root.Voyage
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
  const kits=['青柠','樱桃','冰蓝','紫电','流火','金翼','星纱','龙焰']
  const locks=[1,2,4,6,8,0]
  const level=xp=>xpLevels.filter(n=>xp>=n).length
  const count=mask=>[1,2,4,8].filter(n=>mask&n).length
  const owns=(stats,i)=>i>=6?i<=7&&stats.bestStreak>=i-4:i===5?stats.medals===15:level(stats.xp)>=locks[i]
  const heroes=[
    {name:'青禾',skill:'风盾',cost:0,color:'#c2f670',rate:[6,5,4],desc:n=>'每圈越过 '+n+' 个障碍，获得护盾'},
    {name:'弥音',skill:'引力',cost:8,color:'#ffabc9',rate:[10,8,6],desc:n=>'每拾取 '+n+' 颗黄星，自动吸星 2 秒'},
    {name:'澜',skill:'回潮',cost:40,color:'#83e9ff',rate:[3,2,1],desc:n=>'每滑过 '+n+' 道红门，回复一颗心'},
    {name:'绯羽',skill:'追击',cost:100,color:'#ffb369',rate:[3,2,1],desc:n=>'每反击 '+n+' 次，追加 1 点伤害'},
    {name:'朔月',skill:'月痕',cost:Infinity,color:'#d7b7ff',rate:[5,4,3],desc:n=>'每过 '+n+' 障碍，回 25 能量并加 80 分'}
  ]
  // Active skills share one input. Strength is read from the selected runner's own XP.
  const moves=[
    {name:'青岚破阵',duration:[2.6,3.3,4],describe:i=>[2.6,3.3,4][i]+' 秒穿障反击',notes:[392,587,784,988,1175,1568]},
    {name:'星律狂想',duration:[5,5,5],describe:i=>'吸星 ×'+(3+i)+' · 持续 5 秒',notes:[659,988,830,1318,988,1661,1976]},
    {name:'沧海回澜',duration:[3,3,3],describe:i=>'回 '+(1+i)+' 心 · 无敌 3 秒',notes:[988,784,523,659,784,1046,1568]},
    {name:'焰羽天落',duration:[2,2,2],describe:i=>'破障 2 秒 · 首领 −'+(2+i),notes:[196,294,392,587,784,1175,1568]},
    {name:'月影双生',duration:[3,4,5],describe:i=>(3+i)+' 秒闪避反击 +1',notes:[523,784,1046,988,1318,1568,2093]}
  ]
  const ranks=[0,90,300],rank=xp=>ranks.filter(v=>xp>=v).length
  const trials={eclipse:{name:'蚀日凰',duration:35},ghost:{name:'幽灵竞速',duration:60},expedition:{name:'赛季冒险'},abyss:{name:'无尽深渊'},rift:{name:'秘岛'},weekly:{name:'世界首领',duration:26},chapter:{name:'冒险',first:0},rings:{name:'星环试炼',duration:20,first:6},duel:{name:'双王连战',duration:24,first:12},secret:{name:'星蚀秘境',duration:18,first:18},dragon:{name:'龙王远征',duration:38,first:24}}
  const bosses=['花面狐','极夜枭','烬日龙','星鲸']
  const schools=['雷','星','潮'],tints=['#ffb766','#e0acff','#77ecf4']
  // Each family deals three of its four cards in a seeded order. The course uses a separate RNG.
  const perks=[
    ['奔雷','越障额外回 12 能量'],['雷鸣','破甲后每逢第 3 击多打 1 点'],['长风','大招持续时间延长 1 秒'],['霹雳','每次破甲时回满能量'],
    ['繁星','每第 5 颗连星额外加 100 分'],['引星','滑铲时吸星 1.5 秒'],['星火','每颗黄星额外回 3 能量'],['星瀑','每次开大加 200 分'],
    ['潮盾','回复 1 心并获得护盾'],['甘霖','每越过 4 个障碍回复 1 心'],['回浪','受伤或挡伤时回 60 能量'],['冰镜','每次破甲获得护盾']
  ]
  const evolutions=[
    ['风暴返还','开大后立刻返还 35 能量'],['音爆连奏','大招每吸 5 星追击龙王 1 点'],
    ['怒海反击','大招期间自动破障并反击'],['燃羽连射','破甲后开大多造成 1 点伤害'],['月华引力','月影双生期间同时吸星']
  ]
  function deck(seed){
    let n=(seed^0x72a4ba32)>>>0
    const shuffle=list=>{
      for(let i=list.length-1;i>0;i--){
        n=(Math.imul(n,1664525)+1013904223)>>>0
        const j=Math.floor(n/4294967296*(i+1))
        ;[list[i],list[j]]=[list[j],list[i]]
      }
      return list
    }
    const rows=[0,4,8].map(i=>shuffle([i,i+1,i+2,i+3]))
    return [0,1,2].map(i=>shuffle(rows.map(row=>row[i])))
  }
  function combo(picks){
    const groups=schools.map((_,i)=>picks.filter(card=>Math.floor(card/4)===i).length)
    const max=Math.max(...groups)
    return {groups,evolved:max>=2,overdrive:max===3,rainbow:picks.length===3&&max===1}
  }
  const xpFor=s=>s.practice?0:(s.cleared+s.disarmed)*3+s.sky*4+Math.floor(s.stars/4)+count(s.medals)*12+(s.hp&&s.mode==='d'&&!s.trial?20:0)+s.defeats*12+s.rings*3
  function awards(s,stats,day=daily()){
    if(s.practice)return {xp:0,crystals:0,newHeroes:[],first:0}
    const xp=xpFor(s),id=s.trial==='rings'?1:s.trial==='duel'?2:s.trial==='secret'?4:s.trial==='dragon'?8:0
    const first=id&&s.won&&!(stats.wins&id)?trials[s.trial].first:0
    const voyage=stats.voyage?V.settle(stats.voyage,s,day):{bonus:0}
    const deep=stats.depth?D.settle(stats.depth,s,day):{}
    const crystals=voyage.bonus+Math.floor((s.cleared+s.disarmed)/2)+count(s.medals)*2+s.defeats*4+Math.floor(s.rings/3)+first
    const newHeroes=heroes.filter(h=>stats.crystals<h.cost&&stats.crystals+crystals>=h.cost).map(h=>h.name)
    if(voyage.newMoon)newHeroes.push(heroes[4].name)
    const oldRank=rank(stats.training[s.hero])
    stats.xp+=xp;stats.crystals+=crystals;stats.training[s.hero]+=xp
    stats.medals|=s.medals;stats.runs++
    let outfit=''
    if(s.trial==='dragon'){
      stats.streak=s.won?(stats.streak||0)+1:0
      if(stats.streak>(stats.bestStreak||0)){
        stats.bestStreak=stats.streak
        if(stats.streak===2||stats.streak===3)outfit=kits[stats.streak+4]
      }
    }
    if(s.won)stats.wins|=id
    if(s.trial)stats.records[s.trial]=Math.max(stats.records[s.trial]||0,s.score)
    return {bonds:B.settle(stats.bonds,s,day),xp,crystals,newHeroes,first,outfit,voyage,deep,promoted:rank(stats.training[s.hero])>oldRank}
  }
  function zone(t){const n=t%60;return n<10?0:n<24?1:n<40?2:3}
  function distance(t){
    // Integral of a continuous speed ramp; spawn times remain identical at all frame rates.
    const a=Math.min(t,10),b=Math.min(50,Math.max(0,t-10)),d=Math.max(0,t-60)
    return 214*a+1.375*a*a+241.5*b+1.385*b*b+380*d+Math.min(45,d)**2*.55+Math.max(0,d-45)*49.5
  }
  function create(mode,seed,emit=()=>{},practice=-1,opts={}){
    const chapter=practice<0&&opts.trial==='chapter'&&Number.isInteger(opts.chapter)&&V.levels[opts.chapter]?opts.chapter:-1
    const mission=V.levels[chapter]
    const trial=mission?'chapter':opts.trial!=='chapter'&&practice<0&&Object.prototype.hasOwnProperty.call(trials,opts.trial)?opts.trial:''
    const final=trial==='eclipse',ghost=trial==='ghost'
    if(ghost)seed=X.track
    const hero=ghost?0:heroes[opts.hero]?opts.hero:0,tier=rank(opts.training||0)
    const rate=heroes[hero].rate[tier-1],skills=!ghost&&trial!=='rings'&&(!!trial||practice>=0||mode==='c')
    let z=seed>>>0
    function rand(){ z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296 }
    const s={seed,mode,time:0,dist:0,y:0,v:0,jumps:0,hp:3,inv:0,stars:0,combo:0,max:0,
      charge:0,rush:0,rushes:0,sky:0,lastHit:null,bonus:0,score:0,items:[],over:false,shield:0,cleared:0,acc:0,speed:214}
    const offset=marks[practice]||0
    Object.assign(s,{stage:zone(offset),slide:0,medals:0,lapMask:0,perfect:0,lap:1,practice:practice>=0,offset,slides:0,precise:0,elapsed:0})
    Object.assign(s,{trial,hero,tier,skills,magnet:0,ability:0,boss:null,defeats:0,bossMask:0,counters:0,disarmed:0,lapClears:0,rings:0,won:false})
    Object.assign(s,{energy:skills?(trial||s.practice?100:40):0,active:0,duration:moves[hero].duration[tier-1],casts:0,seals:0,portals:[],victory:null})
    if(ghost)s.replay={seed,ticks:0,frames:[0,0]}
    if(trial&&!ghost)s.stage=trial==='secret'?3:trial==='rings'?2:1
    const abyss=trial==='abyss',weekly=trial==='weekly',rift=trial==='rift'
    const expedition=trial==='expedition'
    const deep=final||abyss||weekly||rift||expedition
    const suit=(deep||mission)&&D.sets[opts.suit]?opts.suit:-1
    const gear=(deep||mission)&&suit<0&&V.relics[opts.gear]?opts.gear:-1
    const wears=id=>gear===id||suit>=0&&(D.sets[suit][1]===id||D.sets[suit][2]===id)
    Object.assign(s,{deep,suit,chain:0,extraTime:0,route:D.routes[opts.route]?opts.route:0})
    if(weekly)s.week=D.week(opts.day||daily())
    if(expedition){
      const cycle=B.cycle(opts.day||daily())
      s.tour=s.island=N.stage(cycle,[0,1,2].includes(opts.stop)?opts.stop:0)
      s.stage=s.tour.area
      if(s.tour.index===2)s.boss=N.mutant(s.tour.variant,3)
    }
    if(rift){s.island=D.routes[s.route];s.stage=s.island.area}
    if(deep||mission){
      s.energy=wears(0)?80:40
      if(wears(3))s.shield=1
      if(wears(5))s.duration++
    }
    Object.assign(s,{chapter,level:mission,gear,impacts:0})
    if(mission)s.stage=mission.area
    const baseDuration=s.duration
    if(abyss)Object.assign(s,{floors:0,banked:0,earned:0,boon:-1,lastDust:0})
    const powers=opts.bonds&&(deep||mission)
    const nova=powers&&opts.nova?N.attach(s,opts.nova,n=>fill(n,true),emit):null
    const companion=powers?B.attach(s,opts.bonds,wears,(name,id)=>{
      if(name==='assist'){nova?.assist();evolution?.assist();stride?.assist()}
      emit(name,id)
    },n=>fill(n,true)):null
    const evolution=nova&&opts.eclipse?X.attach(s,opts.eclipse,n=>fill(n,true)):null
    const stride=evolution&&opts.stride?R.attach(s,opts.stride,n=>fill(n,true),emit):null
    const dragon=trial==='dragon',armored=weekly||dragon||mission?.boss===2,drafts=dragon?deck(seed):[]
    Object.assign(s,{picks:[],choices:dragon?drafts[0]:null,...combo([]),song:0,wardClears:0})
    const has=id=>dragon&&s.picks.includes(id)
    function pick(index){
      if(!s.choices||!Number.isInteger(index)||index<0||index>2)return false
      if(abyss){
        if(s.offers){
          const id=X.choose(s,index)
          nextFloor();emit('omen',id);return true
        }
        if(s.encounter!=null){
          if(!B.choose(s,index))return false
          nextFloor();emit('pact',s.pact);return true
        }
        const id=s.choices[index];s.boon=id;s.choices=null
        if(id===0&&s.hp<3)s.hp++
        else if(id<=1)s.shield=1
        if(id===1)s.energy=Math.min(100,s.energy+25)
        if(id===2)s.energy=100
        if(id===3){s.energy=Math.min(100,s.energy+40);s.magnet=7}
        nextFloor();emit('boon',id);return true
      }
      const card=s.choices[index],was=s.evolved
      s.picks.push(card);s.choices=null;Object.assign(s,combo(s.picks))
      if(card===8){s.hp=Math.min(3,s.hp+1);s.shield=1}
      s.duration+=Number(card===2)+Number(s.overdrive)
      if(s.rainbow)s.shield=1
      if(s.picks.length===3){s.energy=100;s.active=0;s.inv=0;s.magnet=0}
      emit('pick',card)
      if(!was&&s.evolved)emit('evolve',hero)
      return true
    }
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
    if(mission){
      Array.from(mission.course).forEach((kind,i)=>{
        const at=mission.times[i]
        if('LMH'.includes(kind))add('ring',distance(at),{L:16,M:120,H:176}[kind],{band:kind,at})
        else beat(at,kind,mission.area,undefined,mission.boss)
      })
    }
    function nextFloor(){
      const row=D.floor(s.floors+1,rand,s.omen===3)
      s.boss=null;s.victory=null;s.prizeDrop=null;s.fused=false
      if(row.elite&&nova)s.boss=N.mutant(((seed>>>0)%3+Math.floor(s.floors/3))%3,s.floors+1)
      s.stage=s.floors%4;s.elite=row.elite;s.floorHits=s.impacts;s.floorStars=s.stars;s.floorRings=s.rings
      s.until=s.time+row.duration;s.duration=baseDuration+Number(s.boon===2)
      s.active=0;s.inv=0;s.lapClears=0
      for(const [dt,kind] of row.beats){
        const at=s.time+dt
        if('LMH'.includes(kind))add('ring',distance(at),{L:16,M:120,H:176}[kind],{band:kind,at})
        else beat(at,kind,s.stage,undefined,s.boss?.id)
      }
    }
    function leave(){
      if(!abyss||s.over||!s.choices)return false
      s.choices=null;s.over=true;s.won=true;emit('end','finish');return true
    }
    if(final){
      s.island={name:'蚀日凰',key:'defeats',goal:1,duration:35}
      s.boss={id:5,hp:15,max:15,damage:0,hit:-1}
      X.phase(s,0)
      for(const [,base,,,rows,gap] of X.stages){
        let at=base+1.8
        for(const kind of rows[Math.floor(rand()*rows.length)]){
          if('LMH'.includes(kind))add('ring',distance(at),{L:16,M:120,H:176}[kind],{band:kind,at})
          else beat(at,kind,3,undefined,5)
          at+=Math.max(gap,'GH'.includes(kind)?1.36:0)
        }
      }
    }
    if(abyss)nextFloor()
    if(rift||expedition){
      Array.from(s.island.course).forEach((kind,i)=>{
        const at=1.9+i*s.island.gap
        if('LMH'.includes(kind))add('ring',distance(at),{L:16,M:120,H:176}[kind],{band:kind,at})
        else beat(at,kind,s.stage,undefined,s.boss?.id)
      })
    }
    if(weekly){
      s.stage=3
      for(let part=0;part<2;part++)Array.from(D.weeklyRow(s.week,part)).forEach((kind,i)=>{
        beat((part?14:1.95)+i*(part?1.34:1.43),kind,3,undefined,3)
      })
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
    if(dragon){
      // Safe gaps at 9 and 18 seconds let the player read and resume without losing a beat.
      const patterns=[['CSGCW','CGSCG','CSWCG'],['SWGSC','CGSWS','GWSGC'],
        ['SGWCSG','CWGSGW','WSGCSW'],['GSWGCS','WCGSWG','SWGWSG']]
      for(let j=0;j<4;j++){
        const row=patterns[j][Math.floor(rand()*3)]
        const times=[[1.85,3.38,4.86,6.34,7.82],[10.6,12.02,13.43,14.85,16.28],
          [19.94,21.32,22.68,24.05,25.42,26.78],[29.6,30.92,32.25,33.6,34.94,36.29]][j]
        times.forEach((at,i)=>beat(at,row[i],j===0?1:2,undefined,j<2?undefined:2))
      }
    }
    function plan(){
      if(trial&&!ghost)return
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
      if(s.choices||s.over||s.slide>.1)return false
      s.slide=s.skyId===1?.54:.72;buffer=0
      if(s.y>0)s.v=-900
      if(has(5)||wears(1))s.magnet=Math.max(s.magnet,1.5)
      emit('slide');return true
    }
    function jump(){
      if(s.choices||s.over)return false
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
      if(final){
        const b=s.boss
        if(b.phase<3&&s.time+1e-7>=X.stages[b.phase][1]){
          if(b.hp>b.floor){s.over=true;emit('end','short');return}
          X.phase(s,b.phase);emit('transform',b.phase)
        }
        return
      }
      if(abyss||rift||expedition)return
      if(weekly){
        if(!s.boss){
          s.boss={id:3,hp:12,max:12,hit:-1,phase:1,armor:[2,1,3][s.week.type],damage:0}
          emit('boss',3)
        }
        if(s.time>=13&&s.boss.phase===1){
          s.boss.phase=2;s.boss.armor=[2,3,1][s.week.type];emit('rage')
        }
        return
      }
      if(mission){
        const id=mission.boss
        if(id===undefined)return
        if(!s.boss){
          const max=[4,6,10][id]
          s.boss={id,hp:max,max,hit:-1,phase:1,armor:armored?2:0,damage:0}
          emit('boss',id)
        }
        if(armored&&s.time>=11.1&&s.boss.phase===1){
          s.boss.phase=2;s.boss.armor=2;emit('rage')
        }
        return
      }
      if(trial==='rings'||trial==='secret')return
      if(dragon){
        if(s.time+1e-7>=18&&!s.boss){
          s.boss={id:2,hp:10,max:10,hit:-1,phase:1,armor:2,damage:0}
          emit('boss',2)
        }
        if(s.time+1e-7>=28&&s.boss.phase===1){
          s.boss.phase=2;s.boss.armor=2;emit('rage')
        }
        return
      }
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
    function fill(n,partner=false){
      if(!skills||s.energy===100||(!partner&&s.active>0&&trial!=='secret'))return
      s.energy=Math.min(100,s.energy+n)
      if(s.energy===100)emit('ready',hero)
    }
    function cast(){
      if(s.omen===0||s.choices||!skills||s.over||((dragon||final)&&s.victory)||s.active>0||s.energy!==100)return false
      if(deep||mission){s.duration=baseDuration+Number(s.boon===2)+s.extraTime+(s.petTime||0);s.extraTime=0;s.petTime=0}
      if(suit===4){s.magnet=Math.max(s.magnet,3);emit('set',suit)}
      s.energy=s.evolved&&hero===0?35:0;s.active=s.duration;s.casts++;s.song=0
      companion?.cast();nova?.cast();evolution?.fusion()
      if(has(7))s.bonus+=200
      if(hero===1||hero===4&&s.evolved)s.magnet=Math.max(s.magnet,s.duration)
      if(hero===2){s.hp=Math.min(3,s.hp+tier);s.inv=Math.max(s.inv,s.duration)}
      emit('cast',hero)
      if(hero===3&&trial==='duel'&&!s.boss)encounter()
      if(s.fused&&s.pet===1&&s.boss?.hp)strike(s.boss,s.resonance?3:2)
      if(hero===3&&s.boss?.hp)strike(s.boss,armored?1+(tier===3?1:0)+(s.evolved?1:0):tier+1)
      return true
    }
    function clear(o){
      fill((trial==='secret'?50:s.skyId===2?10:20)+(has(0)?12:0))
      s.cleared++;s.lapClears++
      if(s.omen===2&&!o.blown)s.bonus+=80
      if(has(9)&&++s.wardClears%4===0)s.hp=Math.min(3,s.hp+1)
      if(o.kind==='bar')s.slides++
      if(o.kind==='window'){s.precise++;if(wears(2))s.energy=Math.min(100,s.energy+35)}
      s.chain++
      if(suit===0&&o.kind==='bar'&&s.slides%2===0&&s.hp<3){s.hp++;emit('set',suit)}
      if(suit===1&&o.kind==='window'&&s.precise%2===0){s.extraTime=1;emit('set',suit)}
      if(suit===2&&s.chain%8===0){s.shield=1;emit('set',suit)}
      if(skills&&hero===4&&s.cleared%rate===0){s.energy=Math.min(100,s.energy+25);s.bonus+=80;ability()}
      if((mission||deep)&&hero===4&&s.active>0)s.bonus+=100
      if(skills&&hero===0&&s.lapClears===rate){s.shield=1;ability()}
      if(skills&&hero===2&&o.kind==='bar'&&s.slides%rate===0&&s.hp<3){s.hp++;ability()}
      companion?.clear(o);nova?.clear(o);stride?.clear(o)
      charge();emit('clear',o)
      const b=s.boss
      if(!b||b.hp<=0||o.attack!==b.id)return
      if((b.id===4||final)&&b.armor){
        if(o.blown)return
        b.armor--;s.counters++;strike(b,1,true)
        if(!b.armor){stride?.armor();emit('armor',b.phase)}
        return
      }
      if(armored){
        if(b.phase===1&&b.hp===b.max/2)return
        if(b.armor){
          if(o.blown)return
          b.armor--;s.counters++
          if(!b.armor){
            if(has(3))s.energy=100
            if(has(11))s.shield=1
            stride?.armor();emit('armor',b.phase)
          }
          strike(b,1,true)
          return
        }
      }
      s.counters++
      const extra=skills&&hero===3&&s.counters%(armored?rate+1:rate)===0&&b.hp>1
      if(extra)ability()
      const bonus=s.bolt&&!b.sealed&&b.hp>(b.floor||0)
      if(bonus)s.bolt=false
      strike(b,1+Number(!!bonus)+Number(extra)+Number(hero===4&&s.active>0)+Number(has(1)&&s.counters%3===0))
    }
    function strike(b,damage,manual=false){
      const floor=final?b.floor:armored&&b.phase===1?b.max/2:0
      if(b.sealed||(b.armor&&!manual)||b.hp<=floor)return
      b.hit=s.time;b.damage=Math.min(b.hp-floor,damage)
      b.hp=Math.max(0,b.hp-b.damage);s.bonus+=b.phase===2?80:40
      if(!final&&!armored&&b.hp<=b.max/2)b.phase=2
      emit('counter',b)
      if(!b.hp){
        s.bonus+=[250,450,1000,1500,800,2000][b.id];s.defeats++;s.bossMask|=1<<b.id
        // Disarm the rest of this wave. Keep its star arcs, including the crest jump.
        for(const item of s.items)if(b.id!==4&&item.attack===b.id&&!item.done&&item.at>s.time&&(dragon||weekly||mission||item.at-s.time<10)){item.disarmed=true;s.disarmed++}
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
      if((!trial||ghost)&&!s.practice&&zone(s.time)!==s.stage&&!((mode==='d'||ghost)&&s.time+1e-7>=60)){
        s.stage=zone(s.time)
        if(s.stage===0){s.lap++;s.lapMask=0;s.lapClears=0}
        emit('stage',s.stage)
      }
      if(dragon&&s.picks.length<3&&s.elapsed+1e-7>=9*s.picks.length){
        s.stage=s.picks.length+1;s.choices=drafts[s.picks.length];emit('draft')
      }
      stride?.tick();encounter()
      if(s.over)return
      if(s.omen===0)s.magnet=Math.max(.1,s.magnet)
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
          if(Math.abs(dx)<(s.skyId===3?15:24)&&(o.band==='L'?s.slide>0&&s.y<4:o.band==='H'?s.y>=134:s.y>=58&&s.y<=115)){
            o.done=true;s.rings++;companion?.ring();nova?.ring();stride?.ring()
            if(final&&s.boss.sealed){s.boss.sealed=false;emit('armor',2)}
            if(s.boss?.type===2&&s.boss.id===4&&s.boss.hp)strike(s.boss,2)
            s.bonus+=100;emit('ring',o)
          }else if(dx< -24){
            o.done=true;emit('ring_miss',o)
            if(final&&s.boss.sealed&&++s.boss.missed===2){
              s.over=true;emit('end','short');return
            }
          }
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
              s.stars++;s.combo++;companion?.star();nova?.star();evolution?.star();fill(has(6)?5:2)
              if(hero===1&&s.evolved&&s.active>0&&++s.song%5===0&&s.boss?.hp)strike(s.boss,1)
              if(skills&&hero===1&&s.stars%rate===0){s.magnet=Math.max(2,s.magnet);ability()}
              s.max=Math.max(s.max,s.combo)
              const points=(s.combo%5===0?50:10)*(hero===1&&s.active>0?2+tier:s.rush>0?2:1)
              const flare=suit===3&&s.combo%10===0
              if(flare)emit('set',suit)
              const value=(flare?180:0)+(wears(4)?points*1.3:points)+(has(4)&&s.combo%5===0?100:0)
              s.bonus+=value;emit('star',{...o,points:value})
            }
          }else if(dx< -24&&!o.missed){if(companion)companion.miss();else s.combo=0;o.missed=true}
        }else if(s.omen!==2&&s.active>0&&!s.boss?.armor&&(hero===0||hero===3||hero===2&&s.evolved)&&dx<(hero===3?106:29)){
          o.done=true;o.blown=true;emit('shatter',o);clear(o)
        }else if(Math.abs(dx)<(o.kind==='cone'?15:22)&&
          (o.kind==='bar'?!(s.slide>0&&s.y<4):
           o.kind==='window'?s.y<48||s.y>116:
           s.y<(o.kind==='gate'?112:31))){
          o.done=true
          s.impacts++;s.chain=0;s.petChain=0
          if(s.boss?.id===4&&s.boss.type===1&&s.boss.hp)s.boss.hp=Math.min(s.boss.max,s.boss.hp+1)
          if(s.inv<=0){
            s.inv=1.1;if(has(10))s.energy=Math.min(100,s.energy+60)
            if(s.shield&&s.omen!==1){s.shield=0;companion?.block();nova?.block();evolution?.block();stride?.block();emit('block')}
            else{s.hp--;s.combo=0;s.lastHit=o.kind;emit('hurt',o.kind);companion?.hurt();stride?.hurt()}
          }
        }else if(dx< -23){o.done=true;clear(o)}
      }
      while(s.items.length&&s.items[0].x<s.dist-400)s.items.shift()
      s.score=Math.floor((Math.floor((s.dist-distance(offset))/10)+s.bonus)*(s.rainbow?1.25:1))
      if(s.omen===1)s.shield=0
      if(ghost)X.sample(s)
      if(abyss&&s.hp&&s.elapsed+1e-7>=s.until){
        if(s.boss?.hp){s.over=true;s.won=false;s.mutantFailed=true;emit('end','short');return}
        s.floors++
        s.choices=[0,2,4].map(id=>id+Number(rand()<.5))
        if(companion)B.checkpoint(s)
        if(evolution)X.checkpoint(s)
        if(stride)R.cache(s)
        emit('floor',s.floors);return
      }
      const celebrated=(dragon||weekly||final)&&s.victory&&s.time-s.victory.at>=2.05
      if(!s.hp||celebrated||(trial?s.elapsed+1e-7>=(mission?.duration||s.island?.duration||trials[trial].duration):s.practice?s.time+1e-7>=marks[practice+1]:mode==='d'&&s.time+1e-7>=length)){
        s.over=true;s.won=!!s.hp&&(mission?s[mission.key]>=mission.goal:(final||rift||expedition)?s[s.island.key]>=s.island.goal:weekly?s.defeats>0:trial==='rings'?s.rings>=9:trial==='duel'?s.bossMask===3:trial==='secret'?s.seals>=2:dragon?s.bossMask===4:true)
        if(ghost)X.seal(s)
        emit('end',s.won?'finish':s.hp?'short':'collision')
      }
    }
    function advance(dt){
      if(s.choices)return
      s.acc+=Math.max(0,Math.min(.1,dt))
      while(s.acc+1e-10>=step&&!s.over&&!s.choices){s.acc-=step;tick()}
    }
    return {s,jump,slide,cast,advance,pick,leave}
  }
  const cues=Object.fromEntries(moves.map((m,i)=>['ult'+i,m.notes]))
  cues.fuse0=[392,523,659,784,1046,1318,1568,2093]
  cues.fuse1=[220,440,660,880,554,1108,1318,1760]
  cues.fuse2=[659,988,1318,1175,1480,1760,1976,2349]
  cues.victory=[523,659,784,1046,784,1046,1318,1568]
  const api={R,X,N,B,D,V,combo,deck,schools,tints,perks,evolutions,cues,distance,heroes,moves,bosses,trials,ranks,rank,awards,daily,parseLink,create,length,marks,areas,medals,kits,locks,xpLevels,level,count,owns,xpFor,titles,zone}
  if(typeof module!=='undefined')module.exports=api
  else root.Track=api
})(typeof window==='undefined'?{}:window)
