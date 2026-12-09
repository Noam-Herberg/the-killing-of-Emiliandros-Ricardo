"use strict";
const $=id=>document.getElementById(id);
const asset="../ricardo/";
let s, pendingDecision=null, pendingBackup=null, backupRead=0;
const expandedSidebar=new Map();
const objectives={"hogan-reams":"Destroy the incriminating pict recording.","hammer":"Avenge Ricardo and learn the truth.","mariana-0490":"Secure or erase the xenotech ledger.","scratch":"Recover the obscura fortune.","ehira-quihaj":"Recover the Mortis Abomina and prevent the ritual.","cali-hargrove":"Expose who’s obstructing the investigation."};
const getChar=()=>characters.find(c=>c.id===s.id);
const sheet=()=>characterSheets[s.id];
const has=k=>RicardoRules.has(s,k);
const flag=k=>RicardoRules.flag(s,k);
const clue=(k,t)=>RicardoRules.clue(s,k,t);
const note=t=>{s.log.unshift(t);s.log=s.log.slice(0,200)};
const roll=()=>1+Math.floor(RicardoWorld.random(s)*100);
function advance(){
 s.turn++;
 if(s.loc!=="mortuary"||has("attacked"))for(const m of RicardoWorld.tick(s))note(m);
 for(const m of RicardoWorld.conflicts(s))note(m);
}
function validSave(value){
 return value&&characters.some(c=>c.id===value.id)?RicardoRules.normalize(value,characterSheets[value.id]):null;
}
function save(){
 try{$("save-status").hidden=RicardoSaves.write(localStorage,s,validSave);}
 catch{$("save-status").hidden=false;}
}
function getSaves(){
 try{return RicardoSaves.rack(localStorage,validSave);}
 catch{return {activeId:null,slots:{}};}
}
function read(id){
 const r=getSaves();
 return r.slots[id||r.activeId]||null;
}
function start(id){s=RicardoRules.fresh(id,characterSheets[id]);RicardoEvidence.collect(s,"bulletin");openGame();}
function focusScene(){
 const region=$("scene");
 region.querySelector("h2")?.focus({preventScroll:true});
 region.scrollIntoView({block:"start"});
}
function openGame(){crossSelection=null;openingPanels.clear();
 pendingDecision=null;
 evidenceSelection=[];evidenceMode="combine";evidenceMessage="";evidenceFilter="";evidenceArchiveOpen=false;
 backupRead++;pendingBackup=null;$("apply-backup").hidden=true;$("backup-status").textContent="";
 $("select").hidden=true;$("game").hidden=false;render();focusScene();
}
function pick(focus=false){
 RicardoScore.setLocation(null);
 $("game").hidden=true;$("select").hidden=false;
 const r=getSaves(),last=characters.find(c=>c.id===r.activeId);
 $("export-saves").disabled=!last;
 $("resume").hidden=!last;
 $("resume").textContent=last?"Resume saved investigation · "+last.name:"Resume saved investigation";
 $("roster").replaceChildren(...characters.map(c=>{
  const article=document.createElement("article");
  article.className="roster-card";
  const b=document.createElement("button");b.className="pick";
  const i=artPicture(c.image,{kind:"roster",lazy:true});
  const n=document.createElement("strong");n.textContent="Start "+c.name;
  const p=document.createElement("p");p.className="muted";p.id="role-"+c.id;p.textContent=c.role;
  const saved=Boolean(r.slots[c.id]);
  b.setAttribute("aria-describedby",p.id);
  b.append(i,n);
  b.onclick=()=>{if(!read(c.id)||confirm("Restart "+c.name+" and replace only this investigator’s save?"))start(c.id);};
  article.append(b,p);
  if(saved){
   const resume=document.createElement("button");
   resume.className="slot-resume";resume.textContent="Resume "+c.name;
   resume.onclick=()=>{s=read(c.id);if(s)openGame();};
   article.append(resume);
  }
  return article;
 }));
 if(focus)$("select").querySelector("h2").focus();
}
function actionState(){
 return [s.loc,s.entry,s.enemy?.name,s.hp<=0,has("prologue-read"),RicardoHab.active(s),RicardoMolly.active(s),RicardoTarot.remaining(s)].join("|");
}
function takeAction(fn,cost){
 const before=actionState();
 const focused=document.activeElement;
 const old=$("actions"),action=old.contains(focused)?focused:null;
 const index=action?Array.from(old.querySelectorAll("button")).indexOf(action):-1;
 const label=action?.textContent;
 fn();
 if(cost)advance();
 render();
 if(before!==actionState()){focusScene();return;}
 if(index<0)return;
 const next=Array.from($("actions").querySelectorAll("button"));
 const nextVisible=next.filter(el=>!el.closest("details:not([open])"));
 const target=nextVisible.find(el=>el.textContent===label)||nextVisible[Math.min(index,nextVisible.length-1)];
 if(target)target.focus({preventScroll:true});else focusScene();
}
function act(label,fn,cost=true){
 const b=document.createElement("button");
 b.textContent=label;
 if(/^(Return to (the )?(hive|mortuary)|Continue investigating|Review case outcome)/.test(label))b.classList.add("secondary-action");
 b.onclick=()=>takeAction(fn,cost);$("actions").append(b);return b;
}
function decision(id,label,detail,commit,cost=true){
 if(pendingDecision&&pendingDecision!==id)return;
 if(pendingDecision!==id){
  act(label,()=>{pendingDecision=id;},false);
  return;
 }
 const explanation=document.createElement("p");
 explanation.className="decision-notice";explanation.textContent=detail;
 $("actions").append(explanation);
 act("Confirm: "+label,()=>{pendingDecision=null;commit();},cost);
 act("Keep the decision open",()=>{pendingDecision=null;},false);
}
function go(loc){crossSelection=null;
 if(RicardoMolly.leave(s,loc))note("As you leave the bar, a runner stops at the window and looks straight at Ricardo’s booth.");
 if(RicardoVoss.armOnLeaving(s,loc))note("A notice from the precinct review desk reaches you as you leave the archive. Ask for the review officer when you next return.");
 pendingDecision=null;evidenceSelection=[];evidenceMode="combine";evidenceMessage="";evidenceFilter="";evidenceArchiveOpen=false;s.evidenceNotice="";s.boardFeedback="";s.loc=loc;
 if(loc==="hab")flag("hab-visited");
 if(!["hub","ending","board","hab","tarot"].includes(loc)){
  s.pressure=(s.pressure||0)+1;
  if(s.pressure===5)note("Intercept: securitor patrols have doubled around the transit routes.");
  if(s.pressure>=12&&!has("ritualwon")&&!has("cult-alert")){
   flag("cult-alert");if(has("tome"))note("Intercept: more guards have been posted at the ritual site.");
  }
  if(s.pressure>=11&&!has("handExposed")&&!has("hand-alert")){
   flag("hand-alert");if(has("precinct-official"))note("Intercept: the precinct archives have been sealed.");
  }
 }
 const route=RicardoCasebook.knownLocations(s).find(x=>x.id===loc);
 note("Travel: "+(route?.name||({hub:"The hive",mortuary:"Saint Drusus",board:"Investigation board",ending:"Case outcome",tarot:"The candle shrine"})[loc]||loc));
}
function test(stat,bonus=20){const r=RicardoRules.check(sheet().stats[stat],bonus+RicardoWorld.bonus(s,stat),s.enemy&&s.pressure>=10?5:0,()=>RicardoWorld.random(s));note(stat+" test: "+r.roll+" / "+r.target+(r.success?" — success":" — failure"));return r.success}
function scene(title,body,img,hero=false){
 const e=document.createElement("div");
 const locationShot=!hero&&!s.enemy&&s.hp>0&&
  (s.loc!=="den"||!has("den-entered")&&!has("rescued"))&&
  (s.loc!=="lab"||!has("halicor-introduced"))&&
  (s.loc!=="mortuary"||["reception","chamber"].includes(s.entry))
  ?sceneIllustration(s.loc):null;
 if(locationShot)e.append(locationShot);
 if(img&&(hero||!locationShot))e.append(artPicture(img,{kind:hero?"hero":"portrait"}));
 const h=document.createElement("h2");
 h.textContent=title;h.tabIndex=-1;
 e.append(h);proseBlock(e,body.split("\n\n"));$("scene").replaceChildren(e);
}
function fight(name,img,hp,next,reward){s.enemy={name,img,hp,max:hp,next,reward};const encounter=RicardoEncounters.normalise(s.enemy);if(reward==="attacked"&&has("entry-advantage")||reward==="ritualwon"&&has("kit-tarot-read"))encounter.edge=1;note(RicardoEncounters.job(s.enemy).name+" cuts you off.")}
function heal(){s.med--;s.hp=Math.min(sheet().meta.wounds,s.hp+5);note("Wounds treated.")}
function recallDialogue(loc,fallback,speaker){
 const history=RicardoRules.dialogueHistory(s,loc);
 const last=history.at(-1);
 if(last?.question)proseBlock($("scene"),["You: "+last.question],"player-line");
 const quote=last?(last.speaker||speaker)+": “"+last.text+"”":fallback;
 if(quote)proseBlock($("scene"),[quote],"dialogue");
 if(history.length<2)return;
 const details=document.createElement("details");
 details.className="dialogue-history";
 const summary=document.createElement("summary");
 summary.textContent="Earlier in this conversation";details.append(summary);
 for(const line of history.slice(0,-1).reverse()){
  if(line.question)proseBlock(details,["You: "+line.question],"hint");
  proseBlock(details,[(line.speaker||speaker)+": "+line.text],"transcript-line");
 }
 $("scene").append(details);
}
function interview(loc){
 const d=interviews[loc];
 if(!d)return;
 recallDialogue(loc,d.intro,d.speaker);
 for(const t of d.topics){
  if(has(t.id)||(t.requires&&!has(t.requires))||(t.character&&t.character!==s.id))continue;
  if(loc==="bar"&&!has("molly-work")&&t.id!=="molly-work")continue;
  if(loc==="precinct"&&!has("precinct-official")&&t.id!=="precinct-official")continue;
  if(loc==="cult"&&!has("sana-deal")&&t.id!=="sana-deal")continue;
  if(t.id==="sana-door"&&!has("tome"))continue;
  const question=voice(s.id,t.id,t.q);
  act(question,()=>{
   RicardoRules.rememberDialogue(s,loc,question,t.a,d.speaker);
   flag(t.id);if(t.evidence)s.clues.push(t.evidence);if(t.unlock)flag(t.unlock);
   RicardoWorld.record(s,loc,t.a,"statement");note(d.speaker+": "+t.a);
  });
 }
}
function caseNotes(parent){
 const notes=RicardoCasebook.notes(s);
 const section=openingDisclosure("case-notes","Case notes ("+notes.length+")",parent,"case-notes");
 const list=document.createElement("ul");
 for(const item of notes){
  const li=document.createElement("li");
  const title=document.createElement("strong");
  title.textContent=(item.completed?"✓ ":"")+item.title;
  li.append(title,document.createTextNode(" — "+item.detail));list.append(li);
 }
 section.append(list);
}
function hiveMap(){
 const sceneRoot=$("scene"),routes=RicardoCasebook.knownLocations(s);
 function makeMap(entries,label,compact=false){
  const map=document.createElement("nav");
  map.className=compact?"lead-navigation":"hivemap";map.setAttribute("aria-label",label);
  for(const {id,name,x,y} of entries){
   const b=document.createElement("button");
   if(!compact){b.className="pin";b.style.left=x+"%";b.style.top=y+"%";}
   b.textContent=id==="den"&&s.world.events.includes("viper-transfer")?"Viper depot":name;
   b.onclick=()=>takeAction(()=>go(id),true);map.append(b);
  }
  return map;
 }
 const leads=RicardoOpening.earlyDestinations(s,routes);
 if(leads.length){
  const panel=openingLead(sceneRoot,"Follow a lead",leads.includes("hab")
   ?"At the hab you can test the official story. At the bar you can ask about Ricardo’s last dealings."
   :"Ricardo’s bar is a good place to start asking who knew him.");
  panel.append(makeMap(leads.map(id=>routes.find(route=>route.id===id)),"Starting leads",true));
  const other=routes.filter(route=>!leads.includes(route.id));
  if(other.length)openingDisclosure("hub-locations","More locations ("+other.length+")",sceneRoot).append(makeMap(other,"Other known locations",true));
 }else sceneRoot.append(makeMap(routes,"Known locations"));
 const developments=openingDisclosure("factions","Faction developments",sceneRoot);
 const p=document.createElement("p");
 p.className="meter";p.textContent="Investigation time: "+s.world.time+" · Travel pressure: "+(s.pressure<5?"Low":s.pressure<10?"Elevated":"Critical");
 developments.append(p);
 const events=s.log.filter(line=>/^(Intercept|Street report|Mechanicus relay)/.test(line));
 proseBlock(developments,events.length?events.slice(0,4):["No intercepted activity so far."],"hint");
}
function board(){
 scene("Investigation board","Build a case from evidence. Reviewing a theory doesn’t advance time.");
 const summary=document.createElement("h3");summary.textContent="The story so far";
 $("scene").append(summary);
 proseBlock($("scene"),RicardoCasebook.timeline(s));
 caseNotes($("scene"));
 const progress=document.createElement("p");
 progress.className="meter";
 progress.textContent=s.deductions.length+" of "+deductions.length+" conclusions established";
 $("scene").append(progress);
 for(const d of deductions){
  const known=s.deductions.includes(d.id);
  const support=RicardoRules.deductionEvidence(s,d);
  const ready=Boolean(support);
  if(!known&&!ready&&((d.id==="killer"&&!has("records")&&!has("molly-renzo")&&!has("confession"))||(d.id==="motive"&&!has("viperlead")&&!has("confession"))||(d.id==="blast"&&!has("hab-deliberate")&&!has("xeno"))))continue;
  const h=document.createElement("h3");h.textContent=d.question;$("actions").append(h);
  const p=document.createElement("p");p.className="hint";
  if(known||ready){
   const names=(support||d.needs).map(id=>RicardoEvidence.items[id]?.[0]).filter(Boolean);
   p.textContent=(known?"Established: "+d.answers[d.correct]+". ":"Ready to consider. ")+(names.length?"On record: "+names.join(" · ")+".":"");
  }else p.textContent="Insufficient evidence. Follow an open thread in the case notes.";
  $("actions").append(p);
  if(!known&&ready)for(const [i,answer] of d.answers.entries())
   act(answer,()=>{
    const resolved=RicardoRules.deduction(s,d,i)==="correct";
    s.boardFeedback=resolved?"Established: "+answer+".":"That conclusion doesn’t fit all the evidence on record.";
    if(resolved)note("Deduction established: "+answer);
   },false);
 }
 if(s.boardFeedback){
  const status=document.createElement("p");status.setAttribute("role","status");status.textContent=s.boardFeedback;
  $("actions").append(status);
 }
 act("Return to hive",()=>go("hub"),false);
}
function localPeople(){
 const w=RicardoWorld.init(s);
 for(const [id,c] of Object.entries(RicardoWorld.cast)){
  if(id===s.id)continue;
  const p=RicardoCompanions.profiles[id];
  if(w.party.includes(id)){
   if(!w.used[id])act("Consult "+c.name,()=>{w.used[id]=true;RicardoWorld.record(s,c.name,c.line,"lead");note(c.name+": "+c.line);},false);
   if(s.loc==="hub")act("Dismiss "+c.name,()=>{RicardoWorld.dismiss(s,id);note(c.name+" will return to their usual haunt.");},false);
   continue;
  }
  if(RicardoCompanions.place(s,id)!==s.loc)continue;
  const panel=document.createElement("section");panel.className="companion-encounter";
  const h=document.createElement("h3");h.textContent=RicardoCompanions.met(s,id)?c.name:"Someone nearby";panel.append(h);
  panel.append(artPicture(characters.find(x=>x.id===id).image,{lazy:true}));
  proseBlock(panel,[p.intro]);
  const talk=(label,fn)=>{const btn=document.createElement("button");btn.textContent=label;btn.onclick=()=>takeAction(fn,false);panel.append(btn);};
  if(!RicardoCompanions.met(s,id))talk("Approach "+({hammer:"the ogryn",scratch:"the ratling","hogan-reams":"the officer","mariana-0490":"the tech-adept","ehira-quihaj":"the sanctioned psyker","cali-hargrove":"the securitor"}[id]),()=>{flag("companion-met-"+id);RicardoWorld.record(s,c.name,p.greeting,"introduction");note(c.name+": "+p.greeting);});
  else{
   proseBlock(panel,[c.name+": "+p.greeting],"dialogue");
   if(!has("companion-talk-"+id))talk(p.question,()=>{flag("companion-talk-"+id);RicardoWorld.record(s,c.name,p.answer,"statement");note(c.name+": "+p.answer);});
   else{
    proseBlock(panel,[c.name+": "+p.answer],"dialogue");
    if((w.relations[id]||0)<0)proseBlock(panel,["They are unwilling to work with you after your earlier decisions."],"hint");
    else if(RicardoCompanions.ready(s,id)){
     if(!has("companion-offer-"+id))companionTerms(id,talk);
     else{
      proseBlock(panel,[c.name+": "+(RicardoCompanionScenes.agreement(s,id)?.reply||p.offer)],"dialogue");
      if(RicardoCompanions.eligible(s,id))talk("Invite "+c.name+" to join",()=>{if(RicardoWorld.recruit(s,id)){RicardoWorld.record(s,c.name,p.join,"statement");note(c.name+": "+p.join);}});
      else if(w.party.length>=2)proseBlock(panel,["Your party is full. You can dismiss a companion at the transit concourse."],"hint");
     }
    }else proseBlock(panel,[p.hint],"hint");
   }
  }
  $("scene").append(panel);
 }
}
function partyBanter(){
 const pending=RicardoCompanions.pending(s);
 if(!pending.length)return;
 const panel=document.createElement("section");panel.className="companion-encounter";
 const h=document.createElement("h3");h.textContent="Your companions";panel.append(h);
 for(const [id,k,line] of pending){
  const name=RicardoWorld.cast[id].name;
  proseBlock(panel,[name+": "+line],"dialogue");
  const b=document.createElement("button");b.textContent="Acknowledge "+name+"’s comment";b.onclick=()=>takeAction(()=>{const reply=RicardoCompanions.acknowledge(s,id,k);if(reply)note(name+": "+reply);},false);panel.append(b);
 }
 $("scene").append(panel);
}
function equipmentList(sh){
 const tagged=new Map(RicardoKit.list(s).map(item=>[item.name,item]));
 return sh.gear.map(name=>{
  const item=tagged.get(name);
  return !item?name:item.spent?name+" · spent":name+(item.consumable?" · one use":" · contextual");
 });
}
function sidebar(){const c=getChar(),sh=sheet();$("sidebar").innerHTML="";const img=artPicture(c.image,{alt:c.name,lazy:true});$("sidebar").append(img);const h=document.createElement("h3");h.textContent=c.name;$("sidebar").append(h);const p=document.createElement("p");p.textContent="Wounds "+s.hp+"/"+sh.meta.wounds+" · Fate "+s.fate+" · Medicae "+s.med;$("sidebar").append(p);const bar=document.createElement("div");bar.className="bar";const fill=document.createElement("i");fill.style.width=(100*s.hp/sh.meta.wounds)+"%";bar.append(fill);$("sidebar").append(bar);const stats=document.createElement("div");stats.className="stats";for(const [k,v] of Object.entries(sh.stats)){const el=document.createElement("span");el.textContent=k+" "+v;stats.append(el)}const attributes=openingDisclosure("stats","Investigator stats",$("sidebar"));attributes.append(stats);const sections=[["Personal objective",[objectives[s.id]]],["Resources",["Thrones: "+s.world.money,"Corruption: "+s.world.corruption,"World time: "+s.world.time]],["Companions",s.world.party.map(id=>RicardoWorld.cast[id].name+" · "+RicardoWorld.cast[id].skill+" +10 (non-stacking)")],["Witness statements",s.world.testimony.map(t=>t.name+" ["+t.kind+"]: "+t.claim)],["Equipment",equipmentList(sh)],["Private dossier",personalOpenings[s.id].slice(1)]];for(const [title,items] of sections){const d=document.createElement("details");const panelKey=title;d.open=expandedSidebar.get(panelKey)??false;d.ontoggle=()=>expandedSidebar.set(panelKey,d.open);const sum=document.createElement("summary");sum.textContent=title;d.append(sum);function fill(){if(d.querySelector("ul"))return;const ul=document.createElement("ul");for(const item of items){const li=document.createElement("li");li.textContent=item;ul.append(li)}d.append(ul);}
if(d.open)fill();d.addEventListener("toggle",()=>{if(d.open)fill();});$("sidebar").append(d)}}
function fieldControls(deskAvailable=false,kitAvailable=false){
 const root=$("field-controls");
 const status=document.createElement("p");status.className="meter";
 status.textContent=getChar().name+" · "+s.hp+"/"+sheet().meta.wounds+" wounds · "+s.world.money+" thrones";
 root.replaceChildren(status);
 if(kitAvailable){
  const jump=document.createElement("button");jump.textContent="Check useful kit";
  jump.onclick=()=>$("kit-heading").focus();root.append(jump);
 }
 if(deskAvailable){
  const jump=document.createElement("button");
  jump.textContent="Go to evidence";
  jump.onclick=()=>$("evidence-heading").focus();
  root.append(jump);
 }
}
let crossSelection=null;
function storyActions(){
 const loc=s.loc;
 for(const t of RicardoStory.available(s,loc)){
  act("Cross-examine "+t.speaker,()=>{crossSelection={id:t.id,line:null,evidence:null};},false);
  if(crossSelection?.id!==t.id)continue;
  const panel=document.createElement("section");panel.className="evidence-desk";
  const h=document.createElement("h3");h.textContent="Cross-examination · "+t.speaker;panel.append(h);
  proseBlock(panel,["Select the statement you dispute, then choose evidence that contradicts it."],"hint");
  const lines=document.createElement("div");lines.className="actions";
  const select=document.createElement("select");select.setAttribute("aria-label","Evidence to present");
  const empty=document.createElement("option");empty.value="";empty.textContent="Choose evidence";select.append(empty);
  for(const [id,[name]] of RicardoEvidence.available(s)){const o=document.createElement("option");o.value=id;o.textContent=name;select.append(o);}
  select.value=crossSelection.evidence||"";
  const submit=document.createElement("button");submit.textContent="Challenge statement";
  function refresh(){submit.disabled=crossSelection.line===null||!crossSelection.evidence;}
  const buttons=t.lines.map((line,i)=>{const b=document.createElement("button");b.textContent=line;b.setAttribute("aria-pressed",String(crossSelection.line===i));b.onclick=()=>{crossSelection.line=i;buttons.forEach((el,k)=>el.setAttribute("aria-pressed",String(k===i)));refresh();};lines.append(b);return b;});
  select.onchange=()=>{crossSelection.evidence=select.value;refresh();};
  const feedback=document.createElement("p");feedback.setAttribute("role","status");
  submit.onclick=()=>{const result=RicardoStory.challenge(s,t.id,crossSelection.line,crossSelection.evidence);if(result.status!=="success"){feedback.textContent="That evidence does not contradict this particular statement.";return;}crossSelection=null;RicardoRules.rememberDialogue(s,loc,"Your statement contradicts the evidence.",t.reply,t.speaker);RicardoWorld.record(s,loc,t.reply,"statement");note(t.speaker+": "+t.reply);advance();render();};
  refresh();panel.append(lines,select,submit,feedback);$("scene").append(panel);
 }
 for(const r of RicardoStory.pendingReactions(s,loc)){
  const name=RicardoWorld.cast[r.who].name;
  act("Speak privately with "+name,()=>{flag(r.id);RicardoRules.rememberDialogue(s,loc,r.question,r.line,name);RicardoWorld.record(s,name,r.line,"statement");note(name+": "+r.line);},false);
 }
}

