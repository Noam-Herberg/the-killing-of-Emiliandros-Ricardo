/* Recruits bargain for different things, then act on their own expertise. */
(function(root){
"use strict";
const companions=typeof module==="object"&&module.exports?require("./companions.js"):root.RicardoCompanions;
const has=(s,k)=>s.flags.includes(k);
const terms={
 "hogan-reams":[
  {id:"roll",label:"Ask Hogan to tell the regiment’s side himself",reply:"At Khepra a casualty roll came back with eighteen names crossed out. Ricardo made them put every name back. He was still capable of that then. If there are papers from that campaign, give me a chance to tell you what you're looking at."},
  {id:"duty",label:"Ask Hogan to help reconstruct Ricardo’s last movements",reply:"I'll start with his old grid. If it looks like he was building an escape route, I want to know whom he meant to take with him. We can worry about what goes in the report when we have something true to put in it."}
 ],
 hammer:[
  {id:"hands",label:"Ask Hammer to help you find out who hurt Ricardo",reply:"You want Hammer to look before Hammer hits. Hammer can do that. Boss never asked Hammer what Hammer saw. Just said which way to stand."},
  {id:"people",label:"Ask Hammer to help keep the witnesses safe",reply:"Hammer knows what it feels like when a door opens and you don't know who's coming through. Hammer can stand on the right side of the door this time."}
 ],
 "mariana-0490":[
  {id:"record",label:"Offer to compare observations with Mariana",reply:"We can share observations without surrendering the originals. Don't interpret the auspex readings before I've accounted for contamination. Ricardo always asked what a machine was doing before he asked what it cost. I appreciated that."},
  {id:"doubt",label:"Ask Mariana to tell you when the instruments might be wrong",reply:"That is a more useful question than asking what my augmetics can see. There is ash under the casing. I can establish where it came from; I cannot establish what anyone meant by it. Let's begin there."}
 ],
 scratch:[
  {id:"clear",label:"Help Scratch work out why his tally is still in use",needsAny:["bar-token","works-account","bar-ledger"],reply:"That mark was how they knew which runner to pay. If I'm out and the mark's still there, someone's either drawing my wages or keeping a debt in my name. Right. Show me every book you find with that mark in it."},
  {id:"shares",label:"Offer Scratch a say in what happens to any recovered stash",reply:"A say, not a promise of riches. That's less than the old man offered and more than he meant. I'll go with you. If there's anything left of our business down there, I want to see it with my own eyes."}
 ],
 "ehira-quihaj":[
  {id:"discretion",label:"Agree to keep the court out of the inquiry for now",reply:"Excellent. A noble can survive a charge of murder more easily than a rumour that the governor's staff are interested in him. Let us keep that advantage without pretending it makes us friends."},
  {id:"account",label:"Ask Ehira to distinguish what she senses from what she knows",reply:"If I speak of a feeling, treat it as mine. If I speak of a witness, ask me their name. I would have benefited from making that distinction before bringing Ricardo into any of this."}
 ],
 "cali-hargrove":[
  {id:"clerk",label:"Agree to keep reluctant witnesses’ names out of your notes",reply:"Good. Someone filed those records because it was their job. They shouldn't have to lose their pension for it. Keep the reference numbers and leave the clerks' names to me."},
  {id:"copies",label:"Ask Cali to help leave a copy outside the precinct",reply:"Koenig left his only copy in his desk. By the morning he was dead and the desk was empty. If we turn anything up, we make two copies and they go in different directions. I'll see to the second."}
 ]
};
function options(s,id){
 if(!terms[id]||id===s.id||s.world?.party?.includes(id)||(s.world?.relations?.[id]||0)<0||has(s,"companion-offer-"+id)||!companions.ready(s,id)||companions.place(s,id)!==s.loc)return [];
 return terms[id].filter(t=>!t.needsAny||t.needsAny.some(k=>has(s,k)));
}
function choose(s,id,choice){
 const t=options(s,id).find(x=>x.id===choice);
 if(!t)return null;
 s.flags.push("companion-offer-"+id,"companion-terms-"+id+"-"+choice);
 return t;
}
function agreement(s,id){
 return terms[id]?.find(t=>has(s,"companion-terms-"+id+"-"+t.id))||null;
}
const helps=[
 {id:"cali-escort",who:"cali-hargrove",loc:"precinct",needs:["precinct-official","records"],any:["precinct-order","transfer-cracked"],unless:["precinct-access","tattoo"],out:["precinct-access","precinct-clerk-shielded"],
  label:"Ask Cali to arrange a supervised examination with both copies",question:"Can you get us in without naming the clerk?",
  reply:"Use my old ident, not that clerk’s name. You’ve got copies from both sides, so if anybody wants to make trouble they can put it in writing. The attendant on the annex door owes me a straight answer. We’ll get you a minute with Renzo."},
 {id:"scratch-depot",who:"scratch",loc:"den",needs:["viperlead"],any:["bar-token","works-chit","works-account"],unless:["den-entered","rescued"],out:["den-entered"],
  label:"Ask Scratch to talk your way in on his old runner’s tally",question:"Will the lookout remember you?",
  reply:"He remembers me all right. We carried the same sacks. Now he gets to stand in front of a door while someone else carries them. Let me ask him how much they pay him to remember my face and forget I came through."},
 {id:"hogan-grid",who:"hogan-reams",loc:"study",needs:["study-cipher"],unless:["study-hogan-grid","pict-location","pict"],evidence:"study-hogan-grid",
  label:"Let Hogan read the old supply notation",question:"Why does the same grid reference appear twice?",
  reply:"We offset the reserve stores after Khepra. A shell hit the original stores on the first day they were marked. Ricardo made us do the next grid from memory. This is the version we learnt. This offset takes you to the supplies that weren’t marked on the map."}
];
function available(s,loc){
 if(loc!==s.loc)return [];
 return helps.filter(a=>s.world?.party?.includes(a.who)&&!has(s,"companion-help-"+a.id)&&a.loc===loc&&a.needs.every(k=>has(s,k))&&(!a.any||a.any.some(k=>has(s,k)))&&!a.unless.some(k=>has(s,k)));
}
function apply(s,id){
 const a=available(s,s.loc).find(x=>x.id===id);
 if(!a)return null;
 s.flags.push("companion-help-"+id,...(a.out||[]).filter(k=>!has(s,k)));
 return a;
}
function attempted(s,loc){return helps.filter(a=>a.loc===loc&&has(s,"companion-help-"+a.id));}
const api={options,choose,agreement,available,apply,attempted};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoCompanionScenes=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function companionTerms(id,talk){
 for(const t of RicardoCompanionScenes.options(s,id)){
  talk(t.label,()=>{
   const agreement=RicardoCompanionScenes.choose(s,id,t.id);
   if(!agreement)return;
   const name=RicardoWorld.cast[id].name;
   RicardoWorld.record(s,name,agreement.reply,"agreement");
   note(name+": "+agreement.reply);
  });
 }
}
function companionInterventions(loc){
 for(const option of RicardoCompanionScenes.available(s,loc)){
  act(option.label,()=>{
   const result=RicardoCompanionScenes.apply(s,option.id);
   if(!result)return;
   const name=RicardoWorld.cast[result.who].name;
   if(result.evidence)acquire(result.evidence);
   RicardoRules.rememberDialogue(s,loc,result.question,result.reply,name);
   RicardoWorld.record(s,name,result.reply,"assistance");
   note(name+": "+result.reply);
  },false);
 }
 // A chapter without an inline witness transcript still shows what changed.
 const visible={
  "scratch-depot":"The lookout finally lifts the latch. Scratch slips in first and holds the door until you’re through.",
  "hogan-grid":"Hogan’s correction is pencilled on the inventory."
 };
 for(const a of RicardoCompanionScenes.attempted(s,loc))if(visible[a.id])
  proseBlock($("scene"),[visible[a.id]],"hint");
}
