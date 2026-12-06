/* Investigation interface: inspect, combine and present evidence without automatic solutions. */
let evidenceSelection=[],evidenceMode="combine",evidenceMessage="";
function acquire(id,description){if(RicardoEvidence.collect(s,id)){note("Evidence acquired: "+RicardoEvidence.items[id][0]);s.evidenceNotice=description||RicardoEvidence.items[id][2]}}
function inspectEvidence(id,label,description,requires=[]){if(!has(id)&&requires.every(has))act("Examine · "+label,()=>acquire(id,description))}
function evidenceDesk(loc){
 const available=RicardoEvidence.available(s);if(!available.length)return;
 const box=document.createElement("section");box.className="evidence-desk";const h=document.createElement("h3");h.textContent="Evidence dataslate";box.append(h);
 const hint=document.createElement("p");hint.className="hint";hint.textContent="Select two related clues to combine them. To challenge a witness, choose Present and select a single piece of evidence. Reviewing and testing connections does not advance the world clock.";box.append(hint);
 const controls=document.createElement("div");controls.className="evidence-controls";
 const canPresent=(RicardoEvidence.challenges[loc]||[]).length>0&&!(loc==="bar"&&s.world.molly==="arrested");
 if(!canPresent)evidenceMode="combine";
 for(const mode of canPresent?["combine","present"]:["combine"]){const b=document.createElement("button");b.textContent=mode==="combine"?"Combine clues":"Present to witness";b.setAttribute("aria-pressed",String(evidenceMode===mode));b.onclick=()=>{evidenceMode=mode;evidenceSelection=[];evidenceMessage="";render()};controls.append(b)}box.append(controls);
 const grid=document.createElement("div");grid.className="evidence-grid";
 evidenceSelection=evidenceSelection.filter(k=>available.some(([id])=>id===k));
 for(const [id,[title,type,detail]] of available){const b=document.createElement("button");b.className="evidence-card";b.setAttribute("aria-pressed",String(evidenceSelection.includes(id)));const small=document.createElement("small");small.textContent=type;const name=document.createElement("strong");name.textContent=title;const p=document.createElement("span");p.textContent=detail;b.append(small,name,p);b.onclick=()=>{if(evidenceSelection.includes(id))evidenceSelection=evidenceSelection.filter(k=>k!==id);else evidenceSelection=[...evidenceSelection,id].slice(evidenceMode==="combine"?-2:-1);evidenceMessage="";render()};grid.append(b)}box.append(grid);
 const submit=document.createElement("button");submit.className="evidence-submit";submit.textContent=evidenceMode==="combine"?"Test connection":"Present selected evidence";submit.disabled=evidenceSelection.length!==(evidenceMode==="combine"?2:1);
 submit.onclick=()=>{if(evidenceMode==="combine"){const r=RicardoEvidence.combine(s,...evidenceSelection);evidenceMessage=r.status==="success"?"New deduction: "+RicardoEvidence.items[r.id][0]+". "+RicardoEvidence.items[r.id][2]:r.status==="known"?"You have already established that connection.":"These clues do not establish a useful connection.";if(r.status==="success")note(evidenceMessage)}else{const id=evidenceSelection[0],r=RicardoEvidence.present(s,loc,id);if(r.status==="success"){const c=r.challenge;const speaker=loc==="bar"?"Molly":loc==="precinct"?"Duty securitor":loc==="cult"?"Sana Vey":"Your analysis";s.lastDialogue={loc,text:c.reply,question:"[Present: "+RicardoEvidence.items[id][0]+"]"};RicardoWorld.record(s,loc,c.reply,"statement");note(speaker+": "+c.reply);evidenceMessage="New lead established. Further options may now be available.";advance()}else evidenceMessage="That evidence does not address the current question. Consider what the witness has said."}evidenceSelection=[];render()};box.append(submit);
 if(evidenceMessage){const p=document.createElement("p");p.className="dialogue";p.setAttribute("role","status");p.textContent=evidenceMessage;box.append(p)}
 if(s.evidenceNotice){const p=document.createElement("p");p.className="hint";p.textContent=s.evidenceNotice;box.append(p)}
 $("scene").append(box)
}
function investigationActions(loc){
 if(loc==="bar"){
  inspectEvidence("bar-ledger","the counter's account book","The last obscura delivery entries have been crossed through. A later demand is written in a different hand.",["molly-work"]);
  inspectEvidence("bar-token","the discarded tally token","Under Ricardo's booth you find a cheap token stamped with a serpent and the initials R.V.",["molly-work"]);
  inspectEvidence("bar-photo","the worn family pict","A small photograph is tucked into the edge of a devotional print. Its inscription identifies the younger woman as Molly's sister.",["bar-obscura"]);
  inspectEvidence("bar-note","the torn vox transcript","Molly leaves the counter to deal with a customer. A torn message protrudes from beneath the till. It threatens a girl if R.V. is disappointed.",["bar-obscura"]);
  if(has("confession")&&!has("obscura"))act("Follow Molly's directions to the obscura cache",()=>{acquire("obscura","Behind a false panel in a disused storeroom you find the hidden supplies and accounts.");s.world.money+=25});
 }
 if(loc==="precinct"){
  inspectEvidence("precinct-order","the posted requisition","A sealed administrative copy bears the same transfer reference as the hospital register.",["precinct-official"]);
  inspectEvidence("freight-index","the public freight register","The index lists old warehouse identifiers and their corresponding bay numbers.",["precinct-official"]);
  if(has("precinct-access")&&!has("tattoo"))act("Examine Renzo's remains",()=>acquire("tattoo","Beneath Renzo's sleeve is a tattoo that looks more like a location code than devotional imagery."));
  if(has("xeno-location")&&!has("xeno"))act("Visit the disused freight bay",()=>acquire("xeno","Inside a sealed container you find xenotech artefacts and a detailed transaction ledger."));
 }
 if(loc==="study"){
  inspectEvidence("study-cipher","the coded inventory","The entries use old Guard field references rather than ordinary addresses.");
  inspectEvidence("study-map","the regimental campaign map","The grid annotations match the style of the inventory. Ricardo has circled a handful of reference points.");
  if(has("pict-location")&&!has("pict"))act("Open the identified military locker",()=>acquire("pict","A sealed locker contains campaign trophies and a pict recording of Commissar Henrietta's death."));
 }
 if(loc==="cult"){
  inspectEvidence("cult-program","the reception programme","The printed eye emblem is identical to the one found in the mortuary.",["sana-deal"]);
  inspectEvidence("cult-fragment","the damaged dataslate","You copy a fragment of the coordinate string before the attendant closes the file.",["cult-access"]);
  inspectEvidence("cult-index","the antiquities catalogue","An annotation links the repeated reference to a repository.",["cult-access"]);
  if(has("tome-location")&&!has("tome"))act("Search the hidden repository",()=>acquire("tome","The Mortis Abomina lies wrapped in a cloth marked with protective devotional seals."));
 }
 if(loc==="lab"&&has("labwon"))inspectEvidence("lab-trace","the servitor command archive","A recovered command trace links Halicor to the detonation order.");
}
