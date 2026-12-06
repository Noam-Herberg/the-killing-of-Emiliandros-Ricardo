/* Persistent world model. Canonical facts are not equivalent to testimony. */
(function(root){
"use strict";
const cast={
 "hogan-reams":{name:"Hogan",home:"study",skill:"Fel",agenda:"Protect his military record",fact:"pict",line:"Ricardo kept records of our old campaigns."},
 hammer:{name:"Hammer",home:"bar",skill:"WS",agenda:"Avenge the Boss",fact:"visitors",line:"Boss was scared of the eye people."},
 "mariana-0490":{name:"Mariana",home:"lab",skill:"Int",agenda:"Suppress xenotech evidence",fact:"xeno",line:"Some of his clients were unusually interested in machinery."},
 scratch:{name:"Scratch",home:"den",skill:"Ag",agenda:"Find the fortune",fact:"obscura",line:"The Vipers are back in business. Ask yourself why."},
 "ehira-quihaj":{name:"Ehira",home:"cult",skill:"WP",agenda:"Recover the tome",fact:"tome",line:"There are interests at work beyond ordinary crime."},
 "cali-hargrove":{name:"Cali",home:"precinct",skill:"Per",agenda:"Expose the Hand",fact:"records",line:"The case was reassigned before the inquiry was complete."}
};
const facts={death:"Ricardo was shot before the explosion",killer:"Molly killed Ricardo and Renzo",motive:"The Vipers coerced Molly",blast:"Halicor ordered the explosion independently"};
const witnesses={
 bar:{name:"Molly",knows:["death","killer","motive"],belief:"The Vipers may kill her sister",claim:"I know nothing about his death.",topic:"killer",proof:["body","rescued"],admission:"I shot him. They had my sister."},
 precinct:{name:"Duty securitor",knows:[],belief:"Gang retaliation caused the blast",claim:"The official report says gas leak.",topic:"death",proof:["body","records"],admission:"The report was changed. I cannot tell you who ordered it."},
 cult:{name:"Sana Vey",knows:[],belief:"Ricardo hid the tome",claim:"Our dealings were entirely legitimate.",topic:"motive",proof:["sana-deal","attacked"],admission:"He refused to deliver what we purchased."},
 lab:{name:"Halicor",knows:["blast"],belief:"The Vault justifies the risk",claim:"I had no involvement in the Captain's demise.",topic:"blast",proof:["blast"],admission:"The destruction was necessary. The device could not fall into other hands."}
};
const has=(s,k)=>s.flags.includes(k);
const flag=(s,k)=>{if(has(s,k))return false;s.flags.push(k);return true};
function init(s){if(!s.world||s.world.version!==1)s.world={version:1,time:Math.max(0,s.pressure||0),party:[],relations:{},testimony:[],events:[],money:20,corruption:0,used:{},favors:{},molly:"free",seed:Math.floor(Math.random()*4294967296)>>>0};
const w=s.world;w.party=w.party.filter(id=>cast[id]&&id!==s.id).slice(0,2);return w}
function random(s){const w=init(s);w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0;return w.seed/4294967296}
function tick(s,n=1){const w=init(s);w.time+=n;const messages=[];function event(id,at,blocked,msg){if(w.time>=at&&!blocked&&!w.events.includes(id)){w.events.push(id);messages.push(msg)}}
event("hand-transfer",8,has(s,"xeno")||has(s,"handExposed"),"Intercept: the Hand has moved Renzo's remains into a sealed archive.");
event("viper-transfer",11,has(s,"rescued"),"Street report: the Vipers have relocated their hostage to a guarded depot.");
event("cult-fortify",14,has(s,"ritualwon"),"Intercept: the Open Eye has fortified the ritual chamber.");
event("halicor-purge",17,has(s,"blast")||has(s,"labwon"),"Mechanicus relay: Halicor has purged his local command records; a backup remains on a servitor.");
return messages}
function location(s,id){const w=init(s);if(w.party.includes(id))return s.loc;if(w.time<5)return "hub";return cast[id].home==="lab"?"study":cast[id].home==="den"?"bar":cast[id].home}
function recruit(s,id){const w=init(s);if(!cast[id]||id===s.id||w.party.includes(id)||w.party.length>=2||location(s,id)!==s.loc||(w.relations[id]||0)<0)return false;w.party.push(id);w.relations[id]=1;return true}
function dismiss(s,id){const w=init(s);w.party=w.party.filter(x=>x!==id)}
function bonus(s,stat){return init(s).party.some(id=>cast[id].skill===stat)?10:0}
function record(s,loc,claim,kind="claim"){const w=init(s),name=witnesses[loc]?.name||loc;if(!w.testimony.some(t=>t.name===name&&t.claim===claim))w.testimony.push({name,claim,kind,time:w.time})}
function confront(s,loc){const d=witnesses[loc];if(!d||!d.proof.every(k=>has(s,k)))return false;record(s,loc,d.admission,"admission");return true}
function conflicts(s){const w=init(s),out=[];for(const id of [...w.party]){const opposed=id==="hogan-reams"&&has(s,"pictPublished")||id==="mariana-0490"&&has(s,"handExposed")||id==="cali-hargrove"&&has(s,"xenodestroyed");if(opposed){dismiss(s,id);w.relations[id]=-2;out.push(cast[id].name+" leaves the party over your handling of the evidence.")}}return out}
function spend(s,n){const w=init(s);if(w.money<n)return false;w.money-=n;return true}
const api={cast,facts,witnesses,init,random,tick,location,recruit,dismiss,bonus,record,confront,conflicts,spend};if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoWorld=api;
})(typeof globalThis!=="undefined"?globalThis:this);
