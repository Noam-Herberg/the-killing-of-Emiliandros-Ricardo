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
 evidenceSelection=evidenceSelection.filter(k=>available.some(([id])=>id===k));
 const cards=new Map();
 for(const [id,[title,type,detail]] of available){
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
   else evidenceSelection=[...evidenceSelection,id].slice(evidenceMode==="combine"?-2:-1);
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
  explain.textContent="These sources are still on record but have no further use on the evidence desk.";
  filed.append(explain);
  const list=document.createElement("dl");
  for(const [, [title,type,detail]] of archive){
   const term=document.createElement("dt");term.textContent=title+" · "+type;
   const desc=document.createElement("dd");desc.textContent=detail;
   list.append(term,desc);
  }
  filed.append(list);box.append(filed);
 }
 if(!available.length){controls.hidden=true;searchBar.hidden=true;grid.hidden=true;selection.hidden=true;submit.hidden=true;}
 function filterCards(){
  const words=evidenceFilter.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count=0;
  for(const [id,{shell}] of cards){
   const text=RicardoEvidence.items[id].join(" ").toLowerCase();
   shell.hidden=!words.every(word=>text.includes(word));
   if(!shell.hidden)count++;
  }
  searchStatus.textContent=!available.length?"No active evidence.":"Active: "+(words.length?count+" of ":"")+available.length+" "+(available.length===1?"clue":"clues");
 }
 search.oninput=()=>{evidenceFilter=search.value;grid.scrollTop=0;filterCards();};
 filterCards();
 function updateDesk(){
  const combining=evidenceMode==="combine",limit=combining?2:1;
  hint.textContent=!available.length?"Follow a lead in your case notes to find something new.":combining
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
    RicardoRules.rememberDialogue(s,loc,(analysing?"[Analyse: ":"[Present: ")+RicardoEvidence.items[id][0]+"]",c.reply,analysing?"Command spool":evidenceSpeakers[loc]);
    RicardoWorld.record(s,loc,c.reply,"statement");
    note((analysing?"Command spool":evidenceSpeakers[loc])+": "+c.reply);
    evidenceMessage=c.reply;
    advance();changed=true;
   }else evidenceMessage=r.status==="known"
    ?"This evidence is already on the record."
    :r.status==="premature"?"This looks relevant, but you’re missing part of the witness’s account."
    :r.reaction||"This doesn’t address the current question.";
  }
  evidenceSelection=[];
  if(changed){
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
function investigationActions(loc){
 if(loc==="bar"){
  inspectEvidence("bar-ledger","the counter's account book","The last obscura delivery entries have been crossed through. A later demand is written in a different hand.",["molly-work"]);
  inspectEvidence("bar-token","the discarded tally token","Under Ricardo's booth you find a cheap token stamped with a serpent and the initials R.V.",["molly-work"]);
  inspectEvidence("bar-photo","the worn family pict","A small photograph is tucked into the edge of a devotional print. Its inscription identifies the younger woman as Molly's sister.",["bar-obscura"]);
  inspectEvidence("bar-note","the torn vox transcript","Molly leaves the counter to deal with a customer. A torn message protrudes from beneath the till. It threatens a girl if R.V. is disappointed.",["bar-obscura"]);
  if(has("rescued")&&!has("den-proof")&&s.world.molly!=="arrested")
   act("Ask Molly’s sister what she heard",()=>{
    const statement="I heard Rex on the other side of the shutter. He said two names: Ricardo and Renzo. Then he told Molly she could have me back once they were dead. After the siren I heard her outside, asking for me. They never opened the door.";
    acquire("den-proof",statement);
    RicardoRules.rememberDialogue(s,loc,"What did you hear Rex tell Molly?",statement,"Molly’s sister");
    RicardoWorld.record(s,"Molly’s sister",statement,"statement");
   });
  if(has("confession")&&!has("obscura"))act("Follow Molly's directions to the obscura cache",()=>{acquire("obscura","Behind a false panel in a disused storeroom you find the hidden supplies and accounts.");s.world.money+=25});
 }
 if(loc==="precinct"){
  inspectEvidence("precinct-order","the posted requisition","A sealed administrative copy bears the same transfer reference as the hospital register.",["precinct-official"]);
  inspectEvidence("freight-index","the public freight register","The index lists old warehouse identifiers and their corresponding bay numbers.",["precinct-official"]);
  if(has("precinct-access")&&!has("tattoo"))act("Examine Renzo's remains",()=>acquire("tattoo",s.world.events.includes("hand-transfer")?"An escort gives you a minute at the annex slab. Beneath Renzo’s sleeve you make out a tattoo laid out like a freight code.":"Beneath Renzo’s sleeve is a tattoo that looks more like a location code than devotional imagery."));
  if(has("xeno-location")&&!has("xeno"))act("Visit the disused freight bay",()=>acquire("xeno","Inside a sealed container you find xenotech artefacts and a detailed transaction ledger."));
 }
 if(loc==="study"){
  inspectEvidence("study-cipher","the coded inventory","The entries use old Guard field references rather than ordinary addresses.");
  inspectEvidence("study-map","the regimental campaign map","The grid annotations match the style of the inventory. Ricardo has circled a handful of reference points.");
  if(s.id==="hogan-reams"&&has("study-cipher")&&!has("study-hogan-grid"))
   act("Reconstruct the 442nd’s old field grid",()=>acquire("study-hogan-grid",
    "Supply taught you to offset each reference one square west of the stated grid. Ricardo kept using the trick after Khepra."),false);
  if(has("pict-location")&&!has("pict"))act("Open the identified military locker",()=>acquire("pict","A sealed locker contains campaign trophies and a pict recording of Commissar Henrietta's death."));
 }
 if(loc==="cult"){
  inspectEvidence("cult-program","the reception programme","On the cover, a single break in the upper stroke interrupts the printed eye.",["sana-deal"]);
  inspectEvidence("cult-fragment","the damaged dataslate","You copy a fragment of the coordinate string before the attendant closes the file.",["cult-access"]);
  inspectEvidence("cult-index","the antiquities catalogue","An annotation links the repeated reference to a repository.",["cult-access"]);
  if(has("tome-location")&&!has("tome"))act("Search the hidden repository",()=>acquire("tome","The Mortis Abomina lies wrapped in a cloth marked with protective devotional seals."));
 }
 if(loc==="lab"&&has("halicor-ricardo")&&!has("labwon")&&!has("lab-access"))
  inspectEvidence("lab-return","the return docket on the cogitator","The docket calls the shipment routine salvage. The characters in the margin look like a freight serial.");
 if(loc==="lab"&&(has("labwon")||has("lab-access"))){
  const purged=s.world.events.includes("halicor-purge");
  inspectEvidence("lab-trace",purged?"the servitor’s backup spool":"the servitor command archive",
   purged?"Halicor wiped the local archive, but a servitor retained the execution order in its offline spool.":"A recovered command trace links Halicor to the detonation order.");
 }
}


// The trail changes under faction pressure without turning into a dead end.
function vipersChapter(){
 const moved=s.world.events.includes("viper-transfer"),scouted=has("den-scouted")||has("works-help"),rescued=has("rescued");
 const plan=RicardoRules.viperApproach({moved,scouted});
 const description=rescued?"The holding room is empty. Nobody has come to put the chain back on the door."
  :moved?"The ration depot is empty. Fresh boot prints and a length of chain lead to a second shutter further down the service road. Two voices argue inside over whose watch it was."
  :"A white serpent flakes off the shutter behind the ration depot. Inside, a water pipe rattles in short bursts. Someone is keeping time by hitting it against the wall.";
 scene(moved?"Viper depot":"Viper den",description,"assets/NPCs/Rex.png");
 if(!rescued){
  const release=(text)=>{clue("rescued",text);go("bar");};
  if(!scouted)act("Watch the shutter from the service road",()=>{
   flag("den-scouted");note(moved?"A dosimeter alarm pulls the guards away from the side door for a few seconds at a time.":"A ration servitor uses a side door. The sentry never looks up when it passes.");
  },false);
  else proseBlock($("scene"),[moved?"Wait for the dosimeter alarm and there’s a short window at the side door.":"The guard ignores the side door when the ration servitor comes through."],"hint");
  if(s.world.money>=plan.bribe)act("Buy a guard’s cooperation · "+plan.bribe+" thrones",()=>{
   if(RicardoWorld.spend(s,plan.bribe))release("The guard takes your thrones. She is waiting outside before he has finished counting.");
  });
  else proseBlock($("scene"),["The watch will take "+plan.bribe+" thrones to look the other way. You can still find another way in."],"hint");
  if(s.id==="scratch"&&scouted&&has("bar-token"))
   act("Call in an old favour with the watch · Fel",()=>{
    if(test("Fel",moved?28:45))release("The guard recognises you. You put the old tally token down and tell him to call the debt square. He unlocks the side door without looking back.");
    else {note("The watch recognises you, but that makes him less willing to risk Rex’s attention.");fight("Viper Ganger","assets/NPCs/Viper.png",plan.guard,"bar","rescued");}
   });
  act("Slip past the guard · Ag",()=>{
   if(test("Ag",plan.stealth))release("You get her through the side door without raising the alarm.");
   else fight("Viper Ganger","assets/NPCs/Viper.png",plan.guard,"bar","rescued");
  });
  act("Demand Rex release her",()=>fight("Rex Varn","assets/NPCs/Rex.png",plan.rex,"bar","rescued"));
 }
 act("Return to hive",()=>go("hub"));
}


function ritualChapter(){
 const done=has("ritualwon"),fortified=has("cult-alert")||s.world.events.includes("cult-fortify");
 const weak=fortified?12:8,full=fortified?16:12;
 scene("The Door Beneath Starlight",done
  ?"The circle is broken. The chamber smells of extinguished incense and scorched stone. For the moment, the Door remains closed."
  :"Above the celebrants, a mechanical heaven turns. Inandara Vey has stopped reading from the lectern. She knows the next words by heart. A guard studies the main stair, but the outer ring passes close to the gallery where you stand.",
  "assets/NPCs/Inandara.png");
 if(!done){
  if(fortified)proseBlock($("scene"),["The celebrants have posted extra watchers. The main stair will be the hard way in."],"hint");
  inspectEvidence("ritual-margin","the diagram in the tome’s margin","The scribe’s diagram shows a point where the outer ring is supposed to break.");
  inspectEvidence("ritual-floor","the outer ring from the gallery","A brass station matches the break in the drawing. Its insulator is loose enough to lift.");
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
