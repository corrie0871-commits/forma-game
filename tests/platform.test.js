const test=require('node:test'),assert=require('node:assert/strict')
const mount=require('../game/play'),A=require('../game/art'),E=require('../game/engine')
const noop=()=>{},ctx=new Proxy({canvas:{},createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})
function build(data){
 let state,save
 const env={c:ctx,bay:{},event:noop,state:s=>state=s,ready:()=>false,load:()=>data,save:s=>save={...s},say:noop,audio:noop,mute:noop,clearHash:noop,vibrate:noop}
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
 let touch,hide,show,frame,save
 const canvas={getContext:()=>ctx}
 global.wx={createCanvas:()=>canvas,createImage:()=>({}),getStorageSync:noop,setStorageSync:(k,v)=>save=v,
  getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:3}),
  onShow:cb=>show=cb,onHide:cb=>hide=cb,onTouchStart:cb=>touch=cb}
 global.requestAnimationFrame=cb=>frame=cb
 require('../game/game')
 frame(10);touch({changedTouches:[{clientX:195,clientY:345}]});frame(20)
 hide();frame(10000);show();frame(10100);assert.equal(save,undefined)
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
