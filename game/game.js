// Offline WeChat development entry. No login, relationship, ad or payment calls.
const E=require('./engine.js'),A=require('./art.js'),mount=require('./play.js')
const canvas=wx.createCanvas(),bay=wx.createImage()
let ready=false,hidden=false
const noop=()=>{}
const game=mount({
  native:true,canvas,c:canvas.getContext('2d'),bay,ready:()=>ready,
  load:()=>wx.getStorageSync('forma.runner.v1'),save:s=>wx.setStorageSync('forma.runner.v1',s),
  state:noop,event:noop,clearHash:noop,say:noop,vibrate:noop,audio:noop,mute:noop
},E,A)
function resize(){
 const {windowWidth,windowHeight,pixelRatio}=wx.getWindowInfo()
 game.resize(windowWidth,windowHeight,Math.min(2,pixelRatio||1))
}
bay.onload=()=>{ready=true};bay.src='bay.jpg'
resize()
wx.onTouchStart(e=>{
 const t=e.changedTouches[0]
 if(t)game.action(game.hit(t.clientX,t.clientY))
})
wx.onHide(()=>{hidden=true;game.pause()})
wx.onShow(()=>{hidden=false;resize()})
function frame(t){if(!hidden)game.frame(t);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
