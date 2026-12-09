/* A character's sheet is the starting kit; these interactions give selected items a use. */
(function(root){
"use strict";
const evidence=typeof module==="object"&&module.exports?require("./evidence.js"):root.RicardoEvidence;
const names={
 "hogan-reams":{"magnoculars":"Magnoculars","regiment-vox":"Micro-bead","lho":"Lho-sticks","rebreather":"Rebreather"},
 hammer:{chains:"Cargo chains",ration:"Food ration tin",stimm:"Stimm injector",tools:"Breaching tools",rebreather:"Oversized rebreather"},
 "mariana-0490":{auspex:"Auspex",cogitator:"Portable cogitator",unguents:"Sacred unguents",scrambler:"Vox-scrambler",combi:"Combi-tool"},
 scratch:{maps:"Underhive maps",globes:"Glow-globes",goggles:"Infra-goggles",grapnel:"Grapnel launcher",picks:"Lock picks",rebreather:"Reclaimed respirator"},
 "ehira-quihaj":{scrolls:"Data-scrolls",tarot:"Emperor's Tarot",incense:"Psy-suppressant incense",charms:"Hexagrammic charms",sedatives:"Sedatives"},
 "cali-hargrove":{"koenig-notes":"Case notes on Koenig",recorder:"Pict recorder",visor:"Photo-visor",bandolier:"Shell bandolier"}
};
const supplies=new Set(["lho","ration","stimm","unguents","globes","incense","bandolier","sedatives"]);
const has=(s,k)=>s.flags.includes(k);
const put=(s,k)=>{if(!has(s,k))s.flags.push(k);};
function spent(s,id){return has(s,"kit-spent-"+id);}
function owns(s,id){return Object.hasOwn(names[s.id]||{},id);}
function list(s){
 return Object.entries(names[s.id]||{}).map(([id,name])=>({id,name,spent:spent(s,id),consumable:supplies.has(id)}));
}
const worn=new Set(["Guard flak coat","Heavy flak harness","Scrap shoulder plates","Reinforced Mechanicus robes","Armoured undersuit","Mesh-lined coat","Reinforced psykana robes","Armoured bodyglove","Enforcer flak coat"]);
const encounterOnly=new Set(["rebreather","tools","scrambler","grapnel","charms","combi"]);
function describe(s,name){
 const item=list(s).find(row=>row.name===name);
 if(item)return name+(item.spent?" · spent":item.consumable?" · one use":encounterOnly.has(item.id)?" · encounter kit":" · situational");
 if(worn.has(name))return name+" · worn";
 if(name==="Obscura withdrawal shakes")return name+" · character detail";
 if(name==="Dataslate"||name==="Evidence satchel")return name+" · case record";
 return name+" · sheet only";
}
const field=[
 {id:"trace-structure",item:"magnoculars",loc:"hab",unless:["hab-break"],label:"Study the neighbouring hab units with your magnoculars",evidence:"hab-break",
  line:"The magnoculars show the next landing untouched. The shared gas main runs right through it. Only the frame around Unit 12 is torn open."},
 {id:"ask-quartermaster",item:"regiment-vox",loc:"study",needs:["study-cipher"],unless:["pict-location","barracks-grid","study-hogan-grid"],label:"Call the quartermaster on your micro-bead",evidence:"barracks-grid",
  line:"She interrupts when you say C–9. ‘On civvie paper? No, sir. That’s 442nd grid. Put it one square east, by the reserve store.’"},
 {id:"trade-lho",item:"lho",loc:"market",needs:["market-intro"],label:"Trade your lho-sticks for a medicae kit",trade:true,med:1,
  line:"Brill finds a medicae seal that hasn’t been broken. He pockets the lho-sticks without counting them."},
 {id:"tie-decoy",item:"chains",loc:"den",any:["den-scouted","works-help"],unless:["den-entered","rescued"],label:"Use the cargo chains to make a diversion",out:"den-entered",
  line:"Hammer lets an empty rack announce itself to the whole corridor. While the lookout goes to see who made the noise, Hammer goes through the inner shutter."},
 {id:"split-ration",item:"ration",loc:"works",needs:["works-intro"],unless:["works-account"],label:"Share your ration tin with Edda and ask about the runners",evidence:"works-account",
  line:"Edda splits the tin with the woman behind her. When she comes back, she tells Hammer which runners still came for the G–17 money after that run was cancelled."},
 {id:"check-hab",item:"auspex",loc:"hab",unless:["hab-service"],label:"Use your auspex to check whether the supply line failed",evidence:"hab-service",
  line:"The auspex wakes a cached diagnostic. At the alarm the stack main was still live, but an external override was accepted at Unit 12 just beforehand."},
 {id:"audit-return",item:"cogitator",loc:"lab",needs:["xeno","lab-return"],unless:["lab-audit","lab-access","labwon","xenodestroyed"],label:"Compare the ledger and return docket on your cogitator",evidence:"lab-audit",
  line:"The machine places the two entries for H–27 side by side: prohibited artefacts in the ledger, routine salvage in the return. You keep the comparison, not just the raw entries."},
 {id:"observance",item:"unguents",loc:"lab",needs:["lab-dispatch"],unless:["lab-sentry-cleared","halicor-introduced"],label:"Offer your sacred unguents to the data-adept",out:"lab-sentry-cleared",
  line:"The adept accepts the seal of observance and takes custody of the sentry herself. ‘You can ask the Magos your questions. I will not answer for him.’"},
 {id:"read-warehouse-maps",item:"maps",loc:"precinct",needs:["tattoo"],unless:["xeno-location","xeno"],label:"Plot Renzo’s freight mark on your underhive maps",evidence:"xeno-location",
  line:"K–4 is still on your loaders’ map, behind the old freight scales. You can go straight to the bay; this is your map, not a copy of somebody else’s freight records."},
 {id:"trade-globes-money",item:"globes",loc:"market",needs:["market-intro"],label:"Sell your glow-globes for 7 thrones",trade:true,money:7,
  line:"Brill tests both globes under the counter. He puts down seven thrones and moves them towards you with one finger."},
 {id:"trade-globes-med",item:"globes",loc:"market",needs:["market-intro"],label:"Trade your glow-globes for a medicae kit",trade:true,med:1,
  line:"The globes will light Brill’s stall through the next outage. He gives you a sealed kit instead of coin."},
 {id:"read-chit",item:"goggles",loc:"bar",needs:["molly-work"],unless:["bar-token","bar-obscura"],label:"Use your infra-goggles to look beneath Ricardo’s booth",evidence:"bar-token",
  line:"Something metal catches beyond the chair leg. One face bears a serpent and R.V. The other is stamped G–17, PAY ON DEMAND, shift 118."},
 {id:"pick-depot",item:"picks",loc:"den",needs:["viperlead","den-scouted"],unless:["den-entered","rescued"],label:"Use your lock picks on the disused loading shutter",out:"den-entered",
  line:"The old loading shutter lifts only a little. That was always enough for you. The prisoner is still somewhere deeper inside."},
 {id:"read-catalogue",item:"scrolls",loc:"cult",needs:["cult-access","cult-fragment"],unless:["cult-index","tome-location"],label:"Check the catalogue reference against your data-scrolls",evidence:"cult-index",
  line:"Your court acquisition notes have an older copy of the asset list. Asset 8–19 has a storage aisle pencilled in beside its shelfmark."},
 {id:"sit-with-tarot",item:"tarot",loc:"ritual",needs:["tome"],unless:["ritualwon"],label:"Consult the Emperor’s Tarot from the gallery",out:"kit-tarot-read",
  line:"The Door and the Divided Choir. It proves nothing, but it reminds you to look where a voice could stop carrying, not at the woman speaking loudest. You’ll start any encounter here with 1 Edge."},
 {id:"burn-incense",item:"incense",loc:"hub",corruption:true,label:"Burn your psy-suppressant incense",purge:2,
  line:"The familiar smell puts a distance between you and the voices. For a while there is just the transit concourse, and nothing trying to speak through it."},
 {id:"take-sedative",item:"sedatives",loc:"ritual",needs:["tome"],unless:["ritualwon"],corruption:true,label:"Use your sedative before approaching the choir",purge:1,
  line:"You wait until the beating in your temples stops following the choir. The noise doesn’t go away; one point of Corruption does."},
 {id:"match-koenig",item:"koenig-notes",loc:"precinct",needs:["records","precinct-official"],any:["koenig-link","precinct-order"],unless:["transfer-cracked","precinct-access"],label:"Compare the transfer with your notes on Koenig",out:"transfer-cracked",
  line:"The mortuary register gives you the time. You have seen this kind of override in Koenig’s case: somebody set the transfer in motion before the file was reassigned. It doesn’t prove who killed Koenig, but it tells you which line to challenge."},
 {id:"certified-copy",item:"recorder",loc:"precinct",needs:["precinct-official","precinct-clear"],unless:["precinct-side-grille","precinct-access"],label:"Use your pict recorder to lodge the two contradictory copies",out:"precinct-side-grille",
  line:"The duty officer stops talking as soon as the recorder lights up. The clerk gestures around the corner: if you want the escort, come to the side grille."},
 {id:"photo-landing",item:"visor",loc:"hab",unless:["hab-break"],label:"Compare the hab doors through your photo-visor",evidence:"hab-break",
  line:"The visor aligns the door frames with the numbered stops along the stack main. The pipe is intact. Only the threshold at Unit 12 has disappeared."}
];
function atScene(s){
 if(s.enemy||s.loc==="market"&&has(s,"market-brill-withdrawn"))return [];
 return field.filter(row=>owns(s,row.item)&&s.loc===row.loc&&!spent(s,row.item)&&!has(s,"kit-use-"+row.id)
  &&(!row.out||!has(s,row.out))&&(!row.evidence||!has(s,row.evidence))
  &&(!row.corruption||(s.world?.corruption||0)>0)
  &&(row.needs||[]).every(k=>has(s,k))&&(!row.any||row.any.some(k=>has(s,k)))&&!(row.unless||[]).some(k=>has(s,k)));
}
function apply(s,id){
 const hit=atScene(s).find(a=>a.id===id);
 if(!hit)return null;
 if(hit.evidence&&!evidence.collect(s,hit.evidence))return null;
 if(hit.out)put(s,hit.out);
 if(hit.money)s.world.money+=hit.money;
 if(hit.med)s.med+=hit.med;
 if(hit.purge)s.world.corruption=Math.max(0,s.world.corruption-hit.purge);
 put(s,"kit-use-"+id);
 if(supplies.has(hit.item))put(s,"kit-spent-"+hit.item);
 return hit;
}
function inFight(s,sh,j,x){
 const rows=[
  {item:"rebreather",when:["mortuary","sentry"].includes(j.key)&&x.zone<2,label:"Use your rebreather and move through the haze",detail:"Move one position towards the objective. Absorb up to 2 Wounds.",zone:x.zone+1,guard:2,text:"You stop waiting for the passage to clear. Behind the mask you can finally breathe."},
  {item:"stimm",when:s.hp<sh.meta.wounds,label:"Use your stimm injector",detail:"Consume the injector. Recover up to 3 Wounds, gain 1 Edge and absorb up to 1 Wound.",heal:3,edge:1,guard:1,text:"The injector clicks. Hammer can stand. Hammer stands."},
  {item:"tools",when:["rex","watch"].includes(j.key)&&x.zone>=1,label:"Use your breaching tools on the jammed shutter",detail:"Make two steps of objective progress; absorb up to 1 Wound.",progress:2,guard:1,text:"The shutter gives just enough for someone to get through. Hammer doesn't need it any wider."},
  {item:"scrambler",when:["sentry","lab"].includes(j.key),label:"Put the sanctum vox on your scrambler",detail:"Interrupt the next response and gain 1 Edge.",cancel:true,edge:1,text:"For one exchange the servitors hear neither you nor the last command. You hear your own breathing."},
  {item:"combi",when:j.key==="sentry"&&x.zone>=1,label:"Use your combi-tool to bring up the maintenance screen",detail:"Advance the objective by 1 and gain 1 Edge. Absorb up to 1 Wound.",progress:1,edge:1,guard:1,text:"The old screen wakes under your tool. The servitor pauses at the service signal, and you get another look at the register."},
  {item:"grapnel",when:x.zone<2,label:"Use your grapnel to take the high route",detail:"Move one position towards the objective and cancel the imminent response.",zone:x.zone+1,cancel:true,text:"You take the route nobody at floor level bothered to watch."},
  {item:"charms",when:j.key==="ritual",label:"Brace the gallery with your hexagrammic charms",detail:"Interrupt the imminent response and advance the objective by 1.",cancel:true,progress:1,text:"The next voice loses its own word. You know that without hearing what it was about to say."},
  {item:"bandolier",when:x.shots<2,label:"Reload from the shell bandolier",detail:"Use up the spare shells. Restore 2 ready shots and absorb up to 2 Wounds.",reload:true,guard:2,text:"The spare bandolier goes slack. You didn’t give up your place in the room to use it."}
 ];
 return rows.filter(a=>a.when&&owns(s,a.item)&&!spent(s,a.item)&&!(x.gear||[]).includes(a.item)).map(a=>({...a,id:"kit-"+a.item}));
}
function consumeFight(s,x,id){
 if(!owns(s,id)||spent(s,id)||(x.gear||[]).includes(id))return false;
 x.gear=[...(x.gear||[]),id];
 if(supplies.has(id))put(s,"kit-spent-"+id);
 return true;
}
const api={names,list,describe,spent,atScene,apply,inFight,consumeFight};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoKit=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function kitScene(){
 const available=RicardoKit.atScene(s);
 if(!available.length)return;
 const kit=document.createElement("section");kit.className="kit-scene";kit.setAttribute("aria-labelledby","kit-heading");
 const head=document.createElement("h3");head.textContent="Useful kit here";head.id="kit-heading";head.tabIndex=-1;kit.append(head);
 for(const action of available){
  const item=RicardoKit.list(s).find(x=>x.id===action.item);
  const row=document.createElement("div");row.className="kit-action";
  const b=document.createElement("button");b.textContent=action.label;
  const p=document.createElement("p");p.className="hint";p.textContent=RicardoKit.describe(s,item.name);
  const perform=()=>{const used=RicardoKit.apply(s,action.id);if(!used)return;note(item.name+": "+used.line);s.evidenceNotice=used.line;};
  const doUse=()=>{
   takeAction(perform,false);
   const feedback=$("scene").querySelector(".evidence-notice");
   if(feedback){feedback.tabIndex=-1;feedback.focus();}
  };
  if(action.trade){
   b.id="kit-trade-"+action.id;
   b.onclick=()=>{takeAction(()=>{pendingDecision="kit-trade-"+action.id;},false);$("kit-confirm-"+action.id)?.focus();};
   if(pendingDecision==="kit-trade-"+action.id){
    p.textContent="This leaves your kit permanently. You receive "+(action.money?action.money+" thrones":"a medicae kit")+".";
    const confirm=document.createElement("button");confirm.textContent="Confirm: "+action.label;confirm.id="kit-confirm-"+action.id;
    confirm.onclick=()=>{pendingDecision=null;doUse();};
    const back=document.createElement("button");back.textContent="Keep the item";
    back.onclick=()=>{takeAction(()=>{pendingDecision=null;},false);$("kit-trade-"+action.id)?.focus();};
    row.append(p,confirm,back);
   }else row.append(b,p);
  }else{b.onclick=doUse;row.append(b,p);}
  kit.append(row);
 }
 $("scene").append(kit);
}
