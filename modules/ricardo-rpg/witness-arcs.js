/* Witness choices have local consequences, recorded in existing save flags. */
(function(root){
"use strict";
const has=(s,id)=>s.flags.includes(id);
function route(s){
 if(has(s,"rescued")||!has(s,"den-cell-found")||!has(s,"den-rex-met"))return null;
 // Molly can tell you the address, but the captive decides how to leave.
 if(has(s,"den-captive-route")&&(has(s,"den-watch-distraction")||has(s,"works-help")))return "quiet";
 return null;
}
function proof(s){
 if(!has(s,"rescued")||has(s,"den-proof"))return null;
 return has(s,"den-private-testimony")
  ?"Rex told Molly to kill Ricardo and Renzo. He promised the shutter would be open by the siren. I heard her come back and ask for me, still thinking he'd keep his bargain. He never meant to. His watch had orders to move me long before that. That's the part I want written down."
  :"I heard Rex through the shutter. He gave Molly two names: Ricardo and Renzo. He said I would be let out after the siren. She came back for me. I know she did, because she kept calling through the door. They never opened it. Let me see what you've written before you show her.";
}
function canRequestWitness(s){
 return has(s,"den-proof")&&!has(s,"den-sister-request");
}
function salon(s){
 if(!has(s,"inandara-introduced")||!has(s,"cult-access"))return [];
 return ["sana","inandara"].filter(id=>!has(s,"vey-"+id+"-account"));
}
function compareVey(s){
 return ["vey-sana-account","vey-inandara-account"].every(id=>has(s,id))&&!has(s,"vey-contradiction");
}
function vigil(s){
 return has(s,"vey-contradiction")&&has(s,"tome")&&!has(s,"ritualwon")&&!has(s,"vey-vigil-seen");
}
function canAppeal(s){
 return ["vey-vigil-seen","ritual-counterseal"].every(id=>has(s,id))&&!has(s,"ritualwon");
}
const api={route,proof,canRequestWitness,salon,compareVey,vigil,canAppeal};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoWitness=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function witnessBar(){
 const inCustody=s.world.molly==="arrested";
 const statement=!inCustody&&RicardoWitness.proof(s);
 if(statement)
  act("Ask Molly’s sister what she heard",()=>{
   acquire("den-proof",statement);
   RicardoRules.rememberDialogue(s,"bar",
    has("den-private-testimony")?"You said there was more. Where would you like to start?":"You can stop whenever you want. What did you hear on the other side of the door?",
    statement,"Molly’s sister");
   RicardoWorld.record(s,"Molly’s sister",statement,"statement");
  });
 if(RicardoWitness.canRequestWitness(s))
  act(inCustody?"Ask the independent investigators to pass a message to Molly’s sister":"Ask what she wants you to do with her statement",()=>{
   if(inCustody)note("The investigators pass your question to Molly’s sister at her own lodging. Her reply comes back in a sealed envelope.");
   villainTalk("bar","den-sister-request",inCustody?"Molly’s sister (written reply)":"Molly’s sister",
   "This is your account. Who do you want to hear it?",
   has("confession")?"Molly knows it came from me, doesn't she? You can put what I said in the file, but leave my name out. The next time anyone comes to my door, I want it to be because I asked them to."
    :"Molly, first. Let her hear that I came out because I asked you to help, not because Rex made good on a promise. After that, you can put my account in the file without my name. If the precinct wants more, they can learn to ask.");},false);
}

function witnessDepot(){
 if(!has("den-captive-route"))
  act("Ask the captive how she wants to leave",()=>villainTalk("den","den-captive-route","Molly’s sister","I can get you out. Is there anyone out there you trust?","No. But the third bell means the watch brings food. Let me ask for it early. When you hear me turn the tin over, come back to the shutter. If I say nothing, wait. I'm the one who can see the watch through the grille."),false);
 if(has("den-captive-route")&&has("den-rex-threat")&&has("works-account")&&!has("works-help")&&!has("den-watch-distraction"))
  act("Bring up the unpaid wages in Edda’s account",()=>villainTalk("den","den-watch-distraction","Rex Varn","Edda can name men owed pay for those runs. Your watch is still waiting too, isn't it?","I've paid the men who needed paying. If someone under this roof says otherwise, I'll hear it from him. Not from a canteen bookkeeper with a captain's friend whispering in her ear."),false);
 if(RicardoWitness.route(s)==="quiet")
  act("Wait for her signal and leave together",()=>{
   flag("den-quiet-plan");flag("den-private-testimony");
   clue("rescued","She turns the tin over. By the time the watch works out why a meal was called for twice, she is at your shoulder. Outside, she asks to tell you what she heard without Rex or Molly in the room.");
   note("Molly’s sister: I want to see her. But I need you to hear me first.");
   go("bar");
  });
}

function witnessSalon(){
 const voices=RicardoWitness.salon(s);
 if(voices.includes("sana"))
  act("Ask Sana about the cancelled vigil",()=>villainTalk("cult","vey-sana-account","Sana Vey",has("cult-program")?"The programme calls the vigil withdrawn. What was actually cancelled?":"Does this gallery host anything besides receptions?","The vigil. All of it. Our patron insisted on admitting people who mistake fervour for fitness. I withdrew the guest list, and the gallery is mine to close. If someone has told you the event went ahead, I would like to know who sold them a seat."),false);
 if(voices.includes("inandara"))
  act("Ask Inandara why the gallery is closed",()=>villainTalk("cult","vey-inandara-account","Inandara Vey",has("cult-program")||has("vey-sana-account")?"Does the cancelled vigil mean this hall will be empty?":"What happens here when the reception ends?","My sister cancelled the guests. A prior obligation need not have an audience. She knows the difference perfectly well, but it is much easier to talk about chairs than to tell people why they are empty."),false);
 if(RicardoWitness.compareVey(s))
  act("Compare what each sister thinks was cancelled",()=>{
   flag("vey-contradiction");
   note("Sana says the vigil itself was called off. Inandara says only the audience was turned away. Find out what remains of the ceremony before treating either claim as proof.");
  },false);
 if(has("vey-contradiction")&&!has("vey-vigil-seen"))
  proseBlock($("scene"),["One sister says there will be no vigil. The other says there will be no audience."],"hint");
}

function witnessVigil(){
 if(RicardoWitness.vigil(s))
  act("Watch from the gallery before anyone sees you",()=>villainTalk("ritual","vey-vigil-seen","Sana and Inandara","", "Sana: I sent them all home. You only told me to clear the gallery. Inandara: And you've done it beautifully. Call the people on the floor by their names. See how many of them will leave now that they've been promised an answer. Sana: You didn't tell me what we'd have to give it."),false);
 if(RicardoWitness.canAppeal(s))
  act("Show Sana the break in the circle and ask her to open the gallery",()=>{
   flag("vey-sana-breaks");clue("ritualwon","Sana calls the celebrants by name. One by one they step off their stations. You pull the loose insulator from its socket. Inandara keeps speaking until the last voice drops away.");
   villainTalk("ritual","vey-vigil-ended","Sana Vey","You wanted them out. Open the gallery. I'll take care of the ring.","Don't call it a rescue. These people will remember who let them in. But they should be able to leave knowing what they were asked to give. Go on. I'll keep the door open.");
  });
}
