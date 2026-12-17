// Input: a JSON array from window.formaTrace(). Only summarize the local test session.
const fs=require('node:fs')
function summarize(events){
 const runs=events.filter(e=>!(e.practice>=0)),formal=runs.filter(e=>!e.trial)
 const challenges=runs.filter(e=>e.trial&&e.name==='run_end')
 const rows=k=>formal.filter(e=>e.name===k)
 const avg=(k,field)=>{const a=rows(k).map(e=>e[field]).filter(Number.isFinite);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
 const starts=rows('run_start'),ends=rows('run_end')
 return {trialEnds:challenges.length,trialWins:challenges.filter(e=>e.result==='finish').length,
   pathSwitches:runs.filter(e=>e.name==='pet_path').length,
   marketVisits:runs.filter(e=>e.name==='market_open').length,
   purchases:runs.filter(e=>e.name==='treasure').length,
   signatures:runs.filter(e=>e.name==='signature_drop').length,
   weatherChanges:runs.filter(e=>e.name==='weather_change').length,
   weatherBonuses:runs.filter(e=>e.name==='chapter_end'&&e.dust===2).length,
   sectorPBs:runs.filter(e=>e.name==='ghost_finish').reduce((n,e)=>n+(e.segmentsImproved||0),0),
   awakenings:runs.filter(e=>e.name==='eclipse_growth'&&e.action==='awaken').length,
   tempers:runs.filter(e=>e.name==='eclipse_growth'&&e.action==='temper').length,
   resonanceStarts:runs.filter(e=>e.name==='run_start'&&e.resonance).length,
   omens:[0,1,2,3,4].map(id=>runs.filter(e=>e.name==='abyss_omen'&&e.id===id).length),
   phoenixStages:[1,2,3].map(i=>runs.filter(e=>e.trial==='eclipse'&&(i===1?e.name==='run_start':e.name==='phoenix_phase'&&e.phase===i)).length),
   phoenixWins:runs.filter(e=>e.name==='depth_end'&&e.trial==='eclipse'&&e.won).length,
   ghostEnds:runs.filter(e=>e.name==='ghost_finish').length,
   ghostRetries:runs.filter(e=>e.name==='replay'&&e.trial==='ghost').length,
   ghostImprovements:runs.filter(e=>e.name==='ghost_finish'&&e.oldBest>0&&e.improved).length,
   abyssFloors:runs.filter(e=>e.name==='abyss_floor').length,
   abyssStarts:runs.filter(e=>e.name==='run_start'&&e.trial==='abyss').length,
   weeklyWins:runs.filter(e=>e.name==='depth_end'&&e.trial==='weekly'&&e.won).length,
   islandWins:runs.filter(e=>e.name==='depth_end'&&e.trial==='rift'&&e.won).length,
   suitsForged:runs.filter(e=>e.name==='forge').length,
   chapterStarts:runs.filter(e=>e.name==='run_start'&&e.trial==='chapter').length,
   chapterWins:runs.filter(e=>e.name==='chapter_end'&&e.won).length,
   chapterStars:runs.filter(e=>e.name==='chapter_end').reduce((n,e)=>n+e.better,0),
   bountyClaims:runs.filter(e=>e.name==='bounty_claim').length,
   relicEquips:runs.filter(e=>e.name==='relic_equip'&&e.gear>=0).length,
   dragonStarts:runs.filter(e=>e.name==='run_start'&&e.trial==='dragon').length,
   dragonWins:challenges.filter(e=>e.trial==='dragon'&&e.result==='finish').length,
   draftPicks:Array.from({length:12},(_,i)=>runs.filter(e=>e.name==='pick'&&e.card===i).length),
   evolutions:runs.filter(e=>e.name==='evolve').length,rareOutfits:runs.filter(e=>e.name==='rare_outfit').length,
   castsByHero:[0,1,2,3,4].map(id=>runs.filter(e=>e.name==='ultimate'&&e.hero===id).length),
   heroTrials:events.filter(e=>e.name==='run_start'&&e.tryHero).length,
   portalsLit:runs.filter(e=>e.name==='portal'&&e.lit).length,
   secretStarts:runs.filter(e=>e.name==='run_start'&&e.trial==='secret').length,
   secretWins:challenges.filter(e=>e.trial==='secret'&&e.result==='finish').length,
   bossEntries:runs.filter(e=>e.name==='boss_start').length,bossDefeats:runs.filter(e=>e.name==='boss_defeat').length,
   heroUnlocks:runs.filter(e=>e.name==='hero_unlock').flatMap(e=>e.names).length,
   heroSelections:rows('hero_select').length,skillUps:runs.filter(e=>e.name==='skill_up').length,
   practiceStarts:events.filter(e=>e.name==='run_start'&&e.practice>=0).length,
   stageEntries:[1,2,3].map(area=>rows('stage').filter(e=>e.area===area&&e.lap===1).length),
   perfectRuns:ends.filter(e=>e.perfect>0).length,crests:rows('crest').length,
   skillClears:rows('skill_clear').length,slideInputs:rows('slide').length,equips:rows('equip').length,
   starts:starts.length,ends:ends.length,completedDaily:ends.filter(e=>e.result==='finish').length,
   sameCourseRetries:rows('replay').filter(e=>e.same).length,newCourses:rows('replay').filter(e=>!e.same).length,
   meanRetryMs:avg('replay','delayMs'),passedMarkers:rows('passed_marker').length,
   rushes:rows('rush').length,skyStars:rows('sky_star').length,restarts:rows('replay').length,abandoned:rows('abandon').length,meanEndSeconds:avg('run_end','seconds'),
   meanFirstStarMs:avg('first_star','ms'),meanFps:avg('run_end','fps'),firstPaintMs:avg('first_paint','ms'),
   challengeOpens:rows('challenge_open').length,challengeStarts:starts.filter(e=>e.challenge).length,
   shareIntent:rows('share_intent').length,shareActions:rows('share_action').length,
   errors:rows('error').length+rows('rejection').length}
}
function model(dau,impressions,ecpm){
 if(![dau,impressions,ecpm].every(x=>Number.isFinite(x)&&x>0))throw Error('需要三个正数：DAU、日均有效展示次数、人民币 eCPM')
 const rate=impressions*ecpm/1000*30
 return {monthlyYuan:dau*rate,requiredDAU:Object.fromEntries([1000,10000,100000,1000000].map(y=>[y,Math.ceil(y/rate)]))}
}
if(require.main===module){
 const [cmd,...args]=process.argv.slice(2)
 if(cmd==='model')console.log(model(...args.map(Number)))
 else if(cmd==='trace')console.log(summarize(JSON.parse(fs.readFileSync(args[0]||0,'utf8'))))
 else console.log('node scripts/metrics.js trace [trace.json] | model DAU impressions eCPM')
}
module.exports={summarize,model}
