/* Investigation interface: inspect, combine and present evidence without automatic solutions. */
let evidenceSelection=[],evidenceMode="combine",evidenceMessage="",evidenceFilter="",evidenceArchiveOpen=false;
function acquire(id,description){if(RicardoEvidence.collect(s,id)){note("Evidence acquired: "+RicardoEvidence.items[id][0]);s.evidenceNotice="Recorded: "+RicardoEvidence.items[id][0]+". "+(description||RicardoEvidence.items[id][2])}}
function inspectEvidence(id,label,description,requires=[]){if(!has(id)&&requires.every(has))act("Examine · "+label,()=>acquire(id,description),false)}
const evidenceSpeakers={bar:"Molly",precinct:"Duty securitor",cult:"Sana Vey",lab:"Magos Halicor"};
function evidenceDesk(loc){
 const {active:available,archive}=RicardoEvidence.inventory(s,deductions);
 if(!available.length&&!archive.length)return;
 const box=document.createElement("section");
 box.className="evidence-desk";
 box.setAttribute("aria-labelledby","evidence-heading");
 const h=document.createElement("h3");
 h.id="evidence-heading";
 h.tabIndex=-1;
 h.textContent="Evidence dataslate";
 box.append(h);
 const hint=document.createElement("p");
 hint.className="hint";
 box.append(hint);
 const controls=document.createElement("div");
 controls.className="evidence-controls";
 const canPresent=Boolean(evidenceSpeakers[loc])&&(loc!=="bar"||s.world.molly!=="arrested");
 if(!canPresent)evidenceMode="combine";
 const analysing=loc==="lab"&&(has("lab-access")||has("labwon"));
 const activeIds=new Set(available.map(([id])=>id));
 const presentIds=new Set(canPresent?[...available,...archive].filter(([id])=>RicardoEvidence.canPresent(s,loc,id)).map(([id])=>id):[]);
 const pool=[...available,...archive.filter(([id])=>presentIds.has(id))];
 const inMode=id=>(evidenceMode==="combine"?activeIds:presentIds).has(id);
 const modeButtons=new Map();
 for(const mode of canPresent?["combine","present"]:["combine"]){
  const b=document.createElement("button");
  b.textContent=mode==="combine"?"Combine clues":analysing?"Analyse evidence":"Present to "+evidenceSpeakers[loc];
  b.onclick=()=>{
   if(evidenceMode===mode)return;
   evidenceMode=mode;evidenceSelection=[];evidenceMessage="";updateDesk();
  };
  controls.append(b);modeButtons.set(mode,b);
 }
 box.append(controls);
 const searchBar=document.createElement("label");
 searchBar.className="evidence-search";
 const search=document.createElement("input");
 search.type="search";search.placeholder="Name, type or detail";
 search.value=evidenceFilter;
 const searchText=document.createElement("span");
 searchText.textContent="Search the dataslate";
 searchBar.append(searchText,search);box.append(searchBar);
 const searchStatus=document.createElement("p");
 searchStatus.className="hint evidence-count";
 searchStatus.setAttribute("aria-live","polite");
 box.append(searchStatus);
 const grid=document.createElement("div");
 grid.className="evidence-grid";
 evidenceSelection=evidenceSelection.filter(inMode);
 const cards=new Map();
 for(const [id,[title,type,detail]] of pool){
  const shell=document.createElement("article");
  shell.className="evidence-card-shell";
  const b=document.createElement("button");
  b.className="evidence-card";
  b.textContent=title;
  b.setAttribute("aria-describedby","evidence-type-"+id+" evidence-detail-"+id);
  const small=document.createElement("small");small.id="evidence-type-"+id;small.textContent=type;
  const p=document.createElement("span");p.id="evidence-detail-"+id;p.textContent=detail;
  shell.append(small,b,p);
  b.onclick=()=>{
   if(evidenceSelection.includes(id))evidenceSelection=evidenceSelection.filter(k=>k!==id);
   else if(inMode(id))evidenceSelection=[...evidenceSelection,id].slice(evidenceMode==="combine"?-2:-1);
   evidenceMessage="";
   // Update controls in place: rebuilding the desk loses keyboard focus and scroll.
   updateDesk();
  };
  grid.append(shell);cards.set(id,{b,shell});
 }
 box.append(grid);
 const selection=document.createElement("p");
 selection.className="hint evidence-selection";
 selection.setAttribute("aria-live","polite");
 box.append(selection);
 const submit=document.createElement("button");
 submit.className="evidence-submit";
 box.append(submit);
 const result=document.createElement("p");
 result.className="dialogue evidence-result";
 result.setAttribute("role","status");
 result.tabIndex=-1;
 box.append(result);
 const back=document.createElement("button");
 back.className="evidence-back";
 back.textContent="Back to scene actions";
 back.onclick=()=>$("actions").focus();
 box.append(back);
 if(archive.length){
  const filed=document.createElement("details");
  filed.className="evidence-archive";
  filed.open=evidenceArchiveOpen;
  filed.ontoggle=()=>{if(filed.isConnected)evidenceArchiveOpen=filed.open;};
  const summary=document.createElement("summary");
  summary.textContent="Filed evidence ("+archive.length+")";
  filed.append(summary);
  const explain=document.createElement("p");
  explain.className="hint";
  explain.textContent="These sources are still on record. A witness may have a specific response to a filed clue.";
  filed.append(explain);
  const list=document.createElement("dl");
  for(const [, [title,type,detail]] of archive){
   const term=document.createElement("dt");term.textContent=title+" · "+type;
   const desc=document.createElement("dd");desc.textContent=detail;
   list.append(term,desc);
  }
  filed.append(list);box.append(filed);
 }
 if(!pool.length){controls.hidden=true;searchBar.hidden=true;grid.hidden=true;selection.hidden=true;submit.hidden=true;}
 function filterCards(){
  const words=evidenceFilter.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count=0;
  for(const [id,{shell}] of cards){
   const text=RicardoEvidence.items[id].join(" ").toLowerCase();
   shell.hidden=!inMode(id)||!words.every(word=>text.includes(word));
   if(!shell.hidden)count++;
  }
  const total=evidenceMode==="combine"?activeIds.size:presentIds.size;
  searchStatus.textContent=!total
   ?evidenceMode==="combine"?"No active evidence.":"Nothing on record to put to this witness right now."
   :(evidenceMode==="combine"?"Active: ":"Relevant here: ")+(words.length?count+" of ":"")+total+" "+(total===1?"clue":"clues");
  grid.hidden=!total;selection.hidden=!total;submit.hidden=!total;
  searchBar.hidden=!total;
 }
 search.oninput=()=>{evidenceFilter=search.value;grid.scrollTop=0;filterCards();};
 function updateDesk(){
  filterCards();
  const combining=evidenceMode==="combine",limit=combining?2:1;
  hint.textContent=combining&&!activeIds.size?"Follow a lead in your case notes to find something new.":combining
   ?"Select two related clues. Testing a connection doesn’t advance time."
   :analysing?"Select one piece of evidence to check against the records."
    :"Select one piece of evidence to put to "+evidenceSpeakers[loc]+".";
  for(const [mode,button] of modeButtons)button.setAttribute("aria-pressed",String(evidenceMode===mode));
  for(const [id,{b,shell}] of cards){
   const pressed=evidenceSelection.includes(id);
   b.setAttribute("aria-pressed",String(pressed));
   shell.dataset.selected=String(pressed);
  }
  const names=evidenceSelection.map(id=>RicardoEvidence.items[id][0]).join(" + ");
  selection.textContent=evidenceSelection.length?evidenceSelection.length+"/"+limit+" selected: "+names:"Nothing selected yet.";
  submit.textContent=combining?"Test connection":analysing?"Analyse selected evidence":"Present selected evidence";
  submit.disabled=evidenceSelection.length!==limit;
  result.textContent=evidenceMessage;
 }
 submit.onclick=()=>{
  let changed=false;
  if(evidenceMode==="combine"){
   const r=RicardoEvidence.combine(s,...evidenceSelection);
   if(r.status==="success"){
    evidenceMessage="New deduction: "+RicardoEvidence.items[r.id][0]+". "+RicardoEvidence.items[r.id][2];
    note(evidenceMessage);changed=true;
   }else evidenceMessage=r.status==="known"
    ?"You have already established that connection."
    :"These clues do not establish a useful connection.";
  }else{
   const id=evidenceSelection[0],r=RicardoEvidence.present(s,loc,id);
   if(r.status==="success"){
    const c=r.challenge;
    RicardoMolly.arm(s,c.id);
    RicardoRules.rememberDialogue(s,loc,(analysing?"[Analyse: ":"[Present: ")+RicardoEvidence.items[id][0]+"]",c.reply,analysing?"Command spool":evidenceSpeakers[loc]);
    RicardoWorld.record(s,loc,c.reply,"statement");
    note((analysing?"Command spool":evidenceSpeakers[loc])+": "+c.reply);
    evidenceMessage=c.reply;
    advance();changed=true;
   }else evidenceMessage=r.status==="known"
    ?"This evidence is already on the record."
    :r.status==="premature"?(r.reaction||"This looks relevant, but you’re missing part of the witness’s account.")
    :r.reaction||"This doesn’t address the current question.";
  }
  evidenceSelection=[];
  if(changed){
   pendingDecision=null;
   const scroll=evidenceFilter?0:grid.scrollTop;
   evidenceFilter="";
   render();
   const next=$("evidence").querySelector(".evidence-result");
   if(next){$("evidence").querySelector(".evidence-grid").scrollTop=scroll;next.focus();}
  }else{
   updateDesk();
   result.focus();
  }
 };
 updateDesk();
 $("evidence").append(box);
}
function publicObservatoryProgramme(){
 if(has("cult-program"))return;
 proseBlock($("scene"),["There are complimentary programmes on the table beside the drinks."],"hint");
 inspectEvidence("cult-program","the reception programme","On the cover, a single break interrupts the printed eye. A ribbon pasted over one item on the schedule reads WITHDRAWN.");
}
function investigationActions(loc){
 if(loc==="bar"){
  if(!has("molly-work")&&!RicardoMolly.route(s))proseBlock($("scene"),["The runners’ accounts are stacked under Molly’s hand. Ricardo’s booth by the stair is empty."],"hint");
  else if(!has("bar-obscura")&&!has("confession"))proseBlock($("scene"),["Molly lets you leaf through the counter book. The part of the booth they used to settle up is still littered with change."],"hint");
  else if(!has("confession")&&(!has("bar-photo")||!has("bar-note")))proseBlock($("scene"),["Molly lets you behind the counter. A pict is tucked into the devotional print, and a strip of vox-paper hangs below the till."],"hint");
  if(!RicardoMolly.route(s))inspectEvidence("bar-ledger","the counter's account book","The G–17 entries have been crossed through. A later demand repeats the number in a different hand; someone has stamped a coiled serpent beside it.",["molly-work"]);
  inspectEvidence("bar-token","the discarded tally token","Under Ricardo’s booth you find a cheap counter stamped with a serpent and R.V. The reverse reads G–17, PAY ON DEMAND, shift 118.",["molly-work"]);
  inspectEvidence("bar-photo","the worn family pict","A small pict is tucked into the edge of a devotional print. You turn it over: ‘To Molly, from your little Wren.’",["bar-obscura"]);
  inspectEvidence("bar-note","the torn vox transcript","A torn transcript protrudes from under the till. ‘R.V. expects payment,’ it reads. ‘Cross us again and your little Wren will wish you hadn’t.’",["bar-obscura"]);
  witnessBar();
  if(has("confession")&&!has("obscura"))act("Follow Molly's directions to the obscura cache",()=>{acquire("obscura","Behind a false panel in a disused storeroom you find the hidden supplies and accounts.");s.world.money+=25});
 }
 if(loc==="precinct"){
  inspectEvidence("precinct-order","the posted requisition","The posted requisition is for intake M–31. It records custody passing at the third bell, after routine release.",["precinct-official"]);
  inspectEvidence("freight-index","the public freight register","Several bays are listed under their old codes. The index gives landmarks rather than street names.",["precinct-official"]);
  if(has("precinct-access")&&!has("tattoo"))act("Examine Renzo's remains",()=>acquire("tattoo",s.world.events.includes("hand-transfer")?"An escort gives you a minute at the annex slab. Inside Renzo’s sleeve the ink reads K–4, beside a tiny set of freight scales.":"Inside Renzo’s sleeve the ink reads K–4, beside a tiny set of freight scales."));
  if(has("xeno-location")&&!has("xeno"))act("Visit the disused freight bay",()=>acquire("xeno","Inside a sealed container you find prohibited artefacts and a transaction ledger. Someone has listed each consignment separately."));
 }
 if(loc==="study"){
  inspectEvidence("study-cipher","the coded inventory","Ricardo listed a sealed locker at C–9. The inventory heading gives a regiment rather than a street address: Purinan 442nd.");
  inspectEvidence("study-map","the regimental campaign map","The map carries the old 442nd field grid. Rectangles mark stores, one at C–9.");
  if(s.id==="hogan-reams"&&has("study-cipher")&&!has("study-hogan-grid"))
   act("Reconstruct the 442nd’s old field grid",()=>acquire("study-hogan-grid",
    "The 442nd displaced the grid at Khepra so the enemy couldn’t read its maps. You remember which set of stores lay at C–9."),false);
  if(has("pict-location")&&!has("pict"))act("Open the identified military locker",()=>acquire("pict","A sealed locker contains campaign trophies and a pict recording of Commissar Henrietta's death."));
 }
 if(loc==="cult"){
  publicObservatoryProgramme();
  if(has("cult-access")&&(!has("cult-fragment")||!has("cult-index")))proseBlock($("scene"),["The attendant has set out both records at a supervised reading table."],"hint");
  inspectEvidence("cult-fragment","the damaged dataslate","You copy the surviving tier next to asset 8–19. The aisle field is corrupted.",["cult-access"]);
  inspectEvidence("cult-index","the antiquities catalogue","A storage aisle has been pencilled into the margin of asset 8–19.",["cult-access"]);
  witnessSalon();
  if(has("tome-location")&&!has("tome"))act("Search the hidden repository",()=>acquire("tome","The Mortis Abomina lies wrapped in a cloth marked with protective devotional seals."));
 }
 if(loc==="lab"&&has("lab-assessment")&&!has("labwon")&&!has("lab-access"))
  inspectEvidence("lab-return","the return docket on the cogitator","Consignment H–27 is written beside Ricardo’s name and stamped routine salvage.");
 if(loc==="lab"&&(has("labwon")||has("lab-access"))){
  const purged=s.world.events.includes("halicor-purge");
  inspectEvidence("lab-trace",purged?"the servitor’s backup spool":"the servitor command archive",
   purged?"The local archive is empty. The servitor kept an earlier copy: Ricardo’s address, a detonation at the fire alarm, and a signed authorisation.":"The shift-clock log records the detonation at Ricardo’s address at the fire alarm. It carries an authorisation, not a time of death.");
 }
}


