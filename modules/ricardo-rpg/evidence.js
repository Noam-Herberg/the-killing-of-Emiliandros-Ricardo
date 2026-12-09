/* Evidence definitions and pure investigative rules. Flags are acquired facts, not UI selections. */
(function(root){
"use strict";
const items={
 "works-chit":["Manufactorum gate chit","Document","The last gate chit for Ricardo’s G–17 run is stamped CANCELLED, shift 114. A serpent tally is punched beside the account number."],
 "works-account":["Timekeeper’s account","Testimony","Edda remembers a runner rattling the canteen grille for G–17’s payment, even though Ricardo had cancelled the run."],
 "market-freight":["Broker’s freight slips","Document","The old loaders’ slips list disused bays by code. K–4 is marked behind the abandoned freight scales."],
 "barracks-grid":["442nd supply chart","Document","The Khepra supply chart uses the 442nd’s shifted field grid. Grid C–9 lines up with an old reserve store."],
 "hab-spool":["Original maintenance spool","Object","The stack warden’s original servitor log records a working stack main and an external override at Unit 12."],
 "hab-witness":["Stack warden’s account","Testimony","The warden remembers Molly leaving Ricardo’s landing before the alarm. She recognised her from earlier deliveries."],

 bulletin:["Official incident bulletin","Document","A rupture in the stack’s gas main is put down as both the cause of the blast and the cause of Ricardo’s death. The bulletin records no other injury."],
 "hab-break":["Blast confined to one unit","Observation","The neighbouring frames are square and the shared gas main is undamaged. The damage begins and ends at Ricardo’s door: Unit 12."],
 "hab-service":["Unaffected supply line","Observation","The servitor logged a live stack main and an external override at Unit 12, just before the alarm. Nothing else on the landing registered a fault."],
 "hab-deliberate":["Deliberate blast","Deduction","The override and the damage are both confined to Unit 12. The shared line did not rupture. Someone targeted Ricardo’s hab, but this does not establish who, or what killed him."],
 "hab-invite":["Invitation to the Observatory","Document","A forwarding copy for Ricardo gives the reception address. The Observatory’s little silver eye is stamped with a clean break in its upper stroke."],
 body:["Medicae findings","Forensics","The medicae records a fatal projectile wound and places it before the first fire alarm. The clock is the hive’s shift clock."],
 records:["Mortuary transfer register","Document","Intake M–31 is Renzo. The mortuary recorded his transfer to securitor custody at the first bell, before routine intake closed."],
 attacked:["Eye-shaped signet","Object","Recovered during the attack at Saint Drusus. The engraved eye has a deliberate break in its upper stroke; the design is not yet identified."],
 visitors:["Attendant's account","Testimony","Well-dressed visitors were interested in Ricardo's possessions rather than his remains."],
 "bar-signed-demand":["Signed demand for the bar ledger","Document","A collector signed for the G–17 book on a blank demand slip. The original went with him. The signature shows the old account was still being enforced."],
 "bar-collection-docket":["Canteen collection docket","Document","Edda kept a copy of the collection fee charged against cancelled account G–17. The runner was paid to remove the book after the investigation started."],
 "bar-ledger":["Cancelled delivery entries","Document","Your copy of the G–17 page shows Ricardo stopped payments at shift 114. A demand with a serpent stamp was added four shifts later."],
 "bar-token":["Serpent-marked tally token","Object","The cheap metal counter has a serpent tally and R.V. on one face. On the other: G–17, PAY ON DEMAND, shift 118."],
 "bar-alibi":["Molly's account","Testimony","She claims she remained at the bar throughout the night of Ricardo's death."],
 "bar-photo":["Family pict","Object","A worn pict shows Molly beside a young woman. On the back: ‘To Molly, from your little Wren.’"],
 "bar-note":["Threatening vox transcript","Document","A torn message reads: ‘R.V. expects payment. Cross us again and your little Wren will wish you hadn’t.’"],
 "bar-obscura":["Molly's explanation","Testimony","Ricardo terminated his obscura arrangement with Rex Varn."],
 "bar-pressure":["Viper leverage","Deduction","The voice on the transcript and the note on the pict both use the name Wren. The threat is aimed at someone close to Molly, likely family. Ask Molly rather than guessing who."],
 viperlead:["Hostage location","Lead","Molly identifies the Viper holding site and asks for her sister to be returned safely."],
 "den-proof":["Sister's testimony","Testimony","She confirms the Vipers held her and used threats to compel Molly's obedience."],
 rescued:["Hostage freed","Event","Molly's sister has been freed from Viper custody."],
 confession:["Molly's confession","Testimony","Molly admits shooting Ricardo and Renzo under Viper coercion."],
 obscura:["Obscura cache","Object","Recovered supplies, Thrones and Viper financial records."],
 "blast-contradiction":["Contradictory cause of death","Deduction","The bulletin says the blast killed Ricardo. The medicae places a fatal projectile wound before the fire, so the official account cannot explain his death."],
 "precinct-order":["Sealed requisition","Document","A posted order for M–31 restricts access to Renzo. It says custody begins at the third bell, when intake and release were complete."],
 "precinct-clear":["Transfer discrepancy","Deduction","Both records name M–31, but the mortuary transferred him at the first bell and the precinct says it took custody at the third. Someone took Renzo early or rewrote the time."],
 tattoo:["Renzo's tattoo","Observation","K–4 is inked beside a small freight-scale mark inside Renzo’s sleeve."],
 "freight-index":["Freight district index","Document","The register maps the old freight codes to current landmarks. K–4 was a bay behind the freight scales, now listed as disused."],
 "xeno-location":["Disused freight bay coordinates","Deduction","Renzo’s tattoo matches the code for a disused bay behind the old freight scales. It tells you where to look, not what was stored there."],
 xeno:["Xenotech ledger","Document","The ledger marks consignment H–27 for Halicor as prohibited artefacts. Hamo appears on other freight entries, but several signatures behind the precinct transactions are only initials."],
 "study-cipher":["Field-coded inventory","Document","A list of possessions uses old 442nd references in place of addresses. One line reads ‘sealed locker, C–9’."],
 "study-map":["Regimental campaign map","Object","On the 442nd’s Khepra campaign map, the shifted grid puts C–9 at a reserve store."],
 "study-hogan-grid":["Hogan’s remembered field grid","Testimony","You remember the offset in the 442nd’s Khepra grid: C–9 was the reserve store, one square west of its civil location."],
 "pict-location":["Military cache coordinates","Deduction","The 442nd grid puts the sealed locker listed at C–9 in the old reserve store."],
 pict:["Military pict recording","Object","Footage implicates Hogan in the disposal of Commissar Henrietta's body."],
 "cult-program":["Observatory programme","Document","The complimentary programme has an eye with a break in its upper stroke. A ribbon over the printed vigil reads WITHDRAWN."],
 "cult-link":["Identified eye emblem","Deduction","The same deliberate break appears on the recovered signet and the Observatory’s seal. The attacker carried its mark; that doesn’t establish who sent them."],
 "cult-fragment":["Damaged dataslate fragment","Object","Asset 8–19: the fragment still shows the vault tier, but the aisle is missing."],
 "cult-index":["Antiquities catalogue","Document","The margin beside asset 8–19 lists a storage aisle instead of a page number."],
 "tome-location":["Tome cache coordinates","Deduction","Asset 8–19 matches in both records. The surviving tier and the handwritten aisle identify a repository, not a reading room."],
 tome:["Mortis Abomina","Object","A forbidden manuscript containing references to the Door Beneath Starlight."],
 "ritual-margin":["Tome’s marginal diagram","Document","At the junction on the drawing, the scribe has drawn a broken star and scored a gap through the outer ring."],
 "ritual-floor":["Broken station in the circle","Observation","A loose piece at the gallery-side station bears an engraved broken star. It bridges a gap in the outer ring."],
 "ritual-counterseal":["A break in the circuit","Deduction","Isolating the loose station could break the circle before the celebrants finish their chant."],
 "lab-return":["Mechanicus return docket","Document","The Mechanicus return for consignment H–27 classifies Ricardo’s delivery as routine salvage."],
 "lab-audit":["Mismatched consignment","Deduction","The return docket and the freight ledger give the same shipment two incompatible descriptions. The servitor’s orders could establish which claim Halicor is willing to put on record."],
 "lab-trace":["Servitor command trace","Document","An order against Ricardo’s address is signed with Halicor’s seal. The servitor’s shift-clock entry places the detonation at the first fire alarm."],
 "lab-link":["Independent detonation","Deduction","Both records use the hive shift clock. The fatal wound came first; the signed detonation order was executed at the alarm. Ricardo was already dead when the hab burned."],
 blast:["Halicor's responsibility","Deduction","Halicor ordered the detonation after Ricardo had already been shot."]
};
const recipes=[
 {needs:["works-chit","works-account"],out:"bar-obscura-link"},
 {needs:["bar-ledger","works-chit"],out:"bar-obscura-link"},
 {needs:["bar-ledger","works-account"],out:"bar-obscura-link"},
 {needs:["works-chit","bar-token"],out:"bar-obscura-link"},
 {needs:["tattoo","market-freight"],out:"xeno-location"},
 {needs:["study-cipher","barracks-grid"],out:"pict-location"},
 {needs:["bulletin","body"],out:"blast-contradiction"},
 {needs:["hab-break","hab-service"],out:"hab-deliberate"},
 {needs:["bar-ledger","bar-token"],out:"bar-obscura-link",title:"A dispute over payments",detail:"Someone was still trying to collect on Ricardo’s cancelled G–17 run. The pressure to settle continued even after the deliveries had stopped."},
 {needs:["bar-photo","bar-note"],out:"bar-pressure"},
 {needs:["records","precinct-order"],out:"precinct-clear"},
 {needs:["tattoo","freight-index"],out:"xeno-location"},
 {needs:["study-cipher","study-map"],out:"pict-location"},
 {needs:["study-cipher","study-hogan-grid"],out:"pict-location"},
 {needs:["attacked","cult-program"],out:"cult-link"},
 {needs:["attacked","hab-invite"],out:"cult-link"},
 {needs:["cult-fragment","cult-index"],out:"tome-location"},
 {needs:["xeno","lab-return"],out:"lab-audit"},
 {needs:["body","lab-trace"],out:"lab-link"},
 {needs:["ritual-margin","ritual-floor"],out:"ritual-counterseal"}
];
for(const r of recipes)if(!items[r.out]&&r.title&&r.detail)items[r.out]=[r.title,"Deduction",r.detail];
const has=(s,k)=>s.flags.includes(k);
const mollyClosed=s=>has(s,"confession")||s.world?.molly==="arrested";
const vossNeedsCopies=s=>has(s,"voss-review-due")&&!has(s,"voss-review-answered")&&!has(s,"handExposed");
const usable=(s,id)=>Object.hasOwn(items,id)&&has(s,id)&&!(id==="pict"&&has(s,"pictdestroyed"))&&!(id==="xeno"&&has(s,"xenodestroyed"));
function collect(s,k){if(!items[k]||has(s,k))return false;s.flags.push(k);s.clues.push(items[k][0]+": "+items[k][2]);return true}
function available(s){return Object.entries(items).filter(([id])=>usable(s,id))}
function combine(s,a,b){if(a===b||!usable(s,a)||!usable(s,b))return {status:"invalid"};const r=recipes.find(x=>x.needs.includes(a)&&x.needs.includes(b));if(!r)return {status:"unrelated"};if(!collect(s,r.out))return {status:"known",id:r.out};return {status:"success",id:r.out}}
// Store every source as a flag. The desk is a view onto unfinished work, not a
// second inventory. Archived sources still support the board and old saves.
const fieldUses={
 "hab-witness":s=>!mollyClosed(s)&&!has(s,"alibi-cracked"),
 records:s=>!has(s,"transfer-cracked")||vossNeedsCopies(s),
 "precinct-order":vossNeedsCopies,
 visitors:s=>!mollyClosed(s)&&s.id==="ehira-quihaj"&&!has(s,"molly-ehira"),
 "hab-invite":s=>!has(s,"cult-access")&&!has(s,"cult-link"),
 "bar-token":s=>s.id==="scratch"&&!has(s,"den-entered")&&!has(s,"rescued"),
 "bar-alibi":s=>!mollyClosed(s)&&!has(s,"alibi-cracked"),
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
 "bar-obscura-link":s=>mollyClosed(s)||has(s,"bar-obscura")||has(s,"viperlead"),
 "bar-pressure":s=>mollyClosed(s)||has(s,"viperlead")||has(s,"rescued"),
 "precinct-clear":s=>has(s,"precinct-side-grille")||has(s,"precinct-access"),
 "cult-link":s=>has(s,"cult-access"),
 "lab-audit":s=>has(s,"labwon")||has(s,"lab-access"),
 "lab-link":s=>has(s,"blast"),
 "ritual-counterseal":s=>has(s,"ritualwon")
};
const challenges={
 bar:[
 {id:"bar-business",premature:"Molly: Before we discuss the accounts, tell me what you want to know about the Captain.",needs:["molly-work"],evidence:"bar-obscura-link",reply:"Keep that token off the counter. The Captain paid Rex Varn and his Vipers to move obscura through the manufactorum gates. Then the packets stopped, but the demands didn’t. Rex sent a runner every shift until Ricardo threw one of them out. If anyone asks, I showed you the drinks ledger and nothing else. Come this side of the counter; I won’t have this talked about in the booths.",out:"bar-obscura"},
 {id:"bar-hostage",premature:"Molly: Before you start on my family, tell me what you’ve worked out about the payments. I want to know how much you understand.",needs:["bar-obscura"],evidence:"bar-pressure",reply:"Put that away. Please. The girl in the pict is my sister. Rex has kept her for years. He sends her voice over the vox when he wants me to remember. There’s a shutter with a flaking white serpent behind the old ration depot. Start there. Bring her out before you ask me another thing about Ricardo.",out:"viperlead"},
 {id:"bar-confess",needs:["rescued"],evidence:"den-proof",reply:"She told you what she heard? Then I owe you the rest of it. I shot Ricardo. Renzo reached for his pistol before I could put mine down, and I shot him too. Rex had promised she’d be at the depot gate before the siren. I waited until the next shift. She never came. The Captain kept money and obscura behind a panel in the old storeroom. Take it, burn it, I don’t care. Just don’t let the Vipers have it.",out:"confession"}
 ],
 precinct:[{id:"hab-acknowledgment",premature:"Duty securitor: Ask about the official examination first. I’m not going to discuss an unofficial finding across a public grille.",needs:["precinct-official"],evidence:"hab-deliberate",reply:"Leave your copy on the counter. The first response detail marked one unit for examination, not the whole stack. That entry disappeared when the case was reassigned. I’ll put a fresh copy in the shift file. No, I will not put your name on it.",out:"hab-acknowledged"},{id:"precinct-petition",premature:"Duty securitor: Ask me what our office’s official position is first. Then we can talk about what’s on that sheet.",needs:["precinct-official"],evidence:"precinct-clear",reply:"Keep your voice down. I docketed that transfer. The two copies should not be different. Come round to the side grille and I will get you into the annex, but do not ask for me by name.",out:"precinct-side-grille"}],
 cult:[{id:"cult-access",premature:"Sana Vey: You come here with a signet and never ask what the Captain came here to buy. Let’s start there.",needs:["sana-deal"],evidence:"cult-link",reply:"The pattern is ours. Our inner circle calls itself the Open Eye, but a thief can wear a ring. I won’t show you the membership list on that evidence. I will show you the file the Captain was meant to complete. The attendant will take you to the reading table: a damaged dataslate from his delivery and our bound catalogue. Copy what you need; leave the originals here.",out:"cult-access"}],
 lab:[
  {id:"lab-deal",premature:"Halicor: You haven’t asked me what I actually received from the Captain. Make your inquiry in the proper order.",needs:["halicor-ricardo"],evidence:"lab-audit",reply:"The tampering was in the classification, not the crate. I will not submit my research to an Arbites hearing over a false return docket. You may examine the command spool in my presence. Take your evidence about the hab; leave my containment controls to me.",out:"lab-access"},
  {id:"lab-account",needs:[],any:["labwon","lab-access"],evidence:"lab-link",reply:"The two clocks agree. The shooting came first, then an order to destroy the hab. The order bears Halicor’s personal seal. These were separate acts, whoever he thought he was protecting.",out:"blast"}
 ]
};
const reactions={
 bar:{
  "bar-ledger":"Molly: That shows what stopped going through my books. A second entry isn’t a second delivery. Can you tell what someone still expected to collect?",
  "bar-token":"Molly: There are tokens like that all over the district. Take a look at the account and the shift on the back; the serpent on its own could be anyone’s.",
  "bar-photo":"Molly: Turn it over instead of waving her face around. That’s a name from someone who knew me. It’s not for your report.",
  "works-chit":"Molly: A gate clerk can cancel a run. That doesn’t tell you whether the men who were paid to carry it took no for an answer.",
  "works-account":"Molly: I don’t doubt someone rattled the grille. Did the man have a claim, or had that run already been cancelled?",
  "hab-witness":s=>has(s,"bar-alibi")
    ?"Molly: The warden can put me on a landing. If you think it contradicts my account, put it to the exact line you don’t believe."
    :"Molly: The warden can put me on a landing. Ask me where I was before you tell me I lied about it.",
  "bar-note":"Molly: People use initials over a cheap vox because nobody can pin a name to them. That little name at the end, though… that isn’t the sort you give to strangers."
 },
 precinct:{
  records:"Duty securitor: That’s the mortuary copy. If there’s a discrepancy, show me what my office issued.",
  "precinct-order":"Duty securitor: We issue dozens of these. What makes that one exceptional?"
 },
 cult:{
  attacked:"Sana Vey: An eye is a very common symbol in the Imperium. Show me what makes the engraving different from any other eye.",
  "cult-program":"Sana Vey: Anyone can pick up a programme. What would make that seal matter to your inquiry?",
  "hab-invite":"Sana Vey: It gets you as far as my desk. It does not give you permission to read the Captain’s file.",
  "cult-fragment":"Sana Vey: The tier field survived. The missing field is an aisle, not a second tier. That was the archivist’s way of filing things.",
  "cult-index":"Sana Vey: That numeral is in the aisle column. An aisle on its own could be on any tier."
 },
 lab:{
  "lab-trace":"The trace records the order, not the time Ricardo died. Establish those separately.",
  xeno:"Halicor: A ledger kept by a smuggler is not an official record. What would you have me compare it with?",
  "lab-return":"Halicor: That is an ordinary return docket. If you believe it is misclassified, establish which consignment it covers.",
  body:"The medicae findings establish an injury. They do not, on their own, identify who ordered the blast."
 }
};
function complete(s,c){
 return has(s,c.id)||has(s,c.out)||Boolean(redundant[c.evidence]?.(s));
}
// A reaction is only offered while it can still illuminate a live question.
const reactionClosed={
 bar:{
  "bar-ledger":"bar-obscura","bar-token":"bar-obscura","works-chit":"bar-obscura","works-account":"bar-obscura",
  "bar-photo":"viperlead","bar-note":"viperlead","hab-witness":"alibi-cracked"
 },
 precinct:{records:"precinct-access","precinct-order":"precinct-access"},
 cult:{attacked:"cult-access","cult-program":"cult-access","hab-invite":"cult-access","cult-fragment":"tome-location","cult-index":"tome-location"},
 lab:{"lab-trace":"blast",xeno:"lab-access","lab-return":"lab-access",body:"blast"}
};
function canPresent(s,loc,id){
 if((loc==="bar"&&mollyClosed(s))||!usable(s,id))return false;
 const c=(challenges[loc]||[]).find(entry=>entry.evidence===id);
 return c?!complete(s,c):Object.hasOwn(reactions[loc]||{},id)&&!has(s,reactionClosed[loc]?.[id]);
}
function present(s,loc,id){
 if(!usable(s,id)||(loc==="bar"&&s.world?.molly==="arrested"))return {status:"invalid"};
 const c=(challenges[loc]||[]).find(x=>x.evidence===id);
 if(!c){
  const response=reactions[loc]?.[id];
  return {status:"unrelated",reaction:typeof response==="function"?response(s):response};
 }
 if(complete(s,c))return {status:"known"};
 if(!c.needs.every(k=>has(s,k))||(c.any&&!c.any.some(k=>has(s,k))))return {status:"premature",reaction:c.premature};
 if(items[c.out])collect(s,c.out);else s.flags.push(c.out);
 s.flags.push(c.id);
 const reply=c.id==="bar-business"&&!has(s,"bar-token")?c.reply.replace("Keep that token off the counter.","Keep those notes off the counter."):c.reply;
 return {status:"success",challenge:{...c,reply}};
}
function inventory(s,deductions=[]){
 const sources=available(s),usable=new Set(sources.map(([id])=>id));
 const exists=id=>!has(s,id)||usable.has(id);
 const open=new Set();
 for(const r of recipes)
  if(!has(s,r.out)&&!redundant[r.out]?.(s)&&r.needs.every(exists))
   for(const id of r.needs)open.add(id);
 for(const c of Object.values(challenges).flat())
  if(!complete(s,c))open.add(c.evidence);
 for(const d of deductions){
  if(s.deductions?.includes(d.id))continue;
  for(const id of d.needs)open.add(id);
  const chosen=(d.oneOf||[]).find(id=>usable.has(id));
  for(const id of chosen?[chosen]:(d.oneOf||[]))open.add(id);
 }
 for(const [id,stillUseful] of Object.entries(fieldUses))if(stillUseful(s))open.add(id);
 return {active:sources.filter(([id])=>open.has(id)),archive:sources.filter(([id])=>!open.has(id))};
}
const api={items,recipes,challenges,collect,available,inventory,combine,present,canPresent};if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoEvidence=api;
})(typeof globalThis!=="undefined"?globalThis:this);
