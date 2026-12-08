/* Evidence definitions and pure investigative rules. Flags are acquired facts, not UI selections. */
(function(root){
"use strict";
const items={
 "works-chit":["Manufactorum gate chit","Document","A serpent tally appears beside a cancelled delivery reference."],
 "works-account":["Timekeeper’s account","Testimony","Runners demanded payment for deliveries that never crossed the gate."],
 "market-freight":["Broker’s freight slips","Document","Obsolete freight bay identifiers are indexed against actual addresses."],
 "barracks-grid":["442nd supply chart","Document","The old regiment’s grid uses Ricardo’s offset notation."],
 "hab-spool":["Original maintenance spool","Object","The original servitor reading from the stack warden. It records a working supply line after the blast."],
 "hab-witness":["Stack warden’s account","Testimony","The warden remembers Molly leaving Ricardo’s landing before the alarm. She recognised her from earlier deliveries."],

 bulletin:["Official incident bulletin","Document","The hab explosion was attributed to a ruptured gas line."],
 "hab-break":["Blast confined to one unit","Observation","The neighbouring units still stand. The damage is concentrated on Ricardo’s rooms, not where the official bulletin put it."],
 "hab-service":["Unaffected supply line","Observation","A maintenance servitor recorded a working supply line just after the explosion. The unit’s fire brought the servitor to the landing, not a fault in the line."],
 "hab-deliberate":["Deliberate blast","Deduction","The damage and the service record contradict the accident report. Someone targeted Ricardo’s hab unit. This does not tell you who, or what killed him."],
 "hab-invite":["Invitation to the Observatory","Document","A forwarding copy for Ricardo gives a reception address and shows an eye stamped in silver."],
 body:["Medicae findings","Forensics","A projectile wound predates the fire."],
 records:["Mortuary transfer register","Document","Renzo's remains were requisitioned by the securitors before ordinary intake."],
 attacked:["Eye-shaped signet","Object","Recovered during the attack at Saint Drusus. Its design is distinctive but not yet identified."],
 visitors:["Attendant's account","Testimony","Well-dressed visitors were interested in Ricardo's possessions rather than his remains."],
 "bar-ledger":["Cancelled delivery entries","Document","A series of payments to runners ends abruptly. A later entry demands settlement."],
 "bar-token":["Serpent-marked tally token","Object","A serpent mark and the initials R.V. are stamped into a cheap metal counter."],
 "bar-alibi":["Molly's account","Testimony","She claims she remained at the bar throughout the night of Ricardo's death."],
 "bar-photo":["Family pict","Object","A worn pict of Molly with another young woman. The back reads: For my sister."],
 "bar-note":["Threatening vox transcript","Document","A torn message reads: R.V. expects payment. Remember what happens to the girl if you disappoint us."],
 "bar-obscura":["Molly's explanation","Testimony","Ricardo terminated his obscura arrangement with Rex Varn."],
 "bar-pressure":["Viper leverage","Deduction","The family pict identifies the girl mentioned in the message. Someone is threatening Molly through her sister."],
 viperlead:["Hostage location","Lead","Molly identifies the Viper holding site and asks for her sister to be returned safely."],
 "den-proof":["Sister's testimony","Testimony","She confirms the Vipers held her and used threats to compel Molly's obedience."],
 rescued:["Hostage freed","Event","Molly's sister has been freed from Viper custody."],
 confession:["Molly's confession","Testimony","Molly admits shooting Ricardo and Renzo under Viper coercion."],
 obscura:["Obscura cache","Object","Recovered supplies, Thrones and Viper financial records."],
 "blast-contradiction":["Contradictory cause of death","Deduction","The official gas-leak account fails to explain the pre-fire projectile injury."],
 "precinct-order":["Sealed requisition","Document","The posted order restricts access to Renzo. Its stamp and intake number can be checked against the mortuary register."],
 "precinct-clear":["Transfer discrepancy","Deduction","The hospital register and precinct requisition establish an exceptional transfer."],
 tattoo:["Renzo's tattoo","Observation","A coded sequence beside a small warehouse symbol."],
 "freight-index":["Freight district index","Document","Warehouse identifiers and bay numbers from the municipal freight register."],
 "xeno-location":["Xenotech cache coordinates","Deduction","The tattoo code matches a disused freight bay in the district index."],
 xeno:["Xenotech ledger","Document","A circle of buyers shared Ricardo’s freight routes. Hamo and a Mechanicus contact named Halicor appear in the ledger, but the signatures behind several precinct transactions are only initials."],
 "study-cipher":["Field-coded inventory","Document","A list of possessions indexed by old regimental grid references."],
 "study-map":["Regimental campaign map","Object","A map annotated with the field grid used by the Purinan 442nd."],
 "study-hogan-grid":["Hogan’s remembered field grid","Testimony","You remember how the 442nd shifted its grid around the reserve stores during the Khepra campaign."],
 "pict-location":["Military cache coordinates","Deduction","Matching the inventory and campaign map identifies a sealed locker."],
 pict:["Military pict recording","Object","Footage implicates Hogan in the disposal of Commissar Henrietta's body."],
 "cult-program":["Observatory programme","Document","A reception programme bears an eye with a break in its upper stroke."],
 "cult-link":["Identified eye emblem","Deduction","The break in the stroke is identical on the signet and the programme. The attacker carried the Observatory’s mark."],
 "cult-fragment":["Damaged dataslate fragment","Object","A damaged file contains a partial coordinate string and a repeated catalogue reference."],
 "cult-index":["Antiquities catalogue","Document","An annotated entry supplies the missing catalogue reference."],
 "tome-location":["Tome cache coordinates","Deduction","The fragment and catalogue identify the hidden repository."],
 tome:["Mortis Abomina","Object","A forbidden manuscript containing references to the Door Beneath Starlight."],
 "ritual-margin":["Tome’s marginal diagram","Document","A scribe has circled the point where the outer marks meet. The line is broken at one station."],
 "ritual-floor":["Broken station in the circle","Observation","One brass station on the outer ring has a loose insulator. Its mark matches the break in the scribe’s diagram."],
 "ritual-counterseal":["A break in the circuit","Deduction","Isolating the loose station could break the circle before the celebrants finish their chant."],
 "lab-return":["Mechanicus return docket","Document","The docket classifies a shipment received from Ricardo as routine salvage. Its serial prefix is identical to the one in the freight ledger."],
 "lab-audit":["Mismatched consignment","Deduction","The return docket and the freight ledger give the same shipment two incompatible descriptions. The servitor’s orders could establish which claim Halicor is willing to put on record."],
 "lab-trace":["Servitor command trace","Document","The spool records a signed task at Ricardo’s hab. Its clock can be checked against the medical findings."],
 "lab-link":["Independent detonation","Deduction","The medical findings and command trace establish two separate events."],
 blast:["Halicor's responsibility","Deduction","Halicor ordered the detonation after Ricardo had already been shot."]
};
const recipes=[
 {needs:["works-chit","works-account"],out:"bar-obscura-link"},
 {needs:["bar-ledger","works-chit"],out:"bar-obscura-link"},
 {needs:["tattoo","market-freight"],out:"xeno-location"},
 {needs:["study-cipher","barracks-grid"],out:"pict-location"},
 {needs:["bulletin","body"],out:"blast-contradiction"},
 {needs:["hab-break","hab-service"],out:"hab-deliberate"},
 {needs:["bar-ledger","bar-token"],out:"bar-obscura-link",title:"A dispute over payments",detail:"The tally mark turns up on cancelled deliveries and on the demand for payment. Someone wanted Ricardo to make good on a closed account."},
 {needs:["bar-photo","bar-note"],out:"bar-pressure"},
 {needs:["records","precinct-order"],out:"precinct-clear"},
 {needs:["tattoo","freight-index"],out:"xeno-location"},
 {needs:["study-cipher","study-map"],out:"pict-location"},
 {needs:["study-cipher","study-hogan-grid"],out:"pict-location"},
 {needs:["attacked","cult-program"],out:"cult-link"},
 {needs:["cult-fragment","cult-index"],out:"tome-location"},
 {needs:["xeno","lab-return"],out:"lab-audit"},
 {needs:["body","lab-trace"],out:"lab-link"},
 {needs:["ritual-margin","ritual-floor"],out:"ritual-counterseal"}
];
for(const r of recipes)if(!items[r.out]&&r.title&&r.detail)items[r.out]=[r.title,"Deduction",r.detail];
const has=(s,k)=>s.flags.includes(k);
function collect(s,k){if(!items[k]||has(s,k))return false;s.flags.push(k);s.clues.push(items[k][0]+": "+items[k][2]);return true}
function available(s){return Object.entries(items).filter(([id])=>has(s,id)&&!(id==="pict"&&has(s,"pictdestroyed"))&&!(id==="xeno"&&has(s,"xenodestroyed")))}
function combine(s,a,b){if(a===b||!available(s).some(([k])=>k===a)||!available(s).some(([k])=>k===b))return {status:"invalid"};const r=recipes.find(x=>x.needs.includes(a)&&x.needs.includes(b));if(!r)return {status:"unrelated"};if(!collect(s,r.out))return {status:"known",id:r.out};return {status:"success",id:r.out}}
// Store every source as a flag. The desk is a view onto unfinished work, not a
// second inventory. Archived sources still support the board and old saves.
const fieldUses={
 "hab-witness":s=>!has(s,"alibi-cracked")&&!has(s,"confession"),
 records:s=>!has(s,"transfer-cracked")&& !has(s,"xeno"),
 visitors:s=>s.id==="ehira-quihaj"&&!has(s,"molly-ehira")&&!has(s,"confession"),
 "hab-invite":s=>!has(s,"sana-deal")&&!has(s,"cult-access"),
 "hab-deliberate":s=>!has(s,"hab-acknowledged")&&!has(s,"blast"),
 "bar-token":s=>s.id==="scratch"&&!has(s,"rescued"),
 "bar-alibi":s=>!has(s,"confession"),
 "bar-obscura":s=>!has(s,"viperlead")&&!has(s,"confession"),
 viperlead:s=>!has(s,"rescued"),
 rescued:s=>!has(s,"confession"),
 "xeno-location":s=>!has(s,"xeno"),
 "pict-location":s=>!has(s,"pict"),
 "tome-location":s=>!has(s,"tome"),
 "ritual-counterseal":s=>!has(s,"ritualwon"),
 pict:s=>!has(s,"pictPublished"),
 xeno:s=>!has(s,"handExposed")&&!has(s,"xenosecured"),
 tome:s=>!has(s,"ritualwon")
};
const redundant={
 "blast-contradiction":s=>s.deductions?.includes("death"),
 "bar-obscura-link":s=>has(s,"bar-obscura")||has(s,"viperlead")||has(s,"confession"),
 "bar-pressure":s=>has(s,"viperlead")||has(s,"confession"),
 "precinct-clear":s=>has(s,"precinct-side-grille")||has(s,"precinct-access"),
 "cult-link":s=>has(s,"cult-access"),
 "lab-audit":s=>has(s,"labwon")||has(s,"lab-access"),
 "lab-link":s=>has(s,"blast"),
 "ritual-counterseal":s=>has(s,"ritualwon")
};
const challenges={
 bar:[
 {id:"bar-business",needs:["molly-work"],evidence:"bar-obscura-link",reply:"Keep that token off the counter. The Captain paid Rex Varn and his Vipers to move obscura through the manufactorum gates. Then the packets stopped, but the demands didn’t. Rex sent a runner every shift until Ricardo threw one of them out. If anyone asks, I showed you the drinks ledger and nothing else.",out:"bar-obscura"},
 {id:"bar-hostage",needs:["bar-obscura"],evidence:"bar-pressure",reply:"Put that away. Please. The girl in the pict is my sister. Rex has kept her for years. He sends her voice over the vox when he wants me to remember. There’s a shutter with a flaking white serpent behind the old ration depot. Start there. Bring her out before you ask me another thing about Ricardo.",out:"viperlead"},
 {id:"bar-confess",needs:["rescued"],evidence:"den-proof",reply:"She told you what she heard? Then I owe you the rest of it. I shot Ricardo. Renzo reached for his pistol before I could put mine down, and I shot him too. Rex had promised she’d be at the depot gate before the siren. I waited until the next shift. She never came. The Captain kept money and obscura behind a panel in the old storeroom. Take it, burn it, I don’t care. Just don’t let the Vipers have it.",out:"confession"}
 ],
 precinct:[{id:"hab-acknowledgment",needs:["precinct-official"],evidence:"hab-deliberate",reply:"Leave your copy on the counter. The first response detail marked one unit for examination, not the whole stack. That entry disappeared when the case was reassigned. I’ll put a fresh copy in the shift file. No, I will not put your name on it.",out:"hab-acknowledged"},{id:"precinct-petition",needs:["precinct-official"],evidence:"precinct-clear",reply:"Keep your voice down. I docketed that transfer. The two copies should not be different. Come round to the side grille and I will get you into the annex, but do not ask for me by name.",out:"precinct-side-grille"}],
 cult:[{id:"cult-access",needs:["sana-deal"],evidence:"cult-link",reply:"The signet is ours. Our inner circle calls itself the Open Eye, but a thief can wear a ring. I will permit you to examine the catalogue and the damaged dataslate, under the condition that you do not touch the originals. Perhaps then you will understand why the Captain's business was of interest.",out:"cult-access"}],
 lab:[
  {id:"lab-deal",needs:["halicor-ricardo"],evidence:"lab-audit",reply:"The tampering was in the classification, not the crate. I will not submit my research to an Arbites hearing over a false return docket. You may examine the command spool in my presence. Take your evidence about the hab; leave my containment controls to me.",out:"lab-access"},
  {id:"lab-account",needs:[],any:["labwon","lab-access"],evidence:"lab-link",reply:"The two clocks agree. The shooting came first, then an order to destroy the hab. The order bears Halicor’s personal seal. These were separate acts, whoever he thought he was protecting.",out:"blast"}
 ]
};
const reactions={
 bar:{
  "bar-ledger":"Molly: That shows what stopped going through my books. It doesn’t say who was owed.",
  "bar-token":"Molly: There are tokens like that all over the district. Mine’s not the only counter a runner ever leaned on.",
  "bar-photo":"Molly: That was private. If you’ve got a question, ask it without waving her face around.",
  "bar-note":"Molly: You’re not the first person to get a threat over a cheap vox. It doesn’t mean you know who it’s for."
 },
 precinct:{
  records:"Duty securitor: That’s the mortuary copy. If there’s a discrepancy, show me what my office issued.",
  "precinct-order":"Duty securitor: We issue dozens of these. What makes that one exceptional?"
 },
 cult:{
  attacked:"Sana Vey: An eye is a very common symbol in the Imperium. What makes you so sure this one is ours?",
  "cult-program":"Sana Vey: You have a copy of our public programme. So does everyone who came in through the front door."
 },
 lab:{
  "lab-trace":"The trace records the order, not the time Ricardo died. Establish those separately.",
  xeno:"Halicor: A ledger kept by a smuggler is not an official record. What would you have me compare it with?",
  "lab-return":"Halicor: That is an ordinary return docket. If you believe it is misclassified, establish which consignment it covers.",
  body:"The medicae findings establish an injury. They do not, on their own, identify who ordered the blast."
 }
};
function present(s,loc,id){
 if(!available(s).some(([k])=>k===id))return {status:"invalid"};
 const c=(challenges[loc]||[]).find(x=>x.evidence===id);
 if(!c)return {status:"unrelated",reaction:reactions[loc]?.[id]};
 if(has(s,c.id)||has(s,c.out)||(c.id==="precinct-petition"&&has(s,"precinct-access")))return {status:"known"};
 if(!c.needs.every(k=>has(s,k))||(c.any&&!c.any.some(k=>has(s,k))))return {status:"premature"};
 if(items[c.out])collect(s,c.out);else s.flags.push(c.out);
 s.flags.push(c.id);
 return {status:"success",challenge:c};
}
function inventory(s,deductions=[]){
 const sources=available(s),usable=new Set(sources.map(([id])=>id));
 const exists=id=>!has(s,id)||usable.has(id);
 const open=new Set();
 for(const r of recipes)
  if(!has(s,r.out)&&!redundant[r.out]?.(s)&&r.needs.every(exists))
   for(const id of r.needs)open.add(id);
 for(const c of Object.values(challenges).flat())
  if(!has(s,c.id)&&!has(s,c.out)&&!redundant[c.evidence]?.(s))open.add(c.evidence);
 for(const d of deductions){
  if(s.deductions?.includes(d.id))continue;
  for(const id of [...d.needs,...(d.oneOf||[])])open.add(id);
 }
 for(const [id,stillUseful] of Object.entries(fieldUses))if(stillUseful(s))open.add(id);
 return {active:sources.filter(([id])=>open.has(id)),archive:sources.filter(([id])=>!open.has(id))};
}
const api={items,recipes,challenges,collect,available,inventory,combine,present};if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoEvidence=api;
})(typeof globalThis!=="undefined"?globalThis:this);
