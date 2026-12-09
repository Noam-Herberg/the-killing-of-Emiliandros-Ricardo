/* What turns up at the bar is a response to the G–17 interview, not a clock. */
(function(root){
 "use strict";
 const has=(s,id)=>s.flags.includes(id);
 const put=(s,id)=>{if(!has(s,id))s.flags.push(id);};
 const choices={
  cover:{label:"Order a drink and let Molly deny knowing you",detail:"The collector takes the book. Molly can keep speaking to you in private, but you won’t have a signed demand or know who paid for the visit."},
  press:{label:"Ask the collector to sign for the book in front of Molly",detail:"You’ll have a signed record of the demand. You can still question Molly privately afterwards, but she won’t let you attach a voluntary statement to the case."},
  follow:{label:"Leave Molly out of it and ask Edda about the collection",detail:"Let the original go and trace who is paying the collector. You’ll need to go to the canteen before Molly can safely talk to you again."}
 };
 function arm(s,challenge){
  if(challenge!=="bar-business"||has(s,"confession")||has(s,"molly-collector-armed"))return false;
  put(s,"molly-collector-armed");return true;
 }
 function leave(s,next){
  if(s.loc!=="bar"||next==="bar"||!has(s,"molly-collector-armed")||has(s,"molly-collector-due")||has(s,"confession"))return false;
  put(s,"molly-collector-due");return true;
 }
 function route(s){return Object.keys(choices).find(key=>has(s,"molly-collector-"+key))||null;}
 function active(s){
  return s.loc==="bar"&&has(s,"molly-collector-due")&&!route(s)&&!has(s,"confession")&&s.world?.molly!=="arrested";
 }
 function choose(s,key){
  if(!Object.hasOwn(choices,key)||!active(s))return false;
  put(s,"molly-collector-"+key);
  return true;
 }
 function canteen(s){
  if(s.loc!=="works"||route(s)!=="follow"||has(s,"molly-collection-traced"))return false;
  put(s,"molly-collection-traced");
  return true;
 }
 function waiting(s){return route(s)==="follow"&&!has(s,"molly-collection-traced")&&!has(s,"confession");}
 const api={arm,leave,route,active,choose,canteen,waiting,choices};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoMolly=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function mollyCollectorScene(){
 if(!RicardoMolly.active(s))return false;
 scene("Someone in Ricardo’s booth","The brass tally still says RESERVED. A man in a clean coat has put his glass exactly over the ring Ricardo left. The bar’s account book lies open at G–17. Molly looks from the man to you.\n\n‘What’ll it be? I don’t think we’ve met.’\n\nThe man taps the cancelled entry. ‘Someone’s been asking about this. I was told to collect it before anyone else could.’");
 for(const [id,option] of Object.entries(RicardoMolly.choices)){
  decision("molly-collector-"+id,option.label,option.detail,()=>{
   if(!RicardoMolly.choose(s,id))return;
   if(id==="press"){
    acquire("bar-signed-demand");
    note("The collector signs for the book. Molly won’t volunteer a statement with her name on it.");
   }else if(id==="cover"){
    note("The collector takes the original book. When he leaves, Molly puts a second glass on the counter.");
   }else{
    note("You let the collector go with the book. The timekeeper at the canteen can trace who paid him.");
    go("hub");
   }
  },false);
 }
 return true;
}

function mollyWaitingScene(){
 if(!RicardoMolly.waiting(s))return false;
 scene("Ricardo’s bar","The collector’s glass is still on the table. Molly gives you the same blank look as before. There’s no point asking her to repeat herself in this room. Find out at the canteen who is paying for the collection.");
 act("Return to hive",()=>go("hub"),false);
 return true;
}

function mollyAftermath(loc){
 const route=RicardoMolly.route(s);
 if(loc==="works"&&RicardoMolly.waiting(s))
  act("Ask Edda who paid for the collection",()=>{
   if(!RicardoMolly.canteen(s))return;
   acquire("bar-collection-docket");
   const reply="The old G–17 account is still paying a collection fee. The date is today. They weren’t fetching a book for the archives. I’ll let Molly know someone’s willing to say that out loud.";
   RicardoRules.rememberDialogue(s,"works","Who sent him to the bar?",reply,"Timekeeper Edda");
   RicardoWorld.record(s,"Timekeeper Edda",reply,"statement");
   s.evidenceNotice="Timekeeper Edda: “"+reply+"”";
  },false);
 if(loc==="bar"&&!RicardoMolly.waiting(s)&&s.world.molly!=="arrested"&&route){
  const line=route==="cover"?"The man is gone. Molly sets the second glass beside yours. ‘You’re getting this one on credit. You knew when to be a stranger.’"
   :route==="press"?"The man is gone. Molly leaves the receipt on a dry patch of counter. ‘I’ll talk to you. I won’t sign anything. Not after that.’"
   :"The man is gone. Molly has Edda’s message tucked under her glass. ‘She told me who paid. Come round the counter.’";
  if(!has("confession"))proseBlock($("scene"),[line],"dialogue");
 }
}
