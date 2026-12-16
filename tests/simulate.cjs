const E=require(process.argv[2]||'../game/engine.js')
for(const style of ['idle','single','quick','precision','sky']){
 let total=0,done=0,hits=0,t=0,rushes=0,sky=0,first=[]
 for(let seed=1;seed<=100;seed++){
 const g=E.create('d',seed,k=>{if(k==='rush'&&g.s.rushes===1)first.push(g.s.time)}),s=g.s
 for(let i=0;i<7201&&!s.over;i++){
 const n=s.items.find(o=>!o.done&&['gate','cone'].includes(o.kind)&&o.x>s.dist)
 if(style!=='idle'&&n){
 const dt=(n.x-s.dist)/s.speed,high=n.kind==='gate'||(style==='sky'&&s.items.some(o=>o.kind==='sky'&&o.x===n.x+14))
 if(!s.jumps&&dt<(high?.57:.385))g.jump()
 if(high&&s.jumps===1&&dt<(style==='quick'?.48:.22)&&style!=='single')g.jump()
 }
 g.advance(1/120)
 }
 done+=+(s.hp>0);hits+=3-s.hp;total+=s.score;t+=s.time;rushes+=s.rushes||0;sky+=s.sky||0
 }
 console.log(style,{done,hits,points:total/100,seconds:+(t/100).toFixed(2),rushes:rushes/100,sky:sky/100,first:first.length?(first.reduce((a,b)=>a+b)/first.length).toFixed(2):null})
}
