/* Small, interconnected districts. New material is adaptation, not tabletop canon. */
function districtTalk(loc,speaker,id,label,question,line,evidence){
 if(has(id))return;
 act(label,()=>{flag(id);RicardoRules.rememberDialogue(s,loc,question,line,speaker);RicardoWorld.record(s,speaker,line,"statement");note(speaker+": "+line);if(evidence)acquire(evidence);},false);
}
function districtChapter(loc){
 if(loc==="works"){
  scene("Manufactorum canteen","The shift bell sounds. Men and women in grey work robes queue for a ladle of nutrient broth beneath a portrait of the Emperor. A timekeeper checks ration cards with the solemnity of a priest. At a corner table, a woman with a brass union of fingers counts out her wages.");
  recallDialogue(loc,"Timekeeper Edda: If you're selling something, wait until the shift ends. If you're collecting a debt, there isn't anything left.","Timekeeper Edda");
  districtTalk(loc,"Timekeeper Edda","works-intro","Ask about Ricardo’s deliveries","Did the Captain have business here?","He used to pay runners to carry little parcels through the service gate. I didn't ask what was in them. We get docked a day's rations if we hold up a consignment, and a week if we ask what it contains. The Captain paid on time, at least.");
  if(has("works-intro")){
   inspectEvidence("works-chit","the discarded gate chit","A gate chit for G–17 has CANCELLED punched through the coiled serpent. It is dated shift 114.");
   districtTalk(loc,"Timekeeper Edda","works-runners","Ask what happened when the deliveries stopped","Did the runners keep coming?","For a fortnight. G–17 was the one they kept coming back for. I told them it was cancelled, but they wanted their money anyway. One of them threatened to bring his boss down here. I told him to try the overseer’s door first.", "works-account");
  }
  if(has("viperlead")&&!has("works-help")&&!has("rescued"))act("Ask Edda about the old ration depot",()=>{flag("works-help");note("Edda describes the relief watch and a service entrance. You can use this when approaching the holding site.");},false);
 }
 if(loc==="market"){
  if(has("market-brill-withdrawn")){
   scene("Underhive market","Beneath the transit pylons, Brill’s usual corner has gone dark. Someone is selling locks across the aisle. Nobody is selling keys.");
   act("Return to hive",()=>go("hub"),false);return;
  }
  scene("Underhive market","Beneath the transit pylons, traders sell reclaimed filters, saints' medals and lengths of cable stripped from dead machines. A boy carries a cage of pale sump creatures through the crowd. A fence named Brill watches your hands rather than your face.");
  recallDialogue(loc,"Brill: Nothing here is stolen. Nothing here is new, either. That's the beauty of salvage.","Brill");
  districtTalk(loc,"Brill","market-intro","Ask about Ricardo’s trade","Did Ricardo buy from you?","Not from me. He dealt in things that could buy this entire market. There was a freight broker who used to come down here to hire loaders. Never gave his real name. I kept the delivery slips because he had a habit of forgetting what he owed.");
  if(has("market-intro"))inspectEvidence("market-freight","the broker’s freight slips","The loaders’ slips give landmarks for the old bay codes, even the ones no longer in use.");
  if(has("xeno")&&!has("market-hamo"))districtTalk(loc,"Brill","market-hamo","Ask about the name in the ledger","Have you heard of Hamo?","That's a name you don't want to use too loudly. A cold trader, if the rumours are true. The last loaders he hired were paid to leave the district. I stayed because my family is here. Don't ask me where he's gone; I don't know.");
  if(s.world.money>=4&&!has("market-supply"))act("Buy a salvaged medicae kit · 4 thrones",()=>{if(RicardoWorld.spend(s,4)){flag("market-supply");s.med++;note("You acquire a sealed medicae kit.");}});
 }
 if(loc==="barracks"){
  scene("Purinan 442nd quarters","Temporary regimental quarters occupy an old freight hall. Boots strike the deck in unison. A faded company standard hangs above a table of names of the fallen. Sergeant Voss stands beside a crate of personal effects, carefully sorting letters that will never reach their recipients.");
  recallDialogue(loc,"Sergeant Voss: The Captain's name is on the remembrance roll. If you knew him, you may leave something there.","Sergeant Voss");
  districtTalk(loc,"Sergeant Voss","barracks-intro","Ask about Ricardo’s service","What was Ricardo like in the Guard?","He remembered the names of men other officers couldn't recognise in daylight. He could also get a requisition signed that ought never to have made it past the quartermaster. We needed both talents at Khepra. You can honour the first without pretending the second didn't exist.");
  if(has("barracks-intro"))inspectEvidence("barracks-grid","the old supply chart","The old Khepra supply chart shows the 442nd’s shifted grid and marks a reserve store at C–9.");
  if(has("pict")&&!has("barracks-remembrance"))districtTalk(loc,"Sergeant Voss","barracks-remembrance","Ask about the regiment’s dead","How do you remember those who died at Khepra?","We read their names. Every one we have. Sometimes the official list is shorter than the one we keep ourselves. We don't discuss the difference with the Commissariat.");
  if(!has("barracks-tribute"))act("Leave a tribute at the remembrance roll",()=>{flag("barracks-tribute");note("You leave a small votive candle beneath Ricardo’s name.");},false);
 }
 act("Return to hive",()=>go("hub"),false);
}
