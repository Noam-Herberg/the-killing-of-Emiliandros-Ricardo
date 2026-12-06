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
console.log("All rule regression checks passed");