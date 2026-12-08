/* The ruined hab: the deduction opens a choice, not a combat or a dice roll. */
(function(root){
 "use strict";
 const has=(s,id)=>s.flags.includes(id);
 const put=(s,id)=>{if(!has(s,id))s.flags.push(id);};
 const routes={
  witness:{label:"Get the warden out",detail:"The warden stays out of custody. The cordon takes the original servitor spool; your copy and deduction survive."},
  exhibit:{label:"Carry the spool through under seal",detail:"You keep an original exhibit that the inquiry can verify. The warden has to stay and answer the cordon’s questions."},
  maps:{label:"Use your underhive maps to get both out",detail:"Find the disused service lift. The warden gets clear, and you keep the original under your own seal.",both:true},
  recorder:{label:"Use your pict recorder to insist on a handover",detail:"Keep the original and have the warden released into your care. Your ident goes on the public custody docket.",both:true},
  vox:{label:"Ask the quartermaster to vouch for you",detail:"Keep the original and take the warden with you. The custody docket names you as responsible for both.",both:true},
  scratch:{label:"Take the service route with Scratch",detail:"Scratch guides the warden out of the stack while you carry the original down the service lift.",both:true},
  cali:{label:"Have Cali put her name on the docket",detail:"The cordon releases the warden into Cali’s care and logs the original exhibit under her badge.",both:true}
 };
 const advice={
  scratch:"‘The lift on the map doesn’t go anywhere. The one they took off the map still does.’",
  "cali-hargrove":"‘A reading is a reading. An original with a custody seal is something they have to put in front of a magistrate.’",
  "mariana-0490":"‘The copy is accurate. That won’t stop someone calling it a transcription error.’",
  hammer:"‘She’s counting the doors they’ve got left to knock on. Bet I can count quicker.’",
  "hogan-reams":"‘A witness and an original exhibit. I’d want both if I were sitting at the other end of that table.’",
  "ehira-quihaj":"‘She’s answering our questions because we’re asking. The next people through that door won’t ask.’"
 };
 function outcome(s){
  return has(s,"hab-cordon-done")?
   (has(s,"hab-warden-safe")?(has(s,"hab-spool")?"both":"witness"):"exhibit"):null;
 }
 function shouldStart(s){
  return s.loc==="hab"&&!outcome(s)&&has(s,"hab-deliberate")&&
   (has(s,"hab-cordon-open")||(!has(s,"hab-acknowledged")&&!has(s,"blast")&&!has(s,"vault")));
 }
 function start(s){
  if(!shouldStart(s))return false;
  put(s,"hab-cordon-open");
  return true;
 }
 function active(s){return s.loc==="hab"&&has(s,"hab-cordon-open")&&!outcome(s);}
 function choices(s,kit=[]){
  if(!active(s))return [];
  const party=s.world?.party||[];
  const owns=id=>kit.some(item=>item.id===id&&!item.spent);
  const extra=owns("maps")?"maps":owns("recorder")?"recorder":owns("regiment-vox")?"vox":null;
  return ["witness","exhibit",...[extra,party.includes("scratch")?"scratch":null,
   party.includes("cali-hargrove")?"cali":null].filter(Boolean)].map(id=>({id,...routes[id]}));
 }
 function commit(s,id,kit,collect){
  const choice=choices(s,kit).find(x=>x.id===id);
  if(!choice)return null;
  if(id==="witness"||choice.both)put(s,"hab-warden-safe");
  if(id==="exhibit"||choice.both)collect(s,"hab-spool");
  put(s,"hab-cordon-done");
  put(s,"hab-route-"+id);
  return outcome(s);
 }
 const api={advice,outcome,shouldStart,start,active,choices,commit};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoHab=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function habWardenAccount(location){
 if(has("hab-witness"))return;
 acquire("hab-witness");
 const line="The woman who runs his bar came down the landing before the alarm. I recognised her from the deliveries. She was in a hurry. I thought nothing of it at the time.";
 RicardoRules.rememberDialogue(s,location,"Did you see anyone leave?",line,"Stack warden");
 RicardoWorld.record(s,"Stack warden",line,"statement");
}

function habIllustration(){
 const img=document.createElement("img");
 img.src="art/hab-landing.webp";
 img.srcset="art/hab-landing-small.webp 550w, art/hab-landing.webp 1100w";
 img.sizes="(max-width: 650px) calc(100vw - 52px), (max-width: 1080px) calc(67vw - 75px), 644px";
 img.width=1100;
 img.height=733;
 img.alt="A charred doorway opens beside an intact hab door, with washing hanging over the misty landing.";
 img.className="hab-illustration";
 img.decoding="async";
 $("scene").firstElementChild.prepend(img);
}

function habChapter(){
 const result=RicardoHab.outcome(s);
 if(RicardoHab.active(s)){
  scene("The cordon is closing","The lift bell rings twice. Boots on the landing below. ‘Remain by your doors for the record.’\n\nThe stack warden presses the servitor’s blackened spool into your hand. You’ve already copied the reading. This is the original. She looks towards the stair. ‘If they ask, I never opened the service hatch. If they ask twice, I’ll say whatever they write down.’");
  habIllustration();
  for(const id of s.world.party){
   const line=RicardoHab.advice[id];
   const person=characters.find(c=>c.id===id);
   if(line&&person)proseBlock($("scene"),[person.name+": "+line],"dialogue");
  }
  const choiceHeading=document.createElement("h3");
  choiceHeading.textContent="What do you take through the cordon?";
  choiceHeading.className="cordon-heading";
  $("actions").append(choiceHeading);
  for(const route of RicardoHab.choices(s,RicardoKit.list(s))){
   decision("hab-"+route.id,route.label,route.detail,()=>{
    const chosen=RicardoHab.commit(s,route.id,RicardoKit.list(s),RicardoEvidence.collect);
    if(!chosen)return;
    note(chosen==="both"?"The warden and the original spool both clear the cordon.":chosen==="witness"?"The warden gets clear. The cordon impounds the original spool.":"You carry the spool out under seal. The warden stays behind.");
    go("hub");
   },false);
  }
  return;
 }
 const text=result==="exhibit"
  ?has("hab-cordon-receipt")?"The warden’s door is open a finger’s width. She’s home, and won’t turn on the light.":"A new notice covers the warden’s door. Whoever printed it left the line for a return date empty."
  :result?"A hatch behind the washing stands open. Someone has left the warden’s kettle on the landing, cold."
  :has("hab-deliberate")?"Someone made sure that this unit would burn. The neighbours’ washing still hangs across the landing. Whoever did it was interested in Ricardo’s rooms alone."
  :"The lift refuses to stop at Ricardo’s level, so you climb the last flight. A kettle whistles behind a neighbour’s door. Across the landing a wax seal swings from its cord, attached to nothing. Where Ricardo’s door used to be there is a dark rectangle, open to the weather.";
 scene("Ricardo’s hab unit",text);
 habIllustration();
 if(!result&&!has("hab-landlady")){
  act("Speak to the stack warden",()=>{
   flag("hab-landlady");
   const line="I was in Twelve when it went. They told us the line had ruptured. Then the maintenance servitor came through asking why I’d filed a fire report when the line was still working. You try explaining the difference to one of those things.";
   RicardoRules.rememberDialogue(s,"hab","What did you see that night?",line,"Stack warden");
   RicardoWorld.record(s,"Stack warden",line,"statement");note("Stack warden: "+line);
  },false);
 }
 if((!result&&has("hab-landlady")||result==="exhibit"&&has("hab-cordon-receipt"))&&!has("hab-witness"))
  act("Ask whether anyone left Ricardo’s rooms before the alarm",()=>habWardenAccount("hab"),false);
 recallDialogue("hab","","Stack warden");
 inspectEvidence("hab-break","the ruined doorway","The destruction stops at the edge of Ricardo’s rooms. The other units’ doors are scorched, but their frames are still square.");
 inspectEvidence("hab-service","the maintenance servitor’s record","The service log puts the supply line in working order just after the reported blast.");
 if(!has("hab-invite"))
  act("Check the stack warden’s undelivered post",()=>{
   acquire("hab-invite","A rain-spotted copy of a reception invitation gives the Observatory’s address. A silver eye is stamped below Ricardo’s name.");
   flag("observatory-known");
  },false);
 act("Return to hive",()=>{if(!RicardoHab.start(s))go("hub");},false);
}

function habAftermath(loc){
 const result=RicardoHab.outcome(s);
 if(!result)return;
 if(loc==="hub"&&has("hab-warden-safe")&&!has("hab-warden-statement"))
  act("Meet the stack warden by the shuttered shrine",()=>{
   flag("hab-warden-statement");
   const line="I wrote the time on the kettle tag because the shift clock had stopped. The pipe was still working. I’ll sign that, if you promise they don’t get to print my name on a notice.";
   RicardoWorld.record(s,"Stack warden",line,"statement");
   if(!has("hab-witness"))habWardenAccount("warden-refuge");
   s.evidenceNotice="Stack warden: “"+line+"”";
   note("The stack warden gives you a statement under seal.");
  },false);
 if(loc==="precinct"&&has("hab-spool")&&!has("hab-cordon-receipt"))
  act("Have the clerk register the original spool",()=>{
   flag("hab-cordon-receipt");
   const line=result==="exhibit"
    ?"I can date and seal this. As for your warden, she’s home. They held her through her shift. Whoever put her down as absent has better handwriting than the officer who brought her in."
    :has("hab-route-cali")?"I can date and seal it. Hargrove’s badge is all over the docket. Tell her I made three copies."
    :has("hab-route-recorder")||has("hab-route-vox")?"I can date and seal it. Your ident’s already on the public handover docket. The exhibit stays sealed; the docket doesn’t."
    :"I can date and seal this without entering where you found your way out. Don't tell me; I couldn’t leave it blank if I knew.";
   RicardoWorld.record(s,"Precinct clerk",line,"statement");
   s.evidenceNotice="Precinct clerk: “"+line+"”";
   note("The precinct records the original spool under seal.");
  },false);
}
