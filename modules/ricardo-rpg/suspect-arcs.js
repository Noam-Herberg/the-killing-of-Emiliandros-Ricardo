/* The archive and the annex make the player earn an accusation. */
(function(root){
"use strict";
const has=(s,k)=>s.flags.includes(k);
function archiveOptions(s){
 if(!has(s,"precinct-side-grille")||!has(s,"precinct-clerk-denial")||["precinct-access","tattoo","xeno"].some(k=>has(s,k)))return [];
 return ["protect","public"];
}
function fileArchive(s,mode){
 if(!archiveOptions(s).includes(mode))return false;
 s.flags.push("precinct-access",mode==="protect"?"precinct-clerk-shielded":"precinct-clerk-on-record");
 return true;
}
function archiveStage(s){
 if(has(s,"dieter-exposed")||has(s,"handExposed"))return "exposed";
 if(has(s,"dieter-warning"))return "officer";
 if(has(s,"precinct-access")||has(s,"tattoo")||has(s,"xeno"))return "escort";
 if(has(s,"precinct-side-grille"))return has(s,"precinct-clerk-denial")?"file":"denial";
 return "public";
}
function labConsultations(s){
 if(!has(s,"halicor-ricardo")||["lab-assessment","lab-access","labwon","blast"].some(k=>has(s,k)))return [];
 return ["hypothetical",...(has(s,"hab-deliberate")?["field"]:[])];
}
function recordConsultation(s,kind){
 if(!labConsultations(s).includes(kind))return false;
 s.flags.push("lab-assessment",kind==="field"?"lab-shared-findings":"lab-kept-findings");
 return true;
}
const api={archiveOptions,fileArchive,archiveStage,labConsultations,recordConsultation};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoSuspects=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function suspectArchiveActions(){
 const arc=RicardoSuspects.archiveStage(s);
 if(arc==="denial")act("Return to the clerk at the side grille",()=>villainTalk("precinct","precinct-clerk-denial","Intake clerk",
  "You said I could see the original file.",
  "I said no such thing. Please keep your voice down. There is a copy on the return shelf. If you picked it up and filed it as your own, nobody would ask which desk it came from. That is all I can tell you."),false);
 if(arc==="file"){
  const file=(mode,question,reply)=>{
   if(RicardoSuspects.fileArchive(s,mode)){
    if(mode==="public")s.pressure=(s.pressure||0)+2;
    villainTalk("precinct","archive-filed","Intake clerk",question,reply);
   }
  };
  act("File your own copy and leave the clerk’s name off it",()=>file("protect","Put my name on the copy, not yours.",
   "All right. I can get you one supervised visit, under the mortuary’s original authority. If an inspector asks, I processed a correction. I didn’t invite an investigation."),false);
  act("Demand a signed correction on the public record · +2 pressure",()=>file("public","I need the correction where it cannot simply vanish.",
   "Very well. Signed, stamped and countersigned. That gets you an escort. It also tells the upstairs office which desk contradicted them. I hope you know what you are asking of me."),false);
 }
}

function suspectLabActions(){
 const options=RicardoSuspects.labConsultations(s);
 function talk(kind,question,line){
  if(RicardoSuspects.recordConsultation(s,kind))
   villainTalk("lab","lab-forensic-conversation","Magos Halicor",question,line);
 }
 if(options.includes("field"))act("Ask Halicor to review your findings from the hab",()=>talk("field",
  "The neighbours’ doors still hang straight. What does that tell you?",
  "That the fire was localised. Not why, not whose hand. You have been more careful than the officer who closed the file. Here, I will show you where the old return dockets are kept. Compare dates yourself. I would not accept my word without doing so."),false);
 if(options.includes("hypothetical"))act("Ask how he would distinguish a fault from an order",()=>talk("hypothetical",
  "If someone wanted an operation to look like a fault, where would the two accounts diverge?",
  "The machine would retain both a task and a result. A fault has only a result. Start with the return docket if you are interested in the distinction. It is a better question than the one your securitors appear to have asked."),false);
}