// The trail changes under faction pressure without turning into a dead end.
function vipersChapter(){
 const moved=s.world.events.includes("viper-transfer"),scouted=has("den-scouted")||has("works-help"),rescued=has("rescued");
 const plan=RicardoRules.viperApproach({moved,scouted});
 if(rescued){scene("Viper holding site","The holding room is empty. Nobody has come to put the chain back on the door.");act("Return to hive",()=>go("hub"));return;}
 if(!has("den-entered")){
  scene(moved?"Viper depot":"Viper den",moved?"The original depot stands empty. Fresh boot prints lead towards a second shutter. A ganger stands watch.":"A white serpent flakes off the shutter behind the ration depot. A ganger is checking ration containers. Beyond him, a water pipe rattles in short bursts.","assets/NPCs/Viper.png");
  recallDialogue("den","","Lookout");
  if(!has("den-lookout"))act("Speak to the lookout",()=>villainTalk("den","den-lookout","Lookout","Who runs this place?","Nobody gets in without Rex's word. Don't look at me like that. Last bloke who let someone through spent a week eating through a straw."),false);
  if(!has("den-scouted"))act("Watch the shutter from the service road",()=>{flag("den-scouted");note("The watch periodically leaves the side entrance unattended.");},false);
  if(scouted||has("den-lookout")){
   if(s.world.money>=plan.bribe)act("Buy a guard’s cooperation · "+plan.bribe+" thrones",()=>{if(RicardoWorld.spend(s,plan.bribe)){flag("den-entered");note("The guard opens the side door, but warns that the prisoner is in a locked room deeper inside.");}});
   if(s.id==="scratch"&&scouted&&has("bar-token"))act("Call in an old favour with the watch · Fel",()=>{if(test("Fel",moved?28:45)){flag("den-entered");note("The guard lets you through, settling an old debt.");}else fight("Viper Ganger","assets/NPCs/Viper.png",plan.guard,"den","den-entered");});
   act("Slip past the guard · Ag",()=>{if(test("Ag",plan.stealth))flag("den-entered");else fight("Viper Ganger","assets/NPCs/Viper.png",plan.guard,"den","den-entered");});
  }
 }else if(!has("den-cell-found")){
  scene("Inside the Viper depot","The passage smells of damp cloth and obscura. A ledger hangs beside a rack of ration tins. Behind one of several locked shutters, someone taps three times on a pipe.");
  if(!has("den-roster"))act("Examine the watch roster",()=>{flag("den-roster");note("The roster lists a separate watch for the rear holding room. A key is signed out to the shift boss.");},false);
  if(!has("den-voice"))act("Listen at the shutters",()=>{flag("den-voice");note("A woman answers when you mention Molly. She begs you not to leave her here.");},false);
  if(has("den-roster")&&has("den-voice"))act("Locate the rear holding room",()=>flag("den-cell-found"),false);
 }else{
  scene("The rear holding room",has("den-rex-met")?"Rex stands between you and the locked shutter. His smile has disappeared.":"A broad man in armoured leathers steps out of the adjoining office. He has the key on a chain around his wrist. The woman behind the shutter falls silent.", "assets/NPCs/Rex.png");
  recallDialogue("den","","Rex Varn");
  if(!has("den-rex-met"))act("Address the man with the key",()=>villainTalk("den","den-rex-met","Rex Varn",voice(s.id,"rex","Release the captive."),"You people come down here with your badges and your fine talk and think the world owes you a favour. Ricardo understood the arrangement until he decided he was too grand for it. The girl stays where she is until I decide otherwise. Now tell me why I shouldn't put you in the next room."),false);
  if(has("den-rex-met")){
   witnessDepot();
   if(!has("den-rex-threat"))act("Ask why Ricardo’s arrangement broke down",()=>villainTalk("den","den-rex-threat","Rex Varn","What did Ricardo do to you?","He thought he could walk away from a business we built together. Left my runners hungry and my creditors knocking. I made sure the people who worked for him understood what loyalty meant. That's all you need to know."),false);
   if(has("den-rex-threat")||has("works-help"))act("Distract Rex and reach the shutter · Ag",()=>{if(test("Ag",plan.stealth)){clue("rescued","You get the captive out through the service passage.");go("bar");}else fight("Rex Varn","assets/NPCs/Rex.png",plan.rex,"bar","rescued");});
   act("Demand Rex release her",()=>fight("Rex Varn","assets/NPCs/Rex.png",plan.rex,"bar","rescued"));
  }
 }
 act("Return to hive",()=>go("hub"));
}

