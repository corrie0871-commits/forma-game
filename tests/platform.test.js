const test=require('node:test'),assert=require('node:assert/strict')
const mount=require('../game/play'),A=require('../game/art'),E=require('../game/engine')
const noop=()=>{},ctx=new Proxy({canvas:{},createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})
function build(data,native=false){
 let state,save
 const env={native,c:ctx,bay:{},event:noop,state:s=>state=s,ready:()=>false,load:()=>data,save:s=>save={...s},say:noop,audio:noop,mute:noop,clearHash:noop,vibrate:noop}
 const g=mount(env,E,A)
 g.resize(375,654,2);g.frame(10)
 return {g,state:()=>state,save:()=>save}
}
test('corrupt values are ignored and mute persists with the next score',()=>{
 const {g,save}=build({v:1,best:-42,runs:'lost'})
 assert.equal(g.inspect().stats.best,0)
 g.action('audio');g.action('play')
 for(let i=1;i<=90;i++)g.frame(i*100)
 assert.equal(save().sound,false);assert.equal(save().runs,1);assert.ok(save().best>0)
 assert.equal(build(save()).g.inspect().stats.best,save().best)
})
test('help and pause never advance simulation',()=>{
 const {g}=build();g.action('play');g.frame(20);g.frame(120)
 const dist=g.inspect().run.dist
 g.action('help');g.frame(500);g.action('help');g.frame(2000)
 assert.equal(g.inspect().phase,'pause');assert.equal(g.inspect().run.dist,dist)
 g.action('play');g.frame(5000);assert.equal(g.inspect().run.dist,dist)
 g.frame(5017);assert.ok(g.inspect().run.dist>dist)
})
test('WeChat entry wires touch, storage, background and foreground using stubs',()=>{
 let touch,hide,show,frame,save,resize,created=0,released=0
 const canvas={getContext:()=>ctx}
 global.wx={createInnerAudioContext:()=>{created++;return {onError:noop,play:noop,stop:noop,destroy:()=>released++}},
  onWindowResize:fn=>resize=fn,createCanvas:()=>canvas,createImage:()=>({}),getStorageSync:noop,setStorageSync:(k,v)=>save=v,
  getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:3}),
  onShow:cb=>show=cb,onHide:cb=>hide=cb,onTouchStart:cb=>touch=cb}
 global.requestAnimationFrame=cb=>frame=cb
 require('../game/game')
 frame(10);touch({changedTouches:[{clientX:195,clientY:345}]});frame(20)
 assert.ok(created>0);hide();assert.equal(created,released);frame(10000);show();resize();frame(10100);assert.equal(save,undefined)
 touch({changedTouches:[{clientX:195,clientY:448}]})
 for(let i=0;i<100;i++)frame(10200+i*100)
 assert.equal(save.runs,1)
 delete global.wx;delete global.requestAnimationFrame
})
test('session report keeps missing data null and distinguishes intent from share action',()=>{
 const {summarize,model}=require('../scripts/metrics')
 const r=summarize([{name:'share_intent'}]);assert.equal(r.shareActions,0);assert.equal(r.meanFps,null)
 assert.equal(model(10000,.5,20).monthlyYuan,3000);assert.equal(model(10000,.5,20).requiredDAU[1000],3334)
})
test('retry remembers the last route and failure, shuffle creates a new run',()=>{
 const {g}=build();let t=100
 function end(){for(let i=0;i<100;i++){g.frame(t);t+=100}}
 g.action('play');end()
 const first=g.inspect().run
 g.action('play');assert.equal(g.inspect().run.seed,first.seed);assert.equal(g.inspect().previous.dist,first.dist)
 assert.equal(g.inspect().attempt,2);end()
 g.action('shuffle');assert.notEqual(g.inspect().run.seed,first.seed);assert.equal(g.inspect().previous,null);assert.equal(g.inspect().attempt,1)
})
test('daily mode ignores shuffle and repeats the same daily seed',()=>{
 const {g}=build();g.action('d');g.action('play');const seed=g.inspect().run.seed
 for(let i=1;i<100;i++)g.frame(i*100)
 g.action('shuffle');assert.equal(g.inspect().phase,'end')
 g.action('play');assert.equal(g.inspect().run.seed,seed)
})
test('old saves default to Lv.1, locked outfits cannot be equipped, unlocked outfits persist',()=>{
 const {g,save}=build({v:1,best:2026,runs:4,medals:127,kit:5})
 const stats=g.inspect().stats
 assert.equal(stats.best,2026);assert.equal(stats.xp,0);assert.equal(stats.kit,0);assert.equal(stats.medals,0)
 g.action('book');g.action('kit5');assert.equal(save(),undefined)
 const next=build({...stats,xp:180,medals:15})
 next.g.action('book');next.g.action('kit2');assert.equal(next.save().kit,2)
 next.g.action('kit3');assert.equal(next.save().kit,2)
 next.g.action('kit5');assert.equal(build(next.save()).g.inspect().stats.kit,5)
})
test('practice cannot change the personal best, XP, medals or completed runs',()=>{
 const {g,save}=build({v:1,best:88,runs:9,xp:120,medals:3})
 g.action('book');g.frame(20);g.action('practice3')
 for(let i=1;i<220;i++)g.frame(100*i)
 assert.equal(g.inspect().phase,'end');assert.equal(save(),undefined)
 g.action('share');g.action('shuffle');assert.equal(g.inspect().phase,'end')
 g.action('book');g.action('book');g.action('play');assert.equal(g.inspect().run.practice,false)
})
test('practice cannot inflate the daily completion count',()=>{
 const {summarize}=require('../scripts/metrics')
 const report=summarize([{name:'run_start',practice:0},{name:'run_end',practice:0,result:'finish'},{name:'run_start',practice:-1},{name:'stage',practice:-1,area:3,lap:1}])
 assert.equal(report.starts,1);assert.equal(report.practiceStarts,1)
 assert.equal(report.completedDaily,0);assert.deepEqual(report.stageEntries,[0,0,1])
})
test('guest portrait touches open the handbook, run the valley, slide, and return to training',()=>{
 const {g,save}=build();g.resize(390,844,2);g.frame(50)
 let t=50
 function advance(frames){for(let i=0;i<frames;i++)g.frame(t+=1000/60)}
 function tap(x,y,a){assert.equal(g.hit(x,y),a);g.action(a);advance(2)}
 tap(280,645,'book');tap(305,396,'practice1');advance(83);tap(325,812,'slide')
 advance(600);assert.equal(g.inspect().phase,'end');assert.equal(g.inspect().run.slides,1)
 tap(268,565,'book');assert.equal(g.inspect().phase,'book');assert.equal(save(),undefined)
})
test('locked heroes and malformed profiles cannot skip costs or reset valid older items',()=>{
 const {g,save}=build({v:1,kit:5,medals:15,training:[-2,'300',0,null],crystals:-100,hero:3,best:919})
 const stats=g.inspect().stats
 assert.equal(stats.hero,0);assert.equal(stats.best,919);assert.equal(stats.kit,5);assert.equal(stats.crystals,0)
 assert.deepEqual(stats.training,[0,0,0,0,0])
 g.action('crew');g.action('hero3');assert.equal(save(),undefined)
 const owned=build({...stats,crystals:40})
 owned.g.action('crew');owned.g.action('hero2');assert.equal(owned.save().hero,2)
 assert.equal(build(owned.save()).g.inspect().stats.hero,2);assert.equal(owned.save().crystals,40)
})
test('old profiles retain training and cannot jump ahead or equip locked adventure items',()=>{
 const {g,state}=build({v:1,hero:4,crystals:500,training:[10,20,30,40],voyage:{marks:[1,0,3],gear:5,claims:-1}})
 const p=g.inspect().stats
 assert.equal(p.hero,0);assert.deepEqual(p.training,[10,20,30,40,0])
 assert.equal(p.voyage.gear,-1);assert.equal(E.V.frontier(p.voyage),1)
 g.action('map');g.action('node11');g.action('enter');assert.equal(state().phase,'map')
 g.action('moon');g.action('hero4');assert.equal(p.hero,0)
 g.action('gear');g.action('item5');g.action('wear');assert.equal(p.voyage.gear,-1)
 g.action('quests');g.action('go0');assert.equal(state().phase,'run')
})
test('tourist viewport accepts touch controls for a full abyss floor, intermission and settlement',()=>{
 const pilot=require('./pilot'),{g,save}=build({v:1,hero:0,xp:111,crystals:8,training:[90,0,0,0,0],voyage:{marks:[3],gear:0}},true)
 g.resize(390,844,2)
 let time=10
 const step=()=>g.frame(time+=1000/30)
 const tap=(x,y,a)=>{assert.equal(g.hit(x,y),a);g.action(a)}
 step();tap(112,553,'depth');step()
 tap(246,498,'abyss');step()
 const s=g.inspect().run
 assert.equal(s.energy,80)
 const ctl={s,jump:()=>tap(194,510,'play'),slide:()=>tap(331,813,'slide')}
 for(let j=0;j<500&&g.inspect().phase==='run';j++){pilot(ctl);step()}
 assert.equal(g.inspect().phase,'boons');assert.equal(save().depth.dust,2)
 assert.equal(save().voyage.gear,0);assert.equal(save().xp,111)
 tap(195,657,'leave');step()
 assert.equal(g.inspect().phase,'end');assert.equal(save().depth.dust,2)
 assert.equal(build(save()).g.inspect().stats.depth.best,1)
})
test('tourist layout supports pet selection, talent refunds, seasonal equipment and saved state',()=>{
 const {g,save}=build({v:1,depth:{best:4},training:[300],bonds:{wardrobe:[2,0,0,0]}},true)
 g.resize(390,844,2)
 let t=100
 const tap=(a,x,y)=>{g.frame(t+=33);assert.equal(g.hit(x,y),a);g.action(a)}
 tap('depth',112,553);tap('pets',82,659)
 tap('pet2',308,310);tap('partner',195,668)
 tap('tree',195,218);tap('learn21',308,382);tap('learn22',308,460)
 tap('refund',103,668);tap('learn01',82,382)
 tap('season',308,218);tap('style0',70,609)
 const p=build(save(),true).g.inspect().stats.bonds
 assert.equal(p.wear,0);assert.equal(p.pet,2);assert.deepEqual(p.trees[0],[1,0,0])
})
test('tourist tap-through from a blank save earns a legend, fuses, and advances to stop two',()=>{
 const pilot=require('./pilot'),{g,save}=build(null,true)
 g.resize(390,844,2);let t=10
 const frame=()=>g.frame(t+=1000/30)
 const tap=(x,y,a)=>{assert.equal(g.hit(x,y),a);g.action(a)}
 frame();tap(112,553,'depth');frame();tap(82,560,'atlas');frame()
 tap(195,667,'sail');frame()
 const s=g.inspect().run,ctl={s,jump:()=>tap(190,517,'play'),slide:()=>tap(330,813,'slide')}
 assert.equal(s.tour.index,0)
 while(!s.over&&s.time<22){
  pilot(ctl)
  if(s.link===4&&!s.active&&s.energy===100)tap(75,813,'cast')
  frame()
 }
 assert.equal(s.won,true);assert.ok(s.fusions);assert.equal(save().nova.cleared,1)
 assert.ok(save().nova.active>=0);assert.equal(save().depth.dust,2)
 for(let i=0;i<10;i++)frame()
 tap(195,490,'sailNext');frame();assert.equal(g.inspect().run.tour.index,1)
 assert.equal(build(save(),true).g.inspect().stats.nova.cleared,1)
})
test('guest layout supports awakening, tempering, boss entry, a ghost retry and local recovery by touch',()=>{
 const {g,save}=build({v:1,bonds:{xp:[80,0,0]},depth:{dust:15},nova:{book:[{mask:1}]}},true)
 let t=10
 const frame=()=>g.frame(t+=50)
 function tap(action){
  frame()
  const b=g.inspect().buttons.find(b=>b.a===action)
  assert.ok(b,action);assert.equal(g.hit(b.x+b.w/2,b.y+b.h/2),action)
  g.action(action)
 }
 for(const a of ['depth','ascend','awaken','temper','temper','align','throne','eclipse'])tap(a)
 assert.equal(g.inspect().run.resonance,true)
 for(let i=0;i<180;i++)frame()
 tap('throne');tap('race');tap('ghost')
 for(let i=0;i<180;i++)frame()
 const pb=save().eclipse.ghost
 assert.ok(pb.score);assert.equal(build(save(),true).g.inspect().stats.eclipse.ghost.score,pb.score)
 tap('play');assert.equal(g.inspect().run.seed,E.X.track)
})
test('tourist touch controls preserve the pet path and let a player trade before the next floor',()=>{
 const pilot=require('./pilot'),{g,save}=build({v:1,bonds:{xp:[80,0,0]}},true)
 let t=10
 const step=()=>g.frame(t+=1000/30)
 function tap(a){
  step()
  const b=g.inspect().buttons.find(b=>b.a===a)
  assert.ok(b,a);assert.equal(g.hit(b.x+b.w/2,b.y+b.h/2),a)
  g.action(a)
 }
 for(const a of ['depth','ascend','awaken','pathway1','abyss'])tap(a)
 const s=g.inspect().run,ctl={s,jump:()=>g.action('play'),slide:()=>g.action('slide')}
 assert.equal(s.path,1)
 for(let i=1;i<=2;i++){
  for(let j=0;j<850&&g.inspect().phase==='run';j++){pilot(ctl);step()}
  assert.equal(s.floors,i)
  if(i===1)tap('pick2')
 }
 tap('market');tap('buy0');assert.ok(s.relics)
 const paid=s.tokens
 tap('returnCamp');tap('market');step()
 assert.ok(!g.inspect().buttons.some(b=>b.a.startsWith('buy')))
 tap('returnCamp');tap('pick2')
 assert.equal(s.tokens,paid);assert.equal(g.inspect().phase,'run')
 assert.equal(build(save(),true).g.inspect().stats.stride.paths[0],1)
})
