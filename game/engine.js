// All coordinates are logical track units. Fixed-step simulation is independent of screen width.
;(function (root) {
  function daily(ms=Date.now()){return new Date(ms+28800000).toISOString().slice(0,10).replace(/-/g,'')}
  function parseLink(str){
    const m=/^#run=(c|d)\.([1-9]\d{0,9})\.(0|[1-9]\d{0,6})$/.exec(str)
    if(!m||+m[2]>4294967295)return null
    if(m[1]==='d'){
      const n=m[2], date=new Date(n.slice(0,4)+'-'+n.slice(4,6)+'-'+n.slice(6,8)+'T00:00:00Z')
      if(n.length!==8||!isFinite(+date)||daily(+date)!==n)return null
    }
    return {mode:m[1],seed:+m[2],target:+m[3]}
  }
  const step=1/120, length=60
  function create(mode,seed,emit=()=>{}){
    let z=seed>>>0
    function rand(){ z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296 }
    const s={seed,mode,time:0,dist:0,y:0,v:0,jumps:0,hp:3,inv:0,stars:0,combo:0,max:0,
      charge:0,rush:0,rushes:0,sky:0,lastHit:null,bonus:0,score:0,items:[],over:false,shield:0,cleared:0,acc:0,speed:214}
    let cursor=460, wave=0, buffer=0
    function add(kind,x,y=0){s.items.push({kind,x,y})}
    for(let j=0;j<3;j++)add('star',100+j*48,26)
    // Telegraph take-off with an arc. Enough space after every hurdle to land.
    function plan(){
      while(cursor<s.dist+1300){
        const high=wave>4&&(wave===5||rand()<.34)
        const pair=!high&&wave>3&&rand()<.29
        if(wave%5===4){
          for(let i=0;i<7;i++)add('star',cursor+i*45,34+Math.sin(i*Math.PI/6)*114)
          cursor+=580
        }else{
          add(high?'gate':'cone',cursor)
          if(pair)add('cone',cursor+65)
          for(let j=-2;j<=2;j++)add('star',cursor+j*42+(pair?30:0), (high?159:99)-j*j*12)
          // An optional upper route. Never consume the course RNG for rewards.
          if(!high&&!pair&&wave%3===1)add('sky',cursor+14,184)
          if(wave%4===2)add('shield',cursor+195,46)
          cursor+=(high?455:345)+Math.floor(rand()*145)+(pair?80:0)
        }
        wave++
      }
    }
    plan()
    function jump(){
      if(s.over)return false
      if(s.jumps>=2){if(s.y<22&&s.v<0)buffer=.09;return false}
      // A quick second tap should still lift the runner over a high gate.
      s.v=s.jumps?Math.max(324,Math.sqrt(Math.max(0,2*920*(143-s.y)))):436;s.jumps++
      emit('jump',s.jumps);return true
    }
    function charge(){
      if(s.rush>0)return
      if(++s.charge===3){
        s.charge=0;s.rush=5;s.rushes++;emit('rush')
      }
    }
    function tick(){
      s.rush=Math.max(0,s.rush-step)
      if(s.rush<1e-8)s.rush=0
      s.time+=step;s.speed=214+Math.min(128,s.time*2.75);s.dist+=s.speed*step
      s.inv=Math.max(0,s.inv-step);buffer=Math.max(0,buffer-step)
      s.v-=920*step;s.y+=s.v*step
      if(s.y<=0){if(s.jumps)emit('land');s.y=s.v=s.jumps=0;if(buffer){buffer=0;jump()}}
      plan()
      for(const o of s.items){
        if(o.done)continue
        const dx=o.x-s.dist
        if(o.kind==='sky'){
          if(Math.abs(dx)<27&&s.y+55>=o.y){
            o.done=true;s.sky++;s.bonus+=80;emit('sky',o);charge()
          }
        }else if(o.kind==='star'||o.kind==='shield'){
          if(Math.abs(dx)<23&&((o.y>s.y-15&&o.y<s.y+61)||(s.rush>0&&o.kind==='star'))){
            o.done=true
            if(o.kind==='shield'){s.shield=1;emit('shield',o)}
            else {
              s.stars++;s.combo++;s.max=Math.max(s.max,s.combo)
              const points=(s.combo%5===0?50:10)*(s.rush>0?2:1);s.bonus+=points;emit('star',{...o,points})
            }
          }else if(dx< -24&&!o.missed){s.combo=0;o.missed=true}
        }else if(Math.abs(dx)<(o.kind==='gate'?21:15)&&s.y<(o.kind==='gate'?112:31)){
          o.done=true
          if(s.inv<=0){
            s.inv=1.1
            if(s.shield){s.shield=0;emit('block')}
            else{s.hp--;s.combo=0;s.lastHit=o.kind;emit('hurt',o.kind)}
          }
        }else if(dx< -23){o.done=true;s.cleared++;charge();emit('clear',o)}
      }
      while(s.items.length&&s.items[0].x<s.dist-400)s.items.shift()
      s.score=Math.floor(s.dist/10)+s.bonus
      if(!s.hp||(mode==='d'&&s.time+1e-7>=length)){
        s.over=true;emit('end',s.hp?'finish':'collision')
      }
    }
    function advance(dt){
      s.acc+=Math.max(0,Math.min(.1,dt))
      while(s.acc+1e-10>=step&&!s.over){s.acc-=step;tick()}
    }
    return {s,jump,advance}
  }
  const api={daily,parseLink,create,length}
  if(typeof module!=='undefined')module.exports=api
  else root.Track=api
})(typeof window==='undefined'?{}:window)
