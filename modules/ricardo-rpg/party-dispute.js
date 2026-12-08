/* Cali and Mariana disagree about what to do with one physical piece of evidence.
   The political disposition and the investigator's working notes are separate. */
(function(root){
"use strict";
const cali="cali-hargrove",mariana="mariana-0490";
const has=(s,id)=>s.flags.includes(id);
const dialogue=[
 [cali,"Koenig didn’t die for a clean little report about one bad shift. This book tells us who was buying, who signed and who looked away. Give them the whole thing. I’m done asking permission from people who can take names off a form."],
 [mariana,"My ident is in the book. So are the idents of people who never knew what Ricardo was carrying. I will not ask you to erase my part. I am asking you not to let an investigator with a pen decide everyone else had one."]
];
const choices=[
 {id:"full",flag:"handExposed",departure:mariana,
  label:"Send the full ledger to independent investigators",
  detail:"This exposes the full network, including Mariana’s part in it. She’ll leave the party.",
  replies:[[cali,"Keep the dispatch receipt. I want their answer in writing this time."],[mariana,"Leave my ident legible. If I am to be questioned, I will answer in my own name. But I cannot stay with you."]]},
 {id:"seal",flag:"xenosecured",departure:cali,
  label:"Let Mariana seal the original under Mechanicus custody",
  detail:"The full ledger stays out of the outside inquiry. You keep the working notes for the lab, but you can no longer use the original against the precinct. Cali will leave.",
  replies:[[mariana,"Keep our notes on the returns. They’re enough to pursue the consignment. I’ll put the original under my own seal and answer for it."],[cali,"That’s the second time I’ve watched a case go into a box I’m not allowed to open. I’m not doing it a third time."]]},
 {id:"redact",flag:"ledger-redacted",
  label:"Send a redacted extract with the precinct records",
  detail:"Send the dates and freight references an investigator can check against the precinct’s own paperwork. Keep the unrelated names and the original out of circulation. Both companions will stay, but the extract won’t expose the full network.",
  replies:[[cali,"I can put the two records side by side. They won’t have to take my word for which entries were changed. But the other names stay off the charge sheet, for now."],[mariana,"Put my work to one side, not beyond question. If the inspector asks what the freight was, send them to me."]]}
];
function corroborated(s){
 return ["transfer-cracked","precinct-clerk-shielded","precinct-clerk-on-record"].some(k=>has(s,k))
  ||["records","precinct-order"].every(k=>has(s,k));
}
function pending(s){
 return s.loc==="hub"&&has(s,"xeno")
  &&![...choices.map(c=>c.flag),"xenodestroyed"].some(x=>has(s,x))
  &&[cali,mariana].every(id=>s.world?.party?.includes(id));
}
function options(s){
 return pending(s)?choices.filter(c=>c.id!=="redact"||corroborated(s)):[];
}
function resolve(s,id){
 const choice=options(s).find(c=>c.id===id);
 if(!choice)return null;
 s.flags.push(choice.flag,"ledger-dispute-"+id);
 if(choice.departure){
  s.world.party=s.world.party.filter(who=>who!==choice.departure);
  s.world.relations={...s.world.relations,[choice.departure]:-2};
 }
 return choice;
}
function result(s){
 return choices.find(c=>has(s,"ledger-dispute-"+c.id))||null;
}
const api={pending,options,resolve,result,corroborated,dialogue};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoPartyDispute=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function partyDispute(loc){
 if(loc!=="hub")return;
 const dispute=RicardoPartyDispute;
 if(!dispute.pending(s))return;
 const panel=document.createElement("section");
 panel.className="companion-encounter";
 const h=document.createElement("h3");
 h.textContent="What goes in the inquiry";panel.append(h);
 proseBlock(panel,["Cali lays the ledger open between the two of you. Mariana rests one finger on a page near the back."],"hint");
 for(const [id,line] of dispute.dialogue)proseBlock(panel,[RicardoWorld.cast[id].name+": "+line],"dialogue");
 if(!dispute.corroborated(s))proseBlock(panel,["An extract would need supporting precinct records. You can leave the decision open and look for them."],"hint");
 $("scene").append(panel);
 for(const c of dispute.options(s)){
  decision("ledger-dispute-"+c.id,c.label,c.detail,()=>{
   const resolved=dispute.resolve(s,c.id);
   if(!resolved)return;
   for(const [id,line] of resolved.replies){
    const name=RicardoWorld.cast[id].name;
    RicardoWorld.record(s,name,line,"ledger decision");
    note(name+": "+line);
   }
   if(resolved.departure)note(RicardoWorld.cast[resolved.departure].name+" leaves the party.");
  });
 }
}
