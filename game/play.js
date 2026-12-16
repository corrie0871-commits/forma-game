;(function(root){
function mount(env,E,A){
 const {c,bay}=env,{rect,panel,label,diamond,pixel,runner,title,track,item,ink,cream,lime,sun,coral}=A
 let W,H,u,ground,playerX,small,buttons=[],phase='home',game,mode='c',clock=0,last=0,particles=[],feedback='',until=0
 let challenge=E.parseLink(env.hash||''),record=false,endAt=0,helpFrom,frames=0,seconds=0,day=E.daily()
 let stats={v:1,best:0,day:'',today:0,runs:0,sound:true}
 try{const data=env.load();if(data&&data.v===1){
  for(const k of ['best','today','runs'])if(Number.isSafeInteger(data[k])&&data[k]>=0)stats[k]=data[k]
  stats.day=String(data.day);stats.sound=data.sound!==false
 }}catch{}
 if(challenge)mode=challenge.mode
 const event=(name,detail={})=>env.event(name,{mode,...detail})
 function persist(){try{env.save(stats)}catch{event('storage_error')}}
 function state(){buttons=[];env.state({phase,mode,sound:stats.sound,challenge})}
 function announce(text){feedback=text;until=clock+1.15;env.say(text)}
 function sound(name,n){if(stats.sound)env.audio(name,n)}
 function best(){return mode==='c'?stats.best:stats.day===String(challenge?.seed||day)?stats.today:0}
 function burst(x,y,col,n=12){
  if(env.still)return
  for(let i=0;i<n;i++)particles.push({x,y,col:i%3?col:cream,vx:Math.random()*140-95,vy:-Math.random()*105-40,life:.3+Math.random()*.2})
 }
 function notify(type,d){
  const s=game.s
  if(type==='star'){
   burst(d.x-s.dist,d.y,sun,7);sound('star',s.combo)
   if(s.stars===1)event('first_star',{ms:Math.round(s.time*1000)})
   if(d.points===50)announce(s.combo+' 连星  +50')
  }
  if(type==='jump'){event('jump',{jump:d,ms:Math.round(s.time*1000)});sound('jump',d);if(s.y===0)burst(0,2,cream,5)}
  if(type==='land')burst(0,1,cream,4)
  if(type==='shield'){sound('shield');announce('护盾就绪');burst(0,25,'#54ecff')}
  if(type==='hurt'||type==='block'){
   sound('hurt');env.vibrate();burst(0,25,type==='block'?'#54ecff':coral,16)
   announce(type==='block'?'护盾抵挡':'剩余 '+s.hp+' 颗心')
   event(type,{seconds:Math.round(s.time),cleared:s.cleared})
  }
  if(type==='end'){
    record=s.score>best()
    if(mode==='c')stats.best=Math.max(stats.best,s.score)
    else if(String(s.seed)===day){stats.today=Math.max(best(),s.score);stats.day=day}
    stats.runs++;persist();endAt=clock;phase='end';until=0
    sound(d==='finish'?'finish':'end')
    event('run_end',{result:d,score:s.score,stars:s.stars,combo:s.max,cleared:s.cleared,seconds:+s.time.toFixed(2),fps:Math.round(frames/Math.max(.01,seconds))})
    env.say('本局 '+s.score+' 分');state()
  }
 }
 function start(){
   day=E.daily();const seed=challenge?.seed||(mode==='d'?Number(day):1+Math.floor(Math.random()*4294967294))
   game=E.create(mode,seed,notify);phase='run';particles=[];until=0;frames=seconds=last=0
   sound('start');event('run_start',{challenge:!!challenge,first:stats.runs===0});state()
 }
 function pause(){if(phase==='run'){phase='pause';state();event('pause')}}
 function resume(){phase='run';last=0;state()}
 function home(){if(phase==='pause')event('abandon',{seconds:Math.round(game.s.time)});challenge=null;env.clearHash();phase='home';day=E.daily();until=0;game=null;state()}
 function action(a){
  if(a==='audio'){stats.sound=!stats.sound;persist();env.mute(!stats.sound);sound('star',1);state();return}
  if(a==='help'){
    if(phase==='help'){phase=helpFrom;last=0}
    else{helpFrom=phase==='run'?'pause':phase;phase='help'}
    state();return
  }
  if(a==='pause'){if(phase==='pause')resume();else if(phase==='help')action('help');else pause();return}
  if(a==='home'){home();return}
  if((a==='c'||a==='d')&&phase==='home'){mode=a;home();sound('star',1);return}
  if(a==='share'&&phase==='end'){
    const s=game.s;event('share_intent')
    env.share({mode,score:s.score,stars:s.stars,combo:s.max,seed:s.seed},msg=>{announce(msg);event('share_action',{result:msg})});return
  }
  if(a!=='play')return
  if(phase==='home'||(phase==='end'&&clock-endAt>.32))start()
  else if(phase==='run')game.jump()
  else if(phase==='pause')resume()
  else if(phase==='help')action('help')
 }
 function resize(w,h,d){
  W=w;H=h;small=W<620&&H>W*.83
  ground=H-(small?Math.min(H*.12,72):H*.095)
  u=Math.min(H/(small?356:338),W/(small?368:660))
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
  const bh=ground+2,bw=Math.max(W,bh*2),dx=(W-bw)*(small?.725:.54)
  rect(c,0,0,W,H,'#50c1f6')
  if(bay.width&&env.ready())c.drawImage(bay,dx,Math.min(0,bh-bw/2)*.58,bw,bw/2)
  if(!env.still)for(let i=0;i<14;i++){
    const amp=Math.sin(t*3+i*19)
    if(amp>.2)diamond(c,(W*((i*.371)%1)),ground*(.76+(i%4)*.037),amp*4*u)
  }
  track(c,W,H,ground,u,scroll)
  if(home){
    const xs=small?[.34,.46,.58,.7,.82]:[.318,.404,.49,.576,.662]
    xs.forEach((x,i)=>item(c,{x:i*24,kind:'star'},W*x,ground-(small?44:45)*u-Math.sin(i*Math.PI/4)*(small?48:37)*u,u*(small?1:1.08),t))
    item(c,{kind:'cone'},W*(small?.9:.794),ground,u*1.25,t)
  }else for(const o of s.items){
   const x=playerX+(o.x-s.dist)*u
   if(o.kind==='gate'&&x>playerX&&x<playerX+305*u){
    const cx=Math.min(W-51,Math.max(51,x)),cy=ground-201*u
    panel(c,cx-43,cy-14,86,28,lime,8,2,2);label(c,'↑↑ 二段跳',cx,cy,14)
   }
   if(x< -36*u||x>W+36*u||o.done&&(o.kind==='star'||o.kind==='shield'))continue
   item(c,o,x,ground-o.y*u,u,t)
  }
  const scale=home?u*1.59:u*1.09,px=home?W*(small?.16:.194):playerX,py=ground-(s?.y||0)*u
  rect(c,px-scale*16,ground,scale*30,3*u,'#9b5954')
  if(home)for(let i=0;i<3;i++)rect(c,px-(27+(i%2)*6)*scale,py-(8+i*5)*scale,(5+i*2)*scale,2*u,cream)
  c.save()
  if(s?.inv>0&&Math.floor(s.inv*10)%2)c.globalAlpha=.5
  runner(c,px,py,scale,home?t*9+.95:s.time*17,s?.y>0,s?.inv)
  c.restore()
  if(s?.shield){c.beginPath();c.arc(px,py-22*u,32*u,0,Math.PI*2);c.fillStyle='#50edff35';c.fill();c.strokeStyle='#ddffff';c.lineWidth=3;c.stroke()}
  if(s)for(const p of particles)diamond(c,px+p.x*u,ground-p.y*u,p.life*8*u,p.col)
 }
 function drawHome(){
  const tw=Math.min(W*(small?.76:.433),H*(small?.55:.89)),ty=H*(small?(env.native?.247:.213):.224)
  title(c,W/2,ty,tw,env.still?0:clock)
  const h=Math.min(small?53:64,Math.max(36,H*.104)),w=h*3.65,y=small?Math.max(ty+tw*.22+h*.8,H*.407):H*.514
  button('play',challenge?'接受挑战':'开始游戏',W/2,y,w,h,lime,true,h*.407)
  if(challenge||mode==='d'){
   const text=challenge?'好友目标  '+challenge.target+' 分':'每日挑战  ·  '+day.slice(4,6)+'月'+day.slice(6)+'日  ·  60 秒'
   const sy=env.native?H*.659:small?H*.642:Math.min(y+h*.9+9,H*.635)
   const cx=small?W/2:W-132
   const cy=small?sy:Math.min(26,Math.max(15,W*.022))+19
   panel(c,cx-105,cy-14,210,28,cream,9,2,2);label(c,text,cx,cy,13)
  }
  if(env.native){
   label(c,'轻点跳跃 · 再点二段跳',W/2,H-27,14,ink)
   button('help','玩法',W-52,90,74,37,cream,false,15)
   button(mode==='d'?'c':'d',mode==='d'?'切回经典':'每日挑战',W/2,H*.55,140,39,cream,false,16)
  }
 }
 function hud(s){
   const pad=small?12:Math.min(26,Math.max(15,W*.022)),top=env.native?Math.min(71,H*.1):pad,k=Math.max(.78,Math.min(1.18,W/930,H/440))
   if(!s){
     const val=String(best()).padStart(5,'0')
     c.save();c.translate(pad,top);c.scale(k,k)
     panel(c,0,0,154,40,'#fffbee',10,2.6,3);pixel(c,'cup',10,8,1.95)
     label(c,'最佳',60,21,15);label(c,val,112,21,19,ink,'center',true);c.restore()
     return
   }
   c.save();c.translate(pad,top);c.scale(k,k)
   panel(c,0,0,157,65,cream,10,2.8,3)
   for(let i=0;i<3;i++){c.globalAlpha=s.hp>i?1:.18;pixel(c,'heart',11+i*25,9,1.95)}
   c.globalAlpha=1;pixel(c,'star',92,7,1.4);label(c,String(s.stars),120,19,17,ink,'left',true)
   label(c,String(s.score).padStart(5,'0'),12,47,25,ink,'left',true)
   label(c,'×'+s.combo,139,47,16,'#ba4828','right',true);c.restore()
   if(phase==='run'){
    let x=W-pad-44,y=top
    panel(c,x,y,44,42,cream,10,2.5,3);rect(c,x+14,y+12,6,18,ink);rect(c,x+24,y+12,6,18,ink)
    buttons.push({x:x-4,y:y-4,w:52,h:52,a:'pause'})
    if(mode==='d'||challenge){
      const text=mode==='d'?Math.ceil(Math.max(0,60-s.time))+' s':'目标 '+challenge.target
      const yy=W<325?y+55:y;panel(c,x-98,yy,88,40,cream,9,2.5,3);label(c,text,x-54,yy+21,15)
    }
   }
 }
 function overlay(){
  rect(c,0,0,W,H,'#141c4790')
  const scale=Math.min(1.15,(W-32)/356,(H-30)/320)
  c.save();c.translate(W/2,H/2);c.scale(scale,scale)
  panel(c,-178,-155,356,310,cream,19,4,7)
  const center=(txt,y,size,color)=>label(c,txt,0,y,size,color||ink)
  const start=buttons.length
  if(phase==='help'){
   center('玩法说明',-116,26)
   for(const [i,a,b] of [[0,'star','每颗星 +10，连星每满 5 颗 +50'],[1,'cone','高栏要二段跳，碰撞扣一颗心'],[2,'shield','蓝色护盾能抵挡一次碰撞']]){
    pixel(c,a,-148,-46+i*40,1.46);label(c,b,-112,-34+i*40,15,ink,'left')
   }
   center('轻点或按空格跳跃，空中再按可二段跳',-78,15)
   center('经典模式不限时  ·  每日挑战跑满 60 秒',80,14,'#414775')
   button('help','知道了',0,116,180,40)
  }else if(phase==='pause'){
   center('暂停中',-91,32);center('当前得分   '+game.s.score,-40,19)
   button('play','继续跑',0,26,238,52,lime,true,21)
   button('home','返回首页',0,96,238,44,cream)
  }else{
   const s=game.s
   center(s.hp?'挑战完成！':record?'刷新最佳！':'本局成绩',-117,25)
   center(String(s.score),-62,49)
   center('收集 '+s.stars+' 颗星   ·   最长连星 '+s.max,-15,16)
   center(challenge?(s.score>challenge.target?'超越好友目标！':'好友目标  '+challenge.target+' 分'):'跑过 '+Math.floor(s.dist/10)+' 米   ·   '+s.time.toFixed(1)+' 秒',14,14,'#575b79')
   button('play','再跑一局',0,63,286,48,lime,true,21)
   if(env.native)button('home','返回首页',0,119,286,38,cream,false,16)
   else{button('home','返回首页',-76,119,134,38,cream,false,16);button('share','挑战好友',76,119,134,38,'#ffdc69',false,16)}
  }
  for(let i=start;i<buttons.length;i++){
   const b=buttons[i];b.x=W/2+b.x*scale;b.y=H/2+b.y*scale;b.w*=scale;b.h*=scale
  }c.restore()
 }
 function frame(now){
   const raw=last?Math.max(0,(now-last)/1000):0,dt=Math.min(.1,raw);last=now;clock+=dt
   if(phase==='run'){
    frames++;seconds+=raw
    for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y-=p.vy*dt;p.vy+=300*dt}
    particles=particles.filter(p=>p.life>0)
    game.advance(dt)
   }
   buttons=[];world(game?.s)
   if(phase==='home'){if(!challenge&&mode==='d')day=E.daily();drawHome()}
   hud(game?.s)
   if(!['home','run'].includes(phase)){buttons=[];overlay()}
   if(clock<until&&phase!=='help'&&phase!=='pause'){
    const y=phase==='end'?H*.12:H*.27
    panel(c,W/2-96,y-18,192,36,cream,9,2,2);label(c,feedback,W/2,y,16)
   }
 }
 state();if(challenge)event('challenge_open')
 return {frame,resize,action,hit,pause,inspect:()=>({phase,mode,stats,run:game?.s,buttons})}
}
if(typeof module!=='undefined')module.exports=mount;else root.mount=mount
})(typeof window==='undefined'?{}:window)
