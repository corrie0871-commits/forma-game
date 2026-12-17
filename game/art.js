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
function pixel(c,id,x,y,u,colors=palette){
 const a=sprites[id];c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u)
 for(let i=0;i<a.length;i++){
   const row=a[i]
   for(let j=0;j<row.length;){
     let end=j+1;while(row[end]===row[j])end++
     if(row[j]!=='.'){c.fillStyle=colors[row[j]];c.fillRect(j,i,end-j+.03,1.03)}j=end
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
const fabrics=[lime,'#ff7194','#53f6ff','#ca96ff','#ff7d35','#ffdc52']
const badges=['#ffb529','#ff77ac','#8b8bff','#35ecc0']
function crest(c,x,y,u,i,lit=true){
 c.save();c.translate(x,y);c.scale(u,u)
 const base=lit?badges[i]:'#9394a9',shine=lit?'#fffee1':'#c7ccdc'
 for(const [p,col] of [[0,ink],[2,base],[4,shine],[5,base]]){
  for(let j=-13+p;j<14-p;j++){
   const w=13-p-Math.max(0,Math.abs(j)-(6-p/2))
   rect(c,-w,j,2*w,1.08,col)
  }
 }
 if(i===0){diamond(c,0,0,8,ink);diamond(c,0,0,5,shine)}
 if(i===1){for(const d of [-1,1])for(const b of [-1,1])rect(c,d*4-3,b*4-3,6,6,shine);rect(c,-2,-2,4,4,ink)}
 if(i===2){for(let a=0;a<7;a++){rect(c,-2-a,-8+a,6,2,shine);rect(c,3-a,0+a,5,2,shine)}rect(c,-7,-2,14,3,shine)}
 if(i===3){for(let j=0;j<7;j++){rect(c,-9+j,-1-j,3,8,shine);rect(c,-3+j,-7+j,3,9,shine);rect(c,3+j,-1-j,2,8,shine)}}
 c.restore()
}
const hair=[palette,{...palette,p:'#9a1c5d',h:'#ff6099',r:'#ffd95a',o:'#bb461e'},
 {...palette,p:'#11588b',h:'#56dcef',r:'#c7ffff',o:'#2aa1cf',s:'#be745a',f:'#a54b39'},
 {...palette,p:'#b62e37',h:'#ff883a',r:'#fff39c',o:'#fc7c16'}]
function runner(c,x,y,u,phase,air,inv,kit=0,slide=false,hero=0){
 const colors=hair[hero]
 function head(x,y){
   c.save();c.translate(x,y)
   if(hero===1){
    for(let i=0;i<3;i++){rect(c,-4+i,-4-i,12-i*2,10+i,ink);rect(c,-3+i,-3-i,10-i*2,8+i,colors.h)}
   }else if(hero===2){
    for(let i=0;i<6;i++){
     const d=Math.round(Math.sin(phase+i*.5)*2)
     rect(c,-5-i*2,6+i+d,7,6,ink);rect(c,-4-i*2,7+i+d,5,4,colors.h)
    }
   }else if(hero===3){
    for(let i=0;i<10;i++){
     const d=Math.round(Math.sin(phase+i*.52)*1.6)
     rect(c,-i*1.7,4-i+d,8,10-i*.6,ink);rect(c,1-i*1.7,5-i+d,6,8-i*.6,i>6?sun:colors.h)
    }
   }else pixel(c,'tail',-9,2+Math.round(1.5*Math.sin(phase*2)),1)
   pixel(c,'face',0,0,1,colors)
   if(hero===1){
     rect(c,3,4,3,8,ink);rect(c,1,7,7,7,ink);rect(c,2,8,5,5,sun);rect(c,3,9,3,3,cream)
     rect(c,5,1,9,2,cream)
   }else if(hero===2){
     rect(c,6,8,15,5,ink);rect(c,8,9,12,3,'#48faff');rect(c,16,9,2,3,cream)
     rect(c,-2,5,7,2,cream)
   }else if(hero===3){
     rect(c,2,2,3,7,ink);rect(c,0,0,3,5,sun);rect(c,-3,-2,3,4,cream)
     rect(c,9,5,10,2,sun)
   }
   c.restore()
 }
 const fabric=fabrics[kit]||lime
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u)
 const swing=air?.95:Math.sin(phase),bounce=air?0:Math.abs(Math.sin(phase))*2
 // Pixel-stepped limbs with a continuous one-pixel outline.
 function limb(pts,w,col){
  for(const pad of [1,0])for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[d,e]=pts[i],n=Math.ceil(Math.hypot(d-a,e-b))
   for(let j=0;j<=n;j++)rect(c,Math.round(a+(d-a)*j/n)-pad,Math.round(b+(e-b)*j/n)-pad,w+pad*2,w+pad*2,pad?ink:col)
  }
 }
 if(kit===5){
   for(let j=0;j<4;j++){
    const a=Math.round(2*Math.sin(phase*.6))
    rect(c,-25+j*3,-33+j*4+a,24-j*3,5,ink)
    rect(c,-24+j*3,-32+j*4+a,21-j*3,3,j%2?sun:cream)
   }
 }
 if(slide){
   limb([[-6,-6],[0,-10],[9,-3],[18,-3]],4,'#69578e')
   limb([[-9,-6],[-3,-4],[14,-4]],4,'#493859')
   limb([[-6,-7],[-10,-13]],7,fabric)
   limb([[-7,-10],[-16,-5],[-20,-4]],3,'#ffb679')
   head(-16,-26)
   rect(c,13,-6,7,5,ink);rect(c,14,-5,5,3,coral);rect(c,14,-3,5,1,cream)
   c.restore();return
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
 rect(c,-3,-26,9,8,fabric);rect(c,-4,-23,3,5,kit?'#955481':'#72be64');rect(c,-4,-18,10,2,ink)
 rect(c,-6,-18,11,4,ink);rect(c,-5,-17,9,1,'#9d79c7')
 head(-8,-42)
 if(kit){rect(c,-2,-37,12,2,fabric);rect(c,-10,-34,6,2,fabric);rect(c,-12,-33,3,2,cream)}
 if(kit>=3){rect(c,-11,-28,11,3,fabric);rect(c,-16,-29,7,2,fabric)}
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
function track(c,w,h,ground,u,scroll,area=0){
 const mod=(a,b)=>((a%b)+b)%b
 c.save();c.translate(0,ground);c.scale(u,u)
 const W=w/u,H=(h-ground)/u
 const [pave,edge,stripe,rail]=[['#ef8662','#ffb779','#fff0bb','#215781'],['#cb627f','#ffa2a3','#ffeac3','#733c69'],['#503286','#8853c9','#49f2fc','#2d265c'],['#558fc1','#97cbea','#d4ffff','#28547a']][area]
 // Sea wall and railing move at different speeds.
 for(let i=-mod(scroll*.55,82);i<W+50;i+=82){
  rect(c,i,-43,6,34,'#25537c');rect(c,i+1,-42,2,33,'#8fd4dc')
  rect(c,i-2,-45,10,5,'#25537c');rect(c,i,-45,7,2,cream)
 }
 for(const y of [-39,-25]){rect(c,0,y,W,4,rail);rect(c,0,y,W,1.6,area===2?'#fc6bfc':'#adf4ef')}
 rect(c,0,-13,W,4,'#223654');rect(c,0,-11,W,4,'#fff7c4');rect(c,0,-7,W,H+8,'#d37357')
 rect(c,0,-7,W,4,'#f5a46c');rect(c,0,-2,W,12,edge)
 rect(c,0,10,W,2,'#bb5a53');rect(c,0,12,W,2,'#ffdf98')
 rect(c,0,14,W,Math.max(1,H-14),pave)
 for(let i=-mod(scroll,74);i<W+74;i+=74){
  rect(c,i,-10,2,5,'#bd6856');rect(c,i+38,-3,3,5,'#ee9367');rect(c,i+35,2,3,8,'#ed8d5d')
  rect(c,i+7,5,12,2,'#ffdc94');rect(c,i+23,4,4,2,'#ffdc94')
  rect(c,i+4,20,34,4,stripe);rect(c,i+2,23,34,2,stripe)
  rect(c,i+8,31,10,2,'#d4675d');rect(c,i+22,33,4,2,'#d4675d')
 }
 rect(c,0,H-7,W,3,rail);rect(c,0,H-4,W,4,ink)
 c.restore()
}
// Mirrored pixel masks. Each row is one half of the face, outer edge to nose.
const masks=[
 ['.kk.............','.krkk...........','.krrrkk.........','.krwrrrkk.......','.krwwrrarkkkkkkk',
  '.krwpwraawwwywyy','.krwpwwwwwwwyryy','..krwwwrwwwwrrrw','..kawwwrrwwwrwww',
  '..kwwwwwrrwrwwww','.kawwkkwwwrrwwww','kkwwwyrkkwwwwwww','kwwwwryykkwwwwwr',
  '.kwwwwrwwwwwwwww','..karrwwwwwwwwkk','kkwwwwwppwwwwwwk','.kkwwwwwwppwwwwa',
  '...kkrawwwwwwwww','.....kkarwwwwwww','.......kkarwwwww','.........kkkaaaa','............kkkk'],
 ['kk............kk','kvkk.........kyy','kbbvkkk.....kywa','.kbvvvvkkkkkyyaa',
  '..kbwbbbbbbbbvva','..kvbwwwbbbbvyya','.kvvvbbwwwwwwyyb',
  '.kvwvvvvbwwwwvbb','.kvwwkkkkkvwwwww','kbwwkbyyykkvwwwk',
  'kbwwkywkykkbwwky','kvwwkbyyykkbwkya','.kvwwkkkkkbwkyaa',
  '.kbvwwwwwbbvvkya','..kbvvwwwbbvvvka','...kbvvvvbvvbbvk',
  '....kkbbbvvbwwbb','......kkbvvvbbww','........kkvvvbbb','..........kkkkkk']
]
const paints={k:ink,w:'#fff9e2',a:'#ff972f',r:'#ed3659',p:'#fca4a5',v:'#5541ab',b:'#42e1ff',y:'#ffe557'}
function mask(c,id,x,y,size,time,angry=false,flash=false){
 const v=size/32,bob=Math.round(Math.sin(time*4)*1.4)
 c.save();c.translate(x,y);c.scale(v,v)
 for(const side of [-1,1]){
   c.save();c.scale(side,1)
   for(let j=0;j<4;j++){
     const dy=j*3+Math.round((3-j)*Math.sin(time*6))
     rect(c,10,-5+dy,14-j*2,5,ink)
     rect(c,11,-4+dy,12-j*2,3,id?j%2?'#9a7dfb':'#63edff':j%2?coral:'#ffb33b')
   }
   for(let j=0;j<3;j++){
    rect(c,2+j*3,6+j+bob,5,9-j*2,ink)
    rect(c,3+j*3,7+j+bob,3,7-j*2,j%2?sun:cream)
   }
   const rows=masks[id]
   for(let y=0;y<rows.length;y++){
    const line=rows[y]
    for(let i=0;i<16;){
     const ch=line[i];let j=i+1;while(j<16&&line[j]===ch)j++
     if(ch!=='.')rect(c,16-j,y-12,j-i+.05,1.08,flash&&ch!=='k'?cream:angry&&ch==='y'?'#ff395f':paints[ch])
     i=j
    }
   }
   c.restore()
 }
 diamond(c,0,12+bob,4,ink);diamond(c,0,12+bob,2.7,angry?'#ff446a':'#ffda46')
 c.restore()
}
function gem(c,x,y,u){
 c.save();c.translate(x,y);c.scale(u,u)
 for(let i=-8;i<=8;i++){
  const w=7-Math.floor(Math.abs(i)*.7)
  rect(c,-w,i,2*w,1.1,ink)
  if(w>2){rect(c,2-w,i,w-2,1.1,'#7dfffe');rect(c,0,i,w-2,1.1,'#6951ed')}
 }
 rect(c,-2,-4,2,5,cream);c.restore()
}
function item(c,o,x,y,u,t){
 let k=o.kind
 if(k==='ring'){
   c.save();c.translate(x,y);c.scale(u,u)
   const color=o.band==='H'?lime:o.band==='M'?'#5eebff':'#ff789f'
   for(let i=0;i<36;i++){
     const a=i*Math.PI/18,b=Math.round(21*Math.cos(a)),d=Math.round(21*Math.sin(a))
     rect(c,b-5,d-5,10,10,ink)
   }
   for(let i=0;i<36;i++){
     const a=i*Math.PI/18,b=Math.round(21*Math.cos(a)),d=Math.round(21*Math.sin(a))
     rect(c,b-3,d-3,6,6,(i+Math.floor(t*14))%9<2?cream:color)
   }
   gem(c,0,0,1.2);diamond(c,16,-16,6);c.restore()
 }else if(k==='crest'){
   crest(c,x,y+Math.sin(t*5)*2*u,u*1.38,o.area)
   diamond(c,x+17*u,y-15*u,5*u);diamond(c,x-18*u,y+9*u,3*u)
 }else if(o.attack!==undefined){
   c.save();c.translate(x,y);c.scale(u,u)
   const tint=o.attack?'#9374ff':'#fc5e68'
   function bolt(h,col,down){
     const p=down?-1:1
     c.save();c.translate(0,-h);c.scale(1,p)
     for(let j=0;j<4;j++){
       rect(c,12+j*8,-14+j*3,14,14-j*3,tint)
       rect(c,12+j*8,-11+j*3,10,8-j*2,col)
     }
     rect(c,-22,-21,44,21,ink);rect(c,-16,-28,32,32,ink)
     rect(c,-18,-17,36,14,col);rect(c,-13,-24,26,24,col)
     for(let i=-4;i<=4;i++)rect(c,i*3-1,-19+Math.abs(i)*2,4,6,ink)
     c.restore()
   }
   if(k==='bar'){
     for(let i=0;i<4;i++)bolt(35+i*29,'#ff7396',true)
   }else if(k==='window'){rect(c,-14,-32,28,32,ink);bolt(24,'#6af7ff');bolt(169,'#6af7ff',true)}
   else if(k==='gate'){for(let i=0;i<4;i++)bolt(3+i*27,lime)}
   else bolt(4,'#ffca49')
   c.restore()
 }else if(k==='bar'||k==='window'){
   c.save();c.translate(x,y);c.scale(u,u)
   const bar=k==='bar',top=bar?-32:-165,col=bar?'#ff446a':'#44f5ff'
   if(bar){
    for(let j=-1;j<=1;j+=2){
     rect(c,j*18-3,-145,6,109,ink);rect(c,j*18-1,-142,2,104,'#ab70bf')
    }
    rect(c,-28,-149,56,12,ink);rect(c,-25,-146,50,6,col)
    for(let j=0;j<3;j++){
     for(let i=-4;i<=4;i++)rect(c,i*3-2,-129+j*24-Math.abs(i)*2,6,9,ink)
     for(let i=-4;i<=4;i++)rect(c,i*3,-127+j*24-Math.abs(i)*2,3,5,col)
    }
   }else{
    rect(c,-24,-52,48,53,ink);rect(c,-20,-48,40,44,'#543273')
    for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)rect(c,i*3-1,-42+j*18+Math.abs(i)*2,3,6,col)
    rect(c,-21,-51,42,5,col);rect(c,-22,top-39,44,35,ink)
    for(let i=-4;i<=4;i++)rect(c,i*3-1,top-19-Math.abs(i)*2,3,7,col)
   }
   rect(c,-28,top-15,56,16,ink);rect(c,-25,top-12,50,10,col)
   for(let j=0;j<5;j++)rect(c,-22+j*10,top-12,4,10,cream)
   c.restore()
 }else if(k==='sky'){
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
const art={gem,mask,crest,fabrics,badges,rect,panel,label,diamond,pixel,runner,title,track,item,ink,cream,lime,sun,coral}
if(typeof module!=='undefined')module.exports=art;else root.Art=art
})(typeof window==='undefined'?{}:window)
