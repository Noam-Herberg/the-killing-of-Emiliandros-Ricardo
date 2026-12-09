/* A spoiler-safe casebook: each note is derived from what this investigator has seen. */
(function(root){
"use strict";
const locations=[
 {id:"works",name:"Manufactorum canteen",x:8,y:35},
 {id:"market",name:"Underhive market",x:37,y:88},
 {id:"barracks",name:"442nd quarters",x:61,y:9},
 {id:"hab",name:"Ricardo’s hab unit",x:23,y:21},
 {id:"bar",name:"Ricardo's bar",x:22,y:47},
 {id:"precinct",name:"Precinct archive",x:74,y:24},
 {id:"study",name:"Ricardo's study",x:44,y:23},
 {id:"cult",name:"The Observatory",x:78,y:52},
 {id:"den",name:"Viper holding site",x:18,y:77},
 {id:"lab",name:"Halicor's laboratory",x:48,y:69},
 {id:"ritual",name:"Door Beneath Starlight",x:81,y:83}
];
function knownLocations(s){
 const has=id=>s.flags.includes(id);
 const known={
  works:has("molly-work")||has("bar-ledger"),market:has("tattoo")||has("bar-obscura"),barracks:s.id==="hogan-reams"||has("study-cipher"),
  hab:has("attacked")||has("hab-visited"),bar:true,study:true,
  precinct:s.id==="cali-hargrove"||["hab-deliberate","records","molly-renzo","precinct-official","precinct-access","xeno"].some(has),
  cult:["hab-invite","observatory-known","sana-deal","cult-access","tome"].some(has),
  den:has("viperlead"),lab:has("xeno"),ritual:has("tome")
 };
 return locations.filter(route=>known[route.id]).map(route=>route.id==="lab"&&!has("halicor-introduced")&&!has("halicor-ricardo")?{...route,name:"Mechanicus annex"}:route);
}
function notes(s){
 const has=id=>s.flags.includes(id),out=[];
 const add=(title,detail,completed=false)=>out.push({title,detail,completed});
 if(has("body"))
  add("The cause of death",has("blast-contradiction")?"The two reports are on record. You can draw a conclusion on the board.":"The medicae findings don’t fit the public bulletin. Compare the two accounts.",s.deductions.includes("death"));
 else
  add("The official account","The public bulletin blames a gas line. The mortuary may still have its own record.");
 if(has("hab-deliberate"))
  add("The hab was targeted",has("hab-acknowledged")?"The duty securitor confirmed the original report was altered.":"The scene rules out an accident. Take that finding to the precinct, but it does not tell you who was responsible.",true);
 else if(has("attacked"))
  add("Visit the hab unit",has("hab-break")||has("hab-service")?"Compare the damage with the maintenance record on the landing.":"The public bulletin can only tell you what was filed. Look at the scene yourself.");
 if(has("hab-warden-safe")&&!has("hab-warden-statement"))add("The stack warden is waiting","Look near the shuttered shrine in the transit concourse.");
 if(has("hab-spool")&&!has("hab-cordon-receipt"))add("An original exhibit","Ask the precinct clerk to register the spool under seal before filing it.");
 if(has("molly-collector-follow")&&!has("molly-collection-traced")&&!has("confession"))add("Who paid for the book?","Ask Edda at the manufactorum canteen before you go back to Molly.");
 if(has("bar-alibi")&&has("hab-witness")&&!has("alibi-cracked")&&!has("confession"))add("A witness contradicts Molly","The stack warden’s account places Molly away from the bar. Revisit her testimony.");
 if(has("alibi-cracked")&&!has("confession"))add("Molly’s missing interval","She has admitted leaving the bar, but has not explained why. This does not establish guilt.");
 if(has("molly-work")&&!has("bar-obscura")&&!has("works-account"))add("The service gate","The manufactorum timekeeper may remember the Captain’s runners.");
 if(has("tattoo")&&!has("xeno"))add("Old freight routes","The underhive market may have records of the disused bays.");
 if(has("study-cipher")&&!has("pict"))add("Regimental notation","The 442nd’s quarters may hold a supply chart.");
 if(has("confession"))
  add("Molly’s account","You have a statement about what happened. Review it against the rest of the case.",true);
 else if(has("den-proof"))
  add("What the captive heard","Molly’s sister has given her account. Molly hasn’t heard you put it to her.");
 else if(has("rescued"))
  add("The freed captive","Molly’s sister is safe. Find out what she heard while she was held.");
 else if(has("viperlead"))
  add("The missing sister",has("den-cell-found")?"The prisoner is behind the rear shutter. The shift boss has the key.":has("den-entered")?"Search the depot and locate the captive before confronting the shift boss.":"Molly gave you a location. Observe the watch and find a way inside.");
 else if(has("bar-obscura"))
  add("What Molly is holding back","Molly admitted the dispute with Rex but stopped short of explaining the threat. What else is within reach at the bar?");
 else if(has("bar-ledger")&&has("bar-token"))
  add("Cancelled payments","The entries and the token point to the same business. What could you put to Molly?");
 else if(has("molly-work"))
  add("Ricardo’s business","Molly described the runners who used to settle up. Look around the bar for what they left behind.");
 else
  add("Ricardo’s business","Start with the person who saw who came and went from the bar.");
 if(has("precinct-side-grille")&&!has("precinct-access"))add("The clerk’s change of story",has("precinct-clerk-denial")?"You can get an escort by filing the correction yourself or insisting the clerk sign it.":"The clerk agreed to meet at the side grille. Someone has taken down the shift roster.");
 if(has("hand-shadow")&&!has("dieter-warning"))add("Official interest","An observer at the precinct is taking an interest in the transfer. You don’t yet know why.");
 if(has("voss-review-due")&&!has("voss-review-answered")&&!has("handExposed"))
  add("A precinct review",has("precinct-clerk-on-record")?"The signed correction brought the clerk into the review. Return to the archive to find out what they’re being asked.":"The unsigned copy is being challenged. The requisition and mortuary register can establish its provenance.");
 if(has("voss-signed-testimony")||has("voss-transfer-proven"))
  add("The premature transfer","The review put the timing on record. It can support an argument about the cover-up.",true);
 if(has("dieter-warning")&&has("xeno")&&!has("dieter-exposed")&&!has("xenodestroyed")&&!has("xenosecured"))add("The officer behind the warnings","The freight ledger may give you leverage over Voss.");
 if(has("xeno"))
  add("The freight cache",has("lab-access")?"Halicor has offered access to the command spool. Look for a record that can be checked against the mortuary findings.":has("lab-assessment")?"Halicor provided a return docket. Put its account next to Ricardo’s ledger before drawing conclusions.":"Ricardo’s ledger identifies a Mechanicus contact. The annex can tell you how to reach him.",has("blast"));
 else if(has("tattoo"))
  add("Renzo’s sleeve","The tattoo looks like an address code. The precinct holds records of the old freight routes.");
 else if(has("records")||has("molly-renzo")||s.id==="cali-hargrove")
  add("Renzo’s transfer","The precinct may be willing to discuss the order if you can establish where it came from.");
 if(has("vey-contradiction")&&!has("vey-vigil-seen"))add("Two accounts at the Observatory","The sisters don’t agree about what a guest consents to. The gallery might let you see which account fits.");
 if(has("den-captive-route")&&!has("rescued"))add("The captive’s signal","You know the signal. Decide whether to honour her own plan at the rear shutter.");
 if(has("tome"))
  add("The ritual",has("ritual-counterseal")?"The diagram shows a way to break the outer ring without taking the main stair.":"The recovered book names the Door Beneath Starlight.",has("ritualwon"));
 else if(has("cult-access"))
  add("The Observatory archive","The fragments and catalogue both refer to something missing from the public collection.");
 else if(has("hab-invite")||has("observatory-known"))
  add("The Observatory","Look for a match to the eye on the signet before accusing anyone.");
 else if(has("attacked"))
  add("The eye-shaped signet","A piece of jewellery is all you have. The mortuary attendant said the visitors wanted Ricardo’s effects.");
 if(has("market-attestation-signed")&&!has("market-chain-verified"))add("Brill’s signed copy","Once you have the cache ledger, ask the precinct review clerk to check Brill’s copy against the voucher.");
 if(has("market-source-protected")&&!has("market-route-verified"))add("Brill’s anonymous copy","The public freight index and the cache ledger can verify the route without naming Brill.");
 if(has("pict"))
  add("The hidden recording","What happens to the recording is now your decision.",has("pictdestroyed")||has("pictPublished"));
 else if(has("study-cipher")||has("study-map"))
  add("The study","Ricardo indexed his possessions using an old regimental grid.");
 return out;
}
function timeline(s){
 const has=id=>s.flags.includes(id), established=id=>s.deductions.includes(id);
 const entries=[];
 if(established("killer")&&established("motive"))
  entries.push("The Vipers held Molly’s sister and coerced Molly into shooting Ricardo and Renzo.");
 else if(established("killer"))
  entries.push("Molly shot Ricardo and Renzo. Her reasons are a separate question.");
 else if(established("death"))
  entries.push("Ricardo was shot before the explosion. The fire concealed his actual cause of death.");
 else if(has("body"))
  entries.push("The medicae recorded a projectile wound. The official bulletin makes no mention of it.");
 else
  entries.push("The public bulletin blames a ruptured gas line.");
 if(established("blast"))
  entries.push("Halicor ordered the blast separately. The medical record puts the shooting before the explosion.");
 else if(has("hab-deliberate"))
  entries.push("The blast was deliberate. The hab unit was targeted, but the scene does not name whoever ordered it.");
 return entries;
}
function outcome(s){
 const has=id=>s.flags.includes(id);
 const truth=["death","killer","motive","blast"].every(id=>s.deductions.includes(id));
 const order=has("ritualwon")&&has("vault");
 const title=truth&&order?"The affair resolved":truth?"The truth uncovered":"An unfinished affair";
 const lines=[
  truth
   ?"What happened in the hab is no longer a matter of rumour. Molly shot Ricardo and Renzo under coercion; Halicor ordered the explosion separately. One crime concealed another."
   :"The official bulletin remains in circulation. You may know more than it says, but you haven’t established the whole sequence on the investigation board."
 ];
 if(has("rescued")){
  if(s.world?.molly==="protected")
   lines.push(has("molly-collector-press")?"Molly and her sister leave the bar behind. She lets your account stand but won’t put her name on a statement after what happened at the booth.":"Molly and her sister leave the bar behind. Her testimony survives, and for now the Vipers have lost their hold on both of them.");
  else if(s.world?.molly==="arrested")
   lines.push("Molly is in custody. Her sister is free, but what the authorities do with the testimony is out of your hands.");
  else lines.push("Molly’s sister is free. What happens to Molly herself is still undecided.");
 }
 if(has("ritualwon"))lines.push("The Door Beneath Starlight stays shut.");
 else if(has("tome"))lines.push("You recovered the book, but the Open Eye still has time to act.");
 if(has("vault"))lines.push("The Vault has been sealed.");
 else if(has("labwon"))lines.push("Halicor is no longer standing between you and the Vault, but it has not been secured.");
 if(has("handExposed")){
  lines.push("The ledger is with independent investigators. The Hand cannot simply call it back.");
  if(has("voss-clerk-protected"))lines.push("The intake clerk does not have to testify. The original filing, if signed, remains on record.");
  else if(has("voss-signed-testimony"))lines.push("The intake clerk stood by the correction in person. Their identity is now in the review minutes.");
  else if(has("precinct-clerk-on-record"))lines.push("The intake clerk’s signed correction was already on the public record.");
  else if(has("precinct-clerk-shielded"))lines.push("The independent inquiry has the clerk’s correction without a name attached.");
 }
 else if(has("ledger-redacted"))lines.push("Investigators have a redacted ledger extract; the withheld entries remain outside the case.");
 if(!has("handExposed")&&has("xenosecured"))lines.push("The ledger is under Mechanicus seal, with your ident on the lock.");
 else if(!has("handExposed")&&has("xenodestroyed"))lines.push("The ledger is gone. So is a record that could have named the Hand’s partners.");
 if(has("market-chain-verified"))lines.push("An independent voucher backs the precinct freight charge. Brill and his family have left the stall behind.");
 else if(has("market-attestation-signed"))lines.push("Brill signed the freight copy and left the market. The precinct was never asked to verify it.");
 else if(has("market-route-verified"))lines.push("The public register backs the route to K–4 without putting Brill’s name on a copy.");
 if(has("pictPublished"))lines.push("The pict has reached the Commissariat. The past is somebody else’s case now.");
 else if(has("pictdestroyed"))lines.push("There is no recording left for the Commissariat to find.");
 const personal=({
  "hogan-reams":has("pictdestroyed"),hammer:truth,"mariana-0490":has("xenodestroyed")||has("xenosecured"),
  scratch:has("obscura"),"ehira-quihaj":has("tome")&&has("ritualwon"),"cali-hargrove":has("handExposed")
 })[s.id]||false;
 return {title,lines,personal};
}
const api={knownLocations,notes,timeline,outcome};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoCasebook=api;
})(typeof globalThis!=="undefined"?globalThis:this);
