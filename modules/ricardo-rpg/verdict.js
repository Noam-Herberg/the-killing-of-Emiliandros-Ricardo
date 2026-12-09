"use strict";

// A filing records an argument, not an engine-wide victory condition. Keep
// privately reconstructed facts separate from filed claims and circulated copies.
(function(root){
const has=(s,id)=>s.flags.includes(id);
const deduced=(s,id)=>s.deductions?.includes(id)===true;
const choices={
 murder:{none:"Leave the murder out of this filing",wound:"Establish that Ricardo was shot before the blast",killer:"Name Molly and file the shooting as murder",coercion:"Name Molly and state that she acted under coercion"},
 blast:{none:"Leave the blast out of this filing",deliberate:"Establish that the hab unit was deliberately targeted",halicor:"Name Halicor as the person who ordered the blast"},
 coverup:{none:"Leave the transfer out of this filing",irregular:"Report an irregular transfer without naming those responsible",office:"File corroborated evidence against the office responsible"},
 publication:{private:"File under seal with the independent inquiry",redacted:"Also circulate the precinct evidence with private names removed",full:"Also circulate the precinct evidence and unredacted ledger"}
};
const witnesses={
 warden:{claim:"blast",label:"Include the stack warden’s statement under seal",ready:s=>has(s,"hab-warden-statement")},
 molly:{claim:"murder",label:"Include Molly’s confession under seal",ready:s=>has(s,"confession")&&(s.world?.molly==="arrested"||s.world?.molly==="protected"&&!has(s,"molly-collector-press"))},
 sister:{claim:"murder",label:"Include the depot witness’s statement without her name",ready:s=>has(s,"den-proof")&&has(s,"den-sister-request")},
 clerk:{claim:"coverup",label:"Include the clerk’s signed testimony under seal",ready:s=>(has(s,"voss-signed-testimony")||has(s,"precinct-clerk-on-record"))&&!protectedClerk(s)},
 archive:{claim:"coverup",label:"Include the annex copy without naming its source",ready:s=>protectedClerk(s)}
};
const exhibitLabels={
 "market-chain-verified":"Verified freight voucher tying the precinct account to K–4",
 "market-route-verified":"Anonymous freight extract verifying the route to K–4",
 "bar-signed-demand":"The signed demand for Molly’s account book",
 "bar-collection-docket":"The paid collection docket from the canteen",
 "hab-spool":"The original maintenance spool, registered under seal",
 body:"Medicae record of the projectile wound",
 confession:"Finding supported by Molly’s confession",
 "den-proof":"Corroboration from the depot interview",
 "hab-deliberate":"Physical findings from the hab unit",
 "hab-acknowledged":"The precinct’s acknowledgement of the altered report",
 blast:"Finding from the servitor’s detonation record",
 "lab-trace":"The recovered servitor command trace",
 records:"The mortuary transfer register",
 "precinct-clear":"The discrepancy in the requisition",
 "transfer-cracked":"Evidence of a prematurely authorised transfer",
 "voss-transfer-proven":"The independently corroborated office transfer",
 "voss-signed-testimony":"The finding corroborated by the signed correction",
 "dieter-exposed":"The account linking the freight records to the precinct"
};
const fields={murder:"The shooting",blast:"The explosion",coverup:"The transfer and cover-up",publication:"Where the evidence goes"};
const allClaims=["murder","blast","coverup"];
const protectedClerk=s=>has(s,"voss-clerk-protected")||has(s,"precinct-clerk-shielded");
const usableOriginal=s=>has(s,"xeno")&&!has(s,"xenodestroyed")&&!has(s,"xenosecured");
const irregular=s=>has(s,"transfer-cracked")||has(s,"precinct-clear")||has(s,"voss-transfer-proven")||has(s,"voss-signed-testimony")||(has(s,"precinct-access")&&has(s,"records"));
const corroborated=s=>has(s,"voss-transfer-proven")||has(s,"voss-signed-testimony")||
 (has(s,"dieter-exposed")&&(has(s,"precinct-clerk-on-record")||has(s,"precinct-clerk-shielded"))&&
  (usableOriginal(s)||has(s,"ledger-redacted")||has(s,"handExposed")));
const routeValues=(table,keys)=>keys.map(key=>[key,table[key]]);
function normalise(raw){
 if(!raw||typeof raw!=="object")return null;
 const r={};
 for(const [key,variants] of Object.entries(choices)){
  if(typeof raw[key]!=="string"||!Object.hasOwn(variants,raw[key]))return null;
  r[key]=raw[key];
 }
 if(!Array.isArray(raw.witnesses)||raw.witnesses.some(id=>typeof id!=="string"||!Object.hasOwn(witnesses,id)))return null;
 r.witnesses=Object.keys(witnesses).filter(id=>raw.witnesses.includes(id));
 const exhibits=raw.exhibits??[];
 if(!Array.isArray(exhibits)||exhibits.some(id=>typeof id!=="string"||!Object.hasOwn(exhibitLabels,id)))return null;
 r.exhibits=Object.keys(exhibitLabels).filter(id=>exhibits.includes(id));
 if(allClaims.every(k=>r[k]==="none"))return null;
 if(r.publication!=="private"&&r.coverup!=="office")return null;
 return r;
}
function reports(s){
 return (Array.isArray(s.verdicts)?s.verdicts:[]).map(normalise).filter(Boolean);
}
function status(s){
 const wound=deduced(s,"death")&&has(s,"body");
 const killer=wound&&deduced(s,"killer")&&has(s,"confession");
 const coercion=killer&&deduced(s,"motive")&&has(s,"den-proof");
 const halicor=deduced(s,"blast")&&has(s,"blast");
 const prior=reports(s);
 return {
  murder:killer?"proved":wound?"wound":"open",
  coverup:corroborated(s)?"proved":irregular(s)?"suspected":"open",
  exposed:has(s,"handExposed")?"full":has(s,"ledger-redacted")?"redacted":"none",
  filedMurder:prior.some(r=>["killer","coercion"].includes(r.murder)),
  filedCoverup:prior.some(r=>r.coverup==="office"),
  pending:{wound,killer,coercion,halicor,deliberate:halicor||has(s,"hab-deliberate")}
 };
}
function exhibits(s,key,level){
 // Alternatives are sets of sufficient exhibits, not just boxes to be ticked.
 const all=ids=>ids.every(id=>has(s,id));
 const filter=patterns=>patterns.filter(all);
 if(key==="murder"){
  if(level==="wound")return filter([["body"]]);
  if(level==="killer")return filter([["body","confession"]]);
  if(level==="coercion")return filter([["body","confession","den-proof"],["body","confession","den-proof","bar-signed-demand"],["body","confession","den-proof","bar-collection-docket"]]);
 }
 if(key==="blast"){
  if(level==="deliberate")return filter([["hab-deliberate"],["hab-acknowledged"],...(has(s,"hab-cordon-receipt")?[["hab-spool"]]:[]),["blast"]]);
  if(level==="halicor")return has(s,"lab-trace")?filter([["body","lab-trace"]]):filter([["body","blast"]]);
 }
 if(key==="coverup"){
  if(level==="irregular")return filter([["records"],["precinct-clear"],["transfer-cracked"],["voss-transfer-proven"],["voss-signed-testimony"]]);
  if(level==="office"){
   const main=[["voss-transfer-proven"],["voss-signed-testimony"],...(corroborated(s)?[["records","dieter-exposed"]]:[])];
   return filter(main.flatMap(ids=>[ids,[...ids,"market-chain-verified"],[...ids,"market-route-verified"]]));
  }
 }
 return [];
}
function options(s){
 const info=status(s),p=info.pending;
 return {
  murder:routeValues(choices.murder,["none",...(p.wound?["wound"]:[]),...(p.killer?["killer"]:[]),...(p.coercion?["coercion"]:[])]),
  blast:routeValues(choices.blast,["none",...(p.deliberate?["deliberate"]:[]),...(p.halicor&&exhibits(s,"blast","halicor").length?["halicor"]:[])]),
  coverup:routeValues(choices.coverup,["none",...(info.coverup!=="open"&&exhibits(s,"coverup","irregular").length?["irregular"]:[]),...(info.coverup==="proved"&&exhibits(s,"coverup","office").length?["office"]:[])]),
  publication:routeValues(choices.publication,["private",...(info.coverup==="proved"&&info.exposed==="none"?["redacted"]:[]),
   ...(info.coverup==="proved"&&info.exposed!=="full"&&usableOriginal(s)?["full"]:[])]),
  exhibits:routeValues(exhibitLabels,Object.keys(exhibitLabels).filter(id=>has(s,id)&&(id!=="hab-spool"||has(s,"hab-cordon-receipt")))),
  witnesses:Object.entries(witnesses).filter(([,row])=>row.ready(s)).map(([id,row])=>[id,row.label])
 };
}
const lines={
 wound:"The inquiry receives the medical findings: Ricardo was shot before the explosion. The filing does not name a killer.",
 killer:"The inquiry receives the case that Molly shot Ricardo and Renzo. This filing makes no finding about why she did it.",
 coercion:"The inquiry receives the case that Molly shot Ricardo and Renzo after her sister was taken hostage. The coercion is part of the finding, not a footnote.",
 deliberate:"The physical evidence points to a deliberate blast at the hab unit. The filing does not name the person who ordered it.",
 halicor:"The command trace and timeline establish a separate act: Halicor ordered the destruction of the hab unit after the shooting.",
 irregular:"The discrepancy in the transfer paperwork is on the record. It warrants an inquiry, not an accusation.",
 office:"The original transfer and corroborating account establish a cover-up within the office that took control of the case. That is distinct from proving who killed Ricardo.",
 private:"The finding goes to the independent inquiry under seal. This submission does not circulate a public copy.",
 redacted:"The public copy exposes the office’s role without circulating private testimony or the other names in the ledger.",
 full:"The precinct material and original ledger are circulated without redactions. Associates named in the ledger are exposed; the sealed witness statements are not part of that release."
};
const witnessLines={
 warden:"The stack warden’s statement corroborates the service reading. Her identity remains under seal.",
 molly:"Molly’s confession is attached under seal.",
 sister:"The witness from the depot agrees to put her account on the record without her name attached.",
 clerk:"The clerk’s signed account is attached under seal.",
 archive:"The annex copy is attached without naming the clerk."
};
function describe(r){
 return {title:["killer","coercion"].includes(r.murder)?(r.coverup==="office"?"Murder and cover-up filed":"Murder case filed"):(r.coverup==="office"?"Cover-up filed":"Partial finding filed"),
  lines:[...allClaims.map(key=>lines[r[key]]).filter(Boolean),...(r.exhibits.length?["Supporting findings: "+r.exhibits.map(id=>exhibitLabels[id]).join("; ")+"."]:[]),...r.witnesses.map(id=>witnessLines[id]),lines[r.publication]]};
}
function history(s){return reports(s).map(describe);}
function latest(s){return history(s).at(-1)||null;}
function prepare(s,raw){
 const r=normalise(raw);
 if(!r)return {status:"invalid",reason:"Select at least one finding. Public circulation also requires the corroborated cover-up finding."};
 const valid=options(s);
 for(const k of Object.keys(choices))if(!valid[k].some(([id])=>id===r[k]))return {status:"invalid",reason:"The evidence on record cannot support that filing."};
 const possible=new Set(allClaims.flatMap(k=>exhibits(s,k,r[k]).flat()));
 if(allClaims.some(k=>r[k]!=="none"&&!exhibits(s,k,r[k]).some(pattern=>pattern.every(id=>r.exhibits.includes(id))))||
   r.exhibits.some(id=>!possible.has(id)))
  return {status:"invalid",reason:"Choose supporting exhibits for each finding. Remove exhibits that don’t address those findings."};
 if(r.witnesses.some(id=>!valid.witnesses.some(([key])=>key===id)||r[witnesses[id].claim]==="none"))
  return {status:"invalid",reason:"Only attach testimony available for the findings you’ve selected."};
 if(reports(s).some(old=>JSON.stringify(old)===JSON.stringify(r)))return {status:"duplicate",reason:"That exact finding is already on the record."};
 return {status:"ready",record:r,...describe(r)};
}
function file(s,raw){
 const result=prepare(s,raw);
 if(result.status!=="ready")return result;
 s.verdicts=[...reports(s),result.record];
 if(result.record.publication==="redacted"&&!has(s,"ledger-redacted"))s.flags.push("ledger-redacted");
 if(result.record.publication==="full"&&!has(s,"handExposed"))s.flags.push("handExposed");
 return {...result,status:"filed"};
}
const api={fields,options,exhibits,status,prepare,file,latest,history,witnessClaim:id=>witnesses[id]?.claim};
if(typeof module==="object"&&module.exports)module.exports=api;
else root.RicardoVerdict=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function verdictActions(){
 const info=RicardoVerdict.status(s),history=RicardoVerdict.history(s),prior=history.at(-1);
 if(prior){
  const h=document.createElement("h3");h.className="verdict-latest";h.tabIndex=-1;h.textContent=prior.title;$("scene").append(h);
  proseBlock($("scene"),prior.lines,"hint");
  if(history.length>1){
   const earlier=document.createElement("details");
   const heading=document.createElement("summary");heading.textContent="Earlier filed findings ("+(history.length-1)+")";earlier.append(heading);
   for(const report of history.slice(0,-1).reverse()){
    const subtitle=document.createElement("h4");subtitle.textContent=report.title;earlier.append(subtitle);
    proseBlock(earlier,report.lines,"hint");
   }
   $("scene").append(earlier);
  }
 }
 const known=document.createElement("p");
 known.className="hint";
 known.textContent=[
  info.murder==="proved"?info.filedMurder?"The murder case is on the record.":"You have enough evidence to file the murder case.":null,
  info.coverup==="proved"?info.filedCoverup?"The corroborated cover-up is on the record.":"The records corroborate a cover-up, independently of the murder.":null,
  info.exposed!=="none"?(info.exposed==="full"?"The full ledger has already circulated.":"The redacted copy has already circulated.") : null
 ].filter(Boolean).join(" ");
 if(known.textContent)$("scene").append(known);
 const options=RicardoVerdict.options(s);
 if(["murder","blast","coverup"].every(k=>options[k].length===1)){
  proseBlock($("scene"),["There is not enough evidence to file a finding yet. Continue investigating or establish supported conclusions on the board."],"hint");
  return;
 }
 const panel=document.createElement("details");
 panel.className="verdict";
 const title=document.createElement("summary");title.textContent=prior?"Prepare a supplemental filing":"Prepare a case filing";panel.append(title);
 proseBlock(panel,["Choose what the evidence can support. Filing can’t recall material already circulated. Witness statements stay under seal even if you circulate documentary evidence."],"hint");
 const form=document.createElement("form");
 form.className="verdict-form";
 const previouslyRedacted=info.exposed==="redacted";
 if(previouslyRedacted&&options.publication.some(([value])=>value==="full"))
  proseBlock(panel,["The redacted copy is already out. Circulating the full ledger now would expose people whose names were previously withheld."],"hint");
 if(s.flags.includes("precinct-clerk-on-record")||s.flags.includes("voss-signed-testimony"))
  proseBlock(panel,["A signed correction already exists. You can omit it from this filing, but that won’t remove it from any record it is already on."],"hint");
 for(const [key,label] of Object.entries(RicardoVerdict.fields)){
  const wrapper=document.createElement("label");
  const text=document.createElement("span");text.textContent=label;wrapper.append(text);
  const select=document.createElement("select");
  select.name=key;
  for(const [value,words] of options[key]){const option=document.createElement("option");option.value=value;option.textContent=words;select.append(option);}
  wrapper.className="verdict-field";wrapper.append(select);form.append(wrapper);
 }
 const exhibits=document.createElement("fieldset");
 const exhibitLegend=document.createElement("legend");exhibitLegend.textContent="Supporting exhibits";exhibits.append(exhibitLegend);
 const exhibitHint=document.createElement("p");exhibitHint.className="hint";
 exhibitHint.textContent="Choose a finding to see candidate evidence. Citing a finding doesn’t attach the full witness statement.";
 exhibits.append(exhibitHint);
 const exhibitChecks=[];
 for(const [id,label] of options.exhibits){
  const wrapper=document.createElement("label");
  const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.name="exhibits";checkbox.value=id;
  wrapper.append(checkbox,document.createTextNode(" "+label));exhibits.append(wrapper);exhibitChecks.push({id,wrapper,checkbox});
 }
 function refreshAttachments(){
  const data=new FormData(form);
  const allowed=new Set(["murder","blast","coverup"].flatMap(k=>RicardoVerdict.exhibits(s,k,data.get(k)).flat()));
  for(const {id,wrapper,checkbox} of exhibitChecks){wrapper.hidden=!allowed.has(id);if(wrapper.hidden)checkbox.checked=false;}
  if(witnessGroup){
   for(const {id,wrapper,checkbox} of witnessChecks){
    wrapper.hidden=data.get(RicardoVerdict.witnessClaim(id))==="none";
    if(wrapper.hidden)checkbox.checked=false;
   }
   witnessGroup.hidden=witnessChecks.every(x=>x.wrapper.hidden);
  }
 }
 form.append(exhibits);
 const witnessChecks=[];let witnessGroup=null;
 if(options.witnesses.length){
  const group=document.createElement("fieldset");witnessGroup=group;
  const heading=document.createElement("legend");heading.textContent="Witnesses and sources";group.append(heading);
  for(const [id,label] of options.witnesses){
   const wrapper=document.createElement("label");
   const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.name="witnesses";checkbox.value=id;
   wrapper.append(checkbox,document.createTextNode(" "+label));group.append(wrapper);witnessChecks.push({id,wrapper,checkbox});
  }
  form.append(group);
 }
 refreshAttachments();
 for(const el of form.querySelectorAll("select"))el.addEventListener("change",refreshAttachments);
 const review=document.createElement("button");review.type="submit";review.textContent="Review filing";form.append(review);
 const preview=document.createElement("section");preview.tabIndex=-1;preview.setAttribute("aria-live","polite");form.append(preview);
 const confirm=document.createElement("button");confirm.type="button";confirm.textContent="File this finding";confirm.hidden=true;form.append(confirm);
 let pending=null;
 function clear(){pending=null;confirm.hidden=true;preview.replaceChildren();}
 function packet(){
  const data=new FormData(form),record=Object.fromEntries(data);
  record.witnesses=data.getAll("witnesses");record.exhibits=data.getAll("exhibits");return record;
 }
 form.addEventListener("change",clear);
 form.addEventListener("submit",e=>{
  e.preventDefault();clear();
  const result=RicardoVerdict.prepare(s,packet());
  if(result.status==="ready"){
   const heading=document.createElement("h4");heading.textContent=result.title;preview.append(heading);proseBlock(preview,result.lines);
   if(result.record.publication==="full"&&previouslyRedacted)
    proseBlock(preview,["Confirming this will expose names that were left out of the earlier copy."],"hint");
   pending=result.record;confirm.hidden=false;
  }else proseBlock(preview,[result.reason],"hint");
  preview.focus();
 });
 confirm.addEventListener("click",()=>{
  if(!pending)return;
  const result=RicardoVerdict.file(s,pending);
  if(result.status!=="filed"){clear();proseBlock(preview,[result.reason],"hint");preview.focus();return;}
  note(result.title+".");
  for(const message of RicardoWorld.conflicts(s))note(message);
  render();
  $("scene").querySelector(".verdict-latest")?.focus();
 });
 panel.append(form);$("actions").append(panel);
}
