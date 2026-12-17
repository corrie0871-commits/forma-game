'use strict'
;(()=>{
const $=id=>document.getElementById(id),screen=$('screen'),bay=new Image(),main=document.querySelector('main')
const cover=new Image();cover.src='game/cover.jpg'
const scenes=[bay]
function loadScenes(){
 if(scenes.length>1)return
 for(const id of ['sakura','neon','aurora']){
  const pic=new Image();scenes.push(pic)
  pic.onerror=()=>event('image_error',{id});pic.src='game/'+id+'.jpg?v=0.12.0'
 }
}
let audio,ready=false,first=true,pending=0,current
const log=[]
function event(name,data={}){
 const entry={name,at:Date.now(),...data}
 log.push(entry);if(log.length>600)log.shift()
 try{if(localStorage.getItem('forma.debug')==='on')sessionStorage.setItem('forma.trace',JSON.stringify(log))}catch{}
}
window.formaTrace=()=>log.map(x=>({...x}))
addEventListener('error',()=>event('error'));addEventListener('unhandledrejection',()=>event('rejection'))
function synth(name,n){
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
  const melody={...Track.cues,rush:[659,830,988,1318],sky:[880,1175],start:[392,523,659,784],star:[523,587,659,784,988,1046,1174,1318],hurt:[196,131],jump:[262,392],shield:[587,784,1174],finish:[523,659,784,1046],end:[494,392,330]}
  const notes=name==='star'?[melody.star[(n-1)%8]]:melody[name]
  notes.forEach((f,i)=>{
   const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.075
   o.type=name==='hurt'?'sawtooth':'triangle';o.frequency.setValueAtTime(f,t)
   if(name==='jump')o.frequency.exponentialRampToValueAtTime(f*1.55,t+.085)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(name==='hurt'?.045:.13,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.16)
   o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18);o.onended=()=>{o.disconnect();g.disconnect()}
  })
 }catch{}
}
function state(s){
 current=s
 for(const id of ['c','d']){$(id).setAttribute('aria-pressed',String(s.mode===id));$(id).disabled=s.phase!=='home'}
 $('audio').classList.toggle('muted',!s.sound);$('audio').setAttribute('aria-label',s.sound?'关闭声音':'开启声音')
 const bonds=[['collection','首领专装'],['ascend','觉醒共鸣'],['throne','终极首领'],['race','幽灵竞速'],['atlas','赛季冒险'],['vault','传说装备'],['builds','流派切换'],['pets','星伴小队'],['tree','角色天赋'],['season','赛季衣橱']]
 const voyage=[...bonds,['depth','星渊探险'],['forge','合成套装'],['map','世界地图'],['gear','装备收藏'],['quests','每日悬赏'],['moon','隐藏角色'],['home','返回首页']]
 const actionList={
 collection:[...Track.R.uniques.map(([n],i)=>['unique'+i,n+' 装备或卸下']),['depth','返回星渊'],['throne','终极首领']],
 market:[...(s.shop||[]).map((id,i)=>['buy'+i,Track.R.treasures[id].join(' ')]),['returnCamp','回营地']],
 ascend:[...(s.canBranch?[['pathway0','第一进化分支'],['pathway1','第二进化分支']]:[]),...Track.B.pets.map(([name],i)=>['pair'+i,name]),['awaken','免费觉醒'],['align','伙伴与传说装备配对'],['temper','消耗星砂强化'],['abyss','深渊寻宝'],...voyage],
 throne:[['eclipse','挑战蚀日凰'],...voyage],
 race:[['ghost','幽灵竞速开跑'],...voyage],
 atlas:[...[0,1,2].map(i=>['stop'+i,'第 '+(i+1)+' 站']),s.stop<=s.unlockedStops?['sail','出发']:['frontier','定位当前关'],...voyage],
 vault:[...Track.N.legends.map(([name],i)=>['artifact'+i,name]),...Track.N.traits.flatMap(([name],i)=>s.mask&(1<<i)?[['affix'+i,name]]:[]),['don','穿戴或卸下'],...voyage],
 builds:[...[0,1,2].flatMap(i=>[['apply'+i,'启用方案 '+(i+1)],['save'+i,'存入方案 '+(i+1)]]),...voyage],
 pets:[...Track.B.pets.map((r,i)=>['pet'+i,r[0]]),['partner','选择伙伴'],...voyage],
 tree:[...Track.B.trees.flatMap(([name,...nodes],i)=>nodes.map(([title,desc],j)=>['learn'+i+(j+1),name+' '+title+' '+desc.replace('|',' ')])),['refund','免费重置'],...voyage],
 season:[...Track.B.themes.flatMap(([name],i)=>s.wardrobe[i]?[['style'+i,'穿戴或卸下'+name]]:[]),...voyage],
 depth:[['weekly','挑战星鲸'],['abyss','无尽深渊'],['isles','隐星群岛'],...voyage],
 forge:[...Track.D.sets.map((r,i)=>['recipe'+i,r[0]]),['make','合成或切换套装'],['shine','20 星砂解锁星冠拖尾'],...voyage],
 isles:[...Track.D.routes.map((r,i)=>['path'+i,r.name]),...(s.canIsland?[['rift','挑战秘岛']]:[]),...voyage],
 boons:[...(s.shop?[['market','隐藏商店']]:[]),...(s.phase==='boons'?s.choices:[]).map((id,i)=>['pick'+i,(s.offers?Track.X.omens[s.offers[i]].slice(0,2):Track.B.encounters[s.encounter]?.[i+1]||Track.D.boons[id]).join(' ')]),['leave','结束本局并结算']],
 map:[...voyage,...Track.V.levels.map((l,i)=>['node'+i,l.code+' '+l.name]),...(s.node<=s.unlocked?[['enter','开始闯关']]:[])],
 gear:[...voyage,...Track.V.relics.map((r,i)=>['item'+i,r[0]]),['wear','装备或卸下']],
 quests:[...voyage,...s.tasks.flatMap(([title,kind],i)=>kind?[[kind+i,(kind==='claim'?'领取奖励 · ':'去完成 · ')+title]]:[])],
 moon:[...voyage,...(s.moon?[['hero4','朔月上阵']]:[])],
 home:[['play','开始游戏'],...bonds,['depth','星渊探险'],['map','冒险地图'],['dragon','龙王远征'],['book','旅程手册'],['crew','角色小队'],['arena','挑战馆']],
 crew:[['back','返回首页'],['moon','隐藏角色'],...Track.heroes.slice(0,4).flatMap((h,i)=>[['hero'+i,'选择'+h.name],['try'+i,'试招'+h.name]])],
 draft:[...(s.phase==='draft'?s.choices:[]).map((id,i)=>['pick'+i,(i+1)+' '+Track.perks[id].join(' ')]),['home','退出远征']],
 arena:[['dragon','龙王远征'],['back','返回首页'],['rings','星环试炼'],['duel','双王连战'],...(s.secret?[['secret','星蚀秘境']]:[])],book:[['book','返回首页'],...Track.areas.map((v,i)=>['practice'+i,'试跑'+v]),...Track.kits.map((v,i)=>['kit'+i,'装扮'+v])],run:[['pause','暂停'],['slide','滑铲'],...(s.skills?[['cast','放大招']]:[])],help:[['help','知道了']],pause:[['play','继续跑'],['home','返回首页']],end:[['play',s.trial==='dragon'?'再来一局 · 换牌':'原路再战'],...(s.trial==='dragon'?[['book','远征装扮']]:[]),['home','返回首页'],...(s.practice?[['book','旅程手册']]:[['crew','角色小队']]),...(s.trial?[s.bounty?['quests','每日悬赏']:['arena','挑战馆']]:s.practice?[]:[...(s.mode==='c'&&!s.challenge?[['shuffle','换赛道']]:[]),['share','挑战好友']])]}
 if(['weekly','rift','abyss','expedition'].includes(s.trial))actionList.end=[['play','再战一次'],['isles','隐星群岛'],...voyage]
 if(s.trial==='expedition'&&s.tourNext)actionList.end.unshift(['sailNext','前往下一站'])
 if(['ghost','eclipse'].includes(s.trial))actionList.end=[['play','再来一局'],...voyage]
 if(s.trial==='chapter')actionList.end=[...(s.canNext?[['next','下一关']]:[]),['play','重玩本关'],...voyage]
 $('alternate').replaceChildren(...actionList[s.phase].map(([a,t])=>{
  const el=document.createElement('button');el.textContent=t;el.onclick=()=>game.action(a);return el
 }))
}
function share(r,report){
 const url=new URL(location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)?'https://corrie0871-commits.github.io/forma-game/':location.href);url.search='';url.hash='run='+r.mode+'.'+r.seed+'.'+r.score
 const text='我在落日疾跑拿到了 '+r.score+' 分，你能跑得更远吗？'
 const card=document.createElement('canvas');card.width=1000;card.height=800
 const c=card.getContext('2d'),A=Art
 if(ready)c.drawImage(scenes[r.area]?.naturalWidth?scenes[r.area]:bay,-400,0,1600,800)
 A.title(c,500,156,610,0);A.panel(c,195,320,610,284,A.cream,24,6,10)
 A.label(c,'本局得分',500,375,32);A.label(c,String(r.score),500,462,102,A.ink,'center',true)
 A.label(c,Track.heroes[r.hero].name+' Lv.'+r.level+'   ·   '+Track.areas[r.area]+'   ·   '+r.medals+'/4 星章',500,555,30)
 A.track(c,1000,800,762,1,0);A.runner(c,136,760,4,1,false,0,r.kit,false,r.hero)
 A.panel(c,280,647,445,70,A.lime,16,4,4);A.label(c,'FORMA  ·  同图挑战  #'+r.seed,502,684,25)
 try{$('card').src=card.toDataURL('image/png');$('save').href=$('card').src}catch{$('save').hidden=true}
 $('result').textContent='同一条赛道，好友打开链接即可挑战。'
 $('url').value=url.href
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(url.href);$('result').textContent='链接已复制';report('链接已复制')}
  catch{$('url').select();$('result').textContent='请长按或按 Ctrl / ⌘ + C 复制'}
 }
 $('send').style.display=navigator.share?'flex':'none'
 $('send').onclick=async()=>{try{await navigator.share({title:'落日疾跑',text,url:url.href});report('已调用系统分享')}catch(e){if(e.name!=='AbortError')$('result').textContent='系统分享不可用，请复制链接'}}
 $('save').onclick=()=>event('card_save')
 $('sharebox').showModal()
}
const game=mount({cover,c:screen.getContext('2d',{alpha:false}),bay,scenes,loadScenes,ready:()=>ready,hash:location.hash,state,event,share,
 still:matchMedia('(prefers-reduced-motion: reduce)').matches,
 load:()=>JSON.parse(localStorage.getItem('forma.runner.v1')),save:s=>localStorage.setItem('forma.runner.v1',JSON.stringify(s)),
 clearHash:()=>{if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}},
 say:t=>document.querySelector('output').textContent=t,audio:synth,mute:on=>{if(on)audio?.suspend()},vibrate:()=>{try{navigator.vibrate?.(22)}catch{}}
},Track,Art)
function resize(){game.resize(screen.clientWidth,screen.clientHeight,Math.min(devicePixelRatio||1,2));game.frame(performance.now())}
new ResizeObserver(resize).observe(screen)
function loop(now){
 if(!document.hidden&&(current.phase==='run'||now-pending>=32)){
   game.frame(now);pending=now
   if(cover.naturalWidth&&first){event('first_paint',{ms:Math.round(performance.now())});first=false}
 }
 requestAnimationFrame(loop)
}
bay.onload=()=>{ready=true;resize();setTimeout(loadScenes,250)};bay.onerror=()=>event('image_error');bay.src='game/bay.jpg?v=0.12.0'
for(const id of ['audio','help','c','d'])$(id).onclick=()=>{game.action(id);screen.focus({preventScroll:true})}
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(main.requestFullscreen)await main.requestFullscreen();else main.classList.toggle('full')}
 catch{main.classList.toggle('full')}
}
function target(e){const box=screen.getBoundingClientRect();return game.hit(e.clientX-box.left,e.clientY-box.top)}
screen.onpointermove=e=>{screen.style.cursor=target(e)?'pointer':'default'}
screen.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();screen.focus({preventScroll:true});game.action(target(e))}
addEventListener('keydown',e=>{
 if($('sharebox').open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return
 if(e.code==='Escape'&&main.classList.contains('full')){main.classList.remove('full');return}
 const a={Space:'play',ArrowUp:'play',Enter:'play',ArrowDown:'slide',KeyS:'slide',KeyF:'cast',KeyR:'dragon',KeyA:'map',KeyX:'depth',KeyE:'ascend',KeyJ:'pets',KeyN:'atlas',KeyL:'builds',Digit1:'pick0',Digit2:'pick1',Digit3:'pick2',KeyB:'book',KeyH:'crew',KeyT:'arena',KeyP:'pause',Escape:'pause',KeyM:'audio'}[e.code]
 if(a){e.preventDefault();if(!e.repeat)game.action(a)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)game.pause()})
addEventListener('blur',game.pause)
resize();requestAnimationFrame(loop)
})()
