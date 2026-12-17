const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const files=['index.html','style.css','web.js','icon.svg','game/cover.jpg','game/stride.js','game/eclipse.js','game/nova.js','game/bonds.js','game/depths.js','game/voyage.js','game/engine.js','game/art.js','game/play.js','game/bay.jpg','game/sakura.jpg','game/neon.jpg','game/aurora.jpg']
const out=path.join('.local','web')
let bytes=0
for(const f of files){
 if(f.endsWith('.js'))execFileSync(process.execPath,['--check',f])
 const dest=path.join(out,f)
 fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(f,dest)
 bytes+=fs.statSync(f).size
}
execFileSync(process.execPath,['--check','game/game.js'])
for(const f of ['game/game.json','project.config.json'])JSON.parse(fs.readFileSync(f))
console.log('Web bytes',bytes,'WeChat source bytes',fs.readdirSync('game').reduce((s,f)=>s+fs.statSync('game/'+f).size,0))
