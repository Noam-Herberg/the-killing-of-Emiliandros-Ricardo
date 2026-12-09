const R=require("./rules.js");
const sh={meta:{wounds:12,fate:3}};const s=R.fresh("test",sh);
function assert(x,msg){if(!x)throw Error(msg)}
assert(s.hp===12&&s.entry==="reception"&&s.deductions.length===0,"fresh state");
assert(R.clue(s,"body","report")&&!R.clue(s,"body","duplicate")&&s.clues.length===1,"deduplicate evidence");
assert(R.check(30,20,0,()=>0).success&&!R.check(30,20,0,()=>.99).success,"dice boundaries");
assert(R.damage("1d10+3 E",()=>0)===4&&R.damage("1d10+3 E",()=>.99)===13,"weapon damage");
const d={id:"death",needs:["body","confession"],correct:1};assert(R.deduction(s,d,1)==="locked","evidence gate");R.flag(s,"confession");assert(R.deduction(s,d,0)==="wrong"&&R.deduction(s,d,1)==="correct"&&R.deduction(s,d,1)==="known","deduction results");
s.pressure=20;assert(R.clocks(s)[0].value===100,"clock cap");R.flag(s,"handExposed");assert(R.clocks(s)[0].done,"disruption");
const old={...s,entry:undefined,trust:undefined,deductions:undefined};assert(R.normalize(old,sh).entry==="reception"&&old.deductions.length===0,"old save migration");assert(R.normalize({...s,loc:"invalid"},sh)===null,"invalid save rejected");
console.log("All rule regression checks passed");const {dialogueHistory,rememberDialogue,enemyTactics,enemyChance,targetNumber}=require("./rules.js");
const legacyDialogue={lastDialogue:{loc:"bar",question:"Where?",text:"The counter."}};
rememberDialogue(legacyDialogue,"bar","Who?","Rex.","Molly");
rememberDialogue(legacyDialogue,"cult","What?","The tome.","Sana");
require("node:assert/strict").deepEqual(dialogueHistory(legacyDialogue,"bar").map(x=>x.text),["The counter.","Rex."]);
const foe=enemyTactics("Rex Varn");
require("node:assert/strict").equal(enemyChance(foe,true,2,0),22);
require("node:assert/strict").equal(enemyChance(foe,true,1,0),47);
require("node:assert/strict").equal(targetNumber(85,40,0),95);

{
 const legacy=R.fresh("scratch",{meta:{wounds:12,fate:2}});
 legacy.flags.push("kit-use-old-warehouse","market-freight","tattoo");
 legacy.clues.push("Broker’s freight slips: old map artefact");
 R.normalize(legacy,{meta:{wounds:12,fate:2}});
 assert(legacy.flags.includes("xeno-location"));
 assert(!legacy.flags.includes("market-freight"));
 legacy.flags.push("market-freight");
 R.normalize(legacy,{meta:{wounds:12,fate:2}});
 assert(legacy.flags.includes("market-freight"),"can pick up authentic slips afterwards");
 const committed=R.fresh("scratch",{meta:{wounds:12,fate:2}});
 committed.flags.push("kit-use-old-warehouse","market-freight","market-attestation-signed");
 R.normalize(committed,{meta:{wounds:12,fate:2}});
 assert(committed.flags.includes("market-freight"),"do not rewrite already committed outcomes");
}
