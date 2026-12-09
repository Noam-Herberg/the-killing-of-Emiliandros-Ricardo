/* Pure game rules. Also usable from Node regression tests. */
(function(root){
"use strict";
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const locations=new Set(["mortuary","hab","hub","tarot","board","bar","den","precinct","study","cult","lab","ritual","ending","works","market","barracks"]);
const entryAreas=["reception","chamber","records","service"];
function fresh(id,sh){return normalize({version:1,id,loc:"mortuary",hp:sh.meta.wounds,fate:sh.meta.fate,med:2,flags:[],clues:[],log:["You arrive at Saint Drusus Memorial Hospital."],enemy:null,turn:0},sh)}
function normalize(s,sh){if(!s||s.version!==1||!locations.has(s.loc)||!sh||!Array.isArray(s.flags)||!Array.isArray(s.clues)||!Array.isArray(s.log)||!Number.isFinite(s.hp)||!Number.isFinite(s.med)||!Number.isFinite(s.fate))return null;
s.hp=clamp(s.hp,0,sh.meta.wounds);s.med=Math.max(0,s.med);s.fate=Math.max(0,s.fate);s.turn=Math.max(0,Number(s.turn)||0);s.pressure=Math.max(0,Number(s.pressure)||0);s.deductions=Array.isArray(s.deductions)?[...new Set(s.deductions.filter(id=>typeof id==="string"))]:[];s.entry=entryAreas.includes(s.entry)?s.entry:"reception";s.trust=clamp(Number(s.trust)||0,-3,3);s.log=s.log.slice(0,200);
// The original Scratch map use incorrectly created a third party's document.
if(s.flags.includes("kit-use-old-warehouse")&&!s.flags.includes("legacy-map-document-checked")){
 const committed=["market-attestation-signed","market-source-protected","market-chain-verified","market-route-verified"].some(id=>s.flags.includes(id));
 if(s.flags.includes("market-freight")&&!committed){
  s.flags=s.flags.filter(id=>id!=="market-freight");
  s.clues=s.clues.filter(line=>typeof line!=="string"||!line.startsWith("Broker’s freight slips:"));
  if(!s.flags.includes("xeno-location"))s.flags.push("xeno-location");
 }
 s.flags.push("legacy-map-document-checked");
}
if(s.enemy){const e=s.enemy;if(!locations.has(e.next)||!Number.isFinite(e.hp)||!Number.isFinite(e.max)||e.hp<=0||e.max<=0)return null;for(const [k,v] of Object.entries({x:4,y:2,px:0,py:2}))e[k]=clamp(Number.isFinite(e[k])?Math.round(e[k]):v,0,4)}
return s}
const has=(s,k)=>s.flags.includes(k);
function flag(s,k){if(has(s,k))return false;s.flags.push(k);return true}
function clue(s,k,t){if(!flag(s,k))return false;s.clues.push(t);return true}
const targetNumber=(stat,bonus=20,penalty=0)=>clamp(stat+bonus-penalty,5,95);
function check(stat,bonus=20,penalty=0,rng=Math.random){
 const target=targetNumber(stat,bonus,penalty),roll=1+Math.floor(rng()*100);
 return {target,roll,success:roll<=target};
}
const tactics={
 "Halicor Servitor":{range:1,accuracy:42,damage:2},
 "Open Eye Cultist":{range:1,accuracy:48,damage:2},
 "Rex Varn":{range:2,accuracy:47,damage:3},
 "Viper Ganger":{range:2,accuracy:43,damage:2},
 "Magos Halicor":{range:3,accuracy:50,damage:3},
 "Open Eye ritual guard":{range:2,accuracy:48,damage:2}
};
function enemyTactics(name){return tactics[name]||{range:2,accuracy:45,damage:2};}
function enemyChance(foe,covered,range,pressure){
 return clamp(foe.accuracy+(pressure>=5?5:0)-(covered&&range>1?25:0),5,95);
}
function damage(expression,rng=Math.random){const m=String(expression).match(/^(\d+)d(\d+)(?:\+(\d+))?/);if(!m)return 5;let raw=Number(m[3]||0);for(let i=0;i<Number(m[1]);i++)raw+=1+Math.floor(rng()*Number(m[2]));return raw}
function deductionEvidence(s,d){
 if(!d.needs.every(k=>has(s,k)))return null;
 const alternatives=d.oneOf||[];
 if(!alternatives.length)return d.needs;
 const support=alternatives.find(k=>has(s,k));
 return support?[...d.needs,support]:null;
}
function deduction(s,d,i){
 if(s.deductions.includes(d.id))return "known";
 if(!deductionEvidence(s,d))return "locked";
 if(i!==d.correct)return "wrong";
 s.deductions.push(d.id);return "correct";
}
function clocks(s){return [{name:"The Hand",value:has(s,"handExposed")?0:Math.min(100,s.pressure*9),done:has(s,"handExposed")},{name:"Open Eye",value:has(s,"ritualwon")?0:Math.min(100,s.pressure*8),done:has(s,"ritualwon")},{name:"Halicor",value:has(s,"vault")?0:Math.min(100,s.pressure*7),done:has(s,"vault")},{name:"Vipers",value:has(s,"rescued")?0:Math.min(100,s.pressure*6),done:has(s,"rescued")}]}
function viperApproach({moved,scouted}){
 return {bribe:moved?20:15,stealth:(moved?15:35)+(scouted?15:0),guard:moved?12:8,rex:moved?16:12};
}
function dialogueHistory(s,loc){
 const list=Object.hasOwn(s.dialogues||{},loc)?s.dialogues[loc]:null;
 if(Array.isArray(list)&&list.length)return list;
 return s.lastDialogue?.loc===loc?[s.lastDialogue]:[];
}
function rememberDialogue(s,loc,question,text,speaker){
 const prior=dialogueHistory(s,loc);
 const line={loc,question,text,speaker};
 if(!s.dialogues||typeof s.dialogues!=="object"||Array.isArray(s.dialogues))s.dialogues={};
 s.dialogues[loc]=[...prior,line].slice(-15);
 s.lastDialogue=line;
 return line;
}
const api={fresh,normalize,has,flag,clue,check,damage,deduction,deductionEvidence,clocks,clamp,viperApproach,targetNumber,enemyTactics,enemyChance,dialogueHistory,rememberDialogue};if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoRules=api;
})(typeof globalThis!=="undefined"?globalThis:this);
