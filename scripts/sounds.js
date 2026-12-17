// Original short, offline mono PCM cues. No sample downloads.
const fs=require('node:fs')
const rate=16000
for(const [name,notes] of Object.entries({...require('../game/engine').cues,jump:[380,590],star:[820],hurt:[180,114],sky:[880,1175],rush:[659,830,988,1318],start:[392,523,659],end:[494,392,330]})){
 const n=Math.round(rate*(name==='jump'?.06:.085)),samples=n*notes.length,b=Buffer.alloc(44+samples*2)
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28)
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(samples*2,40)
 for(let i=0;i<samples;i++){
  const k=i%n,t=k/n,a=2*Math.PI*k*notes[Math.floor(i/n)]/rate
  const wave=Math.sin(a)+.18*Math.sin(2*a)
  b.writeInt16LE(Math.round(9400*wave*Math.min(1,t*18)*(1-t)**1.45),44+i*2)
 }
 fs.writeFileSync('game/'+name+'.wav',b)
}
