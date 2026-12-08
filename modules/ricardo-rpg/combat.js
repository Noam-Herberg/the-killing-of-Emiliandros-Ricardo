/* Encounter presentation. The rules and previews live in encounters.js. */
function combat(){
 const e=s.enemy,j=RicardoEncounters.job(e),x=RicardoEncounters.normalise(e);
 const incoming=RicardoEncounters.intent(e);
 scene(j.name,j.opening,e.img);
 const status=document.createElement("section");
 status.className="encounter-status";status.setAttribute("aria-label","Encounter state");
 const heading=document.createElement("h3");heading.textContent=j.goal;status.append(heading);
 const stats=document.createElement("div");stats.className="encounter-meters";
 for(const [label,value,limit] of [["Objective",x.progress,j.need],["Enemy resistance",e.hp,e.max],["Edge",x.edge,2],["Ready shots",x.shots,2]]){
  const card=document.createElement("div");card.className="encounter-meter";
  const title=document.createElement("span");title.textContent=label+" · "+value+"/"+limit;
  const meter=document.createElement("meter");meter.value=value;meter.max=limit;meter.setAttribute("aria-label",label);
  card.append(title,meter);stats.append(card);
 }
 status.append(stats);
 const layout=document.createElement("ol");layout.className="encounter-positions";layout.setAttribute("aria-label","Positions");
 for(let i=0;i<3;i++){
  const place=RicardoEncounters.position(e,i),spot=document.createElement("li");
  if(i===x.zone)spot.setAttribute("aria-current","location");
  spot.append(document.createTextNode(place.name));
  const tags=document.createElement("small");tags.textContent=[i===x.zone?"Here":null,place.cover?place.cover===2?"Cover":"Partial cover":"Exposed",i===2?"Objective":null].filter(Boolean).join(" · ");spot.append(tags);layout.append(spot);
 }
 status.append(layout);
 const intent=document.createElement("p");intent.className="encounter-intent";
 const intentTitle=document.createElement("strong");intentTitle.textContent="Next move: ";
 const danger=incoming.harm?" Up to "+incoming.harm+(incoming.harm===1?" Wound.":" Wounds."):incoming.type==="deny"?(" Blocks an ordinary advance without Edge."+(incoming.setback?" It can also undo one step of objective progress.":"")):" No incoming Wounds.";
 intent.append(intentTitle,document.createTextNode(incoming.line+danger));status.append(intent);
 if(x.last){
  const result=document.createElement("p");result.className="encounter-last";result.setAttribute("role","status");
  result.textContent=x.last;status.append(result);
 }
 if(x.beat===0)proseBlock(status,["Cover protects against a committed strike, not an opponent closing on you. Move within reach to finish your objective, or break the opponent’s resistance first."],"hint");
 $("scene").append(status);
 const actions=$("actions"),heading2=document.createElement("h3");heading2.textContent="Your move";actions.append(heading2);
 function resolve(id){
  const result=RicardoEncounters.step(s,sheet(),id);
  if(!result)return;
  for(const line of result.lines)note(line);
  if(result.outcome==="objective"||result.outcome==="resistance"){
   flag("encounter-"+j.key+"-"+result.outcome);
   if(j.key==="rex"&&result.outcome==="objective"&&has("den-captive-route"))flag("den-private-testimony");
   clue(e.reward,result.lines.at(-1));
   s.loc=e.next;s.enemy=null;advance();
  }else if(result.outcome==="defeat"){s.enemy=null;advance();}
 }
 for(const action of RicardoEncounters.choices(s,sheet())){
  const wrap=document.createElement("div");wrap.className="encounter-choice"+(action.item?" encounter-kit-choice":"");
  const button=document.createElement("button");
  button.textContent=action.label;button.dataset.encounterAction=action.id;button.disabled=action.blocked;
  const details=document.createElement("span");details.className="hint";details.id="encounter-detail-"+action.id;
  const forecast=action.ending?" Ends the encounter before the opponent moves.":action.harm?" Response: "+action.harm+(action.harm===1?" Wound.":" Wounds."):" No Wounds from this response.";
  const stalled=action.progress>action.gain&&!action.blocked?" You need to be at the objective to finish.":"";
  details.textContent=action.detail+stalled+(action.blocked?"":forecast+(action.setback?" Lose 1 objective progress.":""));
  button.setAttribute("aria-describedby",details.id);
  button.onclick=()=>takeAction(()=>resolve(action.id),false);
  wrap.append(button,details);actions.append(wrap);
 }
 decision("encounter-retreat","Break off and withdraw","Retreat without claiming the objective. Your wounds and spent resources stay with you.",()=>{
  note("You give ground and break away. The objective is still unresolved.");
  s.enemy=null;
  if(j.key==="mortuary"){s.entry="service";s.entryQuote="Attendant, from the far side of the hatch: ‘The stairs are clear for now. If you’re leaving, go.’";}
  else go("hub");
  advance();
 },false);
}