function dispatchPanel(){
 const pending=RicardoDispatch.pending(s);
 if(!pending.length)return;
 const section=document.createElement("section");section.className="evidence-desk";
 const h=document.createElement("h3");h.textContent="Incoming correspondence";section.append(h);
 for(const l of pending){
  const d=document.createElement("details");const summary=document.createElement("summary");summary.textContent=l.title+" · "+l.sender;d.append(summary);
  proseBlock(d,[RicardoDispatch.message(s,l)],"dialogue");
  const options=document.createElement("div");options.className="actions";
  l.answers.forEach((answer,i)=>{const b=document.createElement("button");b.textContent=answer;b.onclick=()=>takeAction(()=>{const result=RicardoDispatch.respond(s,l.id,i);if(!result)return;RicardoWorld.record(s,result.sender,result.text,"correspondence");RicardoWorld.record(s,result.sender,result.reply,"response");note(result.reply);},false);options.append(b);});
  d.append(options);section.append(d);
 }
 $("scene").append(section);
}

function render(){RicardoRules.normalize(s,sheet());RicardoWorld.init(s);if(has("sana-deal")||has("cult-access"))flag("sana-introduced");if(has("halicor-ricardo")||has("labwon")||has("lab-access"))flag("halicor-introduced");if(s.loc==="cult")flag("observatory-known");if(!has("bulletin"))RicardoEvidence.collect(s,"bulletin");if(s.enemy)RicardoEncounters.normalise(s.enemy);RicardoScore.setLocation(s.hp>0?s.loc:null);save();
 $("sidebar").hidden=s.loc==="mortuary"&&!has("prologue-read")&&!has("attacked")&&s.turn===0;
 if(!$("sidebar").hidden)sidebar();fieldControls();
const status=$("game-update");const event=s.log[0]||"";if(status.textContent!==event)status.textContent=event;
const preview=$("log-preview");
preview.hidden=!event||/^(Travel:|You arrive at |\w+ test:)/.test(event);
preview.textContent=preview.hidden?"":event;
$("actions").replaceChildren();$("evidence").replaceChildren();$("log").replaceChildren(...s.log.slice(0,30).map(t=>{const p=document.createElement("div");p.textContent=t;return p}));if(s.hp<=0){scene("Investigation terminated","You succumb to your wounds. Your secrets die with you.");const b=document.createElement("button");b.textContent="Start a new investigation";b.onclick=()=>pick(true);$("actions").append(b);return}if(s.enemy){combat();return}
switch(s.loc){
case "board":board();break;
case "tarot":tarotChapter();return;
case "hab":habChapter();if(RicardoHab.active(s))return;break;
case "works":case "market":case "barracks":districtChapter(s.loc);mollyAftermath(s.loc);marketConsequence(s.loc);break;
case "mortuary":if(!has("prologue-read")&&!has("attacked")&&s.turn===0)prologue();else mortuaryChapter();break;
case "hub":
 scene("The hive","The transit concourse opens onto a maze of hab stacks, shrines and manufactorum tunnels. A vox preacher urges the faithful to report sedition. Nobody seems to be listening.");
 const [actNumber,actName,actHint]=RicardoStory.actTitle(s);proseBlock($("scene"),["Act "+actNumber+" · "+actName,actHint],"hint");
 hiveMap();
 const hubTool=(label,fn,cost=true)=>{act(label,fn,cost).dataset.hubUtility="";};
 const boardAction=RicardoOpening.earlyHub(s)&&!has("body")?hubTool:act;
 boardAction("Open investigation board",()=>go("board"),false);
 hubTool("Consult the Emperor’s Tarot",()=>go("tarot"),false);
 if(s.world.money>=8&&s.hp<sheet().meta.wounds)
  hubTool("Visit a chirurgeon · 8 thrones",()=>{if(RicardoWorld.spend(s,8)){s.hp=sheet().meta.wounds;note("Your injuries are treated.");}});
 if(has("xeno")&&!has("xenodestroyed")&&!has("handExposed")&&!has("xenosecured")&&!RicardoPartyDispute.pending(s))
  decision("transmit-ledger","Transmit the ledger to independent investigators","Once copies leave your hands, the record can’t be suppressed. This will expose the Hand.",()=>{flag("handExposed");note("Copies of the ledger are beyond the Hand’s reach.");});
 if(s.med>0&&s.hp<sheet().meta.wounds)hubTool("Treat your wounds",heal);
 if(!has("body"))act("Return to the mortuary records",()=>{s.entry="records";go("mortuary");},false);
 else if(!has("records"))hubTool("Return to the mortuary records",()=>{s.entry="records";go("mortuary");});
 hubTool("Review case outcome",()=>go("ending"),false);
 habAftermath("hub");
 caseNotes($("scene"));
 break;
case "bar":if(mollyCollectorScene()||mollyWaitingScene())return;
scene("Ricardo's bar",s.world.molly==="arrested"
 ?"The shutters behind the bar are closed. Molly has been taken into custody; her statement remains in your journal."
 :has("confession")?"Someone has turned the devotional print to face the wall. Molly sits behind the counter. Ricardo’s booth is still empty."
 :"The brass tally on Ricardo’s booth still says RESERVED. Someone has wiped his table but left the ring where his glass sat. Behind the counter, under a defaced devotional print, Molly is polishing the same glass twice.");
mollyAftermath("bar");
if(s.world.molly!=="arrested"&&!has("confession")){interview("bar");if(has("molly-work")&&!has("bar-alibi"))act(voice(s.id,"alibi","Ask where she was on the night of the explosion"),()=>{const a="Here, behind this counter. The shift was almost over when word came down from the mid-hive. I did not see the Captain that night. You can ask anyone who was drinking here.";acquire("bar-alibi");RicardoRules.rememberDialogue(s,"bar",voice(s.id,"alibi","Where were you that night?"),a,"Molly");RicardoWorld.record(s,"bar",a);note("Molly: "+a)})}else if(s.world.molly!=="arrested")recallDialogue("bar","Molly sits with her hands wrapped around an untouched cup. She has told you what happened. Now she waits to learn what you intend to do about it.","Molly");
if(has("confession")&&s.world.molly==="free"){decision("protect-molly","Protect Molly from the Vipers",has("molly-collector-press")?"Molly will stay out of custody. What she told you stays in your notes; she won’t attach a signed statement.":"Molly will stay out of custody for now. She’ll give evidence if you keep her sister safe.",()=>{s.world.molly="protected";note(has("molly-collector-press")?"Molly accepts protection, but refuses a signed statement.":"Molly agrees to testify if her sister is kept safe.");});decision("arrest-molly","Hand Molly over to independent investigators","Her testimony will be preserved, but you won’t be able to question her at the bar again.",()=>{s.world.molly="arrested";note("Molly is taken into custody. Her testimony is preserved.");});}act("Return to hive",()=>go("hub"));break;
case "den":vipersChapter();break;
case "precinct":scene("Precinct archive",has("precinct-clerk-on-record")
 ?"The clerk’s signed correction is pinned beside the requisition. The queue leaves a conspicuous gap in front of that grille."
 :has("precinct-clerk-shielded")
  ?"The clerk does not look up. An unmarked escort slip slides under the grille, face down."
  :has("precinct-side-grille")?"Away from the queue, the clerk sits at a narrow side grille. There is an empty place on the wall where a shift roster used to hang."
  :s.world.events.includes("hand-transfer")
   ?"A second securitor checks names against an annex transfer list. Renzo’s line carries a red seal. The original requisition is still on the public board."
   :"At Precinct Fortress Axi, the queue moves when the grille buzzes and stops when the vox repeats a name. The clerk slides a missing-person form back untouched. Nobody behind the woman meets her eye.");
interview("precinct");habAftermath("precinct");vossReactionScene();marketConsequence("precinct");act("Return to hive",()=>go("hub"));break;
case "study":scene("Ricardo's study","Ricardo’s study smells of old leather and machine oil. Regimental honours hang above a desk crowded with campaign maps, receipts and half-empty bottles. A set of military records is marked in a field cipher. The same symbols recur on an inventory of personal effects. Whatever he meant to hide, he expected someone familiar with the Guard to understand it.");
if(has("pict")&&!has("pictdestroyed")&&!has("pictPublished"))decision("destroy-pict","Destroy the recording","This protects Hogan from the recording, but no one will be able to examine it again.",()=>{flag("pictdestroyed");note("The recording is destroyed.");});if(has("pict")&&!has("pictdestroyed")&&!has("pictPublished"))decision("publish-pict","Transmit the recording to the Commissariat","The Commissariat will have footage implicating Hogan. You can’t call it back once sent.",()=>{flag("pictPublished");note("The recording is now outside your control.");});act("Return to hive",()=>go("hub"));break;
case "cult":if(antagonistPrelude("cult"))break;
scene(has("cult-access")?"Observatory of the Open Eye":"The Observatory",has("cult-access")
 ?"A servant unhooks a velvet rope. Beyond it, the records of the house are laid out beneath painted stars. Sana keeps one gloved finger on the corner of a damaged dataslate until you agree not to take it."
 :"A servant carries two glasses of spiced amasec past a wall of painted stars. Sana raises a hand. One glass is taken away. ‘The Captain preferred the seat you’re standing beside. I suppose he won’t need it.’");
interview("cult");observatoryConsequences("cult");act("Return to hive",()=>go("hub"));break;
case "lab":
 if(antagonistPrelude("lab"))break;
 scene("Halicor's laboratory",has("labwon")
  ?"The sanctum has fallen quiet. Damaged machinery clicks as its remaining power drains away. Halicor’s records and the Vault await your decision."
  :has("lab-access")
   ?"Halicor lays three mechadendrites across the containment ring and turns a servitor’s shoulder towards you. ‘This one remembers the hab. I advise you not to ask what else it remembers.’"
   :"Beyond the cog-and-skull seal, an object turns inside a containment frame. The room hums at the same pitch as your teeth. Halicor raises one organic hand. His servitors all stop at once.","assets/NPCs/Halicor.png");
 if(!has("labwon")&&!has("lab-access"))interview("lab");
 else recallDialogue("lab","","Magos Halicor");
 if(!has("labwon")&&(has("lab-assessment")||has("lab-access"))&&!has("vault"))
  act("Confront Halicor",()=>fight("Magos Halicor","assets/NPCs/Halicor.png",16,"lab","labwon"));
 if((has("labwon")||has("lab-access"))&&has("blast")&&!has("vault"))
  act("Seal the Vault",()=>{
   flag("vault");
   if(has("labwon"))note("The Vault is sealed.");else{
    const reply="You have the record you came for. I will seal the Vault now. Do not mistake agreement on containment for agreement about whose jurisdiction this is.";
    RicardoRules.rememberDialogue(s,"lab","The orders implicated what you keep in this Vault. Seal it before it claims anyone else.",reply,"Magos Halicor");
    note("Halicor seals the Vault under observation.");
   }
  });
 if(s.id==="mariana-0490"&&has("vault")&&!has("xenodestroyed")&&!has("handExposed")&&!has("xenosecured"))
  decision("seal-ledger","Put the ledger under Mechanicus seal","The record survives, but the outside investigators won’t be able to use it against the Hand.",()=>{flag("xenosecured");note("You seal the ledger with your own ident. The surviving record is now your responsibility.");});
 if(has("xeno")&&!has("xenodestroyed")&&!has("handExposed")&&!has("xenosecured"))
  decision("erase-ledger","Erase the xenotech ledger","The record tying the Hand to Ricardo’s transactions will be gone. You can still investigate Halicor’s role in the blast.",()=>{flag("xenodestroyed");note("The ledger is erased.");});
 act("Return to hive",()=>go("hub"));
 break;
case "ritual":ritualChapter();observatoryConsequences("ritual");break;
case "ending":{
 const ending=RicardoCasebook.outcome(s);
 scene(ending.title,ending.lines.join("\n\n"));
 proseBlock($("scene"),["This is your reconstruction. What the inquiry can act on depends on what you file."],"hint");
 proseBlock($("scene"),["Personal objective: "+(ending.personal?"achieved.":"unfulfilled.")+" "+objectives[s.id]],"dialogue");
 observatoryConsequences("ending");
 verdictActions();
 act("Continue investigating",()=>go("hub"),false);
 break;
}
}
 if(!["mortuary","board","ending"].includes(s.loc))localPeople();
 if(s.loc!=="ending"&&(s.loc!=="mortuary"||has("prologue-read")||has("attacked"))){
  if((s.loc!=="cult"||has("sana-introduced"))&&(s.loc!=="lab"||has("halicor-introduced")))investigationActions(s.loc);
  antagonistExtras(s.loc);
  if(s.loc==="precinct")suspectArchiveActions();
  if(s.loc==="lab"&&has("halicor-introduced"))suspectLabActions();
  if(s.loc!=="mortuary"&&s.loc!=="board")dispatchPanel();
  storyActions();
  companionInterventions(s.loc);
  partyDispute(s.loc);
  partyBanter();
  kitScene();
  if(s.evidenceNotice)proseBlock($("scene"),[s.evidenceNotice],"evidence-notice");
  if((s.loc!=="cult"||has("sana-introduced"))&&(s.loc!=="lab"||has("halicor-introduced")))evidenceDesk(s.loc);
  const rawDesk=$("evidence").firstElementChild;
  const foldDesk=rawDesk&&s.loc==="mortuary"&&!has("attacked")&&!has("body");
  if(foldDesk)openingDisclosure("mortuary-evidence","Evidence dataslate", $("evidence"),"optional-desk").append(rawDesk);
  fieldControls(Boolean($("evidence-heading"))&&!foldDesk,Boolean($("kit-heading")));
 }
 const actions=$("actions");
 actions.append(...actions.querySelectorAll(".secondary-action"));
 organiseOpeningActions();
}
function applyBackup(allowReplace){
 if(!pendingBackup)return;
 const {result,added,skipped,replaced}=RicardoSaves.merge(getSaves(),pendingBackup,{replace:allowReplace});
 const total=added.length+replaced.length;
 if(total){
  let stored=false;
  try{stored=RicardoSaves.persist(localStorage,result);}catch{}
  if(!stored){$("backup-status").textContent="Couldn’t write the backup to browser storage.";return;}
  pick();
 }
 const names=skipped.map(id=>characters.find(c=>c.id===id)?.name||id).join(", ");
 const messages=[];
 if(added.length)messages.push("Restored "+added.length+" "+(added.length===1?"save.":"saves."));
 if(replaced.length)messages.push("Replaced "+replaced.length+" "+(replaced.length===1?"save.":"saves."));
 if(!messages.length)messages.push("No saves changed.");
 if(skipped.length)messages.push("Kept the existing saves for "+names+".");
 $("backup-status").textContent=messages.join(" ");
 $("apply-backup").hidden=!skipped.length;
 pendingBackup=skipped.length?{
  activeId:skipped[0],slots:Object.fromEntries(skipped.map(id=>[id,pendingBackup.slots[id]]))
 }:null;
}
$("backup-file").onchange=async()=>{
 const current=++backupRead;
 const file=$("backup-file").files?.[0];
 $("backup-file").value="";
 pendingBackup=null;
 $("apply-backup").hidden=true;
 if(!file)return;
 if(file.size>1024*1024){$("backup-status").textContent="That file is too large to be a Ricardo Affair backup.";return;}
 try{
  const contents=await file.text();
  if(current!==backupRead)return;
  const data=RicardoSaves.decode(JSON.parse(contents),validSave);
  if(!data?.activeId)throw Error("No valid saved investigations");
  pendingBackup=data;
  applyBackup(false);
 }catch{if(current===backupRead)$("backup-status").textContent="That file doesn’t contain a valid Ricardo Affair save.";}
};
$("apply-backup").onclick=()=>{
 if(pendingBackup&&confirm("Replace the investigators’ local saves that also appear in this backup?"))applyBackup(true);
};
$("export-saves").onclick=()=>{
 const data=getSaves();
 if(!data.activeId)return;
 const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
 const a=document.createElement("a");
 a.href=url;a.download="ricardo-affair-saves.json";a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("resume").onclick=()=>{s=read();if(s)openGame();};
$("restart").onclick=()=>pick(true);
pick();
