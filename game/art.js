;(function(root){
const ink='#192042',cream='#fffcee',sun='#ffbe36',coral='#ff624a',lime='#ccfa58'
const sprites={
  star:[
    '......kkk......','.....kyyyk.....','.....kywyk.....','....kywwyyk....','kkkkkywyyykkkkk',
    'kywwwwyyyyyyyyk','kyyyyyyyyyyyyok','.kyyyyyyyyyyok.','..kyyyyyyyyok..','...kyyyyyyyk...',
    '..kyyyyyyyyok..','..kyyyooyyyok..','..kyook.koook..','.kook.....kook.','.kkk.......kkk.'],
  heart:['.kkk...kkk.','krrrk.krrrk','krwrrkrrrrk','kwrrrrrrrrk','krrrrrrrrdk','.krrrrrrdk.','..krrrrdk..','...krrdk...','....kdk....','.....k.....'],
  cup:['..kkkkkkkkk..','kkkywyyyyykkk','kykywyyyyykyk','k.kywyyyyyk.k','kykoyyyyyokyk','.kkkoyyyokkk.','....koyok....','.....kyk.....','....kyyyk....','...kkkkkkk...','...kyyyyok...','..kkkkkkkkk..'],
  shield:['.....kkk.....','..kkkwwwkkk..','kkwwbbbccwwkk','kwbbbwwbbbcwk','kwbbwwbbcccwk','kwbwwwwwwwcwk','kwcccwwwcccwk','.kwcccwcccwk.','.kwcccccccwk.','..kwcccccwk..','...kwwwwwk...','....kkwkk....','......k......'],
  cone:['......kkk......','.....krrrk.....','.....kwrrk.....','.....kwrrk.....','....kwwwwwk....','....kwwwwwk....','....krrrddk....','...krwrrrddk...','...krwrrrddk...','...kwwwwwwwk...','..kwwwwwwwwwk..','..krwrrrrrddk..','..krrrrrrrddk..','.kkkkkkkkkkkkk.','krrrrrrrrrrrrdk','kkkkkkkkkkkkkkk'],
  face:[
   '........kkkkkkkk....','......kkppppppppkk..','.....kppphhhhpppppk.','....kpphhppppppppppk',
   '...kpppppppppppppppk','...kppprrrrrrrrrrrrk','...kprrrrrrrrrrrrokk','...kpppppppsssppssk.',
   '...kppppppssssspssk.','...kpppppsssssssksk.','...kppsspsssssssksk.','....kpsssssssssssssk',
   '....kppsssssffsssssk','.....kkpfsssssssssk.','.......kkffssssssk..','........kffskkkkk...'],
  tail:['......kkkkk..','...kkkpppppk.','..kppphhhpppk','.kpppppppppkk','kpppppkkkppk.','kppppk...kk..','kpppk........','kppk.........','kpk..........','.k...........']
}
sprites.sky=sprites.star.map(line=>line.replace(/y/g,'b').replace(/o/g,'c'))
const palette={k:ink,p:'#302246',h:'#67406a',w:cream,s:'#ffbb83',f:'#ec7759',y:'#ffda37',o:'#f08b15',r:'#ff5042',d:'#ba313f',c:'#3880e8',b:'#57ede9'}
function pixel(c,id,x,y,u){
 const a=sprites[id];c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u)
 for(let i=0;i<a.length;i++){
   const row=a[i]
   for(let j=0;j<row.length;){
     let end=j+1;while(row[end]===row[j])end++
     if(row[j]!=='.'){c.fillStyle=palette[row[j]];c.fillRect(j,i,end-j+.03,1.03)}j=end
   }
 }c.restore()
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function panel(c,x,y,w,h,bg,r=12,b=3,shadow=4){
 function path(offset,color){
  const t=y+offset;c.beginPath();c.moveTo(x+r,t);c.arcTo(x+w,t,x+w,t+h,r);c.arcTo(x+w,t+h,x,t+h,r);c.arcTo(x,t+h,x,t,r);c.arcTo(x,t,x+w,t,r);c.closePath()
  c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=b;c.stroke()
 }
 if(shadow)path(shadow,ink);path(0,bg)
}
function label(c,str,x,y,size,col=ink,align='center',mono=false){
 c.fillStyle=col;c.font='900 '+size+'px '+(mono?'Menlo,Consolas,monospace':'"PingFang SC","Microsoft Yahei",Arial,sans-serif')
 c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
}
function diamond(c,x,y,r,col=cream){
 rect(c,x-r,y-r*.17,r*2,r*.34,col);rect(c,x-r*.17,y-r,r*.34,r*2,col)
 rect(c,x-r*.4,y-r*.4,r*.8,r*.8,col)
}
function runner(c,x,y,u,phase,air,inv){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u)
 const swing=air?.95:Math.sin(phase),bounce=air?0:Math.abs(Math.sin(phase))*2
 // Pixel-stepped limbs with a continuous one-pixel outline.
 function limb(pts,w,col){
  for(const pad of [1,0])for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[d,e]=pts[i],n=Math.ceil(Math.hypot(d-a,e-b))
   for(let j=0;j<=n;j++)rect(c,Math.round(a+(d-a)*j/n)-pad,Math.round(b+(e-b)*j/n)-pad,w+pad*2,w+pad*2,pad?ink:col)
  }
 }
 function leg(dir){
   let k=dir*swing, knee=[Math.round(1+7*k),Math.round(-10-3*Math.abs(k)-bounce)],foot=[Math.round(11*k-4),Math.round(-4-6*Math.max(-k,0)-bounce)]
   if(air)foot=dir===1?[8,-7]:[-15,-13]
   limb([[-3,-16-bounce],knee,foot],4,dir===1?'#594679':'#3a345c')
   const [a,b]=foot
   rect(c,a-1,b-1,6,5,ink);rect(c,a,b,4,2,cream);rect(c,a-1,b+1,9,4,ink);rect(c,a,b+1,5,2,coral);rect(c,a+4,b+2,3,1,sun);rect(c,a,b+3,7,1,cream)
 }
 leg(-1);leg(1);c.translate(0,-bounce)
 limb([[1,-25],[5+swing*6,-20],[8+swing*6,-24]],3,'#f18b66')
 rect(c,-5,-27,12,11,ink);rect(c,-3,-28,9,3,ink)
 rect(c,-3,-26,9,8,lime);rect(c,-4,-23,3,5,'#72be64');rect(c,-4,-18,10,2,ink)
 rect(c,-6,-18,11,4,ink);rect(c,-5,-17,9,1,'#9d79c7')
 pixel(c,'tail',-17,-40+Math.round(1.5*Math.sin(phase*2)),1)
 rect(c,-7,-37,4,4,ink);rect(c,-6,-36,3,2,lime)
 pixel(c,'face',-8,-42,1)
 const e=[Math.round(-4-6*swing),-21],w=[Math.round(-2-10*swing),Math.round(-24+4*swing)]
 limb([[-2,-26],e,w],3,'#ffb679')
 rect(c,w[0],w[1],3,2,cream)
 if(inv>0&&Math.floor(inv*12)%2)c.globalAlpha=.55
 c.restore()
}
function title(c,x,y,width,clock){
 c.save();c.translate(x,y);c.scale(width/500,width/500)
 c.save();c.transform(1,0,-.14,1,0,0)
 c.font='1000 110px "PingFang SC","Hiragino Sans GB","Microsoft Yahei",sans-serif';c.textBaseline='middle';c.textAlign='center'
 c.lineJoin='round'
 const chars=Array.from('落日疾跑')
 const grad=c.createLinearGradient(0,-40,0,48)
 for(const [p,v] of [[0,'#fffef1'],[.45,'#fff7c9'],[.46,'#ffe981'],[1,'#ffc036']])grad.addColorStop(p,v)
 for(const [offset,stroke,color] of [[10,21,ink],[6,13,'#f16b3b'],[0,14,ink],[0,4,grad]]){
  c.lineWidth=stroke;c.strokeStyle=color;c.fillStyle=color
  chars.forEach((ch,i)=>{const xx=(i-1.5)*116;c.strokeText(ch,xx,offset);c.fillText(ch,xx,offset)})
 }
 c.restore()
 for(const d of [-1,1]){
   for(let i=0;i<3;i++){
     const w=52-i*10,xx=d===1?244:-244-w
     rect(c,xx,-20+16*i,w,11,ink);rect(c,xx+3,-18+16*i,w-6,5,i===0?cream:'#ffd240')
   }
   diamond(c,d*232,-58+4*Math.sin(clock*3+d),14,'#fffbd2')
   diamond(c,d*262,-77,6,'#fffbd2')
 }
 c.translate(0,89)
 const str='SUNSET SPRINT'
 c.font='italic 1000 23px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 for(let i=0;i<str.length;i++){c.lineWidth=7;c.strokeStyle=ink;c.strokeText(str[i],(i-6)*21,0)}
 for(let i=0;i<str.length;i++){c.fillStyle=cream;c.fillText(str[i],(i-6)*21,0)}
 c.restore()
}
function track(c,w,h,ground,u,scroll){
 const mod=(a,b)=>((a%b)+b)%b
 c.save();c.translate(0,ground);c.scale(u,u)
 const W=w/u,H=(h-ground)/u
 // Sea wall and railing move at different speeds.
 for(let i=-mod(scroll*.55,82);i<W+50;i+=82){
  rect(c,i,-43,6,34,'#25537c');rect(c,i+1,-42,2,33,'#8fd4dc')
  rect(c,i-2,-45,10,5,'#25537c');rect(c,i,-45,7,2,cream)
 }
 for(const y of [-39,-25]){rect(c,0,y,W,4,'#215781');rect(c,0,y,W,1.6,'#adf4ef')}
 rect(c,0,-13,W,4,'#223654');rect(c,0,-11,W,4,'#fff7c4');rect(c,0,-7,W,H+8,'#d37357')
 rect(c,0,-7,W,4,'#f5a46c');rect(c,0,-2,W,12,'#ffb779')
 rect(c,0,10,W,2,'#bb5a53');rect(c,0,12,W,2,'#ffdf98')
 rect(c,0,14,W,Math.max(1,H-14),'#ef8662')
 for(let i=-mod(scroll,74);i<W+74;i+=74){
  rect(c,i,-10,2,5,'#bd6856');rect(c,i+38,-3,3,5,'#ee9367');rect(c,i+35,2,3,8,'#ed8d5d')
  rect(c,i+7,5,12,2,'#ffdc94');rect(c,i+23,4,4,2,'#ffdc94')
  rect(c,i+4,20,34,4,'#fff0bb');rect(c,i+2,23,34,2,'#fff0bb')
  rect(c,i+8,31,10,2,'#d4675d');rect(c,i+22,33,4,2,'#d4675d')
 }
 rect(c,0,H-7,W,3,'#9f4250');rect(c,0,H-4,W,4,'#672f4b')
 c.restore()
}
function item(c,o,x,y,u,t){
 let k=o.kind
 if(k==='sky'){
   y+=Math.sin(t*5)*u*3
   for(const d of [-1,1])for(let i=0;i<3;i++){
    const w=12-i*3,l=d>0?10:-10-w
    rect(c,x+l*u,y+(i*4-7)*u,w*u,5*u,ink)
    rect(c,x+(l+1)*u,y+(i*4-6)*u,(w-2)*u,2*u,cream)
   }
   pixel(c,'sky',x-15*u,y-15*u,2*u)
   diamond(c,x+15*u,y-16*u,4*u)
 }else if(k==='star'||k==='shield'){
   y+=Math.sin(t*4+o.x*.03)*u*2
   const a=k==='star'?1.55:2.1
   pixel(c,k,x-(k==='star'?7.5:6.5)*u*a,y-(k==='star'?7.5:6.5)*u*a,u*a)
   if(k==='star'&&Math.cos(t*4+o.x)>.3)diamond(c,x+10*u,y-11*u,4*u)
 }else if(k==='cone')pixel(c,'cone',x-17*u,y-36*u,u*2.25)
 else{
   c.save();c.translate(x,y);c.scale(u,u)
   for(const a of [-17,10]){rect(c,a,-109,8,109,ink);rect(c,a+2,-108,4,105,'#efe7d8');rect(c,a-4,-5,16,6,ink)}
   rect(c,-23,-113,46,19,ink);rect(c,-21,-111,42,14,cream)
   for(let j=0;j<3;j++)for(let i=0;i<7;i++)rect(c,-15+j*13-i,-111+i*2,7,2,coral)
   for(let j=0;j<2;j++)for(let i=-4;i<=4;i++){
    const y=-83+j*17+Math.abs(i)*2
    rect(c,i*3-3,y-2,7,10,ink)
   }
   for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)rect(c,i*3-1,-83+j*17+Math.abs(i)*2,3,6,lime)
   c.restore()
 }
}
const art={rect,panel,label,diamond,pixel,runner,title,track,item,ink,cream,lime,sun,coral}
if(typeof module!=='undefined')module.exports=art;else root.Art=art
})(typeof window==='undefined'?{}:window)
