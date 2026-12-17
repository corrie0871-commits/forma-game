;(function(root){
const ink='#192042',cream='#fffcee',sun='#ffbe36',coral='#ff624a',lime='#ccfa58'
const sprites={
  phoenix:[
   'rr......................','.rar....rr..............','..rayr...rar............',
   '...rayyr.ryyr...........','...rrawyyyyyyrr.........','....rayywwwwyyyrr.......',
   '..rrayywwwwwwwwwyr......','rrayyywwwwrrrrrwwyr.....','..rayyywwwwykkkyyyrr....',
   '...rayyywwwykkwwaaaaar..','..rayyyyywwwwwwyyyyyyar.','.rayyyayywwwwyyrrraaaaak',
   'rayyrraaywwyyyyr...rrr.k','rrr..rayyyyyyr..........','....rayyyyr.............',
   '...rayyrr...............','..rayrr.................','..rr....................'],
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
const palette={a:'#ff8920',k:ink,p:'#302246',h:'#67406a',w:cream,s:'#ffbb83',f:'#ec7759',y:'#ffda37',o:'#f08b15',r:'#ff5042',d:'#ba313f',c:'#3880e8',b:'#57ede9'}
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
const fabrics=[lime,'#ff7194','#53f6ff','#ca96ff','#ff7d35','#ffdc52','#8aeeff','#ff9561']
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
 {...palette,p:'#b62e37',h:'#ff883a',r:'#fff39c',o:'#fc7c16'},
 {...palette,p:'#493786',h:'#b5a9ff',r:'#7af9ed',o:'#ec94ff'}]
function runner(c,x,y,u,phase,air,inv,kit=0,slide=false,hero=0){
 const colors=hair[hero]
 function head(x,y){
   c.save();c.translate(x,y)
   if(hero===4){
    for(let i=0;i<9;i++){
     const d=Math.sin(phase*.7+i*.5)*3
     rect(c,-3-2*i,4+d,9,14-i,ink);rect(c,-2-2*i,5+d,7,12-i,i%2?'#a792ff':'#654fce')
    }
   }else if(hero===1){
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
 if(kit>=6)mantle(c,kit,phase,slide)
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
function mask(c,id,x,y,size,time,angry=false,flash=false,armor=0){
 if(id===2)return dragon(c,x,y,size,time,angry,flash,armor)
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
// Pixel eclipse, distant ridges and drifting observatory ruins.
function eclipse(c,w,h,t){
 const sky=c.createLinearGradient(0,0,0,h)
 ;['#100c37','#281865','#6b39af','#ff8aae','#493789'].forEach((col,i)=>sky.addColorStop(i/4,col))
 rect(c,0,0,w,h,sky)
 const r=Math.min(w*.168,h*.15),x=w*.61,y=h*.416
 for(let i=0;i<114;i++){
  const a=(i*271.37-t*(3+i%5)+w*10)%w,b=h*(i*.618% .69)
  if(i%8===0)diamond(c,a,b,3+Math.sin(i+t*2)*1.7,i%3?cream:'#7eeaff')
  else rect(c,a,b,2,2,i%2?'#baa3ff':'#ffe3ba')
 }
 c.save();c.translate(x,y)
 function disc(radius,color,dx=0,dy=0){
  c.beginPath();c.arc(dx,dy,radius,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 for(let j=5;j>0;j--)disc(r*(1+j*.18),'#ffab5121')
 for(let i=0;i<32;i++){
   c.rotate(Math.PI/16);rect(c,-1,r*1.05,2,r*(i%4?.14:.45),'#ffdb8966')
 }
 disc(r*1.08,'#ff923d');disc(r*1.035,'#fff8bc');disc(r,'#251656',-r*.04,-r*.045)
 c.rotate(-.24)
 for(let j=-36;j<=36;j++){
   const a=j/36,b=Math.sqrt(1-a*a)
   rect(c,r*a*1.84,r*b*.21,r*.055,j%3?3:5,'#ffcd82')
   if(Math.abs(a)>.55)rect(c,r*a*1.84,-r*b*.21,r*.055,2,'#ffb875')
 }
 diamond(c,r*.91,r*.24,r*.24,cream);c.restore()
 for(let layer=0;layer<3;layer++){
   const step=Math.max(6,Math.ceil(w/100)),speed=(layer+1)*t*9
   for(let j=0;j<=w/step+1;j++){
     const i=j+Math.floor(speed/step),a=i*.089+layer*2.2
     const height=h*(.26-layer*.068+.054*Math.sin(a)+.035*Math.cos(3*a)+.021*Math.sin(a*8))
     rect(c,j*step-speed%step,h-height,step+.6,height+1,['#583898','#342261','#170e3f'][layer])
   }
 }
 for(let j=0;j<6;j++){
  const a=(j*241+10*(w+140)-t*51)%(w+140)-60,b=h*(.82+(j%3)*.056)
  rect(c,a,b,22,h-b,'#24144c');rect(c,a-5,b,32,7,'#513474');rect(c,a-3,b,28,2,'#ffc09a')
  diamond(c,a+11,b-18+Math.sin(t+j)*4,7,'#ffdb92')
 }
}
function portal(c,x,y,u,lit,t){
 c.save();c.translate(x,y);c.scale(u,u)
 for(const side of [-1,1])for(let i=0;i<28;i++){
  const a=i*Math.PI/27,dx=Math.sin(a)*34*side,dy=111*Math.cos(a)
  rect(c,dx-6,dy-7,12,14,ink)
  rect(c,dx-4,dy-6,8,12,lit?'#6effed':'#ffb332')
  rect(c,dx-2,dy-6,4,12,cream)
 }
 for(let i=0;i<8;i++)diamond(c,Math.sin(t*3+i*.8)*38,Math.cos(t*3+i*.8)*112,7,i%2?cream:'#f5c1ff')
 diamond(c,0,0,22,ink);diamond(c,0,0,18,lit?'#71fff8':sun);diamond(c,0,0,9,cream)
 c.restore()
}
function crown(c,x,y,u){
 c.save();c.translate(x,y);c.scale(u,u)
 for(let j=-5;j<=5;j++){
  const h=4+Math.max(0,3-Math.abs(j))*2+Math.max(0,Math.abs(j)-3)*3
  rect(c,j*2-2,-h-2,4,h+4,ink)
 }
 for(let j=-5;j<=5;j++){
  const h=4+Math.max(0,3-Math.abs(j))*2+Math.max(0,Math.abs(j)-3)*3
  rect(c,j*2-1,-h,2,h,j%2?sun:'#ffed68')
 }
 rect(c,-2,-5,4,4,'#ed4571');c.restore()
}
// Layered behind the runner. All orbital motion follows simulation time, including pauses.
function power(c,x,y,u,s,still){
 const id=s.hero,t=still?.6:s.duration-s.active,col=['#95ff9a','#ff78c4','#49eaff','#ff7537','#d7aeff'][id]
 c.save();c.translate(x,y);c.scale(u,u)
 c.globalAlpha=still?.78:Math.min(1,s.active*4)
 const size=still?1:1+.23*Math.sin(Math.min(1,t*2)*Math.PI)
 c.scale(size,size)
 const arc=(r,a,b,width,color)=>{c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 if(!still&&t<.56){
  c.save();c.globalAlpha*=1-t/.56
  arc(18+t*189,0,6.29,8,col);arc(23+t*162,0,6.29,3,cream);c.restore()
 }
 for(let i=0;i<13;i++){
  const p=(i*.373+t*1.15)%1,dy=Math.sin(i*17)*33
  rect(c,19-139*p,dy,6+23*p,2,i%2?col:cream)
 }
 if(id===4){
  for(let j=0;j<3;j++){
   const a=t*3+j*2.094
   arc(48,a,a+1.58,9,'#8053ea');arc(52,a,a+1.4,4,'#73ffed');arc(46,a,a+1.17,3,cream)
   diamond(c,54*Math.cos(a),54*Math.sin(a),8,cream)
  }
  c.globalAlpha*=.6;runner(c,-39,22,1,t*16,false,0,2,false,4)
 }else if(id===0||id===3){
  const fire=id===3
  // Long vanes sweep away from the runner. The firebird flies ahead of the hitbox.
  if(fire){
   c.save();c.translate(66+6*Math.sin(t*8),-24+5*Math.cos(t*11))
   for(let j=0;j<3;j++)for(let k=0;k<34;k++){
    const dy=j*8+Math.sin(k*.23+t*9+j)*6
    rect(c,-k*3,dy,4,(34-k)*.31,['#fff8ad','#ffac27','#ef3255'][j])
   }
   for(const side of [-1,1]){
    c.save();c.scale(1,side)
    const flap=1+.25*Math.sin(t*12)
    for(let j=0;j<6;j++)for(let k=0;k<18-j*2;k++){
     const dx=-k*3+j*2,dy=(k*(2.8-j*.18)+k*k*.045)*flap
     rect(c,dx-3,dy,7,9,'#d6314a')
     rect(c,dx,dy,5,7,j%2?'#ff7924':'#ffcb37')
     rect(c,dx+2,dy,3,4,cream)
    }
    c.restore()
   }
   pixel(c,'phoenix',-22,-20,2.1)
   c.restore()
  }else for(const side of [-1,1]){
   c.save();c.scale(side,1)
   const flap=Math.sin(t*9)*.22
   for(let j=5;j>=0;j--){
    const length=22-j*2
    for(let layer=0;layer<3;layer++)for(let k=0;k<length;k++){
     const a=k/length,dx=6+k*3,dy=-5+j*4-k*(.96-j*.29+flap)-a*a*34
     const h=3+Math.sin(a*Math.PI)*12
     if(layer===0)rect(c,dx-2,dy-2,7,h+5,'#117f77')
     if(layer===1)rect(c,dx,dy,4,h,j%2?'#42e5cb':col)
     if(layer===2&&k<length-2)rect(c,dx,dy+1,4,3,cream)
    }
   }
   c.restore()
  }
 }else if(id===1){
  for(let j=0;j<3;j++)arc(41+j*6,t*3+j*2,t*3+j*2+4.4,j===1?5:2,j===1?col:cream)
  for(let i=0;i<7;i++){
   const a=t*2+i*.898,dx=Math.cos(a)*63,dy=Math.sin(a)*52
   const color=i%2?'#ff78c4':'#fff190'
   for(const b of [2,0]){
    const r=b?ink:color
    rect(c,dx-b,dy-b,5+2*b,14+2*b,r);rect(c,dx-6-b,dy+11-b,10+2*b,6+2*b,r)
    rect(c,dx+4-b,dy+2-b,6+2*b,5+2*b,r)
   }
  }
 }else{
  for(let j=0;j<3;j++){
   const a=t*3.7+j*2.094
   arc(44,a,a+1.94,15,'#2072e4');arc(47,a,a+1.94,9,col);arc(51,a,a+1.65,3,cream)
   for(let k=0;k<12;k++){
    const b=a+k*.121,r=46-k*1.88
    rect(c,Math.cos(b)*r-4,Math.sin(b)*r-4,9,9,k<6?cream:col)
   }
  }
  arc(34,0,6.29,2,cream)
 }
 for(let i=0;i<9+s.tier*3;i++){
   const a=i*2.4+t*2,r=57+13*Math.cos(i*3+t*5)
   diamond(c,Math.cos(a)*r,Math.sin(a)*r,3+i%5,i%2?cream:col)
 }
 c.restore()
}
function fireworks(c,x,y,width,age,id,still){
 const hue=id?'#7bfeff':'#ff87b7'
 c.save();c.translate(x,y)
 if(!still)for(let j=0;j<5;j++){
   const f=(age-j*.18)/1.18
   if(f<0||f>=1)continue
   c.globalAlpha=Math.min(1,(1-f)*3)
   const cx=[0,-.34,.34,-.19,.19][j]*width,cy=j%2?17:-12
   for(let i=0;i<18;i++){
     const a=i*2*Math.PI/18+j,r=(1-(1-f)**3)*(i%2?55:84)
     const dx=Math.cos(a)*r,dy=Math.sin(a)*r
     const col=[cream,sun,hue][i%3]
     for(let k=0;k<3;k++)rect(c,cx+dx*(1-k*.08),cy+dy*(1-k*.08)+f*f*68,4-k,6-k,col)
     if(i%2===0)diamond(c,cx+dx,cy+dy+f*f*68,6*(1-f),cream)
   }
 }
 c.restore()
}
// A mirrored, horned dragon. Its two orbiting seals fall away on manual counters.
function dragon(c,x,y,size,t,rage=false,flash=false,armor=0){
 const colors={k:'#1a1332',d:'#6c2041',r:rage?'#ce2459':'#c13938',a:rage?'#ff4e42':'#ff7c29',y:'#ffd758',w:cream,b:'#77fff3'}
 const rows=[
  '...kk.............','...kyk..........kk','..kkyk.........kyk','..kayykk......kyak',
  '...kaayykk...kyyak','k...kraayykkkyaryk','kyk.kdrraayaaaryyk','kawk.kddrrraarryya',
  '.kawkkkrddrrraayyw','..kayakkkdrrrraayy','.kkrayyyakkkrrraaa','..kdrraayyyakkrrar',
  'kk.kddrrrawyyaakkr','kykkkddarrrkkkkkka','.kayykarrrkwwbkykk','..krrayyarkkwbkkar',
  '...kdrraayrkkkkrrr','..kkdddrraayaarraa','.kyyyakkdrrryyayyy','..krrdaakddrrrawww',
  '...kddkwwkkdrayakk','....kkkwwakdayyyrr','.......kwkkddrrraa','........k..kkddddd',
  '.............kkkkk']
 c.save();c.translate(x,y+Math.sin(t*3)*size*.04);c.scale(size/36,size/36)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  for(let i=0;i<25;i++){
    const a=-9+i*1.03,b=6+Math.sin(i*.24+t*4)*3-i*.14
    rect(c,a,b,3,2,colors.d);rect(c,a,b,2,1,colors.y)
  }
  for(let j=0;j<rows.length;j++)for(let i=0;i<18;i++){
   const m=rows[j][i]
   if(m!=='.')rect(c,i-18,j-13,1.05,1.05,flash&&m!=='k'?cream:colors[m])
  }
  for(let j=0;j<23;j++){
    const a=-5-j,b=7+4*Math.sin(j*.21+t*4)
    rect(c,a,b,2,2,colors.d);rect(c,a,b,1.8,1.1,colors.y)
  }
  c.restore()
 }
 for(let i=0;i<armor;i++){
  const a=t*2+i*Math.PI,px=Math.cos(a)*25,py=Math.sin(a)*11
  diamond(c,px,py,5,ink);diamond(c,px,py,3.9,'#65f6ff');diamond(c,px,py,2,cream)
 }
 c.restore()
}
function shrine(c,w,h,t,rage){
 const band=c.createLinearGradient(0,0,0,h)
 ;(rage?['#251038','#97224b','#fa6155','#ffbd5b']:['#171a4a','#613e87','#f48170','#ffda7c']).forEach((color,i)=>band.addColorStop(i/3,color))
 rect(c,0,0,w,h,band)
 const x=w*.5,y=h*.49,r=Math.min(w*.24,h*.25)
 for(let j=4;j>=0;j--){
  c.beginPath();c.arc(x,y,r*(1+j*.13),0,Math.PI*2)
  c.fillStyle=j?'#ffb44a21':'#ffe69b';c.fill()
 }
 for(let j=0;j<13;j++){
  const d=j/14,span=r*Math.sqrt(1-d*d)
  rect(c,x-span,y+d*r,2*span,1+d*4,'#ff996a')
 }
 for(let i=0;i<16;i++){
  const a=((i*173.3-t*(4+i%4))%(w+180)+w+180)%(w+180)-100,b=h*(.26+i*.381%.44)
  rect(c,a,b,40+i*3,3,'#ffbb9759');rect(c,a+33,b-4,32,5,'#fff1a64d')
 }
 for(let layer=0;layer<3;layer++){
  const stride=Math.max(5,Math.ceil(w/112)),d=t*(7+layer*9)
  for(let j=0;j<w/stride+1;j++){
    const z=j+Math.floor(d/stride),p=z*.14+layer*3
    const top=h*(.67+layer*.096+.057*Math.cos(p)+.029*Math.sin(p*3.1)+.014*Math.sin(p*9))
    rect(c,j*stride-d%stride,top,stride+1,h-top,['#954571','#562e5a','#271c44'][layer])
  }
 }
 for(let i=0;i<Math.ceil((w+160)/222);i++){
  const dx=((i*222-t*36)%(w+160)+w+160)%(w+160)-80,dy=h*(.66+i%2*.18)
  c.save();c.translate(dx,dy);c.scale(.8+i%2*.45,.8+i%2*.45)
  rect(c,-19,44,38,h,'#251837');rect(c,-4,-48,8,110,'#321738')
  for(let j=0;j<3;j++){
   const dy=-28+j*27
   rect(c,-14-j*4,dy,28+j*8,29,'#3a1b42')
   for(let k=-1;k<2;k++)rect(c,k*8-2,dy+9,4,10,'#ff8d50')
   for(let k=-10-j*3;k<=10+j*3;k++){
     const offset=dy+Math.min(1,-((Math.abs(k)-6)**2)/4)
     rect(c,k*3,offset,4,8,'#241733');rect(c,k*3,offset,4,2,'#ef8155')
   }
  }
  c.restore()
 }
 for(let i=0;i<36;i++){
  const dx=(i*83+t*34)%w,dy=h-(i*137+t*(30+i%6*12))%h
  diamond(c,dx,dy,1+i%4,i%2?'#ffeeb0':'#ff9960')
 }
}
function rune(c,x,y,j,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale)
 if(j===0){
  for(let i=0;i<17;i++){
   const a=2-i*.86+(i>=8?7:0),w=i<8?8+i*.55:14-(i-7)*1.42
   rect(c,a-w/2-2,-18+i*2,Math.max(1,w)+4,5,ink)
  }
  for(let i=0;i<17;i++){
   const a=2-i*.86+(i>=8?7:0),w=i<8?8+i*.55:14-(i-7)*1.42
   rect(c,a-w/2,-16+i*2,Math.max(1,w),2.4,i<8?cream:'#ffeb53')
  }
 }else if(j===1){
  pixel(c,'star',-15,-15,2);diamond(c,13,-12,6,cream)
 }else{
  pixel(c,'shield',-13,-14,2)
  rect(c,-6,-2,12,4,cream);rect(c,-2,-6,4,12,cream)
 }
 c.restore()
}
function mantle(c,id,phase,slide){
 const fire=id===7
 for(let k=0;k<3;k++)for(let j=0;j<14-k*2;j++){
   const x=-4-j*2,y=(slide?-11:-27)+k*5+Math.sin(j*.4-phase*.47+k)*3-(fire?j*.55:j*-.38)
   rect(c,x,y-1,3,7,ink)
   rect(c,x,y,3,5,(fire?['#fff0a1','#ff9740','#f13850']:['#c1fffa','#68c8ff','#a477ff'])[k])
   if((j+k)%6===0)diamond(c,x,y,2,cream)
 }
 if(fire&&!slide)for(const d of [-1,1])for(let j=0;j<6;j++){
   rect(c,d*(5+j)-1,-39-j*2,5,5,ink);rect(c,d*(5+j),-38-j*2,3,3,j<4?sun:cream)
 }
}
// Four miniature floating dioramas. The coastline is stepped on a two-pixel grid.
function archipelago(c,t){
 const sea=c.createLinearGradient(0,-183,0,112)
 ;['#459cef','#32c4e1','#6ee3df'].forEach((color,i)=>sea.addColorStop(i/2,color))
 rect(c,-171,-184,342,303,sea)
 for(let j=0;j<106;j++){
   const x=-165+(j*173.6+t*(j%4+1)*2)%303,y=-178+j*71%291
   rect(c,x,y,5+j%23,2,j%3?'#c1fffa70':'#3e91d36b')
   if(j%9===0)diamond(c,x+12,y-3,3+Math.sin(j+t*3),cream)
 }
 for(let j=0;j<6;j++){
   const x=-161+j*61+4*Math.sin(t+j),y=-158+j*103%249
   rect(c,x,y,28,5,'#fffdec9a');rect(c,x+6,y-5,15,5,'#ffffff98')
 }
}
function island(c,x,y,i,t,selected,locked){
 const edge=['#ffd389','#fa9eb5','#9a86fa','#6bd4ee'][i],land=['#adf282','#ffd8c0','#6265bf','#f2faff'][i]
 c.save();c.translate(x,y)
 function oval(w,h,dy,col){
   for(let j=-h;j<=h;j+=2){
     const z=2*Math.round(w*Math.sqrt(Math.max(0,1-(j/h)**2))/2)
     rect(c,-z,dy+j,z*2,2.3,col)
   }
 }
 oval(70,25,13,'#2384bd97');oval(68,23,9,selected?cream:'#9bfff4')
 oval(62,22,6,ink);oval(60,20,6,'#965886');oval(61,21,0,ink)
 oval(59,20,0,edge);oval(55,17,-3,land)
 for(let j=0;j<8;j++)rect(c,-41+j*11,17-Math.abs(j-4)*2,6,3,edge)
 function tree(a,b,pink){
   rect(c,a-3,b-22,6,23,ink);rect(c,a-1,b-19,2,19,'#ae6349')
   if(pink){
     for(let j=0;j<5;j++){
      const x=a+[-15,-7,6,-4,3][j],y=b-22-[0,10,3,15,5][j]
      rect(c,x-2,y-2,17,14,'#742d65');rect(c,x,y,13,10,j%2?'#ffb4c6':'#ff749a')
      rect(c,x+1,y,8,3,'#ffe4e8')
     }
   }else for(let j=0;j<4;j++){
     const w=12-j*2
     rect(c,a-w,b-14-j*5,w*2,7,ink);rect(c,a-w+2,b-14-j*5,w*2-4,5,'#2eb88c')
     if(i===3)rect(c,a-w+1,b-15-j*5,w*2-2,3,cream)
   }
 }
 if(i===0){
   tree(-30,0,false);tree(35,3,false)
   for(let j=0;j<7;j++){
    const w=13-Math.floor(j/2)
    rect(c,-w,-j*6-6,2*w,8,ink);rect(c,2-w,-j*6-5,w*2-4,7,j%3===1?'#ff5348':cream)
   }
   rect(c,-15,-44,30,5,ink);rect(c,-10,-57,20,14,ink);rect(c,-7,-54,14,9,'#ffdc36')
   for(let j=0;j<5;j++)rect(c,-13+j*2,-59-2*j,26-4*j,3,j===0?ink:'#f34854')
   rect(c,-4,-8,8,10,ink);diamond(c,7,-50,4+2*Math.sin(t*3),cream)
 }else if(i===1){
   tree(-29,0,true);tree(25,-4,true)
   for(const side of [-1,1]){rect(c,side*11-3,-35,7,39,ink);rect(c,side*11-1,-35,3,38,'#e84f48')}
   rect(c,-21,-38,42,7,ink);rect(c,-19,-36,38,3,'#ff5435');rect(c,-16,-28,32,4,'#862442')
   rect(c,-4,-29,8,7,sun)
   for(let j=0;j<8;j++)rect(c,-41+j*12,-45+((t*13+j*17)%49),4,3,'#fff0ef')
 }else if(i===2){
   for(let j=0;j<5;j++){
    const h=[23,38,52,30,18][j],x=j*16-40
    rect(c,x,-h,17,h+5,ink);rect(c,x+2,-h+2,13,h,'#484095')
    for(let k=0;k<h/7-1;k++)rect(c,x+4,-h+5+k*7,8,3,(k+j)%3?'#54ecfb':'#ff86d8')
   }
   rect(c,-2,-62,4,11,ink);diamond(c,0,-62,5,'#fff88b')
   rect(c,-31,0,65,4,'#abddff')
 }else{
   for(let j=0;j<15;j++){
    const w=36-j*2
    rect(c,-w,-4*j-5,2*w,6,ink)
    rect(c,2-w,-4*j-4,w-2,5,j<8?'#83bcef':cream)
    rect(c,0,-4*j-4,w-2,5,j<8?'#6879cd':'#c3eeff')
   }
   tree(-33,4,false);tree(34,0,false)
   rect(c,-1,-68,3,15,ink);rect(c,2,-68,13,8,'#ff5275')
 }
 if(locked){
   panel(c,-12,-23,24,23,'#292552',6,2,1)
   rect(c,-6,-29,12,9,ink);rect(c,-4,-27,8,7,cream);rect(c,-2,-25,4,6,ink)
   rect(c,-2,-16,4,8,'#ffe58e')
 }else if(selected){
   const dy=-75+2*Math.sin(t*5)
   for(let j=0;j<4;j++)rect(c,-8+j*2,dy+j*2,16-j*4,3,'#fff242')
 }
 c.restore()
}
function relic(c,id,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 if(id===0){
   for(const [r,col] of [[16,ink],[13,sun],[10,'#fcf2c5']]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=col;c.fill()
   }
   for(let j=-5;j<6;j++)rect(c,j-2,-2*j-1,5,3,j<0?'#389cca':'#f34157')
 }else if(id===1){
   rect(c,-3,-15,6,30,ink)
   for(let j=0;j<6;j++){const w=7+j;rect(c,-w-2,-10+j*3,2*w+4,6,ink);rect(c,-w,-9+j*3,2*w,4,'#ff8aac')}
   rect(c,-13,7,26,4,sun);rect(c,-6,-5,3,8,cream)
 }else if(id===2){
   for(let j=-1;j<=1;j++){rect(c,j*8-2,-16,4,32,ink);rect(c,-16,j*8-2,32,4,ink)}
   rect(c,-12,-12,24,24,'#635ac5');rect(c,-8,-8,16,16,'#61eaf6');diamond(c,0,0,7,cream)
 }else if(id===3)pixel(c,'shield',-13,-14,2)
 else if(id===4)for(let j=0;j<10;j++){
   const w=j>6?10-j:5
   rect(c,j*2-15,7-j*2,3*w,6,ink);rect(c,j*2-14,8-j*2,3*w-2,4,j%2?'#fff6bd':sun)
 }else{
   for(let j=-5;j<=5;j++){
     const w=Math.abs(j)*2+2
     rect(c,-w,-1+j*2,2*w,3,ink);rect(c,-w+2,j*2,2*w-4,2,j>2?sun:'#d7acfe')
   }
   for(const j of [-1,1])rect(c,-13,j*12-2,26,5,'#693f8e')
 }
 c.restore()
}
// Star whales have a luminous belly, a split tail, orbiting seals and a constellation crown.
function whale(c,x,y,size,t,type=0,rage=false,flash=false,armor=0){
 const hue=['#64ffde','#ff9962','#d1a3ff'][type],body=rage?'#cd4166':'#4652c8'
 c.save();c.translate(x,y+Math.sin(t*2.5)*size*.035);c.scale(size/54,size/54)
 const draw=(a,b,w,h,col)=>rect(c,a,b,w,h,flash?cream:col)
 for(let i=0;i<2;i++){
   const lift=Math.round(Math.sin(t*4)*2)
   const xx=26+i*3,yy=-3+lift
   draw(xx,yy-12+i*12,6,13,ink);draw(xx+2,yy-10+i*12,3,9,hue)
   draw(xx+4,yy-14+i*15,5,6,ink);draw(xx+5,yy-13+i*15,3,4,hue)
 }
 for(let i=0;i<25;i++){
   const xx=i*2-24,r=Math.sqrt(Math.max(0,1-((i-9)/10)**2))
   const up=i<18?-Math.round(14*r):-7+Math.floor((i-17)/2)
   const bot=i<18?Math.round(12*r):6-Math.floor((i-17)/2)
   draw(xx,up-1,3,bot-up+3,ink);draw(xx,up+1,2,bot-up,body)
   draw(xx,up+1,2,2,i%5===2?cream:hue)
   if(i<20)draw(xx,Math.max(2,bot*.5),2,Math.max(1,bot*.5),i%3?'#b7f6ff':cream)
 }
 draw(-25,-4,3,10,ink);draw(-23,1,8,2,ink)
 draw(-17,-5,6,6,ink);draw(-16,-4,2,2,cream);draw(-13,-2,1,2,sun)
 draw(-19,2,5,2,'#ff829b')
 for(let j=0;j<5;j++){
   const yy=3+j*2+Math.round(Math.sin(4*t)*j*.6)
   draw(-4+j*2,yy,11-j,4,ink);draw(-3+j*2,yy+1,9-j,2,j<3?body:hue)
 }
 for(let j=0;j<3;j++)diamond(c,-5+j*6,-6+j,2.4-j*.35,cream)
 for(let i=0;i<3;i++){
   const a=-13+i*5,b=i===1?-22:-20
   draw(a-1,b,5,-12-b,ink);draw(a,b+1,3,-14-b,sun)
   diamond(c,a+1,b,2.5,cream)
 }
 draw(-13,-16,13,3,sun)
 for(let j=0;j<armor;j++){
   const a=t*2+j*2*Math.PI/armor
   const xx=33*Math.cos(a),yy=19*Math.sin(a)
   diamond(c,xx,yy,6,ink);diamond(c,xx,yy,4,hue);diamond(c,xx,yy,2,cream)
 }
 c.restore()
}
function deepSky(c,w,h,t,type){
 const g=c.createLinearGradient(0,0,0,h),hue=['#43eeca','#ff935e','#9a86ff','#79ddff'][type]
 g.addColorStop(0,'#121439');g.addColorStop(.55,['#1c5572','#713061','#3b317e','#0a4777'][type]);g.addColorStop(1,hue)
 rect(c,0,0,w,h,g)
 for(let j=0;j<74;j++){
   const x=(w+(j*131.31)%w-(t*(4+j%9))%w)%w,y=h*(.028+(j*.618%1)*.8)
   if(j%8)rect(c,x,y,2,2,j%3?'#ffffff84':hue)
   else diamond(c,x,y,3+Math.sin(t*2+j)*1.5,cream)
 }
 const xx=w*.56,yy=h*.48,R=Math.min(w*.23,h*.19)
 for(let j=0;j<4;j++){
   c.beginPath();c.arc(xx,yy,R*(1.08-.055*j),0,Math.PI*2)
   c.fillStyle=[hue+'28',hue+'67',cream,'#282254'][j];c.fill()
 }
 for(let j=0;j<95;j++){
   const a=j*.065+t*.13,rad=R*(1.45+.18*(j%3))
   rect(c,xx+rad*Math.cos(a),yy+rad*Math.sin(a)*.25-Math.cos(a)*R*.38,5,2,j%3?hue:cream)
 }
 for(let layer=0;layer<2;layer++)for(let j=0;j<14;j++){
   const x=(w+100+(j*127.3)%(w+100)-(t*(14+layer*21))%(w+100))%(w+100)-50
   const height=h*(.04+.17*(j*7%13)/13)*(layer?1:1.6),col=layer?'#202254':'#49438680'
   rect(c,x-29,h-height+10,58,height,col);rect(c,x-20,h-height,40,height,col)
   rect(c,x-9,h-height-12,18,13,col);rect(c,x-7,h-height-10,4,10,hue)
 }
}
function shard(c,x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let j=-6;j<=6;j++){
  const w=9-Math.abs(j)
  rect(c,-w,j*2,w*2,2.2,ink)
  if(Math.abs(j)<6){
   rect(c,2-w,j*2,w-2,2.2,j<0?cream:'#ffcf47')
   rect(c,0,j*2,w-2,2.2,j<0?'#ffbc39':'#ff6e60')
  }
 }
 diamond(c,1,-2,4,cream);c.restore()
}
function atoll(c,x,y,i,t,locked=false){
 c.save();c.translate(x,y+Math.round(2*Math.sin(t*2+i)))
 const hue=['#74fff4','#ff98cf','#fcc66f'][i]
 for(let j=0;j<8;j++){
   const w=47-4*j
   rect(c,-w,j*4,w*2,6,ink);rect(c,-w+2,j*4,w*2-4,4,j<2?hue:j%3?'#494586':'#665db0')
 }
 for(let j=-3;j<=3;j++){
   const w=45-Math.abs(j)*5
   rect(c,-w,j*3,w*2,4,j===3?hue:'#7978bd')
 }
 if(i===0){
   for(const [xx,h] of [[-29,21],[-15,32],[16,45],[29,21]]){
     for(let j=0;j<h;j+=3){
       const w=Math.min(8,2+j/2)
       rect(c,xx-w,-h+j,2*w,4,'#144378');rect(c,xx-w+2,-h+j,w-1,4,hue)
       if(w>=6)rect(c,xx+1,-h+j,4,4,'#478fff')
     }
   }
   for(let j=0;j<3;j++)rect(c,-21+j*4,j*4-1,32-5*j,3,j%2?hue:cream)
 }else if(i===1){
   for(const sign of [-1,1]){
     rect(c,sign*19-3,-27,7,30,'#ff855f')
     for(let j=0;j<5;j++){
       const dx=sign*(27+(j%3)*4),dy=-9-j*5
       rect(c,dx-7,dy,15,8,j%2?hue:'#ee6a92');rect(c,dx-5,dy-2,7,3,cream)
     }
   }
   for(let j=0;j<3;j++){
     rect(c,-27,-30+j*4,54,4,[ink,'#ffb784','#dc4a61'][j])
     rect(c,-8+j*2,-38+j*4,16-j*4,5,sun)
   }
   rect(c,-23,-17,46,4,'#ff7a6d')
 }else{
   for(let j=-1;j<=1;j++){
     const h=42-Math.abs(j)*15,xx=j*20
     rect(c,xx-9,-h,18,h+2,'#363573');rect(c,xx-7,-h,6,h+2,'#ab8bf1')
     for(let m=0;m<6;m++)rect(c,xx-m*2,-h-10+2*m,4*m+1,3,hue)
     rect(c,xx-2,-h+6,5,7,'#ffdc7b')
   }
   diamond(c,0,-56,6,cream)
 }
 if(locked){
   rect(c,-12,-19,24,21,ink);rect(c,-7,-27,14,9,ink);rect(c,-4,-23,8,4,hue);rect(c,-2,-14,4,10,cream)
 }else diamond(c,0,-11,7,cream)
 c.restore()
}
// Small silhouettes stay readable on the track. Wings and tails move independently.
sprites.bun=[
 '....kkk...kkk....','...kwwwk.kwwwk...','...kwppk.kppwk...','...kwppk.kppwk...',
 '...kbwwkkkwwbk...','..kkbwwwwwwwbkk..','.kbwwwwwwwwwwwbk.','.kwwwwwwwwwwwwwk.',
 '.kwwwkkwwwkkwwwk.','.kwwwkkwwwkkwwwk.','.kbppwwwkwwwppbk.','..kbwwwwwwwwwbk..',
 '...kkbbbbbbbkk...','....kyyyyyyyk....','....kbwkYkwbk....','.....kk...kk.....']
sprites.fox=[
 '..kk.........kk..','..kykk.....kkyk..','..kroykkkkkyork..','..kroyyyyyyyork..',
 '..koyyyywyyyyok..','.koyyyywwwyyyyok.','.kyyyyyywyyyyyyk.','koyyykkyyykkyyyok',
 'kwwyykkyyykkyywwk','.kwwwyywkwwwwwwk.','..kwwwwwwwwwwwk..','...kkooyyyyokk...',
 '....kbbyYybbk....','....kokwwwkok....','.....kk...kk.....']
sprites.ray=[
 '..........kkk..........','.........kbbbk.........','.......kkbwwbbkk.......',
 'k.....kbbbwwbbbbk.....k','kk..kkbbybwwbybbbkk..kk','kbkkbbbbbbwwbbbbbbbkkbk',
 'kbbbccbbwwwwwwwbbccbbbk','.kbbcbwwkkwwwkkwwbcbbk.','..kbbbwwkkwwwkkwwbbbk..',
 '...kcbwppwwwkwppwbck...','....kkcwwwwwwwwwckk....','......kkccccccckk......',
 '........kkkbkkk........','...........kbk.........','............kkk........']
const companionColors=[
 {...palette,b:'#64d9c3',p:'#ff9eb9',Y:'#ff9735'},
 {...palette,b:'#52d5ec',y:'#ffb442',o:'#f47734',r:'#bb4141',Y:cream},
 {...palette,b:'#78d9ff',p:'#ff9cbd',c:'#7971e8',y:'#fff192'}
]
function pet(c,x,y,z,i,l,t,flash=0){
 const wave=Math.sin(6*t+i),pal=companionColors[i],col=[pal.b,pal.y,pal.b][i]
 c.save();c.translate(x,y+wave*z);c.scale(z,z)
 if(flash>0){
  c.globalAlpha=Math.min(1,flash*2)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4+t,r=11+8*(1-flash)
   diamond(c,r*Math.cos(a),r*Math.sin(a),1.6,j%2?col:cream)
  }
  c.globalAlpha=1
 }
 if(i===0)for(const dir of [-1,1]){
  c.save();c.scale(dir,1);c.translate(6,3);c.rotate(.3*wave)
  rect(c,0,-2,5,4,ink);rect(c,4,-4,3,4,ink);rect(c,0,-1,5,2,cream);rect(c,4,-3,2,3,cream);c.restore()
 }
 if(i===1){
  c.save();c.translate(-5,5);c.rotate(.18*wave)
  for(const [a,b,w,h,color] of [[-6,-4,7,5,ink],[-9,-8,6,7,ink],[-10,-10,4,5,ink],[-8,-7,4,5,pal.y],[-5,-3,6,3,pal.o],[-9,-9,2,4,cream]])rect(c,a,b,w,h,color)
  c.restore()
 }
 pixel(c,['bun','fox','ray'][i],i===2?-11.5:-8.5,-8,1,pal)
 if(l>=2)diamond(c,0,-2.8,1.7,'#ffe15c')
 if(l===3){
  rect(c,-4,-11,8,1,'#ffad40');rect(c,-3,-12,6,1,'#fffec5');diamond(c,0,-12,1.8,'#ffe374')
 }
 c.restore()
}
function regalia(c,x,y,z,color,n,t){
 c.save();c.translate(x,y);c.scale(z,z)
 for(let j=0;j<10;j++){
  const f=(j/10+t*.77)%1
  diamond(c,-8-f*55,Math.sin(t*4+j*2.5)*(5+f*11),4-2*f,j%3?color:cream)
 }
 if(n>=2){
  for(let j=0;j<3;j++){
   c.save();c.translate(-7,1);c.rotate(.86-.38*j+.13*Math.sin(t*7));const w=27-4*j
   rect(c,-w,-4,w,7,ink);rect(c,-w-3,-5,7,6,ink);rect(c,-w-1,-3,w+1,4,color);rect(c,-w,-3,w-3,1.7,cream);c.restore()
  }
 }
 if(n===3)for(let j=0;j<15;j++){
  const a=t*2+j*Math.PI*2/15
  diamond(c,15*Math.cos(a),-36+4*Math.sin(a),j%5?2:4,j%5?color:sun)
 }
 c.restore()
}
// Faceted wing plates and jointed pincers share a silhouette across the three mutations.
function mutant(c,x,y,w,t,b,flash=false){
 const i=b.type,col=flash?cream:['#6affa7','#ff774d','#c897ff'][i],shine=['#d4fff0','#ffdf78','#aff5ff'][i]
 c.save();c.translate(x,y);c.scale(w/48,w/48)
 const beat=Math.sin(t*(b.phase===2?10:6))
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  c.save();c.translate(6,-2);c.rotate(.21*beat-.18)
  for(let j=0;j<3;j++){
   const l=[13,19,16][i]-j*2
   const h=-10+j*6
   rect(c,1,h+3,l,6,ink);rect(c,l-6,h,8,7,ink)
   rect(c,2,h+4,l-1,3,col);rect(c,l-5,h+1,6,4,shine)
   rect(c,6,h+5,4,2,'#665b9f')
  }
  c.restore()
  if(i===0){
   c.save();c.translate(9,5);c.rotate(.3*beat)
   rect(c,0,-1,11,5,ink);rect(c,7,-8,5,12,ink);rect(c,5,-9,6,5,ink)
   rect(c,1,0,9,2,col);rect(c,8,-6,2,7,shine);c.restore()
  }
  for(let j=0;j<4;j++)rect(c,4+j*2,-8-j*2,4,4,ink)
  diamond(c,12,-15,3.5,shine)
  c.restore()
 }
 for(const [dy,r,h,color] of [[-10,7,21,ink],[-7,11,14,ink],[-8,6,15,col],[-6,9,10,col],[-4,8,7,ink],[4,5,5,ink],[5,4,2,shine],[9,3,4,ink],[10,2,3,col]])rect(c,-r,dy,r*2,h,color)
 if(i===2)for(let j=0;j<4;j++)rect(c,-3+j,13+j*1.5,6-2*j,2,shine)
 for(const d of [-1,1]){
  rect(c,d*5-2,-2,4,3,b.phase===2?'#ff4868':shine)
  if(b.armor)for(let k=0;k<b.armor;k++)rect(c,12*d-2,1-k*4,4,3,'#96dbff')
 }
 diamond(c,0,-7,3.5,cream)
 c.restore()
}
function artifact(c,x,y,z,id,t){
 const col=['#7afad8','#ff9658','#a999ff'][id]
 c.save();c.translate(x,y);c.scale(z,z)
 for(let j=0;j<8;j++)diamond(c,17*Math.cos(t+j*.785),16*Math.sin(t+j*.785),1.4,j%2?col:cream)
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  for(let j=0;j<4;j++){
   const dx=1+j*2,dy=id===0?-9+j:id===1?-4-j*2:-3-j*2,h=id===0?21-j*2:id===1?14-j:12-j
   rect(c,dx-2,dy-2,6,h,ink);rect(c,dx-1,dy-1,4,h-2,col)
   rect(c,dx,dy,2,4,cream)
  }
  c.restore()
 }
 rect(c,-4,-3,8,9,ink);diamond(c,0,1,5,'#ffc13b');diamond(c,0,0,2.6,cream)
 c.restore()
}
function fusion(c,x,y,u,s,still){
 const i=s.pet,age=s.duration-s.active,t=still?.55:age,col=['#65ffcb','#ffb74c','#b9a1ff'][i]
 const a=Math.min(1,t*3),fade=Math.min(1,s.active*3),radius=25+18*a
 c.save();c.translate(x,y);c.scale(u,u);c.globalAlpha=fade
 // Keep the approaching obstacle lane clear. The companion dives in from behind.
 if(t<.9){
  const r=10+75*(1-(1-t/.9)**3)
  c.globalAlpha=.76*(1-t/.9)*fade
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=7-5*t;c.strokeStyle=col;c.stroke()
  for(let k=0;k<12;k++)diamond(c,r*Math.cos(k*.524),r*Math.sin(k*.524),5,cream)
 }
 c.globalAlpha=fade
 if(i===0){
  for(let j=0;j<6;j++){
   const angle=t*2+j*Math.PI/3
   c.save();c.rotate(angle);rect(c,radius-4,-11,6,22,'#239f9c');rect(c,radius-2,-10,4,20,col)
   rect(c,radius+1,-8,2,16,cream);diamond(c,radius,-15,4,cream);c.restore()
  }
 }else if(i===1){
  for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(25,12-k*11)
   for(let j=1;j<=12;j++)c.lineTo(25-j*10,10-11*k+Math.sin(j*6.85+Math.floor(21*t)+k)*13+(j%2)*9)
   c.lineWidth=6;c.strokeStyle='#ff712c';c.stroke();c.lineWidth=2.5;c.strokeStyle='#fff9bb';c.stroke()
  }
 }else{
  for(let k=0;k<26;k++){
   const v=t*4+k*.71,r=radius*(.6+(k%5)*.17)
   diamond(c,Math.cos(v)*r,Math.sin(v)*r*.53-12*Math.cos(v),k%5?2:5,k%3?col:cream)
  }
 }
 const f=Math.min(1,t*1.12),bloom=Math.sin(f*Math.PI)
 const dx=-22+10*f+15*bloom,dy=-48-34*bloom-7*Math.sin(t*5)
 if(!still&&f<1){
  for(let j=0;j<12;j++){
   const a=t*3+j*.524,r=19+16*bloom
   diamond(c,dx+r*Math.cos(a),dy+r*Math.sin(a),2+1.5*bloom,j%3?col:cream)
  }
 }
 pet(c,dx,dy,1.5+bloom*2.05,i,s.bond,t,1-f)
 c.restore()
}
// A snow post, flowering tree, windmill or sunset lighthouse identifies the active map.
function waypoint(c,x,y,u,i,t,col){
 c.save();c.translate(x,y);c.scale(u,u)
 for(let j=0;j<5;j++)rect(c,-26+j*4,j*3,52-j*8,4,['#f6ffe3',col,'#6461a8','#423a76','#282654'][j])
 if(i===0){
  rect(c,-5,-20,9,21,ink);panel(c,-15,-30,29,18,'#ff7265',3,2,1)
  rect(c,-11,-25,15,4,ink);rect(c,-14,-32,26,4,cream);rect(c,7,-40,3,17,ink);rect(c,10,-40,8,6,'#ffcd55')
 }else if(i===1){
  rect(c,-4,-29,8,30,'#8e482e')
  for(let j=0;j<5;j++)panel(c,-20+j*6,-25-(j%3)*6,16,14,col,4,1,1)
 }else if(i===2){
  rect(c,-4,-24,8,25,cream)
  c.save();c.translate(0,-24);c.rotate(t)
  for(let j=0;j<4;j++){c.rotate(Math.PI/2);rect(c,2,-3,17,6,col);rect(c,7,-3,12,2,cream)}
  c.restore();diamond(c,0,-24,4,sun)
 }else{
  rect(c,-7,-26,14,27,cream);rect(c,-7,-18,14,7,'#ff6860')
  rect(c,-9,-39,18,14,ink);rect(c,-5,-36,10,7,col);diamond(c,0,-32,7,cream)
 }
 c.restore()
}
// Each evolved silhouette reads at track scale as well as in the observatory.
function spirit(c,x,y,z,i,t,progress=1,resonance=false){
 const color=['#77ffcf','#ffb43b','#99ccff'][i],edge=['#1598ab','#de445b','#894cf2'][i]
 const f=Math.min(1,progress),a=Math.sin(t*5+i)
 c.save();c.translate(x,y);c.scale(z,z)
 if(f<1){
   c.save();c.globalAlpha=1-f
   for(let j=0;j<18;j++){
    const angle=j*2.399+t,r=(8+j%5*3)*f+5
    diamond(c,r*Math.cos(angle),r*Math.sin(angle),1+j%3,j%2?color:cream)
   }
   c.restore()
 }
 c.save();c.scale(f,f)
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  for(let j=0;j<3;j++){
   c.save()
   c.translate(5,j*2-1)
   c.rotate((i===0?-.74:i===1?-.92:-.22)+.41*j+.15*a)
   const n=12-j+(i===2?3:0)
   rect(c,0,-2,n,5,ink);rect(c,n-1,-4,3,5,ink)
   rect(c,0,-1,n,3,edge);rect(c,n-2,-3,3,4,color)
   rect(c,1,-1,n-2,2,color);rect(c,n-4,-1,3,1,cream)
   if(i===1){rect(c,8,-4,4,3,edge);rect(c,10,-5,4,2,cream)}
   if(i===2)diamond(c,n+2,-3,1.7,cream)
   c.restore()
  }
  c.restore()
 }
 if(resonance){
  for(let j=0;j<16;j++){
   const a=t*1.7+j*Math.PI/8
   diamond(c,Math.cos(a)*20,Math.sin(a)*14,j%4?.6:1.7,j%4?color:sun)
  }
 }
 c.restore()
 pet(c,0,0,1+.23*Math.sin(f*Math.PI),i,3,t)
 if(i===0){rect(c,-6,-14,12,1,sun);rect(c,-4,-15,8,1,cream)}
 if(i===1)for(const sign of [-1,1]){rect(c,sign*6-1,-13,3,5,sun);rect(c,sign*7-1,-15,2,4,cream)}
 if(i===2)for(let j=0;j<5;j++)diamond(c,(j-2)*3,-11-Math.sin(j*.785)*4,1.7,j%2?color:sun)
 diamond(c,0,-13+a,2.1,cream);c.restore()
}
// Moving feather plates fold out from the eclipse as the constellation changes.
function phoenix(c,x,y,size,t,b,flash=false,age=2){
 const n=b.phase-1,col=['#ff94ae','#84edff','#ffcc51'][n],shade=['#b33d80','#5267d9','#eb453f'][n]
 const fan=Math.sin(4*t)*.14,shift=Math.max(0,1-age/1.08)
 c.save();c.translate(x,y);c.scale(size/68,size/68)
 if(shift>0){
   c.save();c.globalAlpha=shift
   for(let j=0;j<26;j++){
    const a=j*2.4+t,r=19+(1-shift)*(41+j%5*7)
    diamond(c,r*Math.cos(a),r*.78*Math.sin(a),j%3+2,j%2?col:cream)
   }
   c.restore()
 }
 for(const [r,color] of [[29,shade],[26,col],[23,'#211439']]){
  c.beginPath();c.arc(0,-2,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 for(let j=0;j<12;j++){
   const a=t*.67+j*Math.PI/6
   diamond(c,30*Math.cos(a),-2+30*Math.sin(a),j%3?1.6:3.4,cream)
 }
 for(const dir of [-1,1]){
  c.save();c.scale(dir,1)
  for(let j=0;j<4+n;j++){
   c.save();c.translate(9,8-j*2)
   c.rotate(.89-j*(.45-.017*n)+fan-shift*.55)
   const len=19+j*3+n*2
   rect(c,0,-5,len,11,ink);rect(c,len-2,-8,6,10,ink)
   rect(c,1,-3,len-1,7,shade);rect(c,5,-3,len-5,4,col)
   rect(c,len-4,-6,6,7,col);rect(c,len,-8,3,5,flash?col:cream)
   rect(c,len-10,-3,8,2,cream);c.restore()
  }
  for(let j=0;j<4;j++){
   rect(c,2*j,-13-j*3,5,13,ink);rect(c,2*j+1,-12-j*3,3,9,col)
  }
  rect(c,0,-9,15,18,ink);rect(c,0,-6,13,12,flash?cream:shade)
  rect(c,3,-3,8,5,ink);rect(c,7,-5,7,4,ink)
  rect(c,5,-2,5,3,cream);rect(c,9,-4,3,3,col)
  rect(c,5,5,7,5,col);rect(c,2,10,6,4,cream)
  if(b.armor||b.sealed)for(let j=0;j<3;j++)rect(c,11+j*2,-8+j*4,6,7,'#a5eeff')
  c.restore()
 }
 rect(c,-4,4,8,9,ink);rect(c,-3,5,6,5,sun);rect(c,-1,10,2,4,'#ff9258')
 diamond(c,0,-10,6,cream);diamond(c,0,-10,3,shade)
 c.restore()
}
const art={spirit,phoenix,mutant,artifact,fusion,waypoint,pet,regalia,whale,deepSky,atoll,shard,archipelago,island,relic,dragon,shrine,rune,eclipse,portal,crown,power,fireworks,gem,mask,crest,fabrics,badges,rect,panel,label,diamond,pixel,runner,title,track,item,ink,cream,lime,sun,coral}
if(typeof module!=='undefined')module.exports=art;else root.Art=art
})(typeof window==='undefined'?{}:window)
