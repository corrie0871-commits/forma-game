;(function(root){
function mount(env,E,A){
 const R=E.R,X=E.X,V=E.V,D=E.D,B=E.B,N=E.N
 const {c,bay}=env,{rect,panel,label,diamond,pixel,runner,title,track,item,ink,cream,lime,sun,coral}=A
 let W,H,u,ground,playerX,small,buttons=[],phase='home',game,mode='c',clock=0,last=0,particles=[],feedback='',until=0
 let challenge=E.parseLink(env.hash||''),record=false,endAt=0,helpFrom,frames=0,seconds=0,day=E.daily()
 let previous=null,oldBest=0,passed=false,trail=[],nextMessage=0,attempt=0
 let practice=-1,gain=0,before=1,unlocked=false,baseU=1,selected=0
 let trial='',bounty=false,reward=null,guestHero=-1
 let savedStride,savedNova,savedEclipse,focus=0,bloom=-10
 let stats={v:1,bonds:B.load(null,day),depth:D.load(null,day),voyage:V.load(null,day),hero:0,crystals:0,training:[0,0,0,0,0],wins:0,streak:0,bestStreak:0,records:{chapter:0,rings:0,duel:0,secret:0,dragon:0},xp:0,medals:0,kit:0,best:0,day:'',today:0,runs:0,sound:true}
 try{const data=env.load();if(data&&data.v===1){
  for(const k of ['best','today','runs','xp','crystals'])if(Number.isSafeInteger(data[k])&&data[k]>=0)stats[k]=data[k]
  if(Number.isInteger(data.medals)&&data.medals>=0&&data.medals<=15)stats.medals=data.medals
  const safe=v=>Number.isSafeInteger(v)&&v>=0?v:0
  stats.bestStreak=safe(data.bestStreak)
  stats.streak=Math.min(stats.bestStreak,safe(data.streak))
  if(Number.isInteger(data.kit)&&data.kit>=0&&data.kit<E.kits.length&&E.owns(stats,data.kit))stats.kit=data.kit
  stats.voyage=V.load(data.voyage,day);stats.depth=D.load(data.depth,day)
  stats.hero=data.hero===4&&V.moon(stats.voyage)?4:E.heroes[safe(data.hero)]?.cost<=stats.crystals?safe(data.hero):0
  stats.training=stats.training.map((_,i)=>safe(data.training?.[i]))
  stats.bonds=B.load(data.bonds,day,stats.training,stats.voyage,stats.depth)
  savedStride=data.stride;savedNova=data.nova;savedEclipse=data.eclipse
  stats.wins=safe(data.wins)&15
  for(const k of Object.keys(E.trials))stats.records[k]=safe(data.records?.[k])
  stats.day=String(data.day);stats.sound=data.sound!==false
 }}catch{}
 const v=stats.voyage,d=stats.depth,p=stats.bonds,horizons=['ascend','throne','race'],tabs=['atlas','vault','builds'],bondPages=['pets','tree','season'],deepPages=['depth','forge','isles','boons'],pages=['collection',...horizons,'map','gear','quests','moon',...deepPages.slice(0,3),...bondPages,...tabs]
 const z=stats.nova=N.load(savedNova,p)
 const m=stats.eclipse=X.load(savedEclipse,p,z)
 const runbook=stats.stride=R.load(savedStride,m)
 z.slots=z.slots.map(r=>N.validBuild(stats,r,E)?r:null)
 let stop=Math.min(z.cleared,2),artifact=Math.max(0,z.active),overwrite=-1,notice=''
 function seasonReset(){B.reset(p,E.daily());N.reset(z,p);stop=Math.min(stop,z.cleared)}
 function loot(s){
   const gain=N.bank(z,s,p,stats.depth)
   if(gain){s.prizeDrop=gain;event('legend_drop',{item:gain.loot?.i,trait:gain.loot?.j,dust:gain.dust})}
   return gain
 }
 let petIndex=p.pet,flash=-10
 let route=0,recipe=Math.max(0,d.suit),pulse=-10
 const loadout=()=>d.suit>=0?D.sets[d.suit][0]:v.gear>=0?V.relics[v.gear][0]:'未装备'
 const routeOpen=i=>D.unlocked(v,d,i)
 const backTo=()=>phase==='depth'?'map':'depth'
 let node=Math.min(V.frontier(v),11),piece=Math.max(0,v.gear),checked=0
 if(challenge)mode=challenge.mode
 const event=(name,detail={})=>env.event(name,{mode,practice,trial,chapter:trial==='chapter'?node:-1,hero:guestHero<0?stats.hero:guestHero,...detail})
 function persist(){try{env.save(stats)}catch{event('storage_error')}}
 function state(){buttons=[];env.state({phase,shop:game?.s.shop,canBranch:!!(m.awake&(1<<focus)),offers:game?.s.offers,stop,tourNext:game?.s.tour?.index<2&&game.s.won,unlockedStops:z.cleared,artifact,mask:z.book[artifact].mask,encounter:game?.s.encounter,wardrobe:p.wardrobe,mode,trial,node,bounty,route,recipe,canIsland:routeOpen(route),tasks:phase==='quests'?V.quests(v.day).map((q,i)=>[q.title,v.paid&(1<<i)?'':V.ready(v,i)?'claim':'go']):[],unlocked:V.frontier(v),moon:V.moon(v),canNext:game?.s.won&&node<11,choices:game?.s.choices,sound:stats.sound,challenge,skills:game?.s.skills,secret:!!(stats.wins&2),practice:practice>=0})}
 function announce(text){feedback=text;until=clock+1.15;env.say(text)}
 function sound(name,n){if(stats.sound)env.audio(name,n)}
 function best(){if(trial)return stats.records[trial]||0;return mode==='c'?stats.best:stats.day===String(game?.s.seed||challenge?.seed||day)?stats.today:0}
 function burst(x,y,col,n=12){
  if(env.still)return
  for(let i=0;i<n;i++)particles.push({x,y,col:i%3?col:cream,vx:Math.random()*140-95,vy:-Math.random()*105-40,life:.3+Math.random()*.2})
 }
 function notify(type,d){
  const s=game.s
  if(type==='linkReady')env.say('合体蓄满 · 能量满时按大招')
  if(type==='fusion'){
    burst(-8,s.y+26,B.pets[s.pet][1],30);event('fusion',{pet:d,skill:N.fusionName(s),boss:s.boss?.id})
  }
  if(type==='assist'){
    flash=clock;sound('sky');burst(-24,s.y+50,B.pets[d][1],15)
    event('pet_assist',{pet:d,level:s.bond});announce(B.pets[d][0]+' · '+B.pets[d][2])
  }
  if(type==='weather'){event('weather_change',{sky:d});sound('sky')}
  if(type==='omen'){sound('sky');event('abyss_omen',{id:d,floor:s.floors+1})}
  if(type==='transform'){sound('fuse'+(d-1));env.vibrate();event('phoenix_phase',{phase:d,hp:s.hp})}
  if(type==='rescue'){sound('shield');announce('余生 · 保住最后一心！')}
  if(type==='pact'){sound('sky');event('abyss_event',{id:d,floor:s.floors+1})}
  if(type==='floor'){
    D.bank(stats.depth,s)
    if(R.drop(runbook,s))event('signature_drop',{id:s.unique})
    const bond=B.settle(p,s,E.daily());loot(s)
    if(d===2&&!v.marks[2]&&s.newPet!==1&&s.firstBest<2)s.newPet=1
    if(d===4&&!v.marks[5]&&s.firstBest<4)s.newPet=2
    event('bond_bank',{xp:bond.xp,pet:s.pet,level:s.bond,eventDust:s.eventDust,season:B.completed(p)})
    persist();sound('victory');env.vibrate()
    phase='boons';until=0;event('abyss_floor',{floor:d,earned:s.lastDust,tokens:s.tokens,cacheDust:s.cacheDust,omenDust:s.omenDust,mutation:s.boss?.type,clean:s.impacts===s.floorHits,score:s.score});state()
  }
  if(type==='boon'){event('abyss_boon',{id:d});sound('sky')}
  if(type==='set'){pulse=clock;sound('shield');event('suit_trigger',{id:d});burst(0,s.y+30,D.sets[d][5],18)}
  if(type==='draft'){phase='draft';until=0;event('draft',{round:s.picks.length+1,options:[...s.choices]});state()}
  if(type==='pick'){sound('sky');event('pick',{card:d,round:s.picks.length,overdrive:s.overdrive,rainbow:s.rainbow})}
  if(type==='evolve'){sound('victory');env.vibrate();burst(0,s.y+28,E.heroes[d].color,30);event('evolve',{round:s.picks.length});env.say(E.evolutions[d][0])}
  if(type==='armor'){sound('rush');env.vibrate();event('armor_break',{stage:d})}
  if(type==='rage'){sound('start');event('dragon_rage')}
  if(type==='ready'){sound('shield');env.say('大招就绪');event('ultimate_ready',{seconds:s.elapsed})}
  if(type==='cast'){
    sound(s.fused?'fuse'+s.pet:'ult'+d);env.vibrate();burst(0,s.y+28,E.heroes[d].color,28)
    env.say(s.fused?N.fusionName(s):E.moves[d].name);event('ultimate',{tier:s.tier,seconds:s.elapsed,boss:s.boss?.id,energy:s.energy})
  }
  if(type==='portal'){
    sound(d?'sky':'hurt');announce(d?'星门点亮  +300':'错过星门 · 提前开大')
    event('portal',{lit:d,count:s.seals})
  }
  if(type==='shatter')burst(d.x-s.dist,36,E.heroes[s.hero].color,16)
  if(type==='boss'){event('boss_start',{id:d});sound('start')}
  if(type==='counter'){sound('sky');burst(0,s.y+26,sun,6);event('counter',{id:d.id,damage:d.damage,hp:d.hp})}
  if(type==='defeat'){sound('victory');env.vibrate();event('boss_defeat',{id:d})}
  if(type==='ring'){sound('star',s.rings);burst(0,d.y,'#5eebff',14);event('ring',{count:s.rings})}
  if(type==='ring_miss')event('ring_miss',{band:d.band})
  if(type==='ability'){sound('shield');burst(0,35,E.heroes[d].color,16);event('ability',{tier:s.tier});announce(E.heroes[d].name+' · '+E.heroes[d].skill+'！')}
  if(type==='slide'){burst(0,4,cream,9);sound('jump',1);event('slide',{area:s.stage})}
  if(type==='stage'){announce(E.areas[d]+'  ·  '+['第 '+s.lap+' 圈','红门滑铲','蓝门单跳','组合挑战'][d]);event('stage',{area:d,lap:s.lap})}
  if(type==='crest'){
    burst(0,180,A.badges[d.area],26);sound('sky')
    announce(s.lapMask===15?'四章齐全！额外 +1000':E.medals[d.area]+'星章  +150')
    nextMessage=clock+1.2;event('crest',{area:d.area,mask:s.lapMask})
  }
  if(type==='star'){
   burst(d.x-s.dist,d.y,sun,7);sound('star',s.combo)
   if(s.stars===1)event('first_star',{ms:Math.round(s.elapsed*1000)})
   if(s.combo%5===0&&clock>nextMessage)announce(s.combo+' 连星  +'+d.points)
  }
  if(type==='sky'){
   burst(d.x-s.dist,d.y,'#45eaff',18);sound('sky');announce('高空蓝星  +80')
   event('sky_star',{ms:Math.round(s.elapsed*1000)})
  }
  if(type==='rush'){
   sound('rush');burst(0,s.y+28,'#ffe343',26);announce('流星时间 · 自动吸星 ×2')
   nextMessage=clock+1.4;event('rush',{ms:Math.round(s.elapsed*1000),count:s.rushes})
  }
  if(type==='jump'){event('jump',{jump:d,ms:Math.round(s.elapsed*1000)});sound('jump',d);if(s.y===0)burst(0,2,cream,5)}
  if(type==='clear'&&['bar','window'].includes(d.kind))event('skill_clear',{area:s.stage,kind:d.kind})
  if(type==='land')burst(0,1,cream,4)
  if(type==='shield'){sound('shield');announce('护盾就绪');burst(0,25,'#54ecff')}
  if(type==='hurt'||type==='block'){
   sound('hurt');env.vibrate();burst(0,25,type==='block'?'#54ecff':coral,16)
   announce(type==='block'?'护盾抵挡':'剩余 '+s.hp+' 颗心')
   event(type,{area:s.stage,seconds:Math.round(s.elapsed),cleared:s.cleared,obstacle:d})
  }
  if(type==='end'){
    oldBest=s.practice?0:best();record=s.score>oldBest
    before=E.level(stats.xp)
    unlocked=stats.medals!==15&&(stats.medals|s.medals)===15
    const accessible=s.level&&D.routes.map((r,i)=>routeOpen(i))
    const partner=s.chapter===2?1:s.chapter===5?2:0,had=B.owns(v,d,partner)
    reward=E.awards(s,stats,E.daily());gain=reward.xp
    if(s.trial==='eclipse')reward.deep.dust=X.finish(m,s,stats.depth)
    if(s.replay){
      s.splits=R.improve(runbook,s.replay)
      event('ghost_finish',{splits:s.splits.scores,segmentsImproved:s.splits.improved.filter(Boolean).length,improved:X.record(m,s),oldBest,score:s.score,seconds:s.time})
    }
    if((s.trial==='eclipse'||s.trial==='weekly')&&R.drop(runbook,s))event('signature_drop',{id:s.unique})
    if(s.tour)reward.deep.dust=loot(s)?.dust||0
    if(!had&&B.owns(v,d,partner))s.newPet=partner
    if(reward.bonds)event('bond_end',{xp:s.bondXP,pet:s.pet,level:s.bond,assists:s.assists,prize:s.prize,season:B.completed(p)})
    if(accessible)reward.route=D.routes.findIndex((r,i)=>!accessible[i]&&routeOpen(i))
    if(s.deep)event('depth_end',{route:s.route,week:s.week?.id,won:s.won,floors:s.floors,dust:reward.deep.dust,score:s.score})
    if(s.level){
      R.weatherPay(s,stats.depth);runbook.visits[s.chapter]=(runbook.visits[s.chapter]+1)%12
      event('chapter_end',{weather:s.forecast,dust:s.weatherDust,mark:reward.voyage.mark,better:reward.voyage.better,won:s.won,gear:s.gear})
      if(reward.voyage.newRelics.length)event('relic_unlock',{count:V.gearCount(v)})
    }
    if(!s.practice){
      if(!trial&&mode==='c')stats.best=Math.max(stats.best,s.score)
      else if(!trial&&String(s.seed)===day){stats.today=Math.max(best(),s.score);stats.day=day}
      if(reward.newHeroes.length)event('hero_unlock',{names:reward.newHeroes})
      if(reward.promoted)event('skill_up',{tier:E.rank(stats.training[s.hero])})
      persist()
    }
    endAt=clock;phase='end';until=0
    sound(d==='finish'?'finish':'end')
    if(reward.outfit)event('rare_outfit',{nameOfKit:reward.outfit})
    event('run_end',{result:d,streak:stats.streak,picks:s.picks,evolved:s.evolved,casts:s.casts,seals:s.seals,crystals:reward.crystals,firstBonus:reward.first,defeats:s.defeats,counters:s.counters,rings:s.rings,ability:s.ability,attempt,sky:s.sky,rushes:s.rushes,score:s.score,stars:s.stars,combo:s.max,fusions:s.fusions,cleared:s.cleared,area:s.stage,lastHit:s.lastHit,medals:s.medals,perfect:s.perfect,slides:s.slides,precise:s.precise,xp:gain,level:E.level(stats.xp),seconds:+s.elapsed.toFixed(2),fps:Math.round(frames/Math.max(.01,seconds))})
    env.say('本局 '+s.score+' 分');state()
  }
 }
 function start(fresh=false){
   day=E.daily()
   if(trial==='expedition'&&p.id!==B.cycle(day).id){home();action('atlas');return}
   seasonReset()
   const lastRun=phase==='end'?game.s:null
   const retry=lastRun&&!fresh
   let seed=retry?lastRun.seed:challenge?.seed||(mode==='d'&&!trial?Number(day):1+Math.floor(Math.random()*4294967294))
   if(trial==='ghost')seed=X.track
   if(trial==='weekly')seed=D.week(day).seed
   if(fresh&&lastRun&&seed===lastRun.seed)seed=seed%4294967294+1
   previous=retry&&trial!=='ghost'?{score:lastRun.score,dist:lastRun.dist,crash:!lastRun.hp}:null
   if(lastRun)event('replay',{same:!!retry,delayMs:Math.round((clock-endAt)*1000),score:lastRun.score})
   attempt=retry?attempt+1:1;passed=false;trail=[];nextMessage=0
   const hero=guestHero<0?stats.hero:guestHero
   env.loadScenes?.();game=E.create(mode,seed,notify,practice,{bonds:p,nova:z,eclipse:m,stride:runbook,stop,trial,hero,chapter:node,gear:v.gear,day,route,suit:d.suit,training:stats.training[hero]});phase=game.s.choices?'draft':'run';particles=[];flash=-10;until=0;frames=seconds=last=0
   if(trial==='abyss')game.s.firstBest=d.best
   if(trial==='eclipse')notify('boss',5)
   sound('start');event('run_start',{seed,route,stop,path:game.s.path,signature:game.s.signature,forecast:game.s.forecast,awake:game.s.awake,resonance:game.s.resonance,rank:game.s.rank,item:game.s.item,trait:game.s.trait,pet:game.s.pet,tree:game.s.pet!=null?[...p.trees[hero]]:undefined,suit:game.s.suit,tryHero:guestHero>=0,attempt,challenge:!!challenge,first:stats.runs===0});if(game.s.choices)notify('draft');else state()
 }
 function pause(){if(phase==='run'){phase='pause';state();event('pause')}}
 function resume(){phase='run';last=0;state()}
 function home(){if(phase==='pause'||phase==='draft')event('abandon',{seconds:Math.round(game.s.elapsed)});practice=-1;guestHero=-1;trial='';bounty=false;challenge=null;env.clearHash();phase='home';day=E.daily();until=0;game=null;state()}
 function action(a){
  if((pages.includes(phase)||phase==='home'||phase==='end'||phase==='crew')&&pages.includes(a)){
   const justFound=phase==='end'?game.s.prizeDrop?.loot?.i:undefined
   if(phase==='end'){
     if(clock-endAt<=.18)return
     if(game.s.level)node=game.s.chapter
     if(reward.voyage?.newRelics.length)piece=reward.voyage.newRelics[0]
     home()
   }else if(phase==='home'||phase==='crew'){
     node=Math.min(V.frontier(v),11);piece=Math.max(0,v.gear)
   }
   V.reset(v,E.daily());D.rollover(d,E.daily());seasonReset()
   notice='';overwrite=-1
   if(a==='map')env.loadScenes?.()
   if(a==='ascend'&&!horizons.includes(phase))focus=phase==='pets'?petIndex:p.pet
   if(a==='atlas'&&phase!==a)stop=Math.min(2,z.cleared)
   if(a==='vault'&&phase!==a)artifact=justFound??Math.max(0,z.active)
   if(a==='pets'&&phase!=='pets')petIndex=p.pet
   if(a==='forge'&&phase!=='forge')recipe=Math.max(0,d.suit)
   if(a==='isles'&&phase!=='isles')route=reward?.route>=0&&!(d.islands&(1<<reward.route))?reward.route:[0,1,2].find(i=>routeOpen(i)&&!(d.islands&(1<<i)))??([2,1,0].find(routeOpen)??0)
   phase=a;until=0;state();event('menu',{page:a});return
  }
  if(pages.includes(phase)&&['back','pause'].includes(a)){
   if(phase==='map')home()
   else action(phase==='collection'||horizons.includes(phase)||tabs.includes(phase)||bondPages.includes(phase)?'depth':deepPages.includes(phase)?backTo():'map')
   return
  }
  if(phase==='end'&&a==='sailNext'&&game.s.tour&&game.s.won&&game.s.tour.index<2&&clock-endAt>.18){
   if(game.s.tour.id!==B.cycle(E.daily()).id){action('atlas');return}
   stop=game.s.tour.index+1;phase='atlas';start();return
  }
  if(phase==='throne'&&a==='eclipse'||phase==='race'&&a==='ghost'||phase==='ascend'&&a==='abyss'){
   challenge=null;env.clearHash();trial=a;start();return
  }
  if(phase==='ascend'&&(/^pair[0-2]$/.test(a)||['awaken','temper','align'].includes(a))){
   if(/^pair[0-2]$/.test(a)){focus=+a.slice(-1);bloom=-10;state();return}
   if(a==='awaken'&&B.owns(v,d,focus)&&X.awaken(m,p,focus)){
    p.pet=focus;bloom=clock;sound('fuse'+focus);env.vibrate()
   }else if(a==='temper'&&X.temper(m,z,d,focus)){
    sound('victory');env.vibrate()
   }else if(a==='align'&&B.owns(v,d,focus)&&(m.awake&(1<<focus))){
    if(p.pet===focus&&(z.active===focus||!z.book[focus].mask)){action('pets');return}
    p.pet=focus
    if(z.book[focus].mask)N.equip(z,focus,z.book[focus].chosen)
    sound('sky')
   }else return
   persist();event('eclipse_growth',{action:a,i:focus,rank:m.ranks[focus]});state();return
  }
  if(phase==='atlas'){
   if(/^stop[0-2]$/.test(a)){stop=+a.slice(-1);state();return}
   if(a==='frontier'){stop=Math.min(z.cleared,2);state();return}
   if(a==='sail'&&stop<=z.cleared){challenge=null;env.clearHash();trial='expedition';start();return}
  }
  if(phase==='vault'){
   if(/^artifact[0-2]$/.test(a)){artifact=+a.slice(-1);state();return}
   if(a==='don'||/^affix[0-5]$/.test(a)){
    if(a==='don'&&z.active===artifact)z.active=-1
    else if(!N.equip(z,artifact,a==='don'?z.book[artifact].chosen:+a.slice(-1)))return
    persist();sound('shield');event('legend_equip',{item:z.active,trait:z.book[z.active]?.chosen});state();return
   }
  }
  if(phase==='builds'&&/^(save|apply)[0-2]$/.test(a)){
   const i=+a.slice(-1)
   if(a.startsWith('save')){
    if(z.slots[i]&&overwrite!==i){overwrite=i;notice='再次点击确认，将覆盖方案 '+(i+1);state();return}
    z.slots[i]=N.snapshot(stats);notice='方案 '+(i+1)+' 已保存'
   }else{
    if(!N.apply(stats,N.build(stats,i,E),E))return
    notice='已启用方案 '+(i+1)+' · '+loadout()
   }
   overwrite=-1;persist();sound('sky');event('build_change',{action:a});state();return
  }
  if(phase==='pets'){
   if(/^pet[0-2]$/.test(a)){petIndex=+a.slice(-1);sound('star',petIndex+1);state();return}
   if(a==='partner'&&B.owns(v,d,petIndex)){
    p.pet=petIndex;persist();sound('sky');event('pet_select',{pet:p.pet});state();return
   }
  }
  if(phase==='tree'&&(a==='refund'||/^learn[0-2][1-3]$/.test(a))){
   const h=stats.hero
   if(a==='refund')p.trees[h]=[0,0,0]
   else if(!B.learn(p,h,stats.training[h],+a[5],+a[6])){env.say('请先学习上一级，或退还已有点数');return}
   persist();sound('star',1);event('talent_change',{path:[...p.trees[h]]});state();return
  }
  if(phase==='season'&&/^style[0-3]$/.test(a)){
   const id=+a.slice(-1)
   if(p.wardrobe[id]){p.wear=p.wear===id?-1:id;persist();sound('sky');event('season_equip',{style:p.wear});state()}
   return
  }
  if(phase==='boons'&&a==='market'&&game.s.shop){phase='market';state();event('market_open',{floor:game.s.floors});return}
  if(phase==='market'){
   if(['pause','back','returnCamp'].includes(a)){phase='boons';state()}
   if(/^buy[0-2]$/.test(a)&&R.buy(game.s,+a.slice(-1))){
    sound('sky');event('treasure',{id:game.s.bought,floor:game.s.floors});state()
   }
   return
  }
  if(phase==='collection'&&/^unique[0-2]$/.test(a)&&R.equip(runbook,+a.slice(-1))){
    persist();sound('sky');event('signature_equip',{id:runbook.slot});state();return
  }
  if(phase==='ascend'&&/^pathway[01]$/.test(a)&&R.path(runbook,m,focus,+a.slice(-1))){
    bloom=clock;persist();sound('sky');event('pet_path',{pet:focus,path:runbook.paths[focus]});state();return
  }
  if(phase==='boons'&&a==='leave'){game.leave();return}
  if(phase==='isles'&&a==='prevPath'){route=d.islands&1?1:0;state();return}
  if(phase==='isles'&&/^path[0-2]$/.test(a)){route=+a.slice(-1);state();return}
  if(phase==='depth'&&['weekly','abyss'].includes(a)||phase==='isles'&&a==='rift'&&routeOpen(route)){
    challenge=null;env.clearHash();trial=a;start();return
  }
  if(phase==='forge'){
    if(/^recipe[0-4]$/.test(a)){recipe=+a.slice(-1);state();return}
    if(a==='shine'&&D.shine(d,recipe)){
      pulse=clock;sound('victory');event('suit_glow',{recipe});persist();state();return
    }
    if(a==='make'){
      const old=d.made
      if(D.forge(d,v,V,recipe)){
        pulse=clock;sound(old===d.made?'shield':'victory');persist()
        event(old===d.made?'suit_equip':'forge',{recipe,active:d.suit,dust:d.dust});state()
      }
      return
    }
  }
  if(phase==='map'){
   const open=V.frontier(v)
   if(/^island[0-3]$/.test(a)){const first=+a.slice(-1)*3;node=Math.max(first,Math.min(open,first+2));state();return}
   if(/^node([0-9]|1[01])$/.test(a)){node=+a.slice(4);state();return}
   if((a==='enter'||a==='play')&&node<=open){
    challenge=null;env.clearHash();trial='chapter';start();return
   }
  }
  if(phase==='gear'){
   if(/^item[0-5]$/.test(a)){piece=+a.slice(-1);state();return}
   if(a==='wear'&&V.owns(v,piece)){
     v.gear=piece===v.gear&&d.suit<0?-1:piece;d.suit=-1;persist();sound('shield');event('relic_equip',{gear:v.gear});state();return
   }
  }
  if(phase==='quests'&&/^go[0-2]$/.test(a)){
   if(V.reset(v,E.daily())){state();return}
   const i=+a.slice(-1)
   if(V.ready(v,i)||v.paid&(1<<i))return
   const key=V.quests(v.day)[i].key,target=V.route(v,key)
   challenge=null;env.clearHash();trial=target.trial;bounty=true
   if(trial==='chapter')node=target.chapter
   event('bounty_start',{key});start();return
  }
  if(phase==='quests'&&/^claim[0-2]$/.test(a)){
   const id=+a.slice(-1),prize=V.claim(v,id,E.daily())
   if(prize){
    stats.crystals+=prize;sound('victory');event('bounty_claim',{id,prize,claims:v.claims})
    if(v.claims===6){piece=5;event('relic_unlock',{count:V.gearCount(v)})}
    persist()
   }
   state();return
  }
  if(phase==='moon'&&a==='hero4'&&V.moon(v)){
    stats.hero=4;persist();event('hero_select',{id:4});sound('victory');phase='map';state();return
  }
  if(phase==='end'&&trial==='chapter'&&game.s.won&&node<11&&a==='next'&&clock-endAt>.18){
    node++;phase='map';start();return
  }
  if((phase==='draft'||phase==='boons')&&/^pick[0-2]$/.test(a)){
    if(game.pick(+a.slice(-1))){
      phase='run';last=0;until=0;state()
    }
    return
  }
  if(a==='dragon'&&['home','arena'].includes(phase)){
    challenge=null;env.clearHash();trial='dragon';start();return
  }
  if(['crew','arena'].includes(a)&&['home','end','crew','arena','book'].includes(phase)){
    if(phase==='end'){if(clock-endAt<=.18)return;home()}
    phase=phase===a?'home':a;until=0;state();event('menu',{page:phase});return
  }
  if(['crew','arena'].includes(phase)&&['pause','play','back'].includes(a)){phase='home';state();return}
  if(phase==='crew'&&/^try[0-3]$/.test(a)){
    guestHero=+a.slice(-1);practice=1;challenge=null;env.clearHash();start();return
  }
  if(phase==='crew'&&/^hero[0-3]$/.test(a)){
    const id=+a.slice(-1)
    if(stats.crystals>=E.heroes[id].cost){stats.hero=id;persist();sound('star',id+1);event('hero_select',{id})}
    return
  }
  if(phase==='arena'&&(['rings','duel'].includes(a)||a==='secret'&&(stats.wins&2))){
    challenge=null;env.clearHash();trial=a;start();return
  }
  if(a==='book'&&['home','book','end'].includes(phase)){
    if(phase==='end'){if(clock-endAt<=.18)return;home()}
    phase=phase==='book'?'home':'book';selected=stats.kit;env.loadScenes?.();state();return
  }
  if(phase==='book'&&/^kit[0-7]$/.test(a)){
    selected=+a.slice(-1)
    if(E.owns(stats,selected)){stats.kit=selected;persist();event('equip',{kit:selected});sound('star',1)}
    return
  }
  if(phase==='book'&&/^practice[0-3]$/.test(a)){
    practice=+a.slice(-1);challenge=null;env.clearHash();start();return
  }
  if(phase==='book'&&['pause','play'].includes(a)){action('book');return}
  if(a==='cast'&&phase==='run'){game.cast();return}
  if(a==='slide'&&phase==='run'){game.slide();return}
  if(a==='audio'){stats.sound=!stats.sound;persist();env.mute(!stats.sound);sound('star',1);state();return}
  if(a==='help'){
    if(phase==='help'){phase=helpFrom;last=0}
    else{helpFrom=phase==='run'?'pause':phase;phase='help'}
    state();return
  }
  if(a==='pause'){if(phase==='pause')resume();else if(phase==='help')action('help');else pause();return}
  if(a==='home'){home();return}
  if((a==='c'||a==='d')&&phase==='home'){mode=a;home();sound('star',1);return}
  if(a==='share'&&phase==='end'&&practice<0&&!trial&&!env.native){
    const s=game.s;event('share_intent')
    env.share({mode,hero:s.hero,level:E.level(stats.xp),kit:stats.kit,medals:E.count(s.medals),area:s.stage,score:s.score,stars:s.stars,combo:s.max,seed:s.seed},msg=>{announce(msg);event('share_action',{result:msg})});return
  }
  if(a==='shuffle'&&phase==='end'&&!trial&&mode==='c'&&practice<0&&!challenge&&clock-endAt>.18){start(true);return}
  if(a!=='play')return
  if(phase==='home'||(phase==='end'&&clock-endAt>.18))start(phase==='end'&&['dragon','abyss','eclipse'].includes(trial))
  else if(phase==='run')game.jump()
  else if(phase==='pause')resume()
  else if(phase==='help')action('help')
 }
 function resize(w,h,d){
  W=w;H=h;small=W<620&&H>W*.83
  baseU=u=Math.min(H/(small?356:338),W/(small?368:660))
  playerX=small?W*.165:W*.183
  const canvas=env.canvas||c.canvas;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingEnabled=true
 }
 function hit(x,y){
   for(const b of buttons)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.a
   return phase==='run'?'play':''
 }
 function button(a,str,x,y,w,h,col=lime,play=false,size=18){
   x-=w/2;y-=h/2
   buttons.push({x,y,w,h:h+5,a})
   const active=play||col===lime
   const bg=active?'#f97042':'#203245'
   panel(c,x,y,w,h,bg,5,1,0)
   if(play){
     c.beginPath();c.moveTo(x+w*.136,y+h*.38);c.lineTo(x+w*.136,y+h*.62);c.lineTo(x+w*.136+h*.18,y+h*.5);c.closePath();c.fillStyle=ink;c.fill()
   }
   label(c,str,x+w*(play?.543:.5),y+h*.51,size,active?'#101b27':'#eff5fa')
 }
 function world(s){
  if(!s){cover();return}
  const scroll=s.dist,t=env.still?0:clock
  const area=s?.stage||0,bh=ground+2,bw=Math.max(W,bh*2)
  function backdrop(i){
    const pic=env.scenes?.[i],bg=pic?.width&&pic.naturalWidth!==0?pic:bay
    const dx=(W-bw)*(small?[.985,.78,.73,.54][i]:.54)
    if(bg.width&&(bg!==bay||env.ready()))c.drawImage(bg,dx,Math.min(0,bh-bw/2)*.58,bw,bw/2)
  }
  rect(c,0,0,W,H,'#50c1f6')
  if(s?.trial==='eclipse'){
    A.deepSky(c,W,ground,env.still?0:s.time,s.stage)
    const a=env.still?1:s.time-s.boss.shift
    if(a<.8){
      c.save();c.globalAlpha=.28*(1-a/.8);rect(c,0,0,W,ground,['','#ff8cb6','#42e9ff','#ff9954'][s.stage]);c.restore()
    }
  }else if(s?.tour){
    backdrop(area)
    const color=B.themes[s.tour.theme][1]
    for(let i=0;i<22;i++)diamond(c,((i*127+W)-(env.still?0:s.dist*.19)%W)%W,ground*.21+(i*73+t*12)%(ground*.57),2+i%4,color)
    for(let j=0;j<2;j++)A.waypoint(c,(W+110)*(j+.8)/2-((env.still?0:s.dist*.22)%(W+110)/2),ground-42*u,.94*u,s.tour.theme,t,color)
  }else if(s?.deep)A.deepSky(c,W,ground,env.still?0:s.time,s.week?.type??s.stage)
  else if(s?.level?.boss===2||s?.trial==='dragon'&&s.stage===3)A.shrine(c,W,ground,env.still?0:s.time,s.boss?.phase===2)
  else if(s?.trial==='secret')A.eclipse(c,W,ground,env.still?0:s.elapsed)
  else{
  const age=s?.trial&&!s.replay?s.elapsed-(s.trial==='dragon'?9:11):s?s.time%60-E.marks[area]:0
  if(s&&!s.level&&s.trial!=='rings'&&!env.still&&age>=0&&age<.7&&s.elapsed>.71&&s.time<60*s.lap){
    backdrop(s.trial&&!s.replay?1:(area+3)%4);c.globalAlpha=age/.7
  }
  backdrop(area);c.globalAlpha=1
  if(!env.still&&area)for(let i=0;i<24;i++){
    const x=W-((t*(32+7*(i%5))+i*139)%(W+12)),y=(i*71+t*(area===2?0:25+i%8))%ground
    rect(c,x,y,area===2?18:area===1?6:3,area===2?2:3,['','#ffe3ed','#75fcff9c','#ffffffce'][area])
    if(area===1)rect(c,x+3,y-2,4,3,'#ffadc6')
  }
  if(!env.still)for(let i=0;i<14;i++){
    const amp=Math.sin(t*3+i*19)
    if(amp>.2)diamond(c,(W*((i*.371)%1)),ground*(.76+(i%4)*.037),amp*4*u)
  }
  if(s?.trial==='rings'){
    rect(c,0,0,W,ground,'#24105650')
    if(!env.still)for(let i=0;i<26;i++){
      const x=W-((t*(140+i*6)+i*97)%(W+42)),y=ground*((.32+i*.617)%.74+.09)
      rect(c,x,y,13+i%7*4,2,i%2?'#9ffdf985':'#ff9be479')
    }
  }
  }
  if(s?.active>0&&!env.still){
    const age=s.duration-s.active
    c.globalAlpha=Math.min(1,s.active*3)*(.16+.27*Math.max(0,1-age*1.8))
    rect(c,0,0,W,ground,'#1e114c');c.globalAlpha=1
    if(age<.55)for(let j=0;j<20;j++){
     const x=W*((j*.328+1-age*1.4)%1),y=ground*(j*.618%1)
     rect(c,x,y,W*.13,2,E.heroes[s.hero].color+'92')
    }
  }
  if(s?.rush>0){
    rect(c,0,0,W,ground,'#5626ac24')
    if(!env.still)for(let i=0;i<10;i++){
     const x=W-((s.time*(155+i*16)+i*123)%(W+90)),y=H*(.14+(i*.173)% .47)
     c.beginPath();c.moveTo(x,y);c.lineTo(x+48,y-16);c.strokeStyle='#ffdda696';c.lineWidth=1.3;c.stroke()
     diamond(c,x,y,3,cream)
    }
  }
  if(s.forecast)A.weather(c,W,ground,s.skyId,env.still?0:s.time)
  track(c,W,H,ground,u,scroll,area)
  if(s)for(const p of s.portals){
    const x=playerX+(E.distance(p.at)-s.dist)*u
    if(x<W+50&&x>0)A.portal(c,x,ground-115*u,u,p.lit||!p.done&&s.active>p.at-s.time,env.still?0:s.elapsed)
  }
  if(s&&previous?.crash&&!passed){
   const x=playerX+(previous.dist-s.dist)*u
   if(x<W+26&&x>0){
    for(let i=0;i<13;i++)rect(c,x-2,ground-i*12*u,4,6*u,cream)
    const cx=Math.min(W-46,Math.max(46,x))
    const ry=ground+Math.min(20,(H-ground)*.46)
    const r=Math.max(10,Math.min(13,(H-ground)*.38))
    panel(c,cx-37,ry-r*.8,74,r*1.6,'#ffd6db',5,2,1)
    label(c,'上局止步',cx,ry,r)
   }
  }
  for(const o of s.items){
   const x=playerX+(o.x-s.dist)*u
   if(o.blown||o.disarmed&&!o.prize)continue
   if(!o.done&&o.at>s.time&&o.at-s.time<1.22&&(o.kind==='ring'||o.attack!==undefined||['gate','bar','window'].includes(o.kind))){
    const low=o.kind==='bar'||o.band==='L',high=o.kind==='gate'||o.band==='H'
    const cx=Math.min(W-53,Math.max(53,x)),cy=ground-(low?o.band?73:174:o.attack!==undefined&&!o.prize?o.kind==='window'?232:high?200:165:228)*u
    const [hint,col]=low?['↓ 滑铲','#ffacbf']:!high?['↑ 只跳一次','#95f6ff']:[s.jumps===1?'再点一下':o.prize==='crest'?'↑↑ 摘星章':'↑↑ 二段跳',lime]
    panel(c,cx-46,cy-14,92,28,col,8,2,2);label(c,hint,cx,cy,14)
   }
   if(o.disarmed||x< -36*u||x>W+36*u||o.done&&['star','shield','sky','crest','ring'].includes(o.kind))continue
   const pull=(s.rush>0||s.magnet>0)&&o.kind==='star'?Math.min(1,Math.max(0,(108-o.x+s.dist)/85))**2:0
   item(c,o,x,ground-(o.y+(s.y+24-o.y)*pull)*u,u,t)
   if(o.kind==='sky'&&o.x-s.dist<310&&o.x>s.dist&&s.sky===0){
    const cx=Math.min(W-51,Math.max(51,x)),cy=ground-219*u
    panel(c,cx-44,cy-12,88,24,'#98f5ff',7,2,2);label(c,'二段跳 +80',cx,cy,13)
   }
  }
  const scale=u*1.09,px=playerX,py=ground-(s?.y||0)*u
  rect(c,px-scale*16,ground,scale*30,3*u,'#9b5954')

  const pt=env.still?0:t
  if(p.wear>=0)A.regalia(c,px,py-(s?.slide>0&&!s.y?13:24)*scale,scale,B.themes[p.wear][1],p.wardrobe[p.wear],pt)
  if(s?.fused&&s.active>0)A.fusion(c,px,py-25*u,u,s,env.still)
  else if(s.pet!=null){
    const id=s.pet
    const x=Math.max(19,px-34*scale),y=py-50*scale
    if(s.awake)A.spirit(c,Math.max(26,x),y,Math.min(1.43,scale),id,pt,1,s.resonance,s.path)
    else A.pet(c,x,y,Math.min(1.85,scale*1.26),id,s.bond,pt,env.still?0:Math.max(0,1-(clock-flash)*1.6))
  }
  if(s?.suit>=0&&d.glow&(1<<s.suit)){
    const color=D.sets[s.suit][5],t=env.still?0:s.time
    for(let j=0;j<9;j++){
      const f=(j/9+t*1.25)%1
      diamond(c,px-(7+f*48)*u,py-(24+8*Math.sin(j+t*4))*u,(5-3*f)*u,j%2?color:cream)
    }
    A.crown(c,px,py-(s.slide>0?35:63)*u,.72*u)
  }
  if(s?.rush>0&&!env.still){
   c.save();c.lineJoin='round'
   for(const [dy,width,color] of [[24,10,'#ff733342'],[24,3,'#ff8c56'],[25,1,'#fff6ce'],[18,1,'#fff2ddbf']]){
    c.beginPath()
    for(const p of trail)c.lineTo(px+(p.dist-s.dist)*u,ground-(p.y+dy)*u)
    c.lineWidth=width*u;c.strokeStyle=color;c.stroke()
   }
   c.restore()
  }
  c.save()
  if(s?.evolved){
    const col=E.heroes[s.hero].color
    for(let i=0;i<7;i++){
      const a=(env.still?0:s.time*4)+i*.898
      diamond(c,px+Math.cos(a)*29*u,py-(24+Math.sin(a)*29)*u,(s.overdrive?6:4)*u,i%2?cream:col)
    }
  }
  if(s?.active>0)A.power(c,px,py-(s.slide>0&&!s.y?13:25)*u,u,s,env.still)
  if(s?.inv>0&&!s.active&&!env.still&&Math.floor(s.inv*10)%2)c.globalAlpha=.5
  if(s?.replay&&m.ghost&&phase==='run'){
    const ghost=X.pose(m.ghost,s.time)
    if(!ghost.done){
      const x=Math.max(20,px-38*u),y=ground-ghost.y*u
      c.save();c.globalAlpha=.52
      runner(c,x,y,scale,s.time*17,ghost.y>0,0,2,ghost.slide,0)
      c.restore()
      panel(c,x-17,y-80*u,34,18,'#213967',5,1,1);label(c,'最佳',x,y-70*u,11,'#baf6ff')
    }
  }
  runner(c,px,py,scale,s.time*17,s?.y>0,s?.inv,stats.kit,s?.slide>0&&!s.y,s?.hero??stats.hero)
  c.restore()
  if(stats.wins&4)A.crown(c,px,py-(s?.slide>0&&!s.y?25:45)*scale,scale*.82)
  if(s?.shield||s?.magnet>0&&!s.active){c.beginPath();c.arc(px,py-22*u,32*u,0,Math.PI*2);c.fillStyle='#50edff35';c.fill();c.strokeStyle=s.magnet>0?'#ff83ce':'#ddffff';c.lineWidth=3;c.stroke()}
  if(s)for(const p of particles)diamond(c,px+p.x*u,ground-p.y*u,p.life*8*u,p.col)
 }
 function cover(){
  const pic=env.cover
  rect(c,0,0,W,H,'#0b1523')
  if(pic?.width&&pic.height&&pic.naturalWidth!==0){
   const h=small?H*(env.native?.51:.56):Math.max(H,W*.5),w=h*pic.width/pic.height
   c.drawImage(pic,(W-w)*(small?.913:.67),small?(env.native?H*.085:H<530?36:13):0,w,h)
  }
  const shade=c.createLinearGradient(0,0,0,H)
  shade.addColorStop(0,small?'#060e1c77':'#07101b22')
  if(small&&!env.native){
   shade.addColorStop((H<530?36:13)/H,'#0b1523')
  }
  shade.addColorStop(small?.25:.54,'#07101b00')
  shade.addColorStop(small?(env.native?.58:.55):.87,small?'#091320':'#07111ce6')
  shade.addColorStop(1,'#080f19')
  rect(c,0,0,W,H,shade)
  if(small){
   const veil=c.createLinearGradient(0,0,W,0)
   veil.addColorStop(0,'#071321c9');veil.addColorStop(.7,'#09142000')
   rect(c,0,0,W,H,veil)
  }
 }
 function drawHome(){
  const wide=!small,native=env.native,gold='#ff673c',snow='#f6f8fb',dim='#a7b7c8'
  const left=wide?W*.067:W*.069,top=wide?H*.266:H*(native?.256:H<530?.228:.205)
  const size=wide?Math.min(W*.079,H*.167):Math.min(W*.118,H*.096)
  const write=(str,x,y,px,color=snow,weight=600,align='left',font='Arial')=>{
    c.fillStyle=color;c.font=weight+' '+px+'px '+font+',"PingFang SC","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
  }
  const stroke=(pts,color,width=1.5)=>{
    c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const tap=(a,x,y,w,h)=>buttons.push({a,x:x-w/2,y:y-h/2,w,h})
  const icons={
   crew:[[[4,19],[5,15],[9,13],[15,13],[19,15],[20,19]],[[8,7],[9,4],[12,3],[15,4],[16,7],[15,10],[12,11],[9,10],[8,7]]],
   arena:[[[6,4],[18,4],[17,11],[14,14],[10,14],[7,11],[6,4]],[[6,6],[2,6],[3,10],[8,12]],[[18,6],[22,6],[21,10],[16,12]],[[12,14],[12,20]],[[7,20],[17,20]]],
   dragon:[[[13,2],[5,13],[11,13],[10,22],[20,9],[14,9],[15,2]]],
   map:[[[2,5],[9,3],[15,6],[22,3],[22,18],[15,21],[9,18],[2,21],[2,5]],[[9,3],[9,18]],[[15,6],[15,21]]],
   depth:[[[12,2],[22,10],[12,21],[2,10],[12,2]],[[7,10],[12,6],[17,10],[12,15],[7,10]]],
   book:[[[2,4],[8,4],[12,6],[16,4],[22,4],[22,19],[16,19],[12,21],[8,19],[2,19],[2,4]],[[12,6],[12,21]]],
   pets:[[[3,16],[5,5],[10,9],[15,9],[20,5],[21,16],[12,21],[3,16]],[[8,14],[10,14]],[[14,14],[16,14]]]
  }
  function nav(a,str,x,y,w,h,sub){
    tap(a,x,y,w,h)
    const k=wide?Math.min(1.12,W/1050):.84
    c.save();c.translate(x-w*.43,y-12*k);c.scale(k,k)
    c.lineJoin='round';c.lineCap='round'
    for(const pts of icons[a])stroke(pts,a==='depth'?gold:'#d7e2eb',1.7)
    c.restore()
    const dx=x-w*.43+32*k
    write(str,dx,y-(sub?8:0),wide?Math.min(17,W*.016):14,snow,600)
    if(sub)write(sub,dx,y+13,11,dim,500)
  }
  const bestText=String(best()||0).padStart(5,'0')
  if(wide){
   write('PERSONAL BEST',left,H*.696,Math.min(12,W*.0115),dim,600)
   write(bestText,left+Math.min(115,W*.108),H*.696,Math.min(20,W*.019),snow,600,'left','Menlo')
  }else{
   const y=native?Math.min(85,H*.105+4)+18:28
   write('最佳',left,y,12,dim)
   write(bestText,left+35,y,16,snow,650,'left','Menlo')
   if(!native){panel(c,W-135,10,122,36,'#07111dd9',6);nav('depth','星渊探险',W-68,y,114,40)}
   else{
    button('audio',stats.sound?'有声':'静音',W-105,y,57,31,cream,false,13)
    button('help','玩法',W-41,y,56,31,cream,false,13)
   }
  }
  const by=top-size*.83
  rect(c,left,by-1,wide?36:20,2,gold)
  write('S U N S E T   /   S P R I N T',left+(wide?48:28),by,wide?Math.max(10,size*.139):9,'#ffc8ae',600)
  c.save();c.translate(left,top);c.transform(1,0,-.128,1,0,0)
  write('落日疾跑',0,0,size,snow,900);c.restore()
  const bh=wide?Math.max(38,Math.min(H*.105,62)):Math.min(53,Math.max(39,H*.092))
  const bw=wide?Math.min(245,W*.248):Math.min(225,W*.62)
  const cy=wide?H*.545:H*.407,cx=wide?left+bw/2:W/2
  const subtitle=challenge?'好友目标  '+challenge.target+' 分':mode==='d'?'每日挑战   /   60 秒公平赛':'经典模式   /   无限续跑'
  if(wide||H>=490&&!native)write(subtitle,left,top+size*.82,wide?Math.min(16,W*.016):12,'#ecedf1',500)
  tap('play',cx,cy,bw,bh)
  c.save();c.translate(cx,cy);c.transform(1,0,-.12,1,0,0)
  const orange=c.createLinearGradient(-bw/2,0,bw/2,0)
  orange.addColorStop(0,'#ff7443');orange.addColorStop(1,'#ef4e28')
  rect(c,-bw/2,-bh/2,bw,bh,orange)
  rect(c,bw/2+4,-bh/2,3,bh,gold)
  c.restore()
  write(challenge?'接受挑战':'开始游戏',cx-bw*.075,cy+1,Math.min(21,bh*.4),snow,700,'center')
  stroke([[cx+bw*.235,cy],[cx+bw*.343,cy]],snow,2);stroke([[cx+bw*.309,cy-6],[cx+bw*.343,cy],[cx+bw*.309,cy+6]],snow,2)
  const ready=v.progress.some((_,i)=>V.ready(v,i))
  const items=[['map',ready?'冒险领奖':'冒险地图','CHAPTER  '+String(Math.min(4,Math.floor(V.frontier(v)/3)+1)).padStart(2,'0')],['depth','星渊探险','ABYSS  /  '+d.best+'F'],['crew','角色小队',E.heroes[stats.hero].name],['pets','伙伴进化',B.pets[p.pet][0]],['arena','挑战馆','TRIALS'],['dragon','龙王远征','BOSS'],['book','旅程手册','LV. '+E.level(stats.xp)]]
  if(wide){
   const step=(W-2*left)/7,yy=H*.893
   rect(c,left,yy-H*.083,W-left*2,1,'#ffffff42')
   items.forEach(([a,str,sub],i)=>nav(a,str,left+step*(i+.5),yy,step,H*.15,W>870&&H>365?sub:null))
   if(native)button(mode==='d'?'c':'d',mode==='d'?'切回经典':'每日挑战',left+60,H*.697,120,34,cream,false,14)
  }else{
   const gap=Math.min(native?60:77,H*.111),w=(W-2*left)/2
   const y0=native?H*.48:Math.max(cy+bh/2+32,H*.583)
   if(native){
    button('book','旅程手册 · Lv.'+E.level(stats.xp),W*.339,y0,W*.39,34,cream,false,13)
    button(mode==='d'?'c':'d',mode==='d'?'切回经典':'每日挑战',W*.723,y0,W*.32,34,cream,false,13)
   }
   const rows=native?[['crew','pets'],['depth','map'],['dragon','arena']]:[['map','crew'],['arena','pets'],['dragon','book']]
   rows.forEach((row,i)=>{
    const y=native?H*.655+(i-1)*gap:y0+i*gap
    rect(c,left,y-gap*.49,W-2*left,.8,'#ffffff2f')
    row.forEach((a,j)=>{
     const [,str,sub]=items.find(x=>x[0]===a)
     nav(a,str,left+w*(j+.5),y,w,gap,H>505?sub:null)
    })
   })
   if(H>500)write(native?'轻点跳跃    /    再点二段跳    /    红门滑铲':'F O R M A    •    R U N N I N G   C L U B',W/2,H*.935,native?12:9,dim,500,'center')
  }
 }
 function hud(s){
   const pad=small?12:Math.min(26,Math.max(15,W*.022)),top=env.native?Math.min(85,H*.105+4):pad,k=Math.max(.78,Math.min(1.18,W/930,H/440))
   if(!s)return
   c.save();c.translate(pad,top);c.scale(k,k)
   panel(c,0,0,157,65,'#0a1525e8',10,2.8,3)
   if(s.trial==='rings'){
     label(c,'星环试炼',78,18,16,cream);label(c,String(s.score).padStart(5,'0'),78,46,25,cream,'center',true)
   }else{
   for(let i=0;i<3;i++){c.globalAlpha=s.hp>i?1:.18;rect(c,12+i*24,16,20,6,'#ff8054')}
   c.globalAlpha=1;diamond(c,104,19,8,'#ffca6a');label(c,String(s.stars),120,19,17,cream,'left',true)
   label(c,String(s.score).padStart(5,'0'),12,47,25,cream,'left',true)
   label(c,'×'+s.combo,139,47,16,'#ffa374','right',true)
   }c.restore()
   if(phase==='run'){
    const yy=top+65*k+9,active=s.rush>0
    const fight=s.boss||s.victory&&s.time-s.victory.at<2.15
    const tight=small&&!!fight&&ground-228*u<top+305
    if(!tight){
    c.save();c.translate(pad,yy);c.scale(k,k)
    panel(c,0,0,157,36,active&&!s.replay&&!s.forecast?'#ffb67e':ink,9,2.5,2)
    if(s.forecast){
      const [name,,color]=R.skies[s.skyId]
      const next=R.skies[s.forecast[1]][0]
      panel(c,0,0,157,36,ink,6)
      label(c,s.changed?name+' · '+['越障加分','滑铲变短','回能减半','精准穿环'][s.skyId]:name+'  →  '+next+'  '+Math.ceil(s.changeAt-s.time)+'s',78,19,14,color)
    }else if(s.replay){
      const i=Math.max(0,R.marks.findIndex(n=>n>s.time)),old=runbook.bests[i]
      label(c,R.names[i]+'  '+(old?'段最佳 '+old:'首次挑战'),78,19,14,cream)
    }else if(s.trial==='rings'){
      label(c,'穿环  '+s.rings+' / 12',78,19,16,cream)
    }else if(active){
      label(c,s.hero===1&&s.active?'吸星 ×'+(2+s.tier):'流星 ×2',11,14,15,ink,'left');label(c,s.rush.toFixed(1)+'s',145,14,14,ink,'right',true)
      rect(c,10,25,137,5,ink);rect(c,10,25,137*s.rush/5,5,'#fc573d')
    }else{
      label(c,'越障蓄能',10,19,15,cream,'left')
      for(let j=0;j<3;j++){
       rect(c,80+j*23,10,20,16,ink);rect(c,82+j*23,16,16,5,j<s.charge?lime:'#425366')
      }
    }
    c.restore()
    const sx=W-pad-65
    if(H>260){
    panel(c,sx-65,top+54,130,46,'#0a1525e8',8,2,2)
    if(s.trial){
      if(s.replay){
        const g=X.pose(m.ghost,s.time),delta=g?X.difference(m.ghost,s.replay):0
        label(c,g?g.done?'已过幽灵终点':'最佳  '+m.ghost.score:'首次计分',sx,top+67,14,cream)
        label(c,g?delta===0?'与最佳持平':(delta>0?'领先 ':'落后 ')+Math.abs(delta)+' 分':'留下你的幽灵',sx,top+87,13,delta<0?'#ffa082':'#85e4c6')
      }else if(s.deep){
        const l=s.island
        label(c,l?l.name:s.week?'本周 · '+s.week.name:(s.elite?'精英':'深渊')+' · 第 '+(s.floors+1)+' 层',sx,top+67,14,cream)
        label(c,s.trial==='eclipse'?'阶段 '+s.boss.phase+' / 3':s.omen!=null?X.omens[s.omen][0]:l?(l.key==='rings'?'穿环 ':l.key==='defeats'?'击败首领 ':'蓝门 ')+s[l.key]+' / '+l.goal:s.week?'每周世界首领':s.pact!=null?['通关 +5 砂','通关 +3 砂','护盾补给',s.impacts===s.floorHits?'零碰撞 +5 砂':'契约已破',s.casts===s.pactCasts?'不开大 +3 砂':'契约已破','借月之光','通关 +12 亲密','拾星 '+(s.stars-s.floorStars)+'/20','星光休憩'][s.pact]:'星砂 +'+s.earned+(s.boon===4?' · 无碰撞':s.boon===5?' · '+(s.stars-s.floorStars)+'/22':''),sx,top+87,13,'#ffac7e')
      }else{
      label(c,s.level?s.level.code+' '+s.level.name:s.trial==='rings'?(s.rings>=9?'已达标':'还差 '+(9-s.rings)+' 环'):E.trials[s.trial].name,sx,top+67,14,cream)
      label(c,s.level?V.goalText(s.level,s):s.trial==='dragon'?(s.rainbow?'三色 · 分数 ×1.25':s.evolved?(s.overdrive?'超载 · ':'进化 · ')+E.evolutions[s.hero][0]:s.picks.map(id=>E.perks[id][0]).join(' + ')):s.trial==='secret'?'点亮 '+s.seals+' / 3 · 需 2 门':s.trial==='duel'?'击退 '+s.defeats+' / 2':'每 3 环 +1 星晶',sx,top+87,13,'#ffac7e')
      }
    }else{
    label(c,(s.practice?'试跑 · ':'第'+s.lap+'圈 · ')+E.areas[s.stage],sx,top+67,13,cream)
    for(let i=0;i<4;i++)A.crest(c,sx+(i-1.5)*27,top+87,.68,i,s.lapMask&(1<<i))
    }
    }
    }
    if(s.trial==='dragon'&&!s.boss&&H>470){
      const cy=small?top+134:top+29
      panel(c,W/2-91,cy-16,182,32,'#26204c',8,2,2)
      const evolving=s.evolved&&s.elapsed<10.85
      label(c,evolving?'进化！'+E.evolutions[s.hero][0]:'下一次强化  '+Math.max(0,9*s.picks.length-s.elapsed).toFixed(1)+' 秒',W/2,cy,14,evolving?'#ffe06e':cream)
    }
    if(s.trial==='dragon'&&s.boss&&s.elapsed<18.85&&!tight&&H>470){
      const cy=small?top+307:top+83
      const name=s.rainbow?'三色共鸣 · 护盾和加分':(s.overdrive?'超载！':'进化！')+E.evolutions[s.hero][0]
      if(cy<ground-230*u){
        panel(c,W/2-103,cy-16,206,32,'#372059',9,2,2)
        label(c,name,W/2,cy,15,'#ffdc73')
      }
    }
    if(s.skills&&!((s.trial==='dragon'||s.trial==='eclipse')&&s.victory))ultimate(s,top,tight)
    if(fight)battle(s,top,tight)
    if(!tight&&s.suit>=0&&(!fight||!small)&&H>410&&!s.active){
      const x=small?W/2:pad+78*k,y=small?top+132:top+155
      const set=D.sets[s.suit],active=clock-pulse<1
      panel(c,x-69,y-14,138,28,active?set[5]:ink,7,2,1)
      label(c,set[0]+(active?' · 触发！':s.extraTime?' · 已蓄力':''),x,y,14,active?ink:cream)
    }
    if(!s.boss&&!s.trial&&!tight&&s.skills&&H>490&&!(small&&previous)){
      const h=E.heroes[s.hero]
      const n=[s.lapClears,s.stars,s.slides,s.counters,s.cleared][s.hero]
      const status=s.hero===0?(s.shield?'已就绪':n>=h.rate[s.tier-1]?'已触发':n+'/'+h.rate[s.tier-1]):(n%h.rate[s.tier-1])+'/'+h.rate[s.tier-1]
      const y=yy+36*k+22
      panel(c,pad,y-13,157*k,26,h.color,7,2,1);label(c,h.skill+' '+s.tier+'级  '+status,pad+78*k,y,12)
    }
    if(s.trial||s.time>=9||s.practice)button('slide','↓ 滑铲',W-59,H-31,94,42,'#ffacbf',false,17)
    if(previous&&!s.boss&&!s.trial&&W>340&&H>475){
     const x=W-pad-66
     panel(c,x-66,top+111,132,29,passed?lime:cream,8,2,2)
     label(c,passed?'已超越上局距离':'上局 '+previous.score+' 分',x,top+126,13)
    }
    let x=W-pad-44,y=top
    panel(c,x,y,44,42,ink,7);rect(c,x+15,y+13,4,16,cream);rect(c,x+24,y+13,4,16,cream)
    buttons.push({x:x-4,y:y-4,w:52,h:52,a:'pause'})
    if((s.trial||s.practice||mode==='d'||challenge)&&!(s.trial==='dragon'&&s.victory)){
      const text=s.trial?Math.ceil(Math.max(0,(s.until||s.island?.duration||s.level?.duration||E.trials[trial].duration)-s.elapsed))+' s':s.practice||mode==='d'?Math.ceil(Math.max(0,(s.practice?E.marks[practice+1]:60)-s.time))+' s':'目标 '+challenge.target
      const w=Math.min(88,x-pad-157*k-13);panel(c,x-w-8,y,w,40,ink,7);label(c,text,x-8-w/2,y+21,text.length>7?11:14,cream)
    }
   }
 }
 function overlay(){
  rect(c,0,0,W,H,'#141c4790')
  const end=phase==='end'
  const scale=Math.min(1.15,(W-32)/356,(H-30)/(end?382:320))
  c.save();c.translate(W/2,H/2);c.scale(scale,scale)
  const half=end?186:155
  const dark=end&&(game.s.level||game.s.deep||game.s.replay)
  panel(c,-178,-half,356,half*2,dark?'#0c1b29':cream,10,2,4)
  const center=(txt,y,size,color)=>label(c,txt,0,y,size,dark?(color==='#81412c'?'#ffa779':color?'#b9cfe0':cream):color||ink)
  const start=buttons.length
  if(phase==='help'){
   center('玩法说明',-124,25)
   center('轻点跳跃，空中再点一次越过高栏',-86,16)
   center('红门按 ↓ 滑铲，蓝门只跳一次',-54,17,'#a62d56')
   center('躲过 Boss 的攻击就能反击，护盾不算',-21,15)
   center('越障、拾星蓄能，左下放大招或按 F',11,15)
   center('同圈集齐 +1000 分，累计四章得金翼',43,15,'#9a4620')
   center('挑战馆赢星晶，解锁新角色与专属技能',74,15)
   button('help','知道了',0,116,180,40)
  }else if(phase==='pause'){
   center('暂停中',-91,32);center('当前得分   '+game.s.score,-40,19)
   button('play','继续跑',0,26,238,52,lime,true,21)
   button('home','返回首页',0,96,238,44,cream)
  }else{
   const s=game.s
   if(s.replay){
    center(!oldBest?'幽灵已记录':record?'刷新个人最佳！':s.score===oldBest?'追平个人最佳':'追逐我的幽灵',-146,24)
    center(String(s.score),-96,44)
    center(!oldBest?'下局可以挑战这次的自己':record?'超越原纪录 '+(s.score-oldBest)+' 分':'再得 '+(oldBest-s.score+1)+' 分就能刷新纪录',-51,16)
    R.names.forEach((name,i)=>{
     const x=(i-1.5)*74,n=s.splits.scores[i]
     label(c,name,x,-20,13,'#b9cfe0')
     label(c,n?String(n):'—',x,1,17,cream)
     label(c,s.splits.improved[i]?'新纪录':n?'差 '+(runbook.bests[i]-n):'未完成',x,21,11,s.splits.improved[i]?'#ffa779':'#aabccc')
    })
    button('play','再追一次',0,64,269,46,lime,true,20)
    button('race','幽灵竞速',-77,126,138,38,'#94e5ff',false,16)
    button('home','返回首页',77,126,138,38,cream,false,16)
   }else if(s.deep)depthEnd(s,center)
   else if(s.level)levelEnd(s,center)
   else{
   const target=challenge?.target??(previous?.score||oldBest)
   const diff=s.score-target
   const who=challenge?'好友':previous?'上局':'纪录'
   const headline=trial?(s.won?'挑战成功！':trial==='rings'?'差 '+(9-s.rings)+' 环过关':trial==='secret'?'星门未开启':trial==='dragon'?'龙王未败':'再战双王'):s.practice?(s.hp?'试跑完成':'再练一次'):s.perfect?'四章全收！':s.hp?'挑战完成！':record&&oldBest?'刷新最佳！':previous&&s.score>previous.score?'超越上局！':'本局成绩'
   center(headline,-152,25);center(String(s.score),-104,49)
   const hint=trial?(trial==='dragon'?s.picks.map(id=>E.perks[id][0]).join(' · '):trial==='secret'?'点亮 '+s.seals+' / 3 道星门':trial==='rings'?'穿过 '+s.rings+' / 12 环':'击退 '+s.defeats+' / 2  ·  反击 '+s.counters+' 次')+'  ·  最佳 '+stats.records[trial]:s.practice?E.areas[s.stage]+'  ·  试跑不计入成绩':target||challenge?(diff>0?'超过'+who+' '+diff+' 分':diff===0?'追平'+who+'，再拿一颗星！':'再得 '+(1-diff)+' 分就能超过'+who):'跑过 '+Math.floor(s.dist/10)+' 米  ·  '+s.time.toFixed(1)+' 秒'
   center(hint,-63,16,'#73402b')
   const lv=E.level(stats.xp)
   const text=s.practice?'滑铲 '+s.slides+' 次   ·   精准跳 '+s.precise+' 次':
    (before<lv?'升级！':'')+'Lv.'+lv+'  '+E.heroes[s.hero].name+'  +'+gain+' XP    +'+reward.crystals+' 星晶'
   center(text,-32,16)
   if(s.practice){for(let i=0;i<4;i++)A.crest(c,(i-1.5)*31,-2,.8,i,s.medals&(1<<i))}
   else{
    const next=E.heroes.slice(0,4).find(h=>h.cost>stats.crystals)
    const unlock=reward.newHeroes.length?'解锁 '+reward.newHeroes.join('、')+' · 去上阵 ›':
      next?'再得 '+(next.cost-stats.crystals)+' 星晶解锁「'+next.name+'」  ›':V.moon(v)?'角色已集齐 · 查看专长  ›':'冒险地图还有隐藏角色  ›'
    if(trial==='dragon'){
      const prize=reward.outfit?'解锁「'+reward.outfit+'」 · 去换装 ›':stats.bestStreak>=3?'稀有跑服已集齐 · 去换装 ›':stats.bestStreak>=2?'3 连胜解锁龙焰 ›':'2 连胜解锁星纱 ›'
      button('book',stats.streak+' 连胜  ·  '+prize,0,1,299,30,reward.outfit?lime:'#e1c2ff',false,14)
    }else button('crew',unlock,0,1,285,29,reward.newHeroes.length?lime:'#b4efff',false,14)
   }
   const missed=E.medals.find((_,i)=>!(s.medals&(1<<i)))
   const tip=!s.practice&&unlocked?'已解锁金翼！去旅程手册换装':s.hp&&s.practice?(s.medals?'拿到星章！试试正式挑战':'试试二段跳摘下本区星章'):s.hp?(missed?'下次试试摘到「'+missed+'」星章':'四章齐全，挑战更高分！'):
    ({bar:'红门前按 ↓ 滑铲，空中按可速降',window:'蓝门只跳一次，二段跳会碰顶',gate:'高栏前起跳，空中再点一次',cone:'靠近路锥时轻点跳跃'})[s.lastHit]
   const detail=trial==='dragon'?(reward.first?'首胜 +24 星晶 · 下局尝试另一种组合':s.won?'最高 '+stats.bestStreak+' 连胜 · 稀有装扮永久保留':s.boss?'先手动躲两击破甲，留大招打弱点':'红门滑铲 · 蓝门单跳 · 高栏二段跳'):trial==='secret'?(reward.first?'首胜 +18 星晶 · 星冕已佩戴':s.won?'星冕已佩戴 · 试试三门全亮':'星门到来前开大，越障 2 次回满'):
    trial==='duel'&&reward.first?'首胜 +12 星晶 · 挑战馆已开启星蚀秘境':reward.first?'首胜额外 +'+reward.first+' 星晶，已计入奖励':!s.practice&&unlocked?'四章集齐 · 去旅程手册装备金翼':reward.promoted?'大招与专长升级 · '+E.heroes[s.hero].skill+' '+E.rank(stats.training[s.hero])+' 级':trial==='rings'?'高环二段跳 · 中环单跳 · 低环滑铲':trial?'躲过攻击才能反击，护盾抵挡不算':tip
   center(detail,36,14,'#344669')
   button('play',trial==='dragon'?'再来一局 · 换牌':'原路再战',0,78,294,51,lime,true,22)
   const actions=[['home','首页',cream]]
   if(trial==='dragon')actions.push(['crew','换角色','#a8eeff'])
   if(trial)actions.push(bounty?['quests','每日悬赏','#ffde75']:['arena','挑战馆','#ffadbe'])
   else if(guestHero>=0)actions.push(['crew','换人试招','#9ceaff'])
   else if(s.practice||env.native)actions.push(['book','旅程手册','#ffdc69'])
   if(!trial&&!s.practice&&mode==='c'&&!challenge)actions.push(['shuffle','换赛道','#9beafb'])
   if(!env.native&&!trial&&!s.practice)actions.push(['share','挑战好友','#ffdc69'])
   const w=304/actions.length
   actions.forEach(([a,t,col],i)=>button(a,t,(i-(actions.length-1)/2)*w,142,w-10,40,col,false,15))
   }
  }
  for(let i=start;i<buttons.length;i++){
   const b=buttons[i];b.x=W/2+b.x*scale;b.y=H/2+b.y*scale;b.w*=scale;b.h*=scale
  }c.restore()
 }
 function ultimate(s,top,tight){
  const move=E.moves[s.hero],h=E.heroes[s.hero],ready=s.omen!==0&&s.energy===100&&!s.active
  const linked=s.link===4&&!s.active||s.fused&&s.active>0
  const x=12,y=H-52,w=138,col=linked?B.pets[s.pet][1]:h.color,active=s.active>0
  if(s.link!=null){
   panel(c,x,y-26,w,22,s.link===4?'#ffdc68':ink,6,2,1)
   label(c,s.resonance?'✦ 共鸣':s.link===4?'合体就绪':'合体',x+8,y-14,12,s.link===4?ink:cream,'left')
   for(let i=0;i<4;i++)rect(c,x+65+17*i,y-19,13,9,i<s.link?B.pets[s.pet][1]:'#555879')
  }
  const pulse=env.still?0:Math.sin(s.elapsed*7)
  if(ready)panel(c,x-3,y-3,w+6,48,cream,12,2,3)
  panel(c,x,y,w,42,ready?col:ink,10,2,3)
  const text=s.omen===0?'本层封魔':ready&&s.boss?.armor&&(s.hero===0||s.hero===3||s.pet===1)?'先破甲再开大':active?(linked?N.fusionName(s):move.name)+'  '+s.active.toFixed(1)+'s':ready&&linked?'合体 · '+N.fusionName(s):ready?move.name+(env.native||small?' · 释放':'  [F]'):'大招  '+s.energy+'%'
  label(c,text,x+w/2,y+16,14,ready?ink:cream)
  rect(c,x+10,y+29,w-20,6,ready?cream:'#444664')
  rect(c,x+10,y+29,(w-20)*(active?s.active/s.duration:s.energy/100),6,ready?ink:col)
  if(ready)diamond(c,x+7,y+4,8+2*pulse,cream)
  buttons.push({x:x-6,y:y-5,w:w+12,h:55,a:'cast'})
  if(guestHero>=0&&!s.boss&&H>=475&&s.elapsed<4.3){
    const line=s.tier===3?'满级大招 · '+move.describe(2):'下一级 · '+move.describe(s.tier)
    const yy=small?top+185:top+85
    if(yy<ground-229*u){
      panel(c,W/2-100,yy-13,200,26,h.color,8,2,2)
      label(c,line,W/2,yy,13)
    }
  }
  if(s.trial==='secret'){
    const portal=s.portals.find(p=>!p.done),last=s.portals.filter(p=>p.done).pop()
    const eta=portal?portal.at-s.time:0
    const status=last&&s.time-last.at<1.1?(last.lit?'星门点亮！ +300':'错过星门'):!portal?'星门已关闭':
      s.active>eta?'已对准星门':eta<1.75?(ready?'现在开大！':'越障蓄能！'):'星门前开大 · '+eta.toFixed(1)+'s'
    const cy=small?top+132:top+26
    panel(c,W/2-91,cy-18,182,36,eta<1.75&&ready?'#ffda73':cream,10,2,3)
    label(c,status,W/2,cy,16)
  }else if(active&&s.duration-s.active<1.4&&!tight&&(!s.boss||s.boss.hp&&!small)){
    const cy=small?top+(s.boss?255:142):top+(s.boss?89:38)
    if(cy+24<ground-240*u&&s.trial!=='dragon'){
      panel(c,W/2-108,cy-19,216,38,ink,9,2,2)
      label(c,linked?'合体 · '+N.fusionName(s):move.name+' · '+move.describe(s.tier-1),W/2,cy,14,col)
    }
  }
 }
 function battle(s,top,tight){
  const b=s.boss||{id:s.victory.id,hp:0,hit:s.victory.at},hue=b.id?'#83edff':'#ff93a9',age=s.time-b.hit
  const narrow=small&&!tight
  const x=W/2,y=narrow?top+141:small?top+83:top+22
  const width=Math.min(narrow?242:small?185:220,W-30)
  const maskSize=narrow?Math.min(90,(H-top-300)*.39):small?35:Math.min(73,H*.13)
  const mx=narrow?x:small?x-width/2+25:x-width/2-maskSize*.88
  const my=narrow?y+maskSize*.82+19:y
  const t=env.still?0:clock,flash=age<.26&&!env.still
  if(!b.hp){
   if(age>=2.15)return
   const cy=narrow?y+46:y+(small?7:45)
   if(!env.still&&age<.48){
    const f=age/.48
    c.save();c.globalAlpha=1-f
    if(b.id===5)A.phoenix(c,mx,my-f*30,maskSize,t,b,true)
    else if(b.id===4)A.mutant(c,mx,my-f*30,maskSize,t,b,f<.14)
    else if(s.week)A.whale(c,mx,my-f*30,maskSize,t,s.week.type,true,f<.14)
    else A.mask(c,b.id,mx,my-f*30,maskSize*(1+.6*f),t,true,f<.14)
    for(let i=0;i<18;i++){
      const a=i*2.4,r=f*(45+i%4*19)
      diamond(c,mx+r*Math.cos(a),my+r*Math.sin(a),8-i%4,i%2?hue:cream)
    }
    c.restore()
   }
   A.fireworks(c,x,cy,Math.min(W*.87,460),age,b.id,env.still)
   if(!env.still&&age<.16)return
   c.save();c.translate(x,cy)
   const k=env.still?1:Math.min(1,.25+age*2)+.12*Math.sin(Math.min(1,age*2.5)*Math.PI)
   c.scale(k,k)
   panel(c,-108,-24,216,48,'#352050',10,3,4)
   A.crown(c,0,-22,1.6)
   label(c,(b.id===5?'蚀日凰':b.id===4?N.mutations[b.type][0]:s.week?.name||E.bosses[b.id])+' 击破！  +'+[250,450,1000,1500,800,2000][b.id],0,2,18,'#ffe675')
   diamond(c,-95,0,7,hue);diamond(c,95,0,7,hue);c.restore()
   return
  }
  {
   const fx=mx+(flash?Math.sin(age*50)*4:0),fy=my+Math.sin(t*4)*3
   if(b.id===5)A.phoenix(c,fx,fy,maskSize,t,b,flash,env.still?2:s.time-b.shift)
   else if(b.id===4)A.mutant(c,fx,fy,maskSize,t,b,flash)
   else if(s.week)A.whale(c,fx,fy,maskSize*1.28,t,s.week.type,b.phase===2,flash,b.armor)
   else A.mask(c,b.id,fx,fy,maskSize,t,b.phase===2,flash,b.armor)
   if(age<.31&&!env.still){
    for(let i=0;i<6;i++){
     const f=Math.max(0,Math.min(1,(age-i*.012)*4.6))
     diamond(c,playerX+(fx-playerX)*f,ground-(s.y+28)*u+(fy-ground+(s.y+28)*u)*f-32*Math.sin(f*Math.PI),9-i, i%2?hue:cream)
    }
   }
  }
  const tx=small&&!narrow?x+22:x,ww=small&&!narrow?width-46:width
  panel(c,tx-ww/2,y-20,ww,40,'#24234b',9,2,2)
  const text=b.id===5?X.hint(b):b.id===4?N.mutations[b.type][0]+' · '+(b.armor?'破甲 '+b.armor:b.type===0?'反击！':b.type===1?'撞击回血':'穿环重击'):s.week?(b.phase===1&&b.hp===6?'星鲸 · 即将潜跃':(b.phase===2?'狂潮':'星鲸')+(b.armor?' · 手动躲 '+b.armor+' 击破甲':' · 反击！')):b.id===2?(b.phase===1&&b.hp===5?'烬日龙 · 即将狂暴':b.armor?(b.phase===2?'狂暴':'烬日龙')+' · 手动躲 '+b.armor+' 击破甲':b.phase===1?'烬日龙 · 破甲爆发':'狂暴 · 全力反击'):E.bosses[b.id]+(b.phase===2?' · 狂暴':' · 躲避反击')
  label(c,text,tx,y-6,small&&!narrow?12:14,cream)
  const unit=(ww-18)/b.max
  for(let i=0;i<b.max;i++)rect(c,tx-ww/2+10+unit*i,y+5,unit-3,8,i<b.hp?flash?cream:i<b.floor?'#9d88cb':b.phase===2?'#ff5359':hue:'#535477')
 }
 function lobby(){
   const k=Math.min(1.13,(W-22)/354,(H-22)/506),crew=phase==='crew'
   rect(c,0,0,W,H,'#141c4790')
   c.save();c.translate(W/2,H/2);c.scale(k,k)
   panel(c,-177,-253,354,506,cream,18,4,6)
   label(c,crew?'角色小队':'挑战馆',-154,-224,23,ink,'left')
   A.gem(c,0,-225,1.24);label(c,String(stats.crystals),15,-224,17,ink,'left',true)
   button('back','返回',123,-225,68,31,lime,false,15)
   if(crew){
    label(c,'点头像试招 · 星晶达标后点右侧上阵',0,-184,14,'#535675')
    E.heroes.slice(0,4).forEach((h,i)=>{
     const y=-119+i*96,owned=stats.crystals>=h.cost,active=stats.hero===i
     panel(c,-157,y-44,314,88,active?h.color:'#fffef9',10,active?3:2,3)
     panel(c,-149,y-35,51,70,active?cream:h.color,7,1.7,1)
     runner(c,-121,y+12,.88,clock*8+i,false,0,stats.kit,false,i)
     label(c,'试招',-123,y+24,13,ink)
     buttons.push({x:-157,y:y-44,w:64,h:89,a:'try'+i})
     const n=stats.training[i],level=E.rank(n),next=E.ranks[level]
     label(c,h.name,-89,y-28,17,ink,'left')
     label(c,h.skill+' '+level+'级',-41,y-28,13,'#50387d','left')
     label(c,active?'上阵中':owned?'上阵 ›':h.cost+' 星晶',143,y-28,14,owned?ink:'#983947','right')
     label(c,h.desc(h.rate[level-1]),-89,y-8,12,ink,'left')
     const move=E.moves[i]
     label(c,move.name+' · '+move.describe(level-1),-89,y+10,13,'#822549','left')
     const fraction=owned?(next?(n-E.ranks[level-1])/(next-E.ranks[level-1]):1):stats.crystals/h.cost
     rect(c,-89,y+25,118,7,'#c2c7da');rect(c,-89,y+25,118*fraction,7,owned?'#334e9a':'#ac59cc')
     label(c,owned?next?n+' / '+next+' XP':'专长已满': '还差 '+(h.cost-stats.crystals)+' 星晶',143,y+29,12,ink,'right')
     buttons.push({x:-93,y:y-44,w:250,h:89,a:'hero'+i})
    })
    button('moon',V.moon(v)?'朔月 · '+(stats.hero===4?'已上阵':'查看技能与上阵'):'隐藏角色 · 四章通关和 24 星  ›',0,228,311,30,'#dbc0ff',false,14)
   }else{
    button('dragon','    龙王远征  ·  '+stats.streak+' 连胜  ›',0,-184,308,32,'#d5b3ff',false,15)
    A.dragon(c,-114,-184,25,env.still?0:clock)
    for(const [i,id] of ['rings','duel'].entries()){
     const y=-74+i*184,first=!(stats.wins&(1<<i)),info=E.trials[id]
     panel(c,-156,y-86,312,168,i?'#302357':'#153665',12,3,4)
     for(let j=0;j<15;j++)diamond(c,-143+j*19,y-74+(j*61%140),j%3+1,'#655d9c')
     label(c,info.name,-139,y-60,20,cream,'left')
     label(c,info.duration+' 秒',139,y-60,14,cream,'right')
     if(i){
       A.mask(c,0,-112,y-11,30,clock);A.mask(c,1,-68,y-11,32,clock)
     }else{
       for(let j=0;j<3;j++)item(c,{kind:'ring',band:'MHL'[j]},-121+j*30,y-(j===1?21:8),.51,clock)
     }
     label(c,i?'躲过攻击，自动反击':'12 环穿过 9 个就赢',-30,y-24,15,cream,'left')
     label(c,i?'击退花面狐和极夜枭':'低滑铲 · 中单跳 · 高二跳',-30,y-1,13,'#c2edff','left')
     label(c,first?'首胜 +'+info.first+' 星晶':'已获首胜奖励',-137,y+32,14,'#ffdc69','left')
     label(c,'最佳 '+stats.records[id],-137,y+56,13,cream,'left')
     button(id,'开始挑战',72,y+43,135,39,i?'#ffafc6':lime,false,16)
    }
    if(stats.wins&2){
      button('secret',stats.wins&4?'星蚀秘境  ·  最佳 '+stats.records.secret+'  ›':'星蚀秘境  ·  首胜得星冕和 18 星晶  ›',0,222,309,36,'#ffdb77',false,14)
    }else label(c,'？  隐藏关卡  ·  通关双王连战后开启',0,224,14,'#623b82')
   }
   for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
   c.restore()
 }
 function book(){
   const k=Math.min(1.13,(W-22)/354,(H-22)/506),lv=E.level(stats.xp)
   rect(c,0,0,W,H,'#141c4790');c.save();c.translate(W/2,H/2);c.scale(k,k)
   panel(c,-177,-253,354,506,cream,18,4,6)
   label(c,'旅程手册',-155,-223,24,ink,'left')
   button('book','返回',123,-224,68,32,lime,false,15)
   runner(c,-134,-138,1.22,clock*9,false,0,selected,false,stats.hero)
   label(c,'Lv.'+lv+'   '+E.titles[lv-1],-92,-184,17,ink,'left')
   const low=E.xpLevels[lv-1],high=E.xpLevels[lv]
   label(c,high?stats.xp+' / '+high+' XP':'已满级',154,-183,12,ink,'right')
   rect(c,-91,-166,245,13,ink)
   rect(c,-88,-163,239,7,'#d5d9de');rect(c,-88,-163,239*(high?(stats.xp-low)/(high-low):1),7,lime)
   label(c,'分区试跑  ·  不计成绩',-155,-123,15,ink,'left')
   label(c,'星章  '+E.count(stats.medals)+' / 4',154,-123,14,'#984324','right')
   E.areas.forEach((name,i)=>{
    const y=-80+i*52,pic=env.scenes?.[i]
    panel(c,-156,y-22,312,44,'#fffef9',7,2,2)
    rect(c,-150,y-17,68,34,A.badges[i])
    if(pic?.width&&pic.naturalWidth!==0)c.drawImage(pic,-150,y-17,68,34)
    label(c,name,-71,y-8,15,ink,'left')
    label(c,['二段跳摘章','红门滑铲','蓝门单跳','高速组合'][i],-71,y+10,12,'#535977','left')
    A.crest(c,59,y,.92,i,stats.medals&(1<<i));label(c,'试跑 ›',114,y,15)
    buttons.push({x:-156,y:y-23,w:312,h:47,a:'practice'+i})
   })
   const tip=E.owns(stats,selected)?'已装备 · '+E.kits[selected]:E.kits[selected]+' · '+(selected>=6?'远征 '+(selected-4)+' 连胜':selected===5?'集齐四章':'Lv.'+E.locks[selected])+' 解锁'
   label(c,'跑服',-155,123,17,ink,'left');label(c,tip,155,123,14,'#903c29','right')
   E.kits.slice(0,6).forEach((name,i)=>{
     const x=(i-2.5)*53,own=E.owns(stats,i)
     panel(c,x-22,144,44,41,A.fabrics[i],8,selected===i?4:1.7,3)
     label(c,own?name:i===5?'四章':'Lv.'+E.locks[i],x,165,13)
     buttons.push({x:x-24,y:141,w:48,h:48,a:'kit'+i})
   })
   for(const i of [6,7]){
    const own=E.owns(stats,i),x=i===6?-79:79
    panel(c,x-75,199,150,37,own?A.fabrics[i]:'#e1dcf2',8,selected===i?4:2,3)
    runner(c,x-51,230,.56,clock*8,false,0,i,false,stats.hero)
    label(c,E.kits[i]+' · '+(own?(stats.kit===i?'已装备':'换装'):'远征 '+(i-4)+' 连胜'),x+13,218,12)
    buttons.push({x:x-75,y:197,w:150,h:44,a:'kit'+i})
   }
   for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
   c.restore()
 }
 function draft(s){
  const k=Math.min(1.15,(W-22)/354,(H-26)/490),step=s.picks.length
  rect(c,0,0,W,H,'#160f37b3')
  c.save();c.translate(W/2,H/2);c.scale(k,k)
  panel(c,-177,-245,354,490,'#1e1d46',19,4,6)
  const evo=E.evolutions[s.hero],t=env.still?0:clock
  for(let j=0;j<33;j++)diamond(c,-160+j*71%320,-230+j*107%460,1.6,'#52497d')
  A.dragon(c,-127,-202,48,t,step===2)
  label(c,'龙王远征',-87,-217,14,'#ffd77e','left')
  label(c,['选择起手强化','组合第二项强化','决战前的强化'][step],-87,-189,21,cream,'left')
  button('home','退出',138,-217,50,26,'#efebff',false,12)
  for(let j=0;j<3;j++){
   const x=(j-1)*105,card=s.picks[j],col=card===undefined?j===step?cream:'#5e5786':E.tints[Math.floor(card/4)]
   panel(c,x-49,-159,98,28,col,7,1.5,1)
   label(c,card!==undefined?E.perks[card][0]:j===step?'第 '+(j+1)+' 选':'待选',x,-145,13,j<=step?ink:cream)
  }
  s.choices.forEach((id,i)=>{
    const j=Math.floor(id/4),col=E.tints[j],y=-79+83*i,[name,desc]=E.perks[id]
    const after=E.combo([...s.picks,id])
    const tag=after.overdrive?'同系 · 大招 +1 秒':after.rainbow?'三色 · 盾和加分':after.evolved&&!s.evolved?'进化 · '+evo[0]:['雷 · 爆发','星 · 连击','潮 · 生存'][j]
    const special=after.overdrive||after.rainbow||after.evolved&&!s.evolved
    if(special)panel(c,-163,y-38,326,76,col,12,2,2)
    panel(c,-159,y-35,318,70,cream,10,2,3)
    panel(c,-150,y-26,50,52,col,8,2,1);A.rune(c,-125,y,j,.96)
    label(c,name,-87,y-12,19,ink,'left')
    panel(c,4,y-25,143,24,special?col:'#e9e6fc',6,1.5,0)
    label(c,tag,75,y-12,12,ink)
    label(c,desc,-87,y+14,13,'#4e4069','left')
    label(c,String(i+1),138,y+15,12,'#836781','right',true)
    buttons.push({x:-159,y:y-35,w:318,h:73,a:'pick'+i})
  })
  label(c,E.heroes[s.hero].name+' · '+(s.evolved?'已进化':'同系两张进化')+'  '+evo[0],0,147,15,'#ffdf83')
  label(c,evo[1],0,170,14,cream)
  rect(c,-149,190,298,1,'#645e89')
  const tip=step===2?'每阶段先手动躲过两击破甲，再开大':step===1?'三张同系延长大招 · 三色得盾和 25% 加分':'38 秒内击破龙王 · 连胜 2 / 3 局得跑服'
  label(c,tip,0,214,13,'#b9ebff')
  for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
  c.restore()
 }

 function novaView(){
  const k=Math.min(1.18,(W-15)/354,(H-22)/548),t=env.still?0:clock
  rect(c,0,0,W,H,'#0c0b30bb')
  c.save();c.translate(W/2,H/2);c.scale(k,k)
  const line=(str,y,size=14,col=cream,x=0)=>label(c,str,x,y,size,col)
  const left=(str,x,y,size=14,col=cream)=>label(c,str,x,y,size,col,'left')
  const [theme,color]=B.themes[p.theme]
  panel(c,-177,-274,354,548,'#17183e',16,4,5)
  for(let j=0;j<62;j++)diamond(c,-160+j*67%322,-260+j*71%517,1+j%3,'#44477b')
  left(phase==='atlas'?N.maps[p.theme][0]:phase==='vault'?'传说宝库':'流派手册',-154,-242,22,color)
  button('back','返回',124,-245,70,30,cream,false,14)
  tabs.forEach((id,i)=>button(id,['赛季冒险','传说装备','流派切换'][i],(i-1)*107,-193,99,34,id===phase?lime:'#afaddf',false,15))
  if(phase==='atlas'){
   const stage=N.stage(p,stop),pts=[[-97,56],[83,-10],[-48,-98]]
   const grad=c.createLinearGradient(0,-157,0,102)
   grad.addColorStop(0,['#284281','#643566','#194d65','#703866'][p.theme])
   grad.addColorStop(1,['#4478ac','#c4779e','#247a7e','#cc7957'][p.theme])
   panel(c,-157,-157,314,267,grad,12,3,3)
    for(let layer=0;layer<2;layer++){
     for(let q=0;q<75;q++){
      const high=20+layer*14+22*Math.sin(.16*q+layer)+15*Math.cos(.29*q+layer)+5*Math.sin(q*.81)
      const x=-150+q*4,y=97-Math.max(12,Math.floor(high/4)*4)
      rect(c,x,y,4,102-y,layer?'#20295990':'#7187c698')
      if(y<58)rect(c,x,y,4,6,layer?'#babfff9c':'#ffffff77')
     }
    }
    for(let j=0;j<64;j++){
    const x=-144+(j*77)%288,y=-146+((j*59+t*8)%242)
    if(j%7===0)diamond(c,x,y,2.6,color)
    else rect(c,x,y,2,2,'#ffffff87')
   }
   for(let j=0;j<2;j++){
    const [x,y]=pts[j],[xx,yy]=pts[j+1]
    for(let n=1;n<19;n++){
     const f=n/19,dx=x+(xx-x)*f+Math.sin(f*Math.PI)*(j?37:-14),dy=y+(yy-y)*f-12*Math.sin(f*Math.PI*2)
     rect(c,dx-2,dy-2,5,5,j<z.cleared?lime:'#d4e2ff')
    }
   }
   pts.forEach(([x,y],i)=>{
    const open=i<=z.cleared
    if(i===stop)for(let j=0;j<12;j++)diamond(c,x+38*Math.cos(t+j*.524),y+15*Math.sin(t+j*.524),3,sun)
    if(i===2)A.mutant(c,x,y-13,59,t,N.mutant(stage.variant,3))
    else A.waypoint(c,x,y,1.12,p.theme,t,color)
    panel(c,x-49,y+16,98,27,i===stop?lime:open?cream:'#aba9cd',7,2,1)
    line((i+1)+' '+N.maps[p.theme][i+1]+(i<z.cleared?' ✓':open?'':' 锁'),y+30,13,ink,x)
    buttons.push({a:'stop'+i,x:x-54,y:y-44,w:108,h:89})
   })
   line(theme,-131,16,cream,91);line('剩 '+p.left+' 天',-109,13,color,91)
   line('首通 '+z.cleared+'/3',81,14,cream,86)
   const goal=stop===2?N.mutations[stage.variant][0]+' · '+N.mutations[stage.variant][2]:stop?'蓝门单跳通过 3 次':'穿过 3 个星环 · 低滑中跳高二段'
   line(goal,140,15,color)
   line(stop>z.cleared?'先通过上一站':stop<z.cleared?'已首通 · 重跑可练习合体和累计成就':'首通得传说装备或新词条 + '+[2,3,6][stop]+' 星砂',168,14,'#ffdf86')
   line('手动越障、穿环或助阵蓄满 4 格，开大合体',193,13,'#c9d7ff')
   button(stop>z.cleared?'frontier':'sail',stop>z.cleared?'定位当前关':'出发 · '+stage.name,0,231,235,41,lime,true,17)
  }else if(phase==='vault'){
   const [name,desc,col]=N.legends[artifact],rec=z.book[artifact]
   N.legends.forEach(([title,,color],i)=>{
    const x=(i-1)*107,selected=i===artifact
    panel(c,x-49,-153,98,105,selected?'#534482':'#303260',10,2,2)
    A.artifact(c,x,-114,1.43,i,t)
    line(title,-83,15,color,x)
    line(z.active===i?'已穿戴':z.book[i].mask?'已收藏':'未获得',-63,12,z.active===i?lime:'#d9d5ef',x)
    if(selected)rect(c,x-35,-153,70,3,color)
    buttons.push({a:'artifact'+i,x:x-49,y:-153,w:98,h:106})
   })
   line(desc,-23,15,col)
   line('随机词条  ·  每件装备同时激活一条',3,13,'#cac6ed')
   N.traits.forEach(([name,info],j)=>{
    const x=j%2?80:-80,y=42+Math.floor(j/2)*54,ok=rec.mask&(1<<j),on=ok&&j===rec.chosen
    panel(c,x-76,y-23,152,46,on?col:ok?'#565087':'#303154',8,2,2)
    line(name+(on?' ✓':ok?'':' · 锁'),y-8,14,on?ink:ok?cream:'#b7bad8',x)
    line(info,y+10,12,on?ink:ok?cream:'#b7bad8',x)
    if(ok)buttons.push({a:'affix'+j,x:x-76,y:y-23,w:152,h:47})
   })
   line(rec.mask?'点亮的词条可免费切换并穿戴':'赛季首通或击败深渊变异首领并过层',194,13,'#ffe291')
   button(rec.mask?'don':'atlas',!rec.mask?'前往赛季冒险':z.active===artifact?'卸下 '+name:'穿戴 '+name,0,232,226,40,rec.mask?col:lime,false,16)
  }else{
   const h=stats.hero
   line(E.heroes[h].name+' × '+B.pets[p.pet][0]+'   '+N.fusionName({hero:h,pet:p.pet}),-139,18,B.pets[p.pet][1])
   line(N.links[p.pet][1]+'  ·  '+(z.active<0?'无传说':N.legends[z.active][0]),-111,13)
   for(let i=0;i<3;i++){
    const r=N.build(stats,i,E),y=-48+i*88,saved=!!z.slots[i],col=B.pets[r.pet][1]
    panel(c,-158,y-39,316,79,'#373568',10,2,3)
    A.pet(c,-131,y-8,1.56,r.pet,B.level(p.xp[r.pet]),t)
    left('方案 '+(i+1)+' · '+(saved?'自定义':['守护','雷鸣','星轨'][i]),-101,y-22,14,col)
    left(E.heroes[r.hero].name+' × '+B.pets[r.pet][0]+'  '+r.tree.join('/'),-101,y,13)
    const kit=r.suit>=0?D.sets[r.suit][0]:r.gear>=0?V.relics[r.gear][0]:'无装备'
    left(kit+' · '+(r.item<0?'无传说':N.legends[r.item][0]+' '+N.traits[r.trait][0]),-145,y+23,12,'#d4d3ef')
    button('apply'+i,'启用',109,y-17,78,27,col,false,14)
    button('save'+i,overwrite===i?'确认覆盖':'存入',109,y+17,78,26,overwrite===i?'#ffae88':cream,false,13)
   }
   line(notice||'存入当前搭配 · 启用时一键换装和重分天赋',190,13,'#ffda87')
   button('tree','调天赋',-107,232,96,39,'#cdb3ff',false,15)
   button('pets','换伙伴',0,232,96,39,'#8ff4d5',false,15)
   button('depth','去挑战',107,232,96,39,lime,false,15)
  }
  for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
  c.restore()
 }
 function bondView(){
   const k=Math.min(1.18,(W-15)/354,(H-22)/548),t=env.still?0:clock
   const h=stats.hero,xp=stats.training[h],left=B.available(p,h,xp)
   const text=(str,y,size=14,col=cream,x=0)=>label(c,str,x,y,size,col)
   const meter=(x,y,w,n,col)=>{
    rect(c,x,y,w,7,ink)
    if(n>0)rect(c,x,y,w*n,7,col)
   }
   rect(c,0,0,W,H,'#100d36b9')
   c.save();c.translate(W/2,H/2);c.scale(k,k)
   panel(c,-177,-274,354,548,'#211b49',16,4,5)
   for(let j=0;j<68;j++)diamond(c,-163+j*79%328,-261+j*99%526,1+j%3,'#474276')
   label(c,{pets:'星伴小队',tree:'角色天赋',season:'赛季衣橱'}[phase],-154,-244,22,cream,'left')
   button('back','返回',124,-245,70,30,cream,false,14)
   button('builds','切流派',42,-245,75,30,'#ffcf83',false,14)
   bondPages.forEach((id,i)=>button(id,['伙伴','天赋','赛季'][i],(i-1)*107,-193,99,35,id===phase?lime:'#aaa8db',false,16))
   if(phase==='pets'){
    const i=petIndex,pet=B.pets[i],l=B.level(p.xp[i]),ok=B.owns(v,d,i),color=pet[1]
    B.pets.forEach(([name,col],j)=>{
     const x=(j-1)*107
     panel(c,x-49,-156,98,108,i===j?col:'#48447d',11,3,3)
     A.pet(c,x,-115,2.9,j,B.level(p.xp[j]),t)
     text(name+(j===p.pet?' ✓':B.owns(v,d,j)?'':' · 锁'),-68,15,i===j?ink:cream,x)
     buttons.push({a:'pet'+j,x:x-49,y:-156,w:98,h:110})
    })
    panel(c,-156,-29,312,177,'#352f65',12,2,2)
    for(let j=0;j<15;j++)diamond(c,-145+j*79%277,-19+j*99%144,2,color+'55')
    if(m.awake&(1<<i))A.spirit(c,-93,31,2.63,i,t,1,false,runbook.paths[i])
    else A.pet(c,-93,31,4.2,i,l,t,.67)
    text(pet[2]+'  Lv.'+l,10,17,color,54)
    text(ok?l===3?'亲密度已满':'亲密度  '+p.xp[i]+' / '+B.thresholds[l]:pet[3],40,14,cream,54)
    meter(-23,57,154,p.xp[i]/(B.thresholds[l]||80),color)
    text(B.skill(i,l),92,16)
    text(pet[5],122,13,'#ffdc84')
    text('推荐  '+pet[4],171,14,color)
    text('主线和星渊生效 · 手动越障 +1，穿环 +2',195,13,'#c7c9eb')
    button(!ok?'map':p.pet===i?'depth':'partner',!ok?'前往主线':p.pet===i?'前往星渊':'带上'+pet[0],-63,232,157,40,lime,false,16)
    button('ascend',m.awake&(1<<i)?'共鸣':'觉醒',91,232,102,40,'#ffce83',false,16)
   }else if(phase==='tree'){
    text(E.heroes[h].name+'  ·  可用 '+left+' / '+B.points(xp)+' 点',-142,19,'#ffe088')
    text(xp>=300?'天赋点已满 · 每位角色独立保存':'角色经验 '+xp+' / '+(xp<90?90:300)+'  下一级再得 1 点',-116,13,'#d7d4ff')
    B.trees.forEach(([name,...list],i)=>{
     const x=(i-1)*107,col=B.pets[i][1],rank=p.trees[h][i]
     text(name,-82,16,col,x)
     rect(c,x-2,-66,4,192,'#7973a5')
     rect(c,x-2,-66,4,Math.max(0,(rank-1)*74+25),rank?col:'#7973a5')
     list.forEach(([title,desc],j)=>{
       const y=-38+j*74,on=j<rank,fg=on?ink:cream
       panel(c,x-50,y-29,100,58,on?col:j===rank&&left?'#554f94':'#37345e',9,2,2)
       text((on?'✓ ':j===rank&&left?'+ ':'')+title,y-12,15,fg,x)
       const lines=desc.split('|')
       lines.forEach((line,r)=>text(line,y+(lines.length===1?11:4+r*14),12,on?ink:'#d9daff',x))
       buttons.push({a:'learn'+i+(j+1),x:x-50,y:y-29,w:100,h:60})
     })
    })
    text('从上往下点亮 · 再点已学节点退还该层及后续点数',167,12,'#d4cbff')
    const [path,ability]=B.affinity[h],active=p.trees[h][path]>0
    text((active?'已激活':B.trees[path][0]+' 1 点')+'  ·  '+ability,193,12,active?lime:'#ffdd96')
    button('refund','免费重置',-87,232,138,40,'#ffd290',false,16)
    button('depth','前往星渊',72,232,165,40,lime,false,16)
   }else{
    const [theme,col]=B.themes[p.theme],count=B.completed(p)
    panel(c,-156,-156,312,92,'#39366f',12,2,2)
    A.regalia(c,-89,-101,1.14,col,3,t)
    runner(c,-89,-74,1.14,t*8,false,0,stats.kit,false,h)
    text(theme+'  ·  '+count+'/6',-133,18,col,54)
    text('本期剩 '+p.left+' 天 · 满阶预览',-106,13,cream,54)
    text('2 星尘   4 流翼   6 星环',-82,13,'#ffdf83',54)
    B.goals.forEach(([name,target],i)=>{
     const y=-38+i*28,n=p.progress[i],done=n===target
     label(c,name,-149,y,14,done?lime:cream,'left')
     meter(-46,y-3,113,n/target,done?lime:col)
     label(c,done?'达成 ✓':n+' / '+target,148,y,13,done?lime:cream,'right')
    })
    text('主线和星渊累计 · 已得装扮永久保留',132,13,'#dfd3ff')
    B.themes.forEach(([name,color],i)=>{
     const x=(i-1.5)*79,n=p.wardrobe[i],on=p.wear===i
     panel(c,x-36,151,72,54,on?color:'#403a76',8,2,2)
     text(name.slice(0,2)+(on?' ✓':''),168,14,on?ink:color,x)
     text(n?B.layers[n-1]:i===p.theme?'待解锁':'未获得',190,12,on?ink:cream,x)
     if(n)buttons.push({a:'style'+i,x:x-36,y:151,w:72,h:55})
    })
    button('atlas','赛季冒险  ·  '+N.maps[p.theme][0],0,234,250,37,lime,false,16)
   }
   for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
   c.restore()
 }
 function collection(){
  const market=phase==='market',s=game?.s
  const k=Math.min(1.18,(W-15)/354,(H-22)/548)
  rect(c,0,0,W,H,'#020a14ce');c.save();c.translate(W/2,H/2);c.scale(k,k)
  panel(c,-177,-274,354,548,'#0c1725')
  const txt=(v,x,y,size=14,color=cream)=>label(c,v,x,y,size,color,'left')
  txt(market?'隐藏商店  /  深渊秘宝':'首领专装',-152,-233,21)
  button(market?'returnCamp':'depth',market?'回营地':'返回',115,-234,79,34,cream,false,14)
  txt(market?'本局遗晶  '+s.tokens+'    ·    每次到访可买一件':'仅能装备一件   /   冒险与星渊生效',-151,-187,14,'#ffae86')
  const list=market?s.shop:[0,1,2]
  list.forEach((i,j)=>{
   const y=-112+110*j,owned=runbook.mask&(1<<i),active=runbook.slot===i
   const [name,note,value]=market?R.treasures[i]:R.uniques[i]
   const disabled=market?s.bought!=null||s.tokens<value:!owned
   panel(c,-155,y-48,310,99,'#192b3e')
   rect(c,-155,y-34,2,68,active||market?'#ff7950':'#496584')
   txt(name,-135,y-23,18)
   txt(market?note:value,-135,y+5,13,'#bad2e5')
   txt(market?value+' 遗晶  /  '+(i<4?'本局持续':'立即生效'):owned?'已收藏':'击败'+note+'获得',-135,y+29,12,'#edb595')
   const labelText=market?s.bought===i?'已购入':s.bought!=null?'已限购':disabled?'不足':'购买':active?'卸下':owned?'装备':'待获取'
   if(disabled)label(c,labelText,106,y,14,'#b3c1cb')
   else button((market?'buy':'unique')+j,labelText,104,y,75,36,active?cream:lime,false,15)
  })
  if(market){
    txt('通关、无碰撞、穿环各得 1 遗晶',-148,182,14)
    txt('遗晶与秘宝仅限本局，不消耗星砂',-148,210,13,'#a1b6c9')
    txt('当前秘宝   '+R.treasures.slice(0,4).filter((_,i)=>s.relics&(1<<i)).map(r=>r[0]).join('  '),-148,239,12,'#ffab80')
  }else{
    txt('首次获得专装时，空槽会自动装备',-151,187,14,'#bdd2e0')
    button('throne','挑战蚀日凰',0,233,296,45,lime,true,17)
  }
  for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
  c.restore()
 }
 function observatory(){
   const k=Math.min(1.18,(W-15)/354,(H-22)/548),t=env.still?0:clock
   rect(c,0,0,W,H,'#100d36b9')
   c.save();c.translate(W/2,H/2);c.scale(k,k)
   panel(c,-177,-274,354,548,'#1a183e',16,4,5)
   const text=(str,y,size=14,col=cream,x=0)=>label(c,str,x,y,size,col)
   const field=(y,h,color)=>{
     panel(c,-157,y,314,h,color,12,3,3)
     for(let j=0;j<31;j++)diamond(c,-146+j*79%291,y+9+j*41%(h-18),1+j%3,'#ffffff34')
   }
   text('日蚀星台',-243,22,cream,-106)
   A.shard(c,-21,-244,.8);text(String(d.dust),-242,15,'#ffdf89',18)
   button('depth','星渊',119,-245,74,30,cream,false,15)
   horizons.forEach((id,i)=>button(id,['觉醒共鸣','终极首领','幽灵竞速'][i],(i-1)*107,-194,99,36,phase===id?lime:'#b8b9e9',false,15))
   if(phase==='ascend'){
    const i=focus,[name,skill,boost,link]=X.forms[i],color=B.pets[i][1],l=m.ranks[i],cost=X.costs[l]
    const ok=B.owns(v,d,i),awake=m.awake&(1<<i),has=z.book[i].mask,paired=p.pet===i&&z.active===i
    B.pets.forEach(([name,col],j)=>button('pair'+j,name+(m.awake&(1<<j)?' ✦':''),(j-1)*107,-142,94,31,i===j?lime:'#817fab',false,15))
    field(-113,135,'#363269')
    const readyToEvolve=ok&&p.xp[i]>=80
    const age=env.still?2:clock-bloom
    if(awake)A.spirit(c,-95,-43,2.41,i,t,age*1.16,l>=2&&paired,runbook.paths[i])
    else A.pet(c,-86,-43,3.4,i,B.level(p.xp[i]),t)
    const langs=R.branches[i],choice=runbook.paths[i]
    if(awake){
     langs.forEach(([title],j)=>button('pathway'+j,title,14+j*84,-92,77,29,j===choice?lime:cream,false,14))
     if(choice)diamond(c,-95,-10,6,'#ff9272')
    }else text(B.pets[i][0]+' → '+name,-90,15,color,60)
    text(awake?langs[choice][1]:readyToEvolve?skill:ok?'亲密度 '+p.xp[i]+' / 80':B.pets[i][3],-56,awake?11:13,cream,55)
    button(awake?'align':readyToEvolve?'awaken':'pets',awake?(paired?'已配对 · 换伙伴':has?'一键配对':p.pet===i?'已同行 · 换伙伴':'带它同行'):readyToEvolve?'免费觉醒':'查看伙伴',58,-16,159,36,color,false,15)
    field(34,109,'#412958')
    A.artifact(c,-94,86,2.38,i,t)
    text(N.legends[i][0]+(has?'  +'+l:' · 未获取'),55,17,'#ffdb7e',52)
    text(boost,80,13,cream,52)
    button(!has?'vault':!cost?'vault':d.dust>=cost?'temper':'depth',!has?'查看获取方式':!cost?'已满级 · 去宝库':d.dust>=cost?'强化 · '+cost+' 星砂':'还差 '+(cost-d.dust)+' 砂 · 去星渊',54,115,166,32,'#ffcf7f',false,14)
    text(awake&&l>=2?paired?'共鸣已激活':'已解锁 · 配对后共鸣':'觉醒伙伴 + 对应传说强化至 +2',166,15,color)
    text(link,192,15)
    button('abyss','深渊寻宝',-81,231,143,40,'#9ae6ff',false,16)
    button('throne','挑战蚀日凰',79,231,148,40,lime,false,16)
   }else if(phase==='throne'){
    const n=1+Math.floor(t/2.6)%3
    field(-159,214,['#49254c','#282866','#592444'][n-1])
    A.phoenix(c,0,-73,123,t,{phase:n,armor:n===1,sealed:n===2},false,env.still?2:t%2.6)
    text('蚀 日 凰',23,24,'#ffde8c')
    ;['碎月    手动躲两击破甲，打掉 4 血','封星    穿任一环解封，再打掉 5 血','日冕    手动躲三击破甲，清空 6 血'].forEach((row,j)=>text(row,81+j*29,15,n===j+1?'#ffda7f':cream))
    text((m.wins?'胜场 '+m.wins+' · 每胜 3':'首胜 12')+' 星砂 · 无碰撞再得 2 砂',177,14,'#a9ebff')
    button('eclipse','迎战蚀日凰',0,231,265,48,lime,true,20)
   }else{
    const g=m.ghost
    field(-159,214,'#263869')
    for(let j=0;j<13;j++)rect(c,-144+j*23,-5,14,3,'#779ee9')
    for(let j=0;j<2;j++){
     c.save();c.globalAlpha=j?1:.48
     runner(c,j?56:-48,-7-Math.max(0,Math.sin(t*3+j))*54,1.74,t*16,true,0,j?stats.kit:2, false,0)
     c.restore()
    }
    text(g?'个人最佳  '+g.score+' 分':'记录第一次奔跑',24,20,'#96f7ff')
    text('60 秒固定赛道 · 比拼得分',79,18)
    text('统一能力 · 各赛段分别保留最高得分',105,13)
    R.names.forEach((name,j)=>{const x=(j-1.5)*77;text(name,134,13,'#a9c6d9',x);text(runbook.bests[j]||'—',155,17,'#ffb389',x)})
    text('本机记录 · 蓝色残影回放整局最高分',184,13,'#d1c7ff')
    button('ghost',g?'挑战我的幽灵':'跑出首个纪录',0,231,264,48,lime,true,20)
   }
   for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
   c.restore()
 }
 function depthView(){
   const k=Math.min(1.18,(W-15)/354,(H-22)/548),t=env.still?0:clock
   rect(c,0,0,W,H,'#100d36b9')
   c.save();c.translate(W/2,H/2);c.scale(k,k)
   panel(c,-177,-274,354,548,'#1c1a43',16,4,5)
   const centered=(str,y,size=14,col=cream)=>label(c,str,0,y,size,col)
   const caption=(str,x,y,size=14,col=cream)=>label(c,str,x,y,size,col,'left')
   for(let j=0;j<68;j++)diamond(c,-163+j*79%328,-261+j*99%526,1+j%3,'#474276')
   const title={depth:'星渊探险',isles:'隐星群岛',forge:'星砂工坊',boons:'深渊营地'}[phase]
   caption(title,-155,-242,21)
   if(!game?.s.shop||phase!=='boons'){A.shard(c,-14,-244,.85);caption(String(d.dust),2,-242,16,'#ffe292')}
   if(phase!=='boons')button('back',phase==='depth'?'地图':'返回',124,-245,70,30,cream,false,14)
   if(phase==='depth'){
     const w=D.week(v.day),color=D.waves[w.type][3]
     panel(c,-158,-213,316,154,'#31316b',12,3,3)
     for(let j=0;j<40;j++)diamond(c,-143+j*69%285,-205+j*37%131,1+j%3,color+'70')
     A.whale(c,-93,-147,82,t,w.type,false,false,2)
     caption('每周世界首领',-22,-192,13,color)
     caption(w.name,-22,-165,23)
     caption(['半血 +2','胜 +6','无撞 +3'].map((str,i)=>d.paid&(1<<i)?str.split(' ')[0]+'✓':str).join('  '),-22,-138,12,'#cce9ff')
     caption('本周最佳  '+d.weekBest,-22,-116,13,'#ffe398')
     caption('剩 '+w.left+' 天 · '+d.crowns+' 冠',-144,-85,13)
     button('weekly',d.paid===7?'再战星鲸':'挑战星鲸',71,-86,140,34,color,false,16)
     horizons.forEach((id,i)=>button(id,['觉醒共鸣','终极首领','幽灵竞速'][i],(i-1)*107,-40,99,29,['#99f4da','#ffaca1','#b4cdff'][i],false,14))
     panel(c,-158,-18,316,128,'#44307f',13,3,3)
     for(let j=0;j<4;j++){
      c.beginPath();c.arc(-98,44,41-j*8+Math.sin(t*2+j)*2,0,Math.PI*2);c.fillStyle=['#7161c3','#b17df7','#6354be','#171639'][j];c.fill()
     }
     for(let j=0;j<8;j++)diamond(c,-98+40*Math.sin(t+j*3.94),44+38*Math.cos(t+j*3.94),4,cream)
     A.shard(c,-98,45,1.4)
     caption('无尽深渊',-37,7,21)
     caption('最深 '+d.best+' 层 · '+d.score+' 分',-37,33,13,'#e0d9ff')
     button('abyss',d.best?'再闯深渊':'进入深渊',47,72,179,40,lime,true,17)
     tabs.forEach((id,i)=>button(id,['赛季冒险','传说装备','切换流派'][i],(i-1)*107,130,99,30,['#8ae8ff','#ffdf82','#f1b4ff'][i],false,15))
     button('isles','隐星群岛  '+E.count(d.islands)+'/3',-81,174,148,45,'#8beedf',false,15)
     button('forge','合成套装  '+D.sets.filter((_,i)=>d.made&(1<<i)).length+'/5',81,174,148,45,'#ffcf7e',false,15)
     bondPages.forEach((id,i)=>button(id,['伙伴 · '+B.pets[p.pet][0],'天赋 +'+B.available(p,stats.hero,stats.training[stats.hero]),'赛季 '+B.completed(p)+'/6'][i],(i-1)*107,224,99,35,['#8df0c7','#c4b9ff','#ffadcc'][i],false,14))
     button('collection','首领专装   '+E.count(runbook.mask)+'/3     ›',0,256,311,24,cream,false,13)
   }else if(phase==='isles'){
     const pts=[[-90,-125],[88,-105],[0,31]]
     const r=D.routes[route],open=routeOpen(route),done=d.islands&(1<<route)
     for(let i=0;i<2;i++)for(let j=1;j<17;j++){
       const f=j/17,[x,y]=pts[i],[u,h]=pts[2]
       diamond(c,x+(u-x)*f,y+(h-y)*f-14*Math.sin(f*Math.PI),3,d.islands&(1<<i)?'#9ffff4':'#77719b')
     }
     for(const [i,[x,y]] of pts.entries()){
       const ok=routeOpen(i)
       A.atoll(c,x,y,i,t,!ok)
       panel(c,x-55,y+34,110,26,route===i?lime:ok?cream:'#acaacd',8,2,1)
       label(c,D.routes[i].name+(d.islands&(1<<i)?' ✓':ok?'':' · 锁'),x,y+48,14)
       buttons.push({a:'path'+i,x:x-64,y:y-51,w:128,h:115})
     }
     panel(c,-156,109,312,92,'#39315e',10,2,2)
     centered(r.name+'  ·  '+r.duration+' 秒  ·  '+(r.key==='rings'?'穿环 ':'蓝门 ')+r.goal,131,17)
     centered(open?done?'已通关 · 再胜获得 1 星砂':'首通奖励 '+(4+route*2)+' 星砂':r.hint,158,14,'#ffdb82')
     centered('主线 '+V.frontier(v)+'/12  ·  '+V.stars(v)+' 星  ·  '+loadout(),183,13,'#c4d9ff')
     button(open?'rift':route===2&&(d.islands&3)!==3?'prevPath':'map',open?'挑战秘岛':route===2&&(d.islands&3)!==3?'查看前一岛':'前往主线',0,233,223,41,lime,false,17)
   }else if(phase==='forge'){
     centered('保留两件原装备的效果，再激活套装技能',-202,14,'#c7e7ff')
     D.sets.forEach(([name,a,b,cost,skill,col],i)=>{
       const y=-157+i*56,own=d.made&(1<<i),on=d.suit===i
       panel(c,-156,y-24,312,48,recipe===i?col:'#393461',10,2,2)
       const fg=recipe===i?ink:cream
       A.relic(c,a,-130,y,.8);label(c,'+',-106,y,16,fg);A.relic(c,b,-83,y,.8)
       caption(name,-53,y,16,fg)
       label(c,on?'已装备':own?'已合成':cost+' 星砂',139,y,14,fg,'right')
       buttons.push({a:'recipe'+i,x:-156,y:y-24,w:312,h:51})
     })
     const [name,a,b,cost,skill,col]=D.sets[recipe],own=d.made&(1<<recipe)
     const missing=[a,b].filter(i=>!V.owns(v,i)),ready=!missing.length&&d.dust>=cost
     centered(V.relics[a][0]+'  +  '+V.relics[b][0],115,16,col)
     centered(skill,142,15)
     const glow=d.glow&(1<<recipe)
     centered(own?glow?'星辉已解锁 · 专属星冠与拖尾':d.best<6?'通过深渊 6 层，可用 20 星砂解锁星冠拖尾':'20 星砂永久解锁本套星冠拖尾 · 仅装饰':missing.length?'还需 '+V.relics[missing[0]][0]+' · '+V.relics[missing[0]][2]:ready?'只消耗星砂，合成后自动穿戴':'还差 '+(cost-d.dust)+' 星砂 · 深渊逐层获取',170,13,'#ffe597')
     if(own&&!glow&&d.best>=6&&d.dust>=20)button('shine','点亮 · 20砂',-108,224,97,42,'#ffda79',false,14)
     else button('gear','装备库',-108,224,97,42,cream,false,15)
     button(own||ready?'make':missing.length?'gear':'depth',own?d.suit===recipe?'卸下套装':'穿戴套装':ready?'合成 · '+cost+' 星砂':missing.length?'查看装备':'去赚星砂',51,224,196,42,lime,false,16)
     if(clock-pulse<1.3&&d.suit===recipe)A.fireworks(c,0,118,265,clock-pulse,1,env.still)
   }else{
     const s=game.s
     const scene=B.encounters[s.encounter]
     centered('第 '+s.floors+' 层通过 · 星砂 +'+s.lastDust,-186,22,'#ffe07f')
     centered('生命 '+s.hp+'/3  ·  '+(s.shield?'有盾':'无盾')+'  ·  能量 '+s.energy+'%  ·  本局 +'+s.earned,-153,14)
     const foe=N.mutations[((s.seed>>>0)%3+Math.floor(s.floors/3))%3]
     centered(s.offers?s.floors>=9&&s.offers.includes(3)?'只影响下一层 · 疾风在末尾追加一道蓝门':'诅咒与祝福 · 只影响下一层，通关得砂':(scene?scene[0]+' · ':'')+((s.floors+1)%3?'选一项强化，继续深入':foe[0]+' · '+foe[2]),-118,13,'#8bebff')
     s.choices.forEach((id,i)=>{
       const y=-61+i*83,col=['#83efd6','#a8d5ff','#ffd282'][i]
       const [name,desc]=s.offers?X.omens[s.offers[i]]:scene?scene[i+1]:D.boons[id],ok=!scene||B.can(s,i)
       panel(c,-157,y-35,314,70,'#1c3042',7)
       rect(c,-156,y-21,2,42,ok?col:'#73879a')
       label(c,'0'+(i+1),-130,y,16,ok?col:'#73879a')
       caption(name+(ok?'':i?' · 能量不足':' · 生命不足'),-102,y-12,17,ok?cream:'#90a3b2');caption(desc,-102,y+14,13,'#b5cedf')
       buttons.push({a:'pick'+i,x:-157,y:y-35,w:314,h:73})
     })
     centered(s.unique!=null?'专装入库 · '+R.uniques[s.unique][0]+(s.prizeDrop?.loot?'  /  '+s.prizeDrop.loot.name:''):s.prizeDrop?.loot?'传说掉落 · '+s.prizeDrop.loot.name:s.newPet&&s.floors===s.newPet*2?'新伙伴 '+B.pets[s.newPet][0]+' 已解锁 · 下局可同行':s.prize?'已解锁 '+s.prize:B.pets[s.pet][0]+' Lv.'+s.bond+'   亲密 +'+s.bondXP+'   ·   '+(s.eventDust?'奇遇 +'+s.eventDust+' 星砂':'星砂已入库'),171,14,'#dfd7ff')
     if(s.shop)button('market','隐藏商店 · '+s.tokens+' 晶',98,-243,122,34,lime,false,14)
     button('leave','结束本局并结算',0,222,210,40,cream,false,16)
   }
   for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
   c.restore()
 }
 function depthEnd(s,center){
   const abyss=s.trial==='abyss',r=reward.deep
   center(abyss?'深渊 · 通过 '+s.floors+' 层':(s.island?.name||s.week.name)+(s.won?' · 胜利':' · 再战'),-150,23)
   center(String(s.score),-103,44)
   center(abyss?'最深 '+d.best+' 层  ·  '+D.rank(d.best):s.week?'本局伤害 '+(12-s.boss.hp)+'/12  ·  累计 '+d.crowns+' 冠':(s.island.key==='rings'?'穿环 ':s.island.key==='defeats'?'击败首领 ':'蓝门 ')+s[s.island.key]+' / '+s.island.goal,-62,16)
   center('+'+gain+' XP    +'+reward.crystals+' 星晶    +'+(abyss?s.earned:r.dust)+' 星砂',-31,16,'#81412c')
   center(s.trial==='eclipse'?s.won?'累计击败 '+m.wins+' 次 · '+(s.impacts?'下次无碰撞再多得 2 砂':'无碰撞额外 +2 砂'):s.boss.sealed?'封星 · 前两个环至少穿过一个':!s.hp?'生命耗尽 · 试试守护流派':X.stages[s.boss.phase-1][0]+' · 本阶段还差 '+(s.boss.hp-s.boss.floor)+' 血':s.mutantFailed?'未击破 '+N.mutations[s.boss.type][0]+' · '+N.mutations[s.boss.type][2]:s.prizeDrop?.loot?'获得 '+s.prizeDrop.loot.name:s.tour?s.won?'本期已通过 '+z.cleared+' / 3 站':s.boss?N.mutations[s.boss.type][2]:'按地图提示完成目标':s.prize?'赛季解锁 · '+s.prize:abyss?D.next(d.best):r.badge?'本周首胜 · 获得星鲸王冠':s.week?s.won?d.paid===7?'本周奖励已集齐 · 周一更新':'无碰撞击败星鲸可领周奖励':'每阶段先手动破甲，再开大':s.won?'前往群岛查看下一条线索':'低环滑铲 · 中环单跳 · 高环二段跳',4,14,'#64467b')
   center(s.unique!=null?'首领专装入库 · '+R.uniques[s.unique][0]:s.bond===3&&!s.awake?B.pets[s.pet][0]+' 亲密已满 · 可以免费觉醒':B.pets[s.pet][0]+' Lv.'+s.bond+'   亲密 +'+s.bondXP+'   ·   助阵 '+s.assists+' 次',23,13,'#634584')
   const next=s.tour&&s.won&&s.tour.index<2&&s.tour.id===p.id
   button(next?'sailNext':'play',next?'下一站 · '+N.stage(p,s.tour.index+1).name:abyss?'换路线再闯':'再战一次',0,61,286,50,lime,true,20)
   button(s.trial==='eclipse'?'throne':s.tour?'atlas':s.island?'isles':'depth',s.trial==='eclipse'?'终极首领':s.tour?'赛季地图':s.island?'隐星群岛':'星渊探险',-76,127,139,39,'#9eeaff',false,15)
   button(s.trial==='eclipse'||s.bond===3&&!s.awake?'ascend':s.tour||s.prizeDrop?'vault':'forge',s.bond===3&&!s.awake?'免费觉醒':s.trial==='eclipse'?'觉醒共鸣':s.tour||s.prizeDrop?'传说宝库':'合成套装',76,127,139,39,'#ffc976',false,15)
 }

 function voyageView(){
   const k=Math.min(1.18,(W-15)/354,(H-22)/548),t=env.still?0:clock
   rect(c,0,0,W,H,'#191439a8')
   c.save();c.translate(W/2,H/2);c.scale(k,k)
   panel(c,-177,-274,354,548,phase==='map'?'#0c1824':cream,16,4,5)
   button(phase==='gear'?'forge':'depth',phase==='gear'?'合成套装 ›':'星渊探险 ›',-110,-246,106,31,'#ffca7d',false,15)
   diamond(c,-42,-245,8,'#ff9b65');label(c,V.stars(v)+'/36',-27,-244,14,phase==='map'?cream:ink,'left')
   A.gem(c,41,-245,1);label(c,String(stats.crystals),53,-244,14,phase==='map'?cream:ink,'left')
   button('home','返回',130,-246,64,30,lime,false,14)
   const due=V.quests(v.day).filter((q,i)=>V.ready(v,i)).length
   for(const [i,id] of ['map','gear','quests'].entries()){
     const txt=['世界地图','装备 '+V.gearCount(v)+'/6',due?'悬赏可领 '+due:'每日悬赏'][i]
     button(id,txt,111*(i-1),-207,103,32,phase===id?lime:cream,false,14)
   }
   if(phase==='map'){
     const points=[[-82,-107],[82,-107],[82,31],[-82,31]]
     const open=V.frontier(v)
     points.forEach(([x,y],i)=>{
       const selected=Math.floor(node/3)===i,locked=open<i*3
       const image=env.scenes?.[i],n=v.marks.slice(i*3,i*3+3).reduce((a,b)=>a+b,0)
       rect(c,x-79,y-65,158,130,selected?'#ff794c':'#2c4256')
       rect(c,x-77,y-63,154,126,ink)
       if(image?.width&&image.naturalWidth!==0)c.drawImage(image,x-77,y-63,154,79)
       if(locked)rect(c,x-77,y-63,154,79,'#0c16295a')
       rect(c,x-77,y-63,32,21,'#071220ab')
       label(c,'0'+(i+1),x-61,y-52,12,cream,'center',true)
       label(c,E.areas[i],x-67,y+32,15,cream,'left')
       label(c,locked?'锁定':n+'/9',x+66,y+32,12,selected?'#ff996e':'#b3c7d8','right')
       const id=selected?node:i*3
       const [a,b]=R.forecast(id,runbook.visits[id])
       label(c,R.skies[a][0]+'  →  '+R.skies[b][0],x-67,y+51,11,'#adc7d8','left')
       buttons.push({a:'island'+i,x:x-79,y:y-65,w:158,h:130})
     })
     const l=V.levels[node],base=l.area*3,locked=node>open
     for(let j=0;j<3;j++){
       const id=base+j,x=(j-1)*109
       button('node'+id,V.levels[id].code+'    '+(id>open?'锁定':v.marks[id]+'/3'),x,125,101,32,id===node?lime:cream,false,14)
     }
     label(c,l.name,-155,161,17,cream,'left')
     label(c,locked?'先通关 '+V.levels[node-1].code:V.goalText(l),152,161,14,'#ffab82','right')
     const [a,b]=R.forecast(node,runbook.visits[node])
     const tip=['越障 +30','短铲过门 +100','半回能越障 +75','窄环 +150']
     label(c,'前段 '+tip[a]+'    /  后段 '+tip[b],0,186,12,'#baddf3')
     label(c,(l.boss!=null?'无碰撞击败首领':'后段越障或穿环共 2 次并通关')+' +2 砂  ·  '+V.goalText(l,null,true)+' +1 星',0,207,12,'#abbfce')
     button('moon',V.moon(v)?(stats.hero===4?'朔月 · 上阵中':'朔月 · 可上阵'):'隐藏角色 '+V.stars(v)+'/24',-87,241,145,36,'#d8c0ff',false,14)
     button(locked?'map':'enter',locked?'尚未解锁':v.marks[node]?'重新挑战':'开始闯关',78,241,153,36,locked?'#ced6e3':lime,false,16)
   }else if(phase==='gear'){
     label(c,'冒险与星渊生效 · 左上可合成套装',0,-159,15,'#514376')
     V.relics.forEach(([name,desc,how],i)=>{
       const x=i%2?81:-81,y=-87+117*Math.floor(i/2),own=V.owns(v,i)
       panel(c,x-76,y-52,152,104,i===piece?'#b9f4f8':own?'#fff7cd':'#e5e6f3',11,i===piece?3:2,3)
       A.relic(c,i,x,y-25,1.05)
       label(c,name,x,y+6,16)
       label(c,d.suit<0&&v.gear===i?'已装备':own?'已收藏':how,x,y+31,12,d.suit<0&&v.gear===i?'#13523e':'#6d426b')
       buttons.push({x:x-77,y:y-52,w:154,h:108,a:'item'+i})
     })
     const own=V.owns(v,piece)
     label(c,V.relics[piece][1],0,221,14)
     button(own?'wear':piece===5?'quests':'map',own?d.suit<0&&v.gear===piece?'卸下装备':'装备 · '+V.relics[piece][0]:piece===5?'去做悬赏':'去闯关',0,251,206,30,own?lime:'#f9cc74',false,14)
   }else if(phase==='quests'){
     label(c,v.day.slice(4,6)+' 月 '+v.day.slice(6)+' 日 · 北京时间零点更新',0,-158,14,'#514376')
     V.quests(v.day).forEach(({title,goal,prize},i)=>{
       const y=-91+i*102,paid=v.paid&(1<<i),ok=V.ready(v,i)
       panel(c,-158,y-44,316,88,paid?'#ebedef':ok?'#fff2ad':'#fffef9',11,2,3)
       label(c,title,-144,y-22,16,ink,'left')
       const n=v.progress[i]
       rect(c,-143,y-2,162,10,'#c9d2e2');rect(c,-143,y-2,162*n/goal,10,ok?'#499947':'#735ed6')
       label(c,n+' / '+goal,-143,y+25,13,ink,'left')
       A.gem(c,62,y-21,.95);label(c,'+'+prize+' 星晶',108,y-21,14)
       if(ok)button('claim'+i,'领取',94,y+14,96,34,lime,false,15)
       else if(!paid)button('go'+i,'去完成',94,y+14,96,34,'#a8eeff',false,15)
       else label(c,'已领取',96,y+15,15,'#685377')
     })
     panel(c,-158,173,316,52,'#dfd2ff',10,2,2)
     A.relic(c,5,-128,200,.95)
     label(c,v.claims>=6?'月光沙漏已收藏':'累计领取 '+v.claims+' / 6 份解锁月光沙漏',14,201,14)
     label(c,'按结算日计入 · 试跑除外 · 过期不补领',0,248,13,'#564164')
   }else{
     const own=V.moon(v),m=E.moves[4],level=E.rank(stats.training[4])
     panel(c,-157,-177,314,206,'#302554',14,3,4)
     for(let j=0;j<47;j++)diamond(c,-140+(j*107%278),-163+(j*49%178),2+Math.sin(t*3+j)*1.2,j%3?'#a9b9ff':'#ffe898')
     c.beginPath();c.arc(0,-88,62,0,Math.PI*2);c.fillStyle='#ffeaa5';c.fill()
     c.beginPath();c.arc(17,-98,52,0,Math.PI*2);c.fillStyle='#493880';c.fill()
     runner(c,0,-25,2.18,t*8,false,0,3,false,4)
     label(c,'朔月 · '+(own?'专长 '+level+' 级':'月影旅人'),0,7,17,cream)
     label(c,'四章通关  '+V.frontier(v)+'/12    关卡星  '+V.stars(v)+'/24',0,61,16)
     label(c,E.heroes[4].desc(E.heroes[4].rate[level-1]),0,100,15)
     label(c,m.name+' · '+m.describe(level-1),0,130,16,'#694788')
     label(c,'冒险开大期间每次越障额外 +100 分',0,159,13)
     label(c,own?'朔月经验  '+stats.training[4]+' XP':'两个条件都满足即可解锁，无需星晶',0,190,14)
     button(own?'hero4':'map',own?(stats.hero===4?'已上阵 · 返回地图':'朔月上阵'):'继续冒险',0,233,215,43,lime,false,17)
   }
   for(const b of buttons){b.x=W/2+b.x*k;b.y=H/2+b.y*k;b.w*=k;b.h*=k}
   c.restore()
 }
 function levelEnd(s,center){
   const l=s.level,r=reward.voyage
   center(l.code+'  '+l.name+(s.won?' · 通关':' · 再试试'),-155,22)
   for(let j=0;j<3;j++){
    c.globalAlpha=r.mark>j?1:.2
    const x=(j-1)*54
    diamond(c,x,-109,17,'#ff8650')
    diamond(c,x,-109,11,'#ffc388')
    diamond(c,x,-109,5,'#fff6de')
   }
   c.globalAlpha=1
   center(V.goalText(l,s)+'   ·   '+s.score+' 分',-63,16)
   center('无碰撞 '+(s.impacts?'未达成':'达成')+'    '+V.goalText(l,s,true),-33,14,'#664874')
   center('+'+gain+' XP   +'+reward.crystals+' 星晶    天气挑战 +'+s.weatherDust+' 星砂',-5,15)
   center(s.newPet?'新伙伴 '+B.pets[s.newPet][0]+' 已解锁 · 下局可同行':s.prize?'赛季解锁 · '+s.prize:B.pets[s.pet][0]+' Lv.'+s.bond+'  亲密 +'+s.bondXP+'   ·   助阵 '+s.assists+' 次',174,12,'#634584')
   const items=r.newRelics.map(i=>V.relics[i][0])
   const found=reward.route>=0&&!r.newMoon&&!items.length
   const txt=found?'发现秘岛 · '+D.routes[reward.route].name+' ›':r.newMoon?'朔月已解锁 · 立即上阵 ›':items.length?'获得 '+items.join('、')+' ›':r.available?'可领取 '+r.available+' 份悬赏 ›':'查看每日悬赏 ›'
   button(found?'isles':r.newMoon?'moon':items.length?'gear':'quests',txt,0,32,266,32,items.length||r.newMoon?'#d7b7ff':'#ffe28d',false,15)
   const next=s.won&&s.chapter<11
   button(next?'next':'play',next?'下一关  '+V.levels[s.chapter+1].code:'再试一次',0,87,287,47,lime,true,20)
   button('map','世界地图',-76,145,138,34,'#95eaff',false,15)
   if(bounty&&items.length)button('quests','每日悬赏',76,145,138,34,cream,false,15)
   else button(next?'play':'gear',next?'重玩本关':'装备收藏',76,145,138,34,cream,false,15)
 }
 function frame(now){
   if(clock>=checked&&(phase==='home'||pages.includes(phase))){
    checked=clock+1
    if(V.reset(v,E.daily())){D.rollover(d,E.daily());seasonReset();state()}
   }
   const raw=last?Math.max(0,(now-last)/1000):0,dt=Math.min(.1,raw);last=now;clock+=dt
   if(phase==='run'){
    frames++;seconds+=raw
    for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y-=p.vy*dt;p.vy+=300*dt}
    particles=particles.filter(p=>p.life>0)
    game.advance(dt)
    const s=game.s
    if(s.rush>0&&!env.still){trail.push({y:s.y,dist:s.dist});while(trail.length>18||s.dist-trail[0].dist>92)trail.shift()}
    else trail=[]
    if(previous?.crash&&!passed&&s.dist>previous.dist+2&&s.hp>0){
     passed=true;announce('冲过上次失误点！');event('passed_marker',{meters:Math.floor(previous.dist/10)})
    }
   }
   u=baseU*(small&&game?Math.max(.78,Math.min(1,267/game.s.speed)):1)
   ground=H-(small?(game?.s.link!=null?Math.min(H*.24,87):Math.min(H*.12,72)):H*.095)
   buttons=[];world(game?.s)
   if(phase==='collection'||phase==='market'){collection();return}
   if(horizons.includes(phase)){observatory();return}
   if(tabs.includes(phase)){novaView();return}
   if(bondPages.includes(phase)){bondView();return}
   if(deepPages.includes(phase)){depthView();return}
   if(pages.includes(phase)){voyageView();return}
   if(phase==='home'){if(!challenge&&mode==='d')day=E.daily();drawHome();return}
   hud(game?.s)
   if(!['home','run'].includes(phase)){buttons=[];if(phase==='draft')draft(game.s);else if(phase==='book')book();else if(['crew','arena'].includes(phase))lobby();else overlay()}
   if(clock<until&&['run','end'].includes(phase)&&!game?.s.boss&&!game?.s.deep&&!['secret','dragon','chapter'].includes(game?.s.trial)&&!game?.s.active&&!(game?.s.victory&&game.s.time-game.s.victory.at<2.15)&&!(H<490&&game?.s.items.some(o=>!o.done&&['gate','sky','window','bar'].includes(o.kind)&&o.x>game.s.dist&&o.x-game.s.dist<game.s.speed*1.28))){
    const y=phase==='end'?H*.12:small?Math.max(H*.27,(env.native?Math.min(85,H*.105+4):12)+115):Math.max(27,H*.104)
    panel(c,W/2-96,y-18,192,36,cream,9,2,2);label(c,feedback,W/2,y,16)
   }
 }
 state();if(challenge)event('challenge_open')
 return {frame,resize,action,hit,pause,inspect:()=>({phase,mode,stats,previous,passed,attempt,run:game?.s,buttons})}
}
if(typeof module!=='undefined')module.exports=mount;else root.mount=mount
})(typeof window==='undefined'?{}:window)
