/* Progressive disclosure is presentation only: every original route remains an option. */
(function(root){
 "use strict";
 const has=(s,id)=>s.flags.includes(id);
 function mortuaryOrder(s,keys){
  const danger=keys.includes("disturbance");
  const exit=keys.includes("escape");
  const preference={
   reception:danger?["disturbance","room-service","room-records","room-chamber"]:["comfort","room-records","room-chamber"],
   chamber:danger?["signature","wounds","disturbance","room-service","room-records"]:["signature","wounds","room-records","room-service"],
   records:danger?["report","signature","transfer","room-service","disturbance"]:["report","signature","transfer","room-service","room-chamber"],
   service:exit?["escape","disturbance","signature","room-records"]:["exit","signature","disturbance","room-records"]
  }[s.entry]||[];
  // If a lead is exhausted, favour open doors over an empty action panel.
  return [...new Set([...preference,...keys])].filter(key=>keys.includes(key)).slice(0,3);
 }
 function mortuaryLead(s){
  if(s.entry==="service")return has(s,"escape-route")
   ?"You know a way out. You can leave through the hatch or go back to find out what happened."
   :"Find out where the service hatch leads before committing to the main entrance.";
  if(s.entry==="records")return has(s,"body")&&has(s,"records")
   ?"You have the medical finding and the transfer record. Decide whether to investigate the disturbance or find a way out."
   :"Start with the medical report and the transfer register. They don’t tell the same story as the public notice.";
  if(s.entry==="chamber")return "You can examine Ricardo here. The intake office has a written record if you want a second account.";
  if(["mortuary-alarm","mortuary-walked","entry-visitors","entry-comfort","entry-threat"].some(id=>has(s,id)))return "Something has happened at reception. Go and look, or find another way out through the service corridor.";
  return "Pay your respects in the viewing chamber, or start with the records in the intake office.";
 }
 function earlyHub(s){
  return !["hab-visited","molly-work","study-cipher","precinct-official","sana-introduced","viperlead","xeno","tome"].some(id=>has(s,id));
 }
 function earlyDestinations(s,routes){
  return (earlyHub(s)?["hab","bar"]:[]).filter(id=>routes.some(route=>route.id===id));
 }
 const api={mortuaryOrder,mortuaryLead,earlyHub,earlyDestinations};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoOpening=api;
})(typeof globalThis!=="undefined"?globalThis:this);

const openingPanels=new Map();
function openingDisclosure(key,label,parent,kind=""){
 const d=document.createElement("details");d.className="field-disclosure "+kind;
 d.dataset.openingReveal=key;
 d.open=openingPanels.get(key)===true;d.ontoggle=()=>openingPanels.set(key,d.open);
 const title=document.createElement("summary");title.textContent=label;d.append(title);parent.append(d);
 return d;
}
function openingLead(parent,kicker,body){
 const box=document.createElement("section");box.className="case-focus";
 const heading=document.createElement("h3");heading.textContent=kicker;box.append(heading);
 proseBlock(box,[body]);parent.append(box);return box;
}
function organiseOpeningActions(){
 const list=$("actions");
 if(s.loc==="mortuary"&&!has("attacked")&&has("prologue-read")){
  const buttons=[...list.children].filter(el=>el.matches("button[data-opening-key]"));
  const keep=RicardoOpening.mortuaryOrder(s,buttons.map(b=>b.dataset.openingKey));
  if(!buttons.length)return;
  list.prepend(...keep.map(key=>buttons.find(b=>b.dataset.openingKey===key)));
  const extras=buttons.filter(b=>!keep.includes(b.dataset.openingKey));
  if(extras.length){
   const more=openingDisclosure("mortuary-"+s.entry,"Other approaches ("+extras.length+")",list,"opening-options");
   const group=document.createElement("div");group.className="disclosed-actions";group.append(...extras);more.append(group);
  }
 }
 if(s.loc==="hub"&&RicardoOpening.earlyHub(s)&&!pendingDecision){
  const extras=[...list.children].filter(el=>el.matches("button[data-hub-utility]"));
  if(!extras.length)return;
  const more=openingDisclosure("hub-tools","Case tools and other actions ("+extras.length+")",list,"opening-options");
  const group=document.createElement("div");group.className="disclosed-actions";group.append(...extras);more.append(group);
 }
}
