/* An Observatory side case: a paper trail and witness safety are not the same prize. */
(function(root){
"use strict";
const has=(s,id)=>s.flags.includes(id);
const routes=Object.freeze({public:"obs-petition-filed",private:"obs-private-warning"});
function route(s){
 // A public record can't be recalled even if an imported save has both flags.
 if(has(s,routes.public))return "public";
 if(has(s,routes.private))return "private";
 return null;
}
function stage(s){
 if(route(s))return "committed";
 if(has(s,"ritualwon"))return null;
 if(has(s,"obs-surety-explained"))return "choice";
 if(has(s,"obs-surety-copied"))return "porter";
 return ["cult-access","cult-fragment","cult-index"].every(id=>has(s,id))?"record":null;
}
function choose(s,path){
 if(stage(s)!=="choice"||!Object.hasOwn(routes,path))return false;
 s.flags.push(routes[path]);return true;
}
function followup(s){
 if(route(s)==="public"&&!has(s,"obs-public-audit"))return "audit";
 if(route(s)==="private"&&!has(s,"obs-guarantors-away")&&!has(s,"ritualwon"))return "escort";
 return null;
}
function follow(s,action){
 if(action===null||followup(s)!==action)return false;
 const out={audit:"obs-public-audit",escort:"obs-guarantors-away"}[action];
 if(!out)return false;
 s.flags.push(out);return true;
}
function afterword(s){
 if(route(s)==="public")return has(s,"obs-public-audit")
  ?"The visitor’s independent copy survives. So do the guarantors’ names in the public docket. Having proof does not mean the people named in it are safe."
  :"The petition and its names are on the public docket. You never collected the visitor’s signed inspection return.";
 if(route(s)==="private")return has(s,"obs-guarantors-away")
  ?"The guarantors were able to leave without their names appearing in public. The loose register page is gone, and Orris has nothing left to take to an official inquiry."
  :"Orris received your warning and the register sheet was destroyed. You never found out who made it out.";
 return null;
}
const api={route,stage,choose,followup,follow,afterword};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoObservatory=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function observatoryConsequences(loc){
 const O=RicardoObservatory;
 if(loc==="cult"){
  const stage=O.stage(s);
  if(stage==="record")act("Examine the loose sheet tucked in the catalogue",()=>{
   flag("obs-surety-copied");
   note("A loose sheet pairs three visitors’ names with a column headed 'surety'. Every place has already been countersigned. You copy the entries before closing the catalogue. Orris puts the original back in its place.");
  },false);
  if(stage==="porter")act("Ask Orris what the visitors stood surety for",()=>villainTalk("cult","obs-surety-explained","Orris, the archive porter",
   "Three names, three countersigns. What did they agree to?",
   "I put these people forward for the widows’ fund. A meal and enough lamp oil for the month; that was the whole promise. One went to ask about the new entry and was told it was a matter of honour. If an Ecclesiarchy visitor sees the signed page, he has to check the names in person. He'll file them where every patron can read them. Tell me first if that's what you mean to do."),false);
  if(stage==="choice"){
   proseBlock($("scene"),["The catalogue and Ricardo’s record can stay here. The loose register sheet is separate. You can use it to force an inspection or give Orris time to warn the people he vouched for."],"hint");
   decision("obs-release-petition","Send the named register to the Ecclesiarchy visitor",
    "The visitor must open an inspection and keep an independent copy. The guarantors’ names will be on the public docket, and Orris can no longer promise them discretion.",
    ()=>{if(O.choose(s,"public"))villainTalk("cult","obs-petition-receipt","Orris, the archive porter",
     "Send the names with the signed sheet. I’ll answer for the petition.","Then the visitor will come for them in daylight. That will matter. But some of these patrons own the buildings they rent. Their names will still be on that list next week, when you and the visitor are gone.");});
   decision("obs-warn-guarantors","Give the register to Orris so he can warn them privately",
    "Orris can find the people without naming them in public. He will destroy the signed sheet. Meet him at the gallery before you intervene in the vigil; no inspection can be forced on your copy alone.",
    ()=>{if(O.choose(s,"private"))villainTalk("cult","obs-witness-route","Orris, the archive porter",
     "Speak to them first. No names in the public file.","I know where to knock without making a scene. Meet me at the gallery once the visitors have left. After that there won't be a paper I can ask you to take to an official.");});
  }
  if(stage==="committed")
   proseBlock($("scene"),[O.route(s)==="public"?"Someone has posted notice of an Ecclesiarchy inspection beside the cloakroom. The names are readable from the next table. Orris has stopped working the desk.":"The loose sheet is missing. A steward asks Orris why the catalogue has been handled; Orris looks straight at his hands and says it was like that when he came in."],"hint");
 }
 if(loc==="ritual"){
  const path=O.route(s);
  if(path==="public"){
   proseBlock($("scene"),["An Ecclesiarchy visitor has taken up a position outside the gallery with a register of his own. The guarantors’ names are the only things either side will read out loud."],"hint");
   if(O.followup(s)==="audit")act("Collect the visitor’s signed inspection return",()=>{
    if(O.follow(s,"audit"))villainTalk("ritual","obs-visitor-witness","Ecclesiarchy visitor",
     "Did you see all three of the people named in my petition?",
     "I counted three names written down and three people sent out. Signed by the steward and by me. File that copy somewhere they cannot turn up to ask for it back. Names stay on the return; I won't falsify it.");
   });
  }
  if(path==="private"){
   proseBlock($("scene"),[has("obs-guarantors-away")?"Orris hums from the service stair. You can no longer see the people he brought out.":has("ritualwon")?"The service landing is empty. You can’t tell who made it out.":"There is no official visitor. Orris waits on the service landing instead. Two of the people from the register stand beside him; the third is still deciding whether the promise is worth the cost."],"hint");
   if(O.followup(s)==="escort")act("Ask Orris to bring the guarantors down the service stair",()=>{
    if(O.follow(s,"escort"))villainTalk("ritual","obs-porter-witness","Orris, the archive porter",
     "If they want to leave, point them to me. I'm not here to put their names on a second list.",
     "I told the last one she could turn round without giving a reason. She stood at the landing for a long time. Then she said she'd rather go hungry knowing it was her own choice. They're all downstairs now.");
   });
  }
 }
 if(loc==="ending"){
  const line=O.afterword(s);
  if(line)proseBlock($("scene"),[line],"hint");
 }
}