function ritualChapter(){
 const done=has("ritualwon"),fortified=has("cult-alert")||s.world.events.includes("cult-fortify");
 const weak=fortified?12:8,full=fortified?16:12;
 scene("The Door Beneath Starlight",done
  ?has("vey-sana-breaks")
   ?"The last celebrant slips out through the gallery. Sana leaves the door open. Inandara is still at the lectern, speaking softly to a room that no longer answers."
   :"The circle is broken. The chamber smells of extinguished incense and scorched stone. For the moment, the Door remains closed."
  :has("ritual-inandara")||has("inandara-introduced")
   ?"Above the celebrants, a mechanical heaven turns. Inandara Vey has stopped reading from the lectern. She knows the next words by heart. A guard studies the main stair, but the outer ring passes close to the gallery where you stand."
   :"A mechanical heaven turns above a woman at a lectern. You can’t see her face yet. Above the main stair, a row of dark seats overlooks a ring of brass.",
  "assets/NPCs/Inandara.png");
 if(done&&has("vey-sana-breaks"))recallDialogue("ritual","","Sana Vey");
 if(!done){
  if(!has("ritual-inandara"))act("Listen to the woman at the lectern",()=>villainTalk("ritual","ritual-inandara","Inandara Vey",voice(s.id,"inandara","What are you doing?"),"Inandara Vey. You have come a very long way to interrupt a prayer. The Imperium promises its faithful that suffering has a purpose. We offer something rather more tangible. My sister believes our guests deserve an explanation. I believe they deserve a revelation. Stand aside and you may witness it."),false);
  recallDialogue("ritual","","Inandara Vey");
  witnessVigil();
  if(fortified)proseBlock($("scene"),["The celebrants have posted extra watchers. The main stair will be the hard way in."],"hint");
  inspectEvidence("ritual-margin","the diagram in the tome’s margin","A broken star marks a scored gap in the outer ring on the drawing.");
  inspectEvidence("ritual-floor","the outer ring from the gallery","The gallery-side station bears a broken star. A loose piece of brass bridges a gap beside it.");
  function breakCircle(stat,buff,success){
   if(test(stat,buff)){
    clue("ritualwon",success);note(success);
   }else{
    note("The ring flickers but doesn’t die. The guard turns towards the gallery.");
    fight("Open Eye ritual guard","assets/NPCs/Cultist.png",weak,"ritual","ritualwon");
   }
  }
  if(has("ritual-counterseal")){
   act("Isolate the loose station · Int",()=>breakCircle("Int",38,
    "The outer ring falls dark. Inandara speaks the final words into a silence that no longer answers."));
   if(s.id==="ehira-quihaj")act("Turn the chant against the circle · WP",()=>{
    s.world.corruption++;
    breakCircle("WP",40,"You wrest the last syllable from the chant. The brass ring buckles and the Door stays shut.");
   });
  }
  act("Disrupt the ritual",()=>fight("Open Eye ritual guard","assets/NPCs/Cultist.png",full,"ritual","ritualwon"));
 }
 act("Return to hive",()=>go("hub"));
}
