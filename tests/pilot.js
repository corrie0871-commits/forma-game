// A test-only controller. Uses scheduled obstacles, never changes the game state directly.
function pilot(g,offset=0){
 const s=g.s,n=s.items.find(o=>!o.done&&!o.tail&&o.at>=s.time)
 if(!n)return
 const eta=n.at-s.time
 if(n.kind==='bar'||n.band==='L'){if(eta<.32+offset&&s.slide<=0)g.slide();return}
 const high=n.band==='H'||n.kind==='gate'||n.prize==='sky'||n.prize==='shield'
 if(!s.jumps&&eta<(high?.565:.405)+offset)g.jump()
 if(s.jumps===1&&high&&eta<.235+offset)g.jump()
}
module.exports=pilot
