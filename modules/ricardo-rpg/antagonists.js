/* Staged antagonist encounters: the evidence trail precedes the principals. */
function villainTalk(loc,id,speaker,question,reply){flag(id);RicardoRules.rememberDialogue(s,loc,question,reply,speaker);RicardoWorld.record(s,speaker,reply,"statement");note(speaker+": "+reply);}
function antagonistPrelude(loc){
 if(loc==="cult"&&!has("sana-introduced")){
  scene("Observatory reception","A liveried attendant checks invitations beneath a painted firmament. Guests in masks drift between alcoves. A man with a silver eye at his collar watches you from a distance.");
  recallDialogue(loc,"Attendant: The patron receives invited guests only. You may leave a message.","Attendant");
  publicObservatoryProgramme();
  if(!has("cult-reception"))act("Ask who arranged Ricardo’s invitation",()=>villainTalk(loc,"cult-reception","Attendant","Who was expecting the Captain?","One of our patrons commissioned a private acquisition. The Captain missed his appointment. I can give you no names."),false);
  if(has("cult-reception")&&!has("cult-agent"))act("Approach the man with the silver eye",()=>villainTalk(loc,"cult-agent","Masked guest","You wear an unusual insignia.","A token of fellowship. Nothing more. The dead officer was expected to honour an agreement. If you have come in his place, you should speak to our patron's secretary. Do not mistake a borrowed invitation for membership."),false);
  if(s.id==="ehira-quihaj"&&has("cult-reception")&&has("warp-impression")&&!has("cult-agent"))
   act("Follow the attendant you recognised from the mortuary",()=>{
    villainTalk("cult","sana-introduced","Attendant","You were at Saint Drusus. I remember the way you stood apart from the others.","You saw me? Then I needn’t pretend we aren’t talking about the same man. Come with me. The secretary can hear you without the room listening in.");
   },false);
  if(has("cult-agent"))act("Request an audience with the patron’s secretary",()=>{flag("sana-introduced");note("A servant finally introduces you to Sana Vey.");},false);
  act("Return to hive",()=>go("hub"));return true;
 }
 if(loc==="lab"&&!has("halicor-introduced")){
  scene("Mechanicus annex","A locked cog-and-skull gate bars the passage. A data-adept works at a terminal beside a heavy servitor. Its serial plate has been polished until the original inscription is barely legible.");
  recallDialogue(loc,"Data-adept: The sanctum does not receive visitors without a verified acquisition reference.","Data-adept");
  if(!has("lab-annex"))act("Ask the data-adept about Ricardo’s consignments",()=>villainTalk(loc,"lab-annex","Data-adept","Does this annex handle the Captain’s consignments?","The Captain was an intermediary. The Magos still takes questions about the hab failures. He says the precinct has no business ruling on consecrated equipment, but you’ll need an acquisition reference to get past the gate."),false);
  if(has("lab-annex")&&!has("lab-servitor"))act("Examine the servitor’s identification plate",()=>{flag("lab-servitor");note("Its replacement plate is newer than the annex’s copy of the maintenance register. You make a note of both dates. Neither record says why it was changed.");},false);
  if(has("lab-servitor")&&!has("lab-dispatch"))act("Ask the adept why the serial was replaced",()=>villainTalk(loc,"lab-dispatch","Data-adept","Why was this machine re-registered?","It went out on loan and came back with a blank plate. I entered the new number because a machine without an ident cannot draw maintenance rations. The service station holds the duplicate. If you are here about a fault, start there."),false);
  if(has("lab-dispatch")&&!has("lab-sentry-cleared"))act("Approach the service station",()=>{if(test("Int",40)){flag("lab-sentry-cleared");note("You read the older serial aloud to the data-adept. She finds the duplicate, checks your acquisition reference and waves you through.");}else{note("The servitor classifies your presence as an unauthorised access attempt.");fight("Halicor Servitor","assets/NPCs/Servitor.png",10,"lab","lab-sentry-cleared");}},false);
  if(has("lab-sentry-cleared"))act("Request a formal audience using the ledger reference",()=>{flag("halicor-introduced");note("The data-adept reads the reference twice, then opens the gate. The Magos will receive you.");},false);
  act("Return to hive",()=>go("hub"));return true;
 }
 return false;
}
function antagonistExtras(loc){
 if(loc==="precinct"&&has("precinct-official")&&!has("hand-shadow")&&(has("hab-deliberate")||has("precinct-clear"))){
  act("Speak to the man waiting away from the queue",()=>villainTalk(loc,"hand-shadow","Man in a precinct coat","Are you waiting for the transfer desk as well?","Not today. I was thinking about the woman they turned away. We used to write her complaint down, at least. There is a side grille if they leave you standing. Try not to give them the original of anything you can’t get back."),false);
 }
 if(loc==="precinct"&&has("hand-shadow")&&(has("precinct-access")||has("tattoo"))&&!has("dieter-warning")){
  act("Ask the observer why the shift roster was taken down",()=>villainTalk(loc,"dieter-warning","Dieter Voss","You knew about the side grille. Who ordered the transfer?",
   has("precinct-clerk-on-record")?"Inspector Dieter Voss. My office handles exceptional transfers. I see you have a signature now. Do tell the clerk their conduct is under review."
   :"Inspector Dieter Voss. I ordered a transfer, not a public inquiry. You seem to have got your visit without putting a name on it. I recognise the courtesy. I would not mistake it for permission to proceed."),false);
 }
 if(loc==="precinct"&&has("dieter-warning")&&has("xeno")&&!has("dieter-exposed")&&!has("xenodestroyed")&&!has("xenosecured")){
  act("Confront Voss with the freight ledger",()=>villainTalk(loc,"dieter-exposed","Dieter Voss",voice(s.id,"dieter","Your office is implicated in the ledger."),"You think that ledger will protect you? Half the signatures in it belong to men who can have you declared a heretic before the next shift. I have kept this district functioning while your precious authorities looked the other way. If you send that record, understand that you are not merely accusing me."),false);
 }
 if(loc==="cult"&&has("sana-introduced")&&has("cult-access")&&!has("inandara-introduced")&&(has("cult-fragment")||has("cult-index"))){
  act("Accept Sana’s invitation to the private salon",()=>villainTalk(loc,"inandara-introduced","Inandara Vey",voice(s.id,"inandara","What was Ricardo meant to deliver?"),"My dear, Sana takes our little society far too seriously. The Captain was an entertaining man, but terribly unreliable. Do sit down. You look as though you have spent the entire day in the company of people who mistake suspicion for intelligence. Whatever my sister has promised you, remember that a private archive is a privilege, not a right."),false);
 }
}
