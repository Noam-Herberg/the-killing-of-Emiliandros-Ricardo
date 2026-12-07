/* Staged antagonist encounters: the evidence trail precedes the principals. */
function villainTalk(loc,id,speaker,question,reply){flag(id);RicardoRules.rememberDialogue(s,loc,question,reply,speaker);RicardoWorld.record(s,speaker,reply,"statement");note(speaker+": "+reply);}
function antagonistPrelude(loc){
 if(loc==="cult"&&!has("sana-introduced")){
  scene("Observatory reception","A liveried attendant checks invitations beneath a painted firmament. Guests in masks drift between alcoves. A man with a silver eye at his collar watches you from a distance.");
  recallDialogue(loc,"Attendant: The patron receives invited guests only. You may leave a message.","Attendant");
  if(!has("cult-reception"))act("Ask who arranged Ricardo’s invitation",()=>villainTalk(loc,"cult-reception","Attendant","Who was expecting the Captain?","One of our patrons commissioned a private acquisition. The Captain missed his appointment. I can give you no names."),false);
  if(has("cult-reception")&&!has("cult-agent"))act("Approach the man with the silver eye",()=>villainTalk(loc,"cult-agent","Masked guest","You wear an unusual insignia.","A token of fellowship. Nothing more. The dead officer was expected to honour an agreement. If you have come in his place, you should speak to our patron's secretary. Do not mistake a borrowed invitation for membership."),false);
  if(has("cult-agent"))act("Request an audience with the patron’s secretary",()=>{flag("sana-introduced");note("A servant finally introduces you to Sana Vey.");},false);
  act("Return to hive",()=>go("hub"));return true;
 }
 if(loc==="lab"&&!has("halicor-introduced")){
  scene("Mechanicus annex","A locked cog-and-skull gate bars the passage. A data-adept works at a terminal beside a heavy servitor. Its serial plate has been polished until the original inscription is barely legible.");
  recallDialogue(loc,"Data-adept: The sanctum does not receive visitors without a verified acquisition reference.","Data-adept");
  if(!has("lab-annex"))act("Ask the data-adept about Ricardo’s consignments",()=>villainTalk(loc,"lab-annex","Data-adept","Does this annex handle the Captain’s consignments?","Our records designate him as an intermediary. I have orders not to discuss individual consignments. The Magos has withdrawn from ordinary correspondence. Three of his assistants have been reassigned without notice."),false);
  if(has("lab-annex")&&!has("lab-servitor"))act("Examine the servitor’s identification plate",()=>{flag("lab-servitor");note("The serial has been ground down. A newer ident matches the annex's maintenance register. Someone has taken pains to obscure the machine's history.");},false);
  if(has("lab-servitor"))act("Request a formal audience using the ledger reference",()=>{flag("halicor-introduced");note("The data-adept reads the reference twice, then opens the gate. The Magos will receive you.");},false);
  act("Return to hive",()=>go("hub"));return true;
 }
 return false;
}
function antagonistExtras(loc){
 if(loc==="precinct"&&has("precinct-official")&&!has("dieter-warning")&&(has("hab-deliberate")||has("precinct-clear"))){
  act("Speak to the officer observing the intake desk",()=>villainTalk(loc,"dieter-warning","Dieter Voss",voice(s.id,"dieter","Who authorised the reassignment?"),"You seem to have mistaken a procedural irregularity for a licence to interfere. I am Inspector Voss. The Emperor's peace is maintained by people who understand jurisdiction. Go home. If you persist, the next requisition I sign may concern your own effects."),false);
 }
 if(loc==="precinct"&&has("dieter-warning")&&has("xeno")&&!has("dieter-exposed")&&!has("xenodestroyed")&&!has("xenosecured")){
  act("Confront Voss with the freight ledger",()=>villainTalk(loc,"dieter-exposed","Dieter Voss",voice(s.id,"dieter","Your office is implicated in the ledger."),"You think that ledger will protect you? Half the signatures in it belong to men who can have you declared a heretic before the next shift. I have kept this district functioning while your precious authorities looked the other way. If you send that record, understand that you are not merely accusing me."),false);
 }
 if(loc==="cult"&&has("sana-introduced")&&has("cult-access")&&!has("inandara-introduced")){
  act("Accept Sana’s invitation to the private salon",()=>villainTalk(loc,"inandara-introduced","Inandara Vey",voice(s.id,"inandara","What was Ricardo meant to deliver?"),"My dear, Sana takes our little society far too seriously. The Captain was an entertaining man, but terribly unreliable. Do sit down. You look as though you have spent the entire day in the company of people who mistake suspicion for intelligence. Whatever my sister has promised you, remember that a private archive is a privilege, not a right."),false);
 }
}
