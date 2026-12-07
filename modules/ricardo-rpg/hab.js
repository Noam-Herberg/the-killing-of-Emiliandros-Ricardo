/* The ruined hab: infer what happened here before asking who did it. */
function habChapter(){
 scene("Ricardo’s hab unit",has("hab-deliberate")
  ?"Someone made sure that this unit would burn. The neighbours’ washing still hangs across the landing. Whatever the blast was meant to bury, its author was interested in Ricardo’s rooms alone."
  :"The lift refuses to stop at the Captain’s level, so you climb the last flight. A kettle whistles behind a neighbour’s door. Across the landing a wax seal swings from its cord, attached to nothing. Where Ricardo’s door used to be there is a dark rectangle, open to the weather.");
 if(!has("hab-landlady")){
  act("Speak to the stack warden",()=>{
   flag("hab-landlady");
   const line="I was in Twelve when it went. They told us the line had ruptured. Then the maintenance servitor came through asking why I’d filed a fire report when the line was still working. You try explaining the difference to one of those things.";
   RicardoRules.rememberDialogue(s,"hab","What did you see that night?",line,"Stack warden");
   RicardoWorld.record(s,"Stack warden",line,"statement");note("Stack warden: "+line);
  },false);
 }
 if(has("hab-landlady")&&!has("hab-witness"))act("Ask whether anyone left Ricardo’s rooms before the alarm",()=>{acquire("hab-witness");const line="The woman who runs his bar came down the landing before the alarm. I recognised her from the deliveries. She was in a hurry. I thought nothing of it at the time.";RicardoRules.rememberDialogue(s,"hab","Did you see anyone leave?",line,"Stack warden");RicardoWorld.record(s,"Stack warden",line,"statement");},false);
 recallDialogue("hab","","Stack warden");
 inspectEvidence("hab-break","the ruined doorway","The destruction stops at the edge of Ricardo’s rooms. The other units’ doors are scorched, but their frames are still square.");
 inspectEvidence("hab-service","the maintenance servitor’s record","The service log puts the supply line in working order just after the reported blast.");
 if(!has("hab-invite"))
  act("Check the stack warden’s undelivered post",()=>{
   acquire("hab-invite","A rain-spotted copy of a reception invitation gives the Observatory’s address. A silver eye is stamped below Ricardo’s name.");
   flag("observatory-known");
  },false);
 act("Return to hive",()=>go("hub"),false);
}
