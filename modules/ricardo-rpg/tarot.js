/* The shrine offers an optional nudge, never a new fact or a solved pair. */
(function(root){
 "use strict";
 const prefix="tarot-reading-", limit=3;
 const has=(s,k)=>s.flags.includes(k);
 const groups=[
  {label:"The official cause of death",card:"The Hourglass",stages:[
   ["death-check",s=>has(s,"body")&&!has(s,"blast-contradiction")&&!s.deductions.includes("death"),
    "What an official notice says happened, and what it can actually explain, are not the same thing. Look for an injury the notice cannot account for."],
   ["death-board",s=>has(s,"blast-contradiction")&&!s.deductions.includes("death"),
    "A contradiction tells you what cannot be true. Go to your investigation board and decide what the physical findings let you say instead."]
  ]},
  {label:"Ricardo’s hab unit",card:"The Broken Tower",stages:[
   ["hab-check",s=>(has(s,"attacked")||has(s,"hab-visited"))&&!has(s,"hab-deliberate"),
    "A tower is not a room. At the hab, ask how far the damage reached. Then ask whether the fault named in the public account would have stopped at that boundary."],
   ["hab-file",s=>has(s,"hab-spool")&&!has(s,"hab-cordon-receipt"),
    "A thing in your pocket can go missing twice. Ask the precinct to register what you carried out before you try to file it as an exhibit."]
  ]},
  {label:"Ricardo’s business at the bar",card:"The Empty Scale",stages:[
   ["bar-accounts",s=>has(s,"molly-work")&&!has(s,"bar-obscura-link")&&!has(s,"bar-obscura")&&!has(s,"viperlead")&&!has(s,"confession"),
    "A crossed-out entry isn’t the end of a debt if someone is still knocking at the door. Look for a mark or number the accounts share with another trace of the same run."],
   ["bar-present",s=>has(s,"bar-obscura-link")&&!has(s,"bar-obscura")&&!has(s,"viperlead")&&!has(s,"confession"),
    "You’ve drawn a line from a debt to a collector. Try putting that finding to Molly. An account book on its own gives her more room to deny it."],
   ["bar-leverage",s=>has(s,"bar-obscura")&&!has(s,"bar-pressure")&&!has(s,"viperlead")&&!has(s,"confession"),
    "Look again at what Molly kept close. If someone made a demand, what did they stand to take from her? Look for a personal connection, not another entry in the accounts."],
   ["bar-present-pressure",s=>has(s,"bar-pressure")&&!has(s,"viperlead")&&!has(s,"confession"),
    "Molly knows why the demand worked. Show her the connection you’ve made rather than putting her private belongings back on the counter."],
   ["bar-testimony",s=>has(s,"den-proof")&&!has(s,"confession"),
    "You’ve brought someone home, but Molly hasn’t heard what that person told you. Let the testimony speak for itself."]
  ]},
  {label:"Molly’s missing sister",card:"The Locked Door",stages:[
   ["depot-watch",s=>has(s,"viperlead")&&!has(s,"den-entered")&&!has(s,"rescued"),
    "You know which shutter to look for, not who comes and goes. Watch the depot before you decide how to approach it. If you’ve already met the canteen timekeeper, ask what she knows about the watch."],
   ["depot-room",s=>has(s,"den-entered")&&!has(s,"den-cell-found")&&!has(s,"rescued"),
    "A voice through a shutter can tell you who is there. A watch list can tell you which room the guards are actually keeping. Look for both before you step further inside."],
   ["depot-choice",s=>has(s,"den-cell-found")&&!has(s,"rescued"),
    "The person behind the shutter hears the watch from the other side. Ask her how she wants to leave before you decide you have to go through the man with the key."],
   ["depot-after",s=>has(s,"rescued")&&!has(s,"den-proof")&&!has(s,"confession"),
    "A person is not an exhibit. Once she’s safe, go back to the bar and give her a chance to tell you what she heard on her own terms."]
  ]},
  {label:"Renzo’s transfer",card:"The Double Seal",stages:[
   ["transfer-check",s=>has(s,"records")&&!has(s,"precinct-clear")&&!has(s,"precinct-access")&&!has(s,"precinct-side-grille"),
    "Every transfer makes an imprint at both ends. You have one end already. Look for the precinct’s copy and ask what the order says about when they expected him."],
   ["transfer-present",s=>has(s,"precinct-clear")&&!has(s,"precinct-side-grille")&&!has(s,"precinct-access"),
    "Present what is wrong with the transfer, not merely that a transfer took place. Find the duty officer at the precinct."],
   ["transfer-grille",s=>has(s,"precinct-side-grille")&&!has(s,"precinct-access"),
    "The front grille is for what the precinct says in public. A clerk who has offered to speak away from it is worth listening to."],
   ["transfer-mark",s=>has(s,"precinct-access")&&!has(s,"tattoo"),
    "An escort can open a door but cannot tell you what to notice. Look closely at Renzo himself before you leave."]
  ]},
  {label:"The mark on Renzo’s arm",card:"The Cartographer",stages:[
   ["freight-mark",s=>has(s,"tattoo")&&!has(s,"xeno-location")&&!has(s,"xeno"),
    "An address can outlast the name of a street. If that mark doesn’t fit the current system, look for an older freight reference. The precinct keeps public records; the market remembers routes people still use."],
   ["freight-visit",s=>has(s,"xeno-location")&&!has(s,"xeno"),
    "You’ve translated an address, not opened its door. Go back through the precinct to follow it to the bay."]
  ]},
  {label:"Ricardo’s coded inventory",card:"The Standard",stages:[
   ["study-grid",s=>has(s,"study-cipher")&&!has(s,"pict-location")&&!has(s,"pict"),
    "A field notation is only a cipher to someone without the field map. Look for a record of how Ricardo’s regiment marked its stores."],
   ["study-locker",s=>has(s,"pict-location")&&!has(s,"pict"),
    "Coordinates on a page won’t tell you what is still there. Follow them from Ricardo’s study."]
  ]},
  {label:"The eye-shaped signet",card:"The Mirror",stages:[
   ["signet-compare",s=>has(s,"attacked")&&(has(s,"hab-invite")||has(s,"cult-program"))&&!has(s,"cult-link")&&!has(s,"cult-access"),
    "A familiar shape can turn up all over the hive. A flaw is rarer. See whether any of the Observatory papers you already hold reproduce the same break in the mark."],
   ["signet-reception",s=>has(s,"attacked")&&(has(s,"observatory-known")||has(s,"hab-invite"))&&!has(s,"sana-introduced")&&!has(s,"cult-program")&&!has(s,"cult-link")&&!has(s,"cult-access"),
    "An invitation gets you through a door, not into a confidence. Start with the people in the reception. Look for whoever can tell you why Ricardo was expected."],
   ["signet-check",s=>has(s,"attacked")&&(has(s,"observatory-known")||has(s,"hab-invite"))&&!has(s,"cult-link")&&!has(s,"cult-access"),
    "Anyone can stamp an eye. Not everyone draws it with the same flaw. Look for a public copy of that emblem at the Observatory."],
   ["signet-entry",s=>has(s,"cult-link")&&!has(s,"sana-introduced")&&!has(s,"cult-access"),
    "You can trace the mark to the house. That doesn’t mean every guest answers for it. Ask the people at reception who can speak for the Observatory."],
   ["signet-present",s=>has(s,"cult-link")&&!has(s,"cult-access"),
    "A match is harder to dismiss than a resemblance. Bring the comparison to the person who received you at the Observatory."]
  ]},
  {label:"The Observatory’s records",card:"The Index",stages:[
   ["catalogue-check",s=>has(s,"cult-access")&&!has(s,"tome-location")&&!has(s,"tome"),
    "Damage may take the words and leave the filing number. Check how the Observatory catalogues what no longer stands in the public collection."],
   ["catalogue-visit",s=>has(s,"tome-location")&&!has(s,"tome"),
    "An entry in a catalogue isn’t the object. Go back to the Observatory and follow the reference you recovered."]
  ]},
  {label:"The cancelled vigil",card:"The Veiled Chair",stages:[
   ["vigil-accounts",s=>has(s,"cult-access")&&has(s,"inandara-introduced")&&(has(s,"vey-sana-account")||has(s,"vey-inandara-account"))&&!has(s,"vey-contradiction")&&!has(s,"ritualwon"),
    "Two people can say all the chairs were empty without agreeing on whether the meeting took place. Hear each sister in her own words, then compare what each thinks was cancelled."],
   ["vigil-gallery",s=>has(s,"vey-contradiction")&&has(s,"tome")&&!has(s,"vey-vigil-seen")&&!has(s,"ritualwon"),
    "You know how their accounts disagree. See what the gallery lets you observe before you decide which one to believe."]
  ]},
  {label:"The Mechanicus consignment",card:"The False Weight",stages:[
   ["consignment-check",s=>has(s,"lab-assessment")&&has(s,"xeno")&&!has(s,"xenodestroyed")&&!has(s,"lab-audit")&&!has(s,"lab-access")&&!has(s,"labwon"),
    "Arguing about what’s in a crate won’t help if you can’t establish it’s the same crate. Check how the annex identifies the consignment you already traced."],
   ["consignment-present",s=>has(s,"lab-audit")&&!has(s,"lab-access")&&!has(s,"labwon"),
    "The two accounts describe one consignment differently. Ask for access to a record of what the annex actually did. A second opinion on the paperwork won’t answer that."],
   ["command-time",s=>has(s,"lab-trace")&&!has(s,"lab-link")&&!has(s,"blast"),
    "One clock tells you when the order was given. What independent record can tell you whether Ricardo was still alive at that point?"]
  ]},
  {label:"The Door Beneath Starlight",card:"The Divided Choir",stages:[
   ["ritual-check",s=>has(s,"tome")&&!has(s,"ritual-counterseal")&&!has(s,"ritualwon"),
    "When the people in the centre want you watching them, look around the edge. Where does the room itself differ from the diagram in the book?"]
  ]}
 ];
 const all=new Map(groups.flatMap(g=>g.stages.map(([id,,line])=>[id,{id,label:g.label,card:g.card,line}])));
 function history(s){
  return [...new Set(s.flags.filter(flag=>typeof flag==="string"&&flag.startsWith(prefix)).map(flag=>flag.slice(prefix.length)))].map(id=>all.get(id)).filter(Boolean);
 }
 function remaining(s){return Math.max(0,limit-history(s).length);}
 function available(s){
  if(!remaining(s))return [];
  return groups.flatMap(g=>{
   // A card remains readable for free until its lead changes.
   const stage=g.stages.find(([,ready])=>ready(s));
   return stage&&!has(s,prefix+stage[0])?[all.get(stage[0])]:[];
  });
 }
 function draw(s,id){
  const reading=available(s).find(r=>r.id===id);
  if(!reading)return null;
  s.flags.push(prefix+id);
  return reading;
 }
 const api={history,remaining,available,draw};
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.RicardoTarot=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function tarotChapter(){
 scene("The candle shrine","Sister Ione keeps a folding table behind the brass votive rack. Her cards are worn to the colour of bone. She stops a candle guttering with the side of one hand. ‘No, I won’t tell you who did it. Tell me what you know. That tends to be enough for a better question.’");
 const left=RicardoTarot.remaining(s);
 proseBlock($("scene"),[left+" of 3 readings left. Each new reading uses one votive. Re-reading a card costs nothing."],"hint");
 const history=RicardoTarot.history(s);
 function show(parent,reading){
  const h=document.createElement("h3");h.textContent=reading.card+" · "+reading.label;parent.append(h);
  proseBlock(parent,["Sister Ione: “"+reading.line+"”"],"dialogue");
 }
 if(history.length)show($("scene"),history.at(-1));
 if(history.length>1){
  const list=document.createElement("details");list.className="dialogue-history";
  const label=document.createElement("summary");label.textContent="Earlier readings ("+(history.length-1)+")";list.append(label);
  history.slice(0,-1).reverse().forEach(reading=>show(list,reading));
  $("scene").append(list);
 }
 const leads=RicardoTarot.available(s);
 for(const r of leads)
  decision("tarot-"+r.id,"Ask about: "+r.label,"Use one votive for a nudge about this lead. No time passes.",()=>{
   if(RicardoTarot.draw(s,r.id))note("Sister Ione turns over "+r.card+".");
  },false);
 if(!leads.length)proseBlock($("scene"),[left?"“Bring me a loose thread when you find one. No use spending wax on an empty table.”":"“That’s the last of your wax. You still have what the cards gave you.”"],"hint");
 act("Return to hive",()=>go("hub"),false);
}
