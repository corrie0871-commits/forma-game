// Local-only WeChat runtime. No login, cloud, relationship, ad or payment calls.
const E=require('./engine.js'),A=require('./art.js'),mount=require('./play.js')
const canvas=wx.createCanvas(),bay=wx.createImage()
const cover=wx.createImage();cover.src='cover.jpg'
const scenes=[bay]
function loadScenes(){
 if(scenes.length>1)return
 for(const id of ['sakura','neon','aurora']){
  const pic=wx.createImage();scenes.push(pic);pic.src=id+'.jpg'
 }
}
let ready=false,hidden=false,running=false,paint=0
const noop=()=>{},pool=new Map()
function release(){
 for(const a of pool.values()){try{a.destroy()}catch{}}
 pool.clear()
}
function audio(cue){
 if(hidden||!wx.createInnerAudioContext)return
 const id=({shield:'sky',finish:'rush'})[cue]||cue
 try{
  let a=pool.get(id)
  if(!a){
   a=wx.createInnerAudioContext({useWebAudioImplement:true})
   a.onError(noop);a.src=id+'.wav';pool.set(id,a)
  }else a.stop()
  a.play()
 }catch{}
}
const game=mount({
  native:true,cover,canvas,scenes,loadScenes,c:canvas.getContext('2d'),bay,ready:()=>ready,
  load:()=>wx.getStorageSync('forma.runner.v1'),save:s=>wx.setStorageSync('forma.runner.v1',s),
  state:({phase})=>{running=phase==='run';paint=0},event:noop,clearHash:noop,say:noop,
  vibrate:()=>{try{wx.vibrateShort({type:'light',fail:noop})}catch{}},
  audio,mute:on=>{if(on)release()}
},E,A)
function resize(){
 const {windowWidth,windowHeight,pixelRatio}=wx.getWindowInfo()
 game.resize(windowWidth,windowHeight,Math.min(2,pixelRatio||1))
 paint=0
}
bay.onload=()=>{ready=true;loadScenes()};bay.src='bay.jpg'
resize()
wx.onTouchStart(e=>{
 const t=e.changedTouches[0]
 if(!hidden&&t)game.action(game.hit(t.clientX,t.clientY))
})
wx.onHide(()=>{hidden=true;game.pause();release()})
wx.onShow(()=>{hidden=false;resize()})
if(wx.onWindowResize)wx.onWindowResize(resize)
function frame(t){
 if(!hidden&&(running||!paint||t-paint>=32)){game.frame(t);paint=t}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
