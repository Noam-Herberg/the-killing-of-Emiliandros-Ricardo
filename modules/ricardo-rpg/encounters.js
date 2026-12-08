/* Deterministic exchange rules. Every choice previews its cost before committing. */
(function(root){
"use strict";
const kit=typeof module==="object"&&module.exports?require("./kit.js"):root.RicardoKit;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const jobs={
 "Open Eye Cultist":{
  name:"Mortuary intruder",goal:"Get the attendant clear",object:"Make room for the attendant",need:4, key:"mortuary",
  opening:"A candle rolls under the trolley. The attendant cannot get past it without crossing the corridor. Whoever sent the intruder wanted Ricardo's effects, not an audience.",
  feature:"Send the linen trolley across the passage",use:"The trolley hits the far wall. For a moment the intruder has to look away from the attendant.",
  turn:[["close","The intruder cuts off the way to the stairs."],["hit","The intruder draws back for a strike at anyone in reach."],["deny","The intruder turns towards the attendant."],["breathe","An alarm sounds. The intruder looks back towards the lift."]],
  success:"You get the attendant through the side door. The intruder runs when the alarms rise, leaving a silver eye-shaped signet caught on the trolley.",
  broken:"The intruder gives ground and runs. The attendant gets clear, and an eye-shaped signet lies among the fallen candles."
 },
 "Viper Ganger":{
  name:"Depot lookout",goal:"Get inside without raising the depot",object:"Cross to the inner shutter",need:4,key:"watch",
  opening:"The lookout's first glance is towards the inner shutter, not towards you. The rest of the depot has not heard the argument yet.",
  feature:"Send the empty ration tins clattering away",use:"The lookout turns at the noise. You get one step nearer the inner shutter.",
  turn:[["deny","The lookout reaches towards the warning chime."],["hit","The lookout has made up his mind to come at you."],["breathe","Voices in the next room distract the lookout."],["close","The lookout moves to stand across the inner passage."]],
  success:"You get past the lookout and through the inner shutter before the rest of the watch turns up.",
  broken:"The lookout backs away. Nobody takes his place at the inner shutter."
 },
 "Rex Varn":{
  name:"Rex Varn",goal:"Get Molly’s sister past the shutter",object:"Move towards the captive",need:5,key:"rex",
  opening:"Rex weighs the key in his hand. A voice behind the shutter tells you not to make promises on her behalf. You can get to her without winning his argument.",
  feature:"Get the captive’s attention and agree where to meet",use:"She taps twice, then steps clear of the shutter. She knows exactly which door you mean.",
  turn:[["deny","Rex moves to shut off the captive’s exit."],["hit","Rex takes his eyes off the shutter and squares up to you."],["close","Rex’s runners crowd into the passage."],["breathe","The runners wait for Rex to tell them whose shift this has become."]],
  success:"The two of you reach the other side of the shutter before Rex can close it. She takes the lead through the depot and doesn’t stop until the lights run out.",
  broken:"None of the runners steps forward when Rex calls. He gives up the key. The captive opens the shutter herself and tells you to follow."
 },
 "Halicor Servitor":{
  name:"Annex sentry",goal:"Reach the duplicate register",object:"Advance to the service station",need:4,key:"sentry",armour:1,
  opening:"The sentry repeats its last instruction in the voice of somebody who has probably been dead for a century. Behind it, the service station is still lit.",
  feature:"Ask the data-adept to call the sentry to its station",use:"The sentry stops to acknowledge the adept. You reach the service rail before it finishes its response.",
  turn:[["close","The sentry moves to bar the service station."],["hit","Its arm lifts. The same warning repeats, a little slower."],["deny","The service shutter begins to descend."],["breathe","The sentry waits for a reply from a command post that no longer exists."]],
  success:"You reach the duplicate register. The data-adept sees your reference and retrieves the record; the sentry’s instruction expires.",
  broken:"The sentry goes still. The data-adept takes a long look at it, then hands you the duplicate reference."
 },
 "Magos Halicor":{
  name:"Magos Halicor",goal:"Take custody of the command archive",object:"Bring the archive into reach",need:5,key:"lab",setback:true,
  opening:"Halicor tells the servitors to remain where they are. The command archive turns behind glass. He would rather lose the record than let you choose what it means.",
  feature:"Ask the data-adept to bear witness",use:"The adept repeats the archive’s custody oath. For one exchange, nobody in the sanctum moves against it.",
  turn:[["deny","Halicor orders the archive put beyond your reach."],["hit","The Magos puts the servitors’ attention entirely on you."],["breathe","A warning from the Vault takes precedence over Halicor’s orders."],["hit","Halicor closes in while the Vault’s warning bells are still sounding."]],
  success:"You reach the archive before its custody changes. Halicor stops. Whatever he thinks you’ll do with the record, the adept has now seen you take it.",
  broken:"Halicor’s servitors fall quiet. He withdraws from the archive console rather than risk the Vault. Its records are yours to examine."
 },
 "Open Eye ritual guard":{
  name:"Ritual guardian",goal:"Break the circle before the last response",object:"Reach another outer station",need:5,key:"ritual",setback:true,
  opening:"The choir’s next response comes a heartbeat too late. The guardian watches your hands, not the circle. Finishing this does not require the guardian to die.",
  feature:"Call to the celebrants on the outer ring",use:"A voice breaks off mid-response. Two celebrants turn to look at the gallery.",
  turn:[["hit","The guardian moves against you as the choir takes breath."],["deny","The choir swells and the outer stations brighten."],["breathe","The lectern waits for the gallery’s answer. None comes."],["hit","The guardian advances as the voices begin to converge again."]],
  success:"You break the outer circuit. The last response dies away before the guardian can move. The Door stays closed.",
  broken:"The guardian yields the gallery. You reach the nearest station before the choir can start again."
 }
};
const fallback={name:"Hostile encounter",goal:"Break through",object:"Move towards the exit",need:4,key:"other",opening:"The next move will decide who controls the room.",feature:"Create a distraction",use:"The room shifts in your favour.",turn:[["hit","Your opponent prepares to strike."],["breathe","Your opponent pauses."],["deny","Your opponent guards your approach."]],success:"You reach the exit.",broken:"Your opponent yields."};
const terrain={
 mortuary:["Intake grille","Gurney aisle","Service hatch",1],
 watch:["Ration alcove","Inspection floor","Inner shutter",0],
 rex:["Flooded doorway","Runners’ passage","Rear shutter",0],
 sentry:["Terminal bank","Inspection rail","Service station",1],
 lab:["Stone entry arch","Servitor aisle","Archive console",0],
 ritual:["Pillar gallery","Choir steps","Outer stations",0],
 other:["Cover","Approach","Objective",0]
};
function position(e,index){
 const j=job(e),t=terrain[j.key],z=index??normalise(e).zone;
 return {name:t[z],cover:z===0?2:z===2?t[3]:0,zone:z};
}
const signatures={
 "hogan-reams":{label:"Veteran’s command · hold the line",why:"Cancel the intent, gain 2 Edge and cut 2 Resistance.",text:"You give an order in the old parade-ground voice. Everybody obeys before remembering that they don’t have to.",edge:2,force:2,cancel:true},
 hammer:{label:"Ogryn’s resolve · make a way for others",why:"Cut 4 Resistance and absorb 2 Wounds of this response.",text:"Hammer plants his feet. ‘Not theirs. Hammer’s way now.’",force:4,guard:2},
 "mariana-0490":{label:"Calculus of the room · find the weak link",why:"Advance the objective by 2. A mechanism cannot interfere; otherwise absorb 1 Wound.",text:"Probability is a poor substitute for knowing what a room was built to do. You act on the latter.",progress:2,guard:1,pierce:true},
 scratch:{label:"Ratling’s eye · take the gap",why:"Move one position towards the objective, make progress and gain 1 Edge. Cancel this response.",text:"Everyone looks where a taller person would be standing. You’re already somewhere else.",progress:2,edge:1,cancel:true},
 "ehira-quihaj":{label:"Sanctioned whisper · still the room",why:"Cancel the intent, cut 3 Resistance and advance the objective by 1. Take 1 Corruption.",text:"Your sanctioning scars burn. For one breath the room hears the silence behind the choir.",force:3,progress:1,cancel:true,corruption:1},
 "cali-hargrove":{label:"Secutor’s command · demand a witness",why:"Cancel the intent. Gain 1 Edge and advance the objective by 1, or 2 if you have independent records.",text:"You don’t threaten anyone. You make sure they know who saw what happens next.",edge:1,progress:1,cancel:true}
};
function job(e){return Object.hasOwn(jobs,e.name)?jobs[e.name]:fallback}
function normalise(e){
 const v=e.exchange, x=v&&v.version===1?v:{version:1,beat:0,edge:e.aimed?1:0,progress:0,zone:e.px>=3?2:e.px>=2?1:0,shots:2};
 if(!Number.isInteger(x.shots))x.shots=2;
 for(const [k,cap] of [["beat",99999],["edge",2],["progress",job(e).need-1],["zone",2],["shots",2]])
  x[k]=clamp(Number.isInteger(x[k])?x[k]:0,0,cap);
 for(const k of ["feature","signature","leverage","assist","sidearm"])x[k]=x[k]===true;
 x.gear=Array.isArray(x.gear)?[...new Set(x.gear.filter(y=>typeof y==="string"))].slice(0,16):[];
 x.last=typeof x.last==="string"?x.last:"";
 e.exchange=x;
 return x;
}
function intent(e){
 const x=normalise(e),j=job(e),[type,line]=j.turn[x.beat%j.turn.length];
 const strong=j.need===5&&type==="hit";
 return {type,line,setback:type==="deny"&&j.setback?1:0,harm:type==="hit"?(strong?3:2):type==="close"?1:0};
}
function choices(s,sh){
 const e=s.enemy,x=normalise(e),j=job(e),action=intent(e),built=[];
 const use=(id,label,detail,effect)=>built.push({id,label,detail,...effect});
 const edge=x.edge>0;
 const available=(sh.weapons||[]).filter(w=>["Basic","Pistol","Heavy"].includes(w.class));
 const firearm=available[0],sidearm=available.find(w=>w!==firearm&&w.class==="Pistol");
 const melee=(sh.weapons||[]).find(w=>w.class==="Melee");
 for(const to of [x.zone+1,x.zone-1].filter(to=>to>=0&&to<=2)){
  const next=position(e,to);
  const detail=to===2?"In reach of the objective.":to===1?"Allows close assault, but leaves you exposed.":"Back behind substantial cover.";
  use(to>x.zone?"forward":"back","Move to "+next.name,detail+(action.type==="breathe"?" Gain 1 Edge while they’re distracted.":""),
   {zone:to,edge:action.type==="breathe"?1:0,text:"You move to "+next.name.toLowerCase()+"."});
 }
 if(firearm&&x.shots>0){
  const close=x.zone===2&&firearm.class!=="Pistol"?1:0;
  const force=Math.max(1,(edge?5:3)-(j.armour||0)-close);
  use("press","Fire "+firearm.name,"Reduce Resistance by "+force+". Spend 1 shot"+(edge?" and 1 Edge":"")+(close?". The long weapon is awkward here.":"."),
   {force,ammo:1,spend:edge?1:0,cancel:edge&&action.type==="deny",text:"You fire the "+firearm.name+" before your opponent can take the initiative."});
 }
 if(firearm&&x.shots<2)use("reload","Reload "+firearm.name,"Restore the weapon to 2 shots. The opponent still makes their move.",{reload:true,text:"You make the weapon ready again."});
 if(sidearm&&!x.sidearm&&x.zone>=1){
  const force=Math.max(1,(edge?4:3)-(j.armour||0));
  use("sidearm","Draw and fire "+sidearm.name,"Once per encounter, close in: reduce Resistance by "+force+(edge?"; uses 1 Edge.":"."),{sidearm:true,force,spend:edge?1:0,text:"You let the long weapon fall against its sling and draw your sidearm."});
 }
 if(x.zone>=1){
  const force=(edge?6:4)-(melee?0:1);
  use("assault",melee?"Close assault · "+melee.name:"Close assault","Reduce Resistance by "+force+(edge?"; uses 1 Edge and can interrupt a block.":"."),{force,spend:edge?1:0,cancel:edge&&action.type==="deny",text:"You close the last step before your opponent can set their feet."});
 }
 use("guard","Hold your ground and read the room","Absorb up to 2 Wounds and gain 1 Edge. Edge strengthens your next attack or advance.",{guard:2,edge:1,text:"You let the room show you where the next opening will be."});
 const blocked=x.zone!==2||(action.type==="deny"&&!edge);
 use("goal",j.object,x.zone!==2?"Move to "+position(e,2).name+" to finish the objective.":blocked?"Blocked by the announced intent unless you gain Edge first.":edge?"Advance the objective by 2; uses 1 Edge and gets past interference.":"Advance the objective by "+(action.type==="breathe"?2:1)+".",{progress:blocked?0:edge||action.type==="breathe"?2:1,spend:edge?1:0,cancel:edge&&action.type==="deny",text:"You move closer to the reason you came."});
 if(!x.feature)use("feature",j.feature,"Once per encounter: advance the objective by 1, gain 1 Edge and interrupt the imminent response.",{feature:true,progress:1,edge:1,cancel:true,text:j.use});
 const known={
  mortuary:[["escape-route"],"Signal the attendant to use your escape route","The attendant sees where you’re pointing. They start for the stairs while the intruder is still looking at you."],
  watch:[["works-help","den-scouted"],"Use the relief-watch gap you found","The lookout expects a face from the relief watch. By the time he realises his mistake, you’re at the shutter."],
  rex:[["den-captive-route"],"Follow the captive’s signal","The tin tips over. You stop following Rex’s movements and trust the person who can see both ends of the passage."],
  sentry:[["lab-dispatch"],"Have the adept read the original entry","The sentry turns towards the voice it recognises. The register is briefly unguarded."],
  lab:[["lab-audit"],"Read the conflicting entries into the record","Halicor corrects your reading on instinct. The data-adept opens the archive to find out which of you is right."],
  ritual:[["ritual-counterseal"],"Use what you learned about the outer ring","You know which station has to go quiet first. There is no need to reach the lectern."]
 }[j.key];
 if(!x.leverage&&known&&known[0].some(k=>s.flags.includes(k)))
  use("leverage",known[1],"Your earlier investigation gives you 2 objective progress. Absorb up to 1 Wound.",{leverage:true,progress:2,guard:1,text:known[2]});
 const ally={
  mortuary:[["hammer","hogan-reams"],"Ask your companion to help the attendant through","Your companion takes the attendant by the arm and stays with them to the door."],
  watch:[["scratch"],"Ask Scratch to talk down the lookout","Scratch gives the lookout a face he knows and a reason to look away."],
  rex:[["scratch","hammer"],"Ask your companion to occupy Rex’s runners","The runners hesitate. Your companion gives them a reason to keep hesitating."],
  sentry:[["mariana-0490"],"Ask Mariana to speak for the archive","Mariana names a custodian the sentry will recognise."],
  lab:[["mariana-0490","cali-hargrove"],"Ask your companion to witness the handover","Your companion calls out what is happening, loudly enough for the entire sanctum to hear."],
  ritual:[["ehira-quihaj"],"Let Ehira hold the choir’s attention","Ehira speaks from the other side of the gallery. The choir loses its place."]
 }[j.key];
 if(!x.assist&&ally&&(s.world?.party||[]).some(k=>ally[0].includes(k)))
  use("assist",ally[1],"Once per encounter: advance the objective by 2 and interrupt the response.",{assist:true,progress:2,cancel:true,text:ally[2]});
 const unique=signatures[s.id];
 if(unique&&!x.signature){
  const specific={...unique};
  if(s.id==="scratch")specific.zone=Math.min(2,x.zone+1);
  if(s.id==="cali-hargrove"&&s.flags.includes("records"))specific.progress=2;
  if(s.id==="mariana-0490"&&["sentry","lab"].includes(j.key))specific.cancel=true;
  use("signature",unique.label,unique.why,{...specific,signature:true});
 }
 if(s.med>0&&s.hp<sh.meta.wounds)use("med","Apply a medicae kit","Recover up to 5 Wounds. Absorb 1 Wound of the response.",{med:1,heal:5,guard:1,text:"You seal the wound and get your feet back under you."});
 if(s.fate>0&&s.hp<sh.meta.wounds)use("fate","Spend Fate to stay standing","Recover up to 4 Wounds. Absorb 2 Wounds of the response.",{fate:1,heal:4,guard:2,text:"One chance. You take it."});
 for(const a of kit.inFight(s,sh,j,x))use(a.id,a.label,a.detail,a);
 return built.map(c=>{
  const location=position(e,c.zone);
  const gain=Math.min(Math.max(0,j.need-x.progress-(location.zone===2?0:1)),c.progress||0);
  const ending=gain+x.progress>=j.need||(c.force||0)>=e.hp;
  const cover=action.type==="hit"?location.cover:0;
  return {...c,resist:Math.min(e.hp,c.force||0),gain,harm:ending||c.cancel?0:Math.max(0,action.harm-(c.guard||0)-cover),
   ending,setback:ending||c.cancel||c.pierce?0:Math.min(action.setback,x.progress+gain),blocked:c.id==="goal"&&blocked};
 });
}
function step(s,sh,id){
 if(!s.enemy||s.hp<=0)return null;
 const e=s.enemy,x=normalise(e),j=job(e),action=intent(e),c=choices(s,sh).find(c=>c.id===id);
 if(!c||c.blocked||(c.item&&!kit.consumeFight(s,x,c.item)))return null;
 if(c.med)s.med--;if(c.fate)s.fate--;
 if(c.ammo)x.shots--;if(c.reload)x.shots=2;if(c.sidearm)x.sidearm=true;
 if(c.zone!==undefined)x.zone=c.zone;
 if(c.corruption){s.world??={};s.world.corruption=(s.world.corruption||0)+c.corruption;}
 s.hp=Math.min(sh.meta.wounds,s.hp+(c.heal||0));
 x.edge=clamp(x.edge-(c.spend||0)+(c.edge||0),0,2);
 if(c.feature)x.feature=true;if(c.signature)x.signature=true;if(c.leverage)x.leverage=true;if(c.assist)x.assist=true;
 e.hp-=c.resist;x.progress+=c.gain;x.beat++;
 let outcome=null,lines=[c.text];
 if(x.progress>=j.need){outcome="objective";lines.push(j.success);}
 else if(e.hp<=0){outcome="resistance";lines.push(j.broken);}
 else if(c.cancel)lines.push("You interrupt the announced move.");
 else if(action.harm){
  s.hp=Math.max(0,s.hp-c.harm);
  lines.push(c.harm?"You take "+c.harm+" "+(c.harm===1?"Wound.":"Wounds."):"You absorb the response without taking a Wound.");
 }else if(action.type==="deny"){
  x.progress=Math.max(0,x.progress-c.setback);
  lines.push(c.setback?"The announced move puts the objective one step further away.":"Your opponent commits to guarding the objective.");
 }
 else lines.push("The moment passes without a blow.");
 if(s.hp<=0)outcome="defeat";
 x.last=lines.join(" ");
 return {outcome,lines};
}
const api={job,normalise,intent,position,choices,step};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoEncounters=api;
})(typeof globalThis!=="undefined"?globalThis:this);
