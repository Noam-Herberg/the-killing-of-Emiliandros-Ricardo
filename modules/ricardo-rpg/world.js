/* Persistent world model. Canonical facts are not equivalent to testimony. */
(function(root){
"use strict";
const cast={
 "hogan-reams":{name:"Hogan",home:"study",skill:"Fel",agenda:"Protect his military record",fact:"pict",line:"The old man kept everything from our campaigns. Orders, maps, regimental picts. Some officers collected medals; Ricardo collected leverage. If you intend to search his study, I would prefer to accompany you."},
 hammer:{name:"Hammer",home:"bar",skill:"WS",agenda:"Avenge the Boss",fact:"visitors",line:"Boss told Hammer to wait outside when the eye people came. They wanted something, and Boss said no. Hammer heard the shouting. Boss was not scared of many people. These ones made him scared."},
 "mariana-0490":{name:"Mariana",home:"lab",skill:"Int",agenda:"Suppress xenotech evidence",fact:"xeno",line:"Ricardo had an aptitude for procuring components that the ordinary supply channels could not provide. That does not mean every transaction was illicit. But if you find his records, I would advise consulting me before allowing a layperson to interpret them."},
 scratch:{name:"Scratch",home:"den",skill:"Ag",agenda:"Find the fortune",fact:"obscura",line:"Funny thing about the Vipers. The old man tells them he's finished with obscura, and suddenly they're moving product again. I'd ask who inherited his routes. Quietly, mind. Rex isn't the sort to put his business accounts on the wall."},
 "ehira-quihaj":{name:"Ehira",home:"cult",skill:"WP",agenda:"Recover the tome",fact:"tome",line:"You are looking for a murderer. That is reasonable, but do not assume that every person interested in Ricardo's death is interested in the murder itself. Some may be seeking something he possessed. If you encounter a manuscript bearing unfamiliar devotional formulae, do not read it aloud."},
 "cali-hargrove":{name:"Cali",home:"precinct",skill:"Per",agenda:"Expose the Hand",fact:"records",line:"I saw the hab before the case was taken away from me. The damage didn't fit the official account, and the reassignment was far too quick. Start with the paperwork. A corrupt officer can change a report, but he still needs somebody to file the change."}
};
const facts={death:"Ricardo was shot before the explosion",killer:"Molly killed Ricardo and Renzo",motive:"The Vipers coerced Molly",blast:"Halicor ordered the explosion independently"};
const witnesses={
 bar:{name:"Molly",knows:["death","killer","motive"],belief:"The Vipers may kill her sister",claim:"I was here, running the bar, when I heard about the explosion. That's all I have to tell you. The Captain had plenty of business elsewhere, and he didn't make a habit of explaining it to his bar staff. Ask the people who came here wearing expensive coats.",topic:"killer",proof:["body","rescued"],admission:"You've seen the report, and you've brought my sister back. I can't keep pretending. I shot Ricardo and Renzo. The Vipers promised to release her if I did it. They broke their promise. I know that doesn't make what I did right."},
 precinct:{name:"Duty securitor",knows:[],belief:"Gang retaliation caused the blast",claim:"The bulletin attributes the damage to a ruptured gas line. That is the official position of this division. If you are asking whether I personally examined the hab, the answer is no. I deal with records, not the conclusions of investigating officers.",topic:"death",proof:["body","records"],admission:"Yes, the medical findings and the final bulletin disagree. The original entry was amended by an authorisation above my clearance. I can confirm that much from the register. I cannot tell you whose hand signed it, and I would prefer you did not mention my name when you ask."},
 cult:{name:"Sana Vey",knows:[],belief:"Ricardo hid the tome",claim:"The Observatory is a society of scholars and patrons, not a criminal enterprise. Our acquaintances sometimes include merchants of antiquities. If a particular merchant has met an unfortunate end, that does not make his customers responsible.",topic:"motive",proof:["sana-deal","attacked"],admission:"Very well. The Captain withheld an acquisition for which terms had already been agreed. It was a private dispute. You have still shown me nothing establishing that the Observatory had any involvement in his death."},
 lab:{name:"Halicor",knows:["blast"],belief:"The Vault justifies the risk",claim:"Your premise is defective. My research and the demise of a civilian intermediary are separate matters. If you possess evidence to the contrary, present it in a form susceptible to examination. I have no interest in indulging superstition dressed as inquiry.",topic:"blast",proof:["blast"],admission:"The containment of forbidden technology required decisive action. The Captain had failed to comprehend the significance of what he possessed. I will not apologise for preventing a greater calamity merely because your conception of duty is narrower than mine."}
};
const has=(s,k)=>s.flags.includes(k);
const flag=(s,k)=>{if(has(s,k))return false;s.flags.push(k);return true};
function init(s){
 if(!s.world||s.world.version!==1)s.world={version:1,time:Math.max(0,s.pressure||0)};
 const w=s.world;
 w.time=Number.isFinite(w.time)?Math.max(0,w.time):0;
 w.party=Array.isArray(w.party)?[...new Set(w.party)].filter(id=>Object.hasOwn(cast,id)&&id!==s.id).slice(0,2):[];
 for(const name of ["relations","used","favors"]){
  if(!w[name]||typeof w[name]!=="object"||Array.isArray(w[name]))w[name]={};
 }
 if(!Array.isArray(w.testimony))w.testimony=[];
 if(!Array.isArray(w.events))w.events=[];
 w.money=Number.isFinite(w.money)?Math.max(0,w.money):20;
 w.corruption=Number.isFinite(w.corruption)?Math.max(0,w.corruption):0;
 if(!["free","protected","arrested"].includes(w.molly))w.molly="free";
 if(!Number.isInteger(w.seed))w.seed=Math.floor(Math.random()*4294967296)>>>0;
 return w;
}
function random(s){const w=init(s);w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0;return w.seed/4294967296}
function tick(s,n=1){const w=init(s);w.time+=n;const messages=[];function event(id,at,blocked,msg){if(w.time>=at&&!blocked&&!w.events.includes(id)){w.events.push(id);if(msg)messages.push(msg)}}
event("hand-transfer",8,has(s,"precinct-access")||has(s,"xeno")||has(s,"handExposed"),has(s,"records")||has(s,"precinct-official")?"Intercept: Renzo’s transfer has been amended to a sealed archive.":"");
event("viper-warning",9,!has(s,"viperlead")||has(s,"rescued")||w.events.includes("viper-transfer"),"Street report: Viper runners are checking the ration depot exits. The holding site may not stay put.");
const moving=w.time>=11&&!w.events.includes("viper-transfer")&&!has(s,"rescued")
 &&!(s.loc==="den"&&(s.enemy||has(s,"den-entered")));
if(moving){
 // Physical access and observations from the old depot do not travel with the captive.
 const local=new Set(["den-lookout","den-scouted","den-entered","den-roster","den-voice","den-cell-found","den-watch-distraction"]);
 s.flags=s.flags.filter(id=>!local.has(id));
 event("viper-transfer",11,false,has(s,"viperlead")?"Street report: the Vipers have moved their hostage. You’ll need to find the new depot’s entrance and holding room; what people told you still stands.":"");
}
event("cult-fortify",14,has(s,"ritualwon"),has(s,"tome")?"Intercept: the ritual chamber has been fortified.":"");
event("halicor-purge",17,has(s,"blast")||has(s,"labwon"),has(s,"halicor-ricardo")?"Mechanicus relay: the local command records are gone. Check the servitor’s spool.":"");
return messages}
function location(s,id){const w=init(s);if(typeof RicardoCompanions!=="undefined")return RicardoCompanions.place(s,id);if(w.party.includes(id))return s.loc;if(w.time<5)return "hub";return cast[id].home==="lab"?"study":cast[id].home==="den"?"bar":cast[id].home}
function recruit(s,id){const w=init(s);if(typeof RicardoCompanions!=="undefined"&&(!RicardoCompanions.eligible(s,id)||!has(s,"companion-offer-"+id)))return false;if(!cast[id]||id===s.id||w.party.includes(id)||w.party.length>=2||location(s,id)!==s.loc||(w.relations[id]||0)<0)return false;w.party.push(id);w.relations[id]=1;return true}
function dismiss(s,id){const w=init(s);w.party=w.party.filter(x=>x!==id)}
function bonus(s,stat){return init(s).party.some(id=>cast[id].skill===stat)?10:0}
function record(s,loc,claim,kind="claim"){const w=init(s),name=witnesses[loc]?.name||loc;if(!w.testimony.some(t=>t.name===name&&t.claim===claim))w.testimony.push({name,claim,kind,time:w.time})}
function confront(s,loc){const d=witnesses[loc];if(!d||!d.proof.every(k=>has(s,k)))return false;record(s,loc,d.admission,"admission");return true}
function conflicts(s){const w=init(s),out=[];for(const id of [...w.party]){const opposed=id==="hogan-reams"&&has(s,"pictPublished")||id==="mariana-0490"&&has(s,"handExposed")||id==="cali-hargrove"&&has(s,"xenodestroyed");if(opposed){dismiss(s,id);w.relations[id]=-2;out.push(cast[id].name+" leaves the party over your handling of the evidence.")}}return out}
function spend(s,n){const w=init(s);if(w.money<n)return false;w.money-=n;return true}
const api={cast,facts,witnesses,init,random,tick,location,recruit,dismiss,bonus,record,confront,conflicts,spend};if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoWorld=api;
})(typeof globalThis!=="undefined"?globalThis:this);
