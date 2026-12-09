/* A reaction to the investigator's filing decision, never to elapsed turns. */
(function(root){
"use strict";
const has=(s,k)=>s.flags.includes(k);
const response={
 "stand":{label:"Stand by the signed correction with the clerk",out:["voss-signed-testimony"],speaker:"Intake clerk",reply:"Yes, that is my signature. And this is the part nobody asked me to read out: the inspector's order reached Intake before they assigned him the case. Put that in the minutes as well."},
 "substitute":{label:"Replace the clerk’s testimony with the mortuary record",out:["voss-transfer-proven","voss-clerk-protected"],speaker:"Review clerk",reply:"Saint Drusus has confirmed its original. Very well. The question is no longer which clerk copied the order. It is why the inspector signed it before he had the case. The intake clerk is excused."},
 "match":{label:"Match your copy to the independent mortuary record",out:["voss-transfer-proven","voss-clerk-protected"],speaker:"Review clerk",reply:"The reference matches Saint Drusus’s entry. The dates don’t. The officer in charge had no authority at the time their requisition was signed. I’m marking this copy verified. You don’t owe me the name of a source."},
 "reserve":{label:"Keep your source out of the review and retain your copy",out:["voss-clerk-protected"],speaker:"Review clerk",reply:"Then your copy stays yours. It won’t enter the review without a verified source. You may keep investigating, but nobody in this room will swear to that document on your behalf."}
};
const keys=["hogan-reams","hammer","mariana-0490","scratch","ehira-quihaj","cali-hargrove"];
const lines={
 stand:["That clerk stood to their name. I’ll stand to mine. Read both into the record.","Clerk told truth. Hammer heard. Write Hammer down too.","Enter both the signature and my corroboration. Deleting either would falsify the record.","You got their name already. Put mine beside it, then read the whole thing out.","The witness has chosen to speak. You will hear the whole statement, not merely the convenient portion.","You asked who’d stand by it. The clerk will. So will I. Now read the timestamp."],
 substitute:["Cross out the witness, not the fact. The mortuary has a record of its own.","Clerk can go. Mortuary wrote it down. Look there.","Use the independently authenticated record. A person is not needed to maintain provenance.","Leave the clerk out of it. The mortuary had its own book, and you can’t lean on a book.","Recall the witness. Saint Drusus can establish the sequence independently.","Take the clerk’s name out. I’ve got the mortuary copy. That’s what survived."],
 match:["Two copies, one reference. Check whose authority starts on which date.","Same number. Different dates. One badge told a lie.","The shared reference establishes equivalence. Compare the issue timestamps before objecting to provenance.","The mortuary kept one too. Same number. You can call one a forgery, but you’ll have to explain the other.","You may doubt the source I declined to name. The mortuary’s independent register makes that doubt immaterial.","Two copies. Different desks. Same number. Somebody signed before they had the file."],
 reserve:["I’ve seen enough men marched in for giving an honest report. I’ll keep the copy.","No names. Hammer takes the paper.","The evidence remains in my custody. You are not entitled to the ident of a secondary source.","You don’t get their name just because you couldn’t get the paper.","I decline to trade a witness for a filing stamp. The copy remains mine.","You want a name to replace the one that belongs in your report. You won’t get it from me."]
};
function branch(s){
 if(has(s,"precinct-clerk-on-record"))return "named";
 if(has(s,"precinct-clerk-shielded"))return "shielded";
 return null;
}
function armOnLeaving(s,next){
 if(s.loc!=="precinct"||next==="precinct"||!branch(s)||!has(s,"dieter-warning")||has(s,"voss-review-due")||has(s,"voss-review-answered")||has(s,"handExposed"))return false;
 s.flags.push("voss-review-due");return true;
}
const hasIndependent=s=>has(s,"records")&&has(s,"precinct-order");
function pending(s){
 if(!has(s,"voss-review-due")||has(s,"handExposed"))return null;
 if(!has(s,"voss-review-answered"))return branch(s);
 // A reserved copy still exists. Corroborating it later is not reopening the
 // original summons or trading away the identity of its source.
 if(branch(s)==="shielded"&&has(s,"voss-clerk-protected")&&!has(s,"voss-transfer-proven")&&hasIndependent(s))
  return "supplement";
 return null;
}
function choices(s){
 const side=pending(s);
 const independent=hasIndependent(s);
 if(side==="named")return ["stand",...(independent?["substitute"]:[])];
 if(side==="shielded")return [...(independent?["match"]:[]),"reserve"];
 if(side==="supplement")return ["match"];
 return [];
}
function answer(s,id){
 if(s.loc!=="precinct"||!choices(s).includes(id))return null;
 const option=response[id];
 for(const flag of ["voss-review-answered",...option.out])if(!has(s,flag))s.flags.push(flag);
 return {...option,question:lines[id][keys.indexOf(s.id)]||option.label};
}
const api={armOnLeaving,pending,choices,answer,response};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoVoss=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function vossReactionScene(){
 const side=RicardoVoss.pending(s);
 if(!side)return;
 const h=document.createElement("h3");h.textContent=side==="supplement"?"A copy you can now corroborate":side==="named"?"The clerk’s summons":"Your copy is challenged";$("scene").append(h);
 const opening=side==="supplement"
  ?"You kept the copy rather than name the clerk. Now the mortuary register and the requisition can be checked against it in their own right."
  :side==="named"
  ?"The intake clerk sits on the wrong side of the grille. Their signed correction lies in front of a review officer. Voss hasn't come. He has sent a list of questions, all of them about the clerk."
  :"Nobody has called in the intake clerk. Instead an officer steps out as soon as you produce your copy. The order is to refuse it unless you can establish where the transfer reference came from.";
 proseBlock($("scene"),[opening],"dialogue");
 if(side==="shielded"&&!RicardoVoss.choices(s).includes("match"))
  proseBlock($("scene"),["You can return with the requisition and the mortuary register. Your other leads are still open."],"hint");
 for(const id of RicardoVoss.choices(s)){
  const r=RicardoVoss.response[id];
  decision("voss-review-"+id,r.label,
   {stand:"The clerk is willing to stand by the signature. Their testimony and identity will stay in the file.",
    substitute:"The mortuary will verify the transfer. The earlier signature can’t be erased, but you can spare the clerk from giving further testimony.",
    match:"The independent register verifies your copy without naming the intake clerk.",
    reserve:"Your source stays private. This copy won’t support a formal case against the precinct unless you find other corroboration."}[id],()=>{
   const outcome=RicardoVoss.answer(s,id);
   if(outcome)villainTalk("precinct","voss-review-record",outcome.speaker,outcome.question,outcome.reply);
  },false);
 }
}
