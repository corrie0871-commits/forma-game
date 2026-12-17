;(function(root){
function mount(env,E,A){
 const {c,bay}=env,{rect,panel,label,diamond,pixel,runner,title,track,item,ink,cream,lime,sun,coral}=A
 let W,H,u,ground,playerX,small,buttons=[],phase='home',game,mode='c',clock=0,last=0,particles=[],feedback='',until=0
 let challenge=E.parseLink(env.hash||''),record=false,endAt=0,helpFrom,frames=0,seconds=0,day=E.daily()
 let previous=null,oldBest=0,passed=false,trail=[],nextMessage=0,attempt=0
 let practice=-1,gain=0,before=1,unlocked=false,baseU=1,selected=0
 let trial='',reward=null,guestHero=-1
 let stats={v:1,hero:0,crystals:0,training:[0,0,0,0],wins:0,streak:0,bestStreak:0,records:{rings:0,duel:0,secret:0,dragon:0},xp:0,medals:0,kit:0,best:0,day:'',today:0,runs:0,sound:true}
 try{const data=env.load();if(data&&data.v===1){
  for(const k of ['best','today','runs','xp','crystals'])if(Number.isSafeInteger(data[k])&&data[k]>=0)stats[k]=data[k]
  if(Number.isInteger(data.medals)&&data.medals>=0&&data.medals<=15)stats.medals=data.medals
  const safe=v=>Number.isSafeInteger(v)&&v>=0?v:0
  stats.bestStreak=safe(data.bestStreak)
  stats.streak=Math.min(stats.bestStreak,safe(data.streak))
  if(Number.isInteger(data.kit)&&data.kit>=0&&data.kit<E.kits.length&&E.owns(stats,data.kit))stats.kit=data.kit
  stats.hero=E.heroes[safe(data.hero)]?.cost<=stats.crystals?safe(data.hero):0
  stats.training=stats.training.map((_,i)=>safe(data.training?.[i]))
  stats.wins=safe(data.wins)&15
  for(const k of Object.keys(E.trials))stats.records[k]=safe(data.records?.[k])
  stats.day=String(data.day);stats.sound=data.sound!==false
 }}catch{}
 if(challenge)mode=challenge.mode
 const event=(name,detail={})=>env.event(name,{mode,practice,trial,hero:guestHero<0?stats.hero:guestHero,...detail})
 function persist(){try{env.save(stats)}catch{event('storage_error')}}
 function state(){buttons=[];env.state({phase,mode,trial,choices:game?.s.choices,sound:stats.sound,challenge,skills:game?.s.skills,secret:!!(stats.wins&2),practice:practice>=0})}
 function announce(text){feedback=text;until=clock+1.15;env.say(text)}
 function sound(name,n){if(stats.sound)env.audio(name,n)}
 function best(){if(trial)return stats.records[trial];return mode==='c'?stats.best:stats.day===String(game?.s.seed||challenge?.seed||day)?stats.today:0}
 function burst(x,y,col,n=12){
  if(env.still)return
  for(let i=0;i<n;i++)particles.push({x,y,col:i%3?col:cream,vx:Math.random()*140-95,vy:-Math.random()*105-40,life:.3+Math.random()*.2})
 }
 function notify(type,d){
  const s=game.s
  if(type==='draft'){phase='draft';until=0;event('draft',{round:s.picks.length+1,options:[...s.choices]});state()}
  if(type==='pick'){sound('sky');event('pick',{card:d,round:s.picks.length,overdrive:s.overdrive,rainbow:s.rainbow})}
  if(type==='evolve'){sound('victory');env.vibrate();burst(0,s.y+28,E.heroes[d].color,30);event('evolve',{round:s.picks.length});env.say(E.evolutions[d][0])}
  if(type==='armor'){sound('rush');env.vibrate();event('armor_break',{stage:d})}
  if(type==='rage'){sound('start');event('dragon_rage')}
  if(type==='ready'){sound('shield');env.say('大招就绪');event('ultimate_ready',{seconds:s.elapsed})}
  if(type==='cast'){
    sound('ult'+d);env.vibrate();burst(0,s.y+28,E.heroes[d].color,28)
    env.say(E.moves[d].name);event('ultimate',{tier:s.tier,seconds:s.elapsed,boss:s.boss?.id,energy:s.energy})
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
    reward=E.awards(s,stats);gain=reward.xp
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
    event('run_end',{result:d,streak:stats.streak,picks:s.picks,evolved:s.evolved,casts:s.casts,seals:s.seals,crystals:reward.crystals,firstBonus:reward.first,defeats:s.defeats,counters:s.counters,rings:s.rings,ability:s.ability,attempt,sky:s.sky,rushes:s.rushes,score:s.score,stars:s.stars,combo:s.max,cleared:s.cleared,area:s.stage,lastHit:s.lastHit,medals:s.medals,perfect:s.perfect,slides:s.slides,precise:s.precise,xp:gain,level:E.level(stats.xp),seconds:+s.elapsed.toFixed(2),fps:Math.round(frames/Math.max(.01,seconds))})
    env.say('本局 '+s.score+' 分');state()
  }
 }
 function start(fresh=false){
   day=E.daily()
   const lastRun=phase==='end'?game.s:null
   const retry=lastRun&&!fresh
   let seed=retry?lastRun.seed:challenge?.seed||(mode==='d'&&!trial?Number(day):1+Math.floor(Math.random()*4294967294))
   if(fresh&&lastRun&&seed===lastRun.seed)seed=seed%4294967294+1
   previous=retry?{score:lastRun.score,dist:lastRun.dist,crash:!lastRun.hp}:null
   if(lastRun)event('replay',{same:!!retry,delayMs:Math.round((clock-endAt)*1000),score:lastRun.score})
   attempt=retry?attempt+1:1;passed=false;trail=[];nextMessage=0
   const hero=guestHero<0?stats.hero:guestHero
   env.loadScenes?.();game=E.create(mode,seed,notify,practice,{trial,hero,training:stats.training[hero]});phase=game.s.choices?'draft':'run';particles=[];until=0;frames=seconds=last=0
   sound('start');event('run_start',{seed,tryHero:guestHero>=0,attempt,challenge:!!challenge,first:stats.runs===0});if(game.s.choices)notify('draft');else state()
 }
 function pause(){if(phase==='run'){phase='pause';state();event('pause')}}
 function resume(){phase='run';last=0;state()}
 function home(){if(phase==='pause'||phase==='draft')event('abandon',{seconds:Math.round(game.s.elapsed)});practice=-1;guestHero=-1;trial='';challenge=null;env.clearHash();phase='home';day=E.daily();until=0;game=null;state()}
 function action(a){
  if(phase==='draft'&&/^pick[0-2]$/.test(a)){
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
  if(phase==='home'||(phase==='end'&&clock-endAt>.18))start(phase==='end'&&trial==='dragon')
  else if(phase==='run')game.jump()
  else if(phase==='pause')resume()
  else if(phase==='help')action('help')
 }
 function resize(w,h,d){
  W=w;H=h;small=W<620&&H>W*.83
  ground=H-(small?Math.min(H*.12,72):H*.095)
  baseU=u=Math.min(H/(small?356:338),W/(small?368:660))
  playerX=small?W*.165:W*.183
  const canvas=env.canvas||c.canvas;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingEnabled=false
 }
 function hit(x,y){
   for(const b of buttons)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.a
   return phase==='run'?'play':''
 }
 function button(a,str,x,y,w,h,col=lime,play=false,size=18){
   x-=w/2;y-=h/2
   buttons.push({x,y,w,h:h+5,a})
   panel(c,x,y,w,h,col,Math.min(13,h*.2),3,5)
   rect(c,x+9,y+3,w-18,3,'rgba(255,255,255,.64)')
   if(play){for(let i=0;i<5;i++)rect(c,x+w*.21+i*h*.053,y+h*.31+i*h*.038,h*.056,h*(.38-.076*i),ink)}
   label(c,str,x+w*(play?.557:.5),y+h*.52,size)
 }
 function world(s){
  const home=!s,scroll=s?s.dist:0,t=env.still&&home?0:clock
  const area=s?.stage||0,bh=ground+2,bw=Math.max(W,bh*2)
  function backdrop(i){
    const pic=env.scenes?.[i],bg=pic?.width&&pic.naturalWidth!==0?pic:bay
    const dx=(W-bw)*(small?[.725,.26,.73,.54][i]:.54)
    if(bg.width&&(bg!==bay||env.ready()))c.drawImage(bg,dx,Math.min(0,bh-bw/2)*.58,bw,bw/2)
  }
  rect(c,0,0,W,H,'#50c1f6')
  if(s?.trial==='dragon'&&s.stage===3)A.shrine(c,W,ground,env.still?0:s.time,s.boss?.phase===2)
  else if(s?.trial==='secret')A.eclipse(c,W,ground,env.still?0:s.elapsed)
  else{
  const age=s?.trial?s.elapsed-(s.trial==='dragon'?9:11):s?s.time%60-E.marks[area]:0
  if(s&&s.trial!=='rings'&&!env.still&&age>=0&&age<.7&&s.elapsed>.71&&s.time<60*s.lap){
    backdrop(s.trial?1:(area+3)%4);c.globalAlpha=age/.7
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
     for(let j=0;j<5;j++)rect(c,x+j*8,y-j*3,10,3,['#fff9ca','#ffe168','#ffc247','#fff5a690','#fff5a640'][j])
     diamond(c,x,y,5,cream)
    }
  }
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
  if(home){
    const xs=small?[.34,.46,.58,.7,.82]:[.318,.404,.49,.576,.662]
    xs.forEach((x,i)=>item(c,{x:i*24,kind:'star'},W*x,ground-(small?44:45)*u-Math.sin(i*Math.PI/4)*(small?48:37)*u,u*(small?1:1.08),t))
    item(c,{kind:'cone'},W*(small?.9:.794),ground,u*1.25,t)
  }else for(const o of s.items){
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
  const scale=home?u*1.59:u*1.09,px=home?W*(small?.16:.194):playerX,py=ground-(s?.y||0)*u
  rect(c,px-scale*16,ground,scale*30,3*u,'#9b5954')
  if(home)for(let i=0;i<3;i++)rect(c,px-(27+(i%2)*6)*scale,py-(8+i*5)*scale,(5+i*2)*scale,2*u,cream)
  if(s?.rush>0&&!env.still){
   const colors=['#24e7ff','#fcf6b5','#ffd32a','#fd787b']
   for(let i=0;i<trail.length;i++){
    const p=trail[i],x=px+(p.dist-s.dist)*u
    for(let j=0;j<4;j++)rect(c,x,ground-(p.y+29-j*4)*u,8*u,3.8*u,colors[j])
    if(i%4===0)diamond(c,x,ground-(p.y+34)*u,3*u)
   }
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
  runner(c,px,py,scale,home?t*9+.95:s.time*17,s?.y>0,s?.inv,stats.kit,s?.slide>0&&!s.y,s?.hero??stats.hero)
  c.restore()
  if(stats.wins&4)A.crown(c,px,py-(s?.slide>0&&!s.y?25:45)*scale,scale*.82)
  if(s?.shield||s?.magnet>0&&!s.active){c.beginPath();c.arc(px,py-22*u,32*u,0,Math.PI*2);c.fillStyle='#50edff35';c.fill();c.strokeStyle=s.magnet>0?'#ff83ce':'#ddffff';c.lineWidth=3;c.stroke()}
  if(s)for(const p of particles)diamond(c,px+p.x*u,ground-p.y*u,p.life*8*u,p.col)
 }
 function drawHome(){
  const tw=Math.min(W*(small?.76:.433),H*(small?.55:.89)),ty=H*(small?(env.native?.247:.213):.224)
  title(c,W/2,ty,tw,env.still?0:clock)
  const h=Math.min(small?53:64,Math.max(36,H*.104)),w=h*3.65,y=small?Math.max(ty+tw*.22+h*.8,H*.407):H*.514
  button('play',challenge?'接受挑战':'开始游戏',W/2,y,w,h,lime,true,h*.407)
  const bookY=small?y+h*.52+31:Math.min(26,Math.max(15,W*.022))+21
  const compact=!small&&W<900,bookX=small?W/2:compact?W-80:W-112
  const row=small&&H<440?42:50,bh=compact||small&&H<440?32:38
  const at=small?bookY+row:bookY+(compact?44:52)
  const tiny=small&&!env.native&&at+row+22>=ground-26&&!challenge
  const pair=small&&env.native||tiny
  button('book','旅程手册 · Lv.'+E.level(stats.xp),bookX-(pair?63:0),bookY,pair?140:small?166:compact?128:178,bh,'#ffdc69',false,compact||pair?13:16)
  const left=small?W/2-70:compact?80:112
  button('crew','角色 · '+E.heroes[stats.hero].name,left,small?at:at+3,small?128:compact?128:166,bh,'#9ceaff',false,compact?14:16)
  const right=small?W/2+70:bookX
  button('arena','    挑战馆',right,at,small?128:compact?128:178,bh,'#ffadbe',false,compact?14:16)
  A.mask(c,0,right-34,at,22,clock)
  if(tiny)button('dragon','龙王远征',W/2+76,bookY,120,bh,'#d5b3ff',false,14)
  else if(!challenge&&(!small||at+row+22<ground-26)){
    const dx=small?W/2:left,dy=at+row+1
    const width=small?268:compact?128:166
    button('dragon',compact?'    龙王远征':small?'     龙王远征  ·  '+stats.streak+' 连胜':'     龙王远征',dx,dy,width,bh,'#d5b3ff',false,compact?14:16)
    A.dragon(c,dx-(small?88:compact?43:53),dy,25,env.still?0:clock)
  }
  if(challenge||mode==='d'){
   const text=challenge?'目标 '+challenge.target+' 分':'每日 60 秒 · 统一能力'
   const sy=small?y-h/2-23:at+44
   const cx=small?W/2:bookX
   if(!small||sy>ty+tw*.23+15){
     panel(c,cx-69,sy-12,138,24,cream,7,2,2);label(c,text,cx,sy,12)
   }
  }
  if(env.native){
   label(c,'轻点跳跃 · 再点二段跳 · 红门按 ↓ 滑铲',W/2,H-27,14,ink)
   button('help','玩法',W-49,Math.min(104,H*.105+23),69,35,cream,false,15)
   button('audio',stats.sound?'有声':'静音',W-125,Math.min(104,H*.105+23),66,35,cream,false,15)
   button(mode==='d'?'c':'d',mode==='d'?'切回经典':'每日挑战',W/2+80,bookY,118,bh,cream,false,14)
  }
 }
 function hud(s){
   const pad=small?12:Math.min(26,Math.max(15,W*.022)),top=env.native?Math.min(85,H*.105+4):pad,k=Math.max(.78,Math.min(1.18,W/930,H/440))
   if(!s){
     const val=String(best()).padStart(5,'0')
     c.save();c.translate(pad,top);c.scale(k,k)
     panel(c,0,0,154,40,'#fffbee',10,2.6,3);pixel(c,'cup',10,8,1.95)
     label(c,'最佳',60,21,15);label(c,val,112,21,19,ink,'center',true);c.restore()
     return
   }
   c.save();c.translate(pad,top);c.scale(k,k)
   panel(c,0,0,157,65,cream,10,2.8,3)
   if(s.trial==='rings'){
     label(c,'星环试炼',78,18,16);label(c,String(s.score).padStart(5,'0'),78,46,25,ink,'center',true)
   }else{
   for(let i=0;i<3;i++){c.globalAlpha=s.hp>i?1:.18;pixel(c,'heart',11+i*25,9,1.95)}
   c.globalAlpha=1;pixel(c,'star',92,7,1.4);label(c,String(s.stars),120,19,17,ink,'left',true)
   label(c,String(s.score).padStart(5,'0'),12,47,25,ink,'left',true)
   label(c,'×'+s.combo,139,47,16,'#ba4828','right',true)
   }c.restore()
   if(phase==='run'){
    const yy=top+65*k+9,active=s.rush>0
    const fight=s.boss||s.victory&&s.time-s.victory.at<2.15
    const tight=small&&!!fight&&ground-228*u<top+305
    if(!tight){
    c.save();c.translate(pad,yy);c.scale(k,k)
    panel(c,0,0,157,36,active?'#ffdc66':cream,9,2.5,2)
    if(s.trial==='rings'){
      label(c,'穿环  '+s.rings+' / 12',78,19,16)
    }else if(active){
      label(c,s.hero===1&&s.active?'吸星 ×'+(2+s.tier):'流星 ×2',11,14,15,ink,'left');label(c,s.rush.toFixed(1)+'s',145,14,14,ink,'right',true)
      rect(c,10,25,137,5,ink);rect(c,10,25,137*s.rush/5,5,'#fc573d')
    }else{
      label(c,'越障蓄能',10,19,15,ink,'left')
      for(let j=0;j<3;j++){
       rect(c,80+j*23,10,20,16,ink);rect(c,82+j*23,12,16,12,j<s.charge?lime:'#d6dce6')
      }
    }
    c.restore()
    const sx=W-pad-65
    if(H>260){
    panel(c,sx-65,top+54,130,46,cream,8,2,2)
    if(s.trial){
      label(c,s.trial==='rings'?(s.rings>=9?'已达标':'还差 '+(9-s.rings)+' 环'):E.trials[s.trial].name,sx,top+67,14)
      label(c,s.trial==='dragon'?(s.rainbow?'三色 · 分数 ×1.25':s.evolved?(s.overdrive?'超载 · ':'进化 · ')+E.evolutions[s.hero][0]:s.picks.map(id=>E.perks[id][0]).join(' + ')):s.trial==='secret'?'点亮 '+s.seals+' / 3 · 需 2 门':s.trial==='duel'?'击退 '+s.defeats+' / 2':'每 3 环 +1 星晶',sx,top+87,13,'#983947')
    }else{
    label(c,(s.practice?'试跑 · ':'第'+s.lap+'圈 · ')+E.areas[s.stage],sx,top+67,13)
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
    if(s.skills&&!(s.trial==='dragon'&&s.victory))ultimate(s,top,tight)
    if(fight)battle(s,top,tight)
    if(!s.boss&&!s.trial&&!tight&&s.skills&&H>490&&!(small&&previous)){
      const h=E.heroes[s.hero]
      const n=[s.lapClears,s.stars,s.slides,s.counters][s.hero]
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
    panel(c,x,y,44,42,cream,10,2.5,3);rect(c,x+14,y+12,6,18,ink);rect(c,x+24,y+12,6,18,ink)
    buttons.push({x:x-4,y:y-4,w:52,h:52,a:'pause'})
    if((s.trial||s.practice||mode==='d'||challenge)&&!(s.trial==='dragon'&&s.victory)){
      const text=s.trial?Math.ceil(Math.max(0,E.trials[trial].duration-s.elapsed))+' s':s.practice||mode==='d'?Math.ceil(Math.max(0,(s.practice?E.marks[practice+1]:60)-s.time))+' s':'目标 '+challenge.target
      const w=Math.min(88,x-pad-157*k-13);panel(c,x-w-8,y,w,40,cream,9,2.5,3);label(c,text,x-8-w/2,y+21,text.length>7?11:14)
    }
   }
 }
 function overlay(){
  rect(c,0,0,W,H,'#141c4790')
  const end=phase==='end'
  const scale=Math.min(1.15,(W-32)/356,(H-30)/(end?382:320))
  c.save();c.translate(W/2,H/2);c.scale(scale,scale)
  const half=end?186:155
  panel(c,-178,-half,356,half*2,cream,19,4,7)
  const center=(txt,y,size,color)=>label(c,txt,0,y,size,color||ink)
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
    const next=E.heroes.find(h=>h.cost>stats.crystals)
    const unlock=reward.newHeroes.length?'解锁 '+reward.newHeroes.join('、')+' · 去上阵 ›':
      next?'再得 '+(next.cost-stats.crystals)+' 星晶解锁「'+next.name+'」  ›':'角色已集齐 · 查看专长  ›'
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
   if(trial)actions.push(['arena','挑战馆','#ffadbe'])
   else if(guestHero>=0)actions.push(['crew','换人试招','#9ceaff'])
   else if(s.practice||env.native)actions.push(['book','旅程手册','#ffdc69'])
   if(!trial&&!s.practice&&mode==='c'&&!challenge)actions.push(['shuffle','换赛道','#9beafb'])
   if(!env.native&&!trial&&!s.practice)actions.push(['share','挑战好友','#ffdc69'])
   const w=304/actions.length
   actions.forEach(([a,t,col],i)=>button(a,t,(i-(actions.length-1)/2)*w,142,w-10,40,col,false,15))
  }
  for(let i=start;i<buttons.length;i++){
   const b=buttons[i];b.x=W/2+b.x*scale;b.y=H/2+b.y*scale;b.w*=scale;b.h*=scale
  }c.restore()
 }
 function ultimate(s,top,tight){
  const move=E.moves[s.hero],h=E.heroes[s.hero],ready=s.energy===100&&!s.active
  const x=12,y=H-52,w=138,col=h.color,active=s.active>0
  const pulse=env.still?0:Math.sin(s.elapsed*7)
  if(ready)panel(c,x-3,y-3,w+6,48,cream,12,2,3)
  panel(c,x,y,w,42,ready?col:ink,10,2,3)
  const text=ready&&s.boss?.armor&&(s.hero===0||s.hero===3)?'先破甲再开大':active?move.name+'  '+s.active.toFixed(1)+'s':ready?move.name+(env.native||small?' · 释放':'  [F]'):'大招  '+s.energy+'%'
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
  }else if(active&&s.duration-s.active<1.4&&!tight&&(!s.boss||s.boss.hp)){
    const cy=small?top+(s.boss?255:142):top+(s.boss?89:38)
    if(cy+24<ground-240*u&&s.trial!=='dragon'){
      panel(c,W/2-108,cy-19,216,38,ink,9,2,2)
      label(c,move.name+' · '+move.describe(s.tier-1),W/2,cy,14,col)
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
    A.mask(c,b.id,mx,my-f*30,maskSize*(1+.6*f),t,true,f<.14)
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
   label(c,E.bosses[b.id]+' 击破！  +'+[250,450,1000][b.id],0,2,18,'#ffe675')
   diamond(c,-95,0,7,hue);diamond(c,95,0,7,hue);c.restore()
   return
  }
  {
   const fx=mx+(flash?Math.sin(age*50)*4:0),fy=my+Math.sin(t*4)*3
   A.mask(c,b.id,fx,fy,maskSize,t,b.phase===2,flash,b.armor)
   if(age<.31&&!env.still){
    for(let i=0;i<6;i++){
     const f=Math.max(0,Math.min(1,(age-i*.012)*4.6))
     diamond(c,playerX+(fx-playerX)*f,ground-(s.y+28)*u+(fy-ground+(s.y+28)*u)*f-32*Math.sin(f*Math.PI),9-i, i%2?hue:cream)
    }
   }
  }
  const tx=small&&!narrow?x+22:x,ww=small&&!narrow?width-46:width
  panel(c,tx-ww/2,y-20,ww,40,'#24234b',9,2,2)
  const text=b.id===2?(b.phase===1&&b.hp===5?'烬日龙 · 即将狂暴':b.armor?(b.phase===2?'狂暴':'烬日龙')+' · 手动躲 '+b.armor+' 击破甲':b.phase===1?'烬日龙 · 破甲爆发':'狂暴 · 全力反击'):E.bosses[b.id]+(b.phase===2?' · 狂暴':' · 躲避反击')
  label(c,text,tx,y-6,small&&!narrow?12:14,cream)
  const unit=(ww-18)/b.max
  for(let i=0;i<b.max;i++)rect(c,tx-ww/2+10+unit*i,y+5,unit-3,8,i<b.hp?flash?cream:b.phase===2?'#ff5359':hue:'#535477')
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
    E.heroes.forEach((h,i)=>{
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
    label(c,'专长和大招同步升级 · 每日与星环禁用',0,227,13,'#535675')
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
 function frame(now){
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
   buttons=[];world(game?.s)
   if(phase==='home'){if(!challenge&&mode==='d')day=E.daily();drawHome()}
   hud(game?.s)
   if(!['home','run'].includes(phase)){buttons=[];if(phase==='draft')draft(game.s);else if(phase==='book')book();else if(['crew','arena'].includes(phase))lobby();else overlay()}
   if(clock<until&&['run','end'].includes(phase)&&!game?.s.boss&&!['secret','dragon'].includes(game?.s.trial)&&!game?.s.active&&!(game?.s.victory&&game.s.time-game.s.victory.at<2.15)&&!(H<490&&game?.s.items.some(o=>!o.done&&['gate','sky','window','bar'].includes(o.kind)&&o.x>game.s.dist&&o.x-game.s.dist<game.s.speed*1.28))){
    const y=phase==='end'?H*.12:small?Math.max(H*.27,(env.native?Math.min(85,H*.105+4):12)+115):Math.max(27,H*.104)
    panel(c,W/2-96,y-18,192,36,cream,9,2,2);label(c,feedback,W/2,y,16)
   }
 }
 state();if(challenge)event('challenge_open')
 return {frame,resize,action,hit,pause,inspect:()=>({phase,mode,stats,previous,passed,attempt,run:game?.s,buttons})}
}
if(typeof module!=='undefined')module.exports=mount;else root.mount=mount
})(typeof window==='undefined'?{}:window)
