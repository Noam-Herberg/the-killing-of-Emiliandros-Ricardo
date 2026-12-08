/* Tactical encounters use the same saved RNG as the rest of the investigation. */
function combat(){
 const e=s.enemy;
 const name=e.name==="Open Eye Cultist"&&!has("cult-access")?"Mortuary intruder":e.name==="Halicor Servitor"?"Annex sentry":e.name;
 const covers=[[1,1],[2,3],[3,1]];
 const isCover=(x,y)=>covers.some(([a,b])=>x===a&&y===b);
 const covered=()=>isCover(e.px,e.py);
 const range=()=>Math.abs(e.x-e.px)+Math.abs(e.y-e.py);
 const foe=RicardoRules.enemyTactics(e.name);
 const firearm=sheet().weapons.find(w=>w.class==="Basic"||w.class==="Pistol");
 const melee=sheet().weapons.find(w=>w.class==="Melee");
 const bonus=(stat)=>RicardoWorld.bonus(s,stat);
 const penalty=s.pressure>=10?5:0;
 const shotBonus=(range()>4?10:25)+(e.aimed?20:0);
 const odds=(stat,extra)=>RicardoRules.targetNumber(sheet().stats[stat],extra+bonus(stat),penalty);
 scene(name,"Hostile encounter · wounds "+e.hp+"/"+e.max+" · range "+range()+" tiles",e.img);
 const grid=document.createElement("div");
 grid.className="tactical";
 grid.setAttribute("role","group");grid.setAttribute("aria-label","Tactical battlefield");
 grid.tabIndex=0;
 const playerTokens={"hogan-reams":"Captain_Hogan_Reams","hammer":"Hammer","mariana-0490":"Mariana_0490","scratch":"Scratch","ehira-quihaj":"Ehira_Quihaj","cali-hargrove":"Secutor_Cali_Hargrove"};
 const enemies={"Halicor Servitor":"Halicor_Servitor","Open Eye Cultist":"Open_Eye_Cultist","Rex Varn":"Rex_Varn","Viper Ganger":"Viper_Ganger","Magos Halicor":"Magos_Halicor","Open Eye ritual guard":"Open_Eye_Cultist"};
 function response(){
  if(range()>foe.range){
   if(e.x!==e.px)e.x+=Math.sign(e.px-e.x);else if(e.y!==e.py)e.y+=Math.sign(e.py-e.y);
   note(name+" advances.");
   return;
  }
  const chance=RicardoRules.enemyChance(foe,covered(),range(),s.pressure);
  if(roll()<=chance){
   s.hp=Math.max(0,s.hp-foe.damage);
   note(name+" inflicts "+foe.damage+" wounds.");
  }else note(name+" misses.");
 }
 function canMove(x,y){
  return x>=0&&y>=0&&x<5&&y<5&&!(x===e.x&&y===e.y)&&Math.abs(x-e.px)+Math.abs(y-e.py)===1;
 }
 function move(x,y){
  if(!canMove(x,y))return;
  takeAction(()=>{e.px=x;e.py=y;e.aimed=false;response();},true);
  if(s.hp>0&&s.enemy)$("scene").querySelector(".tactical")?.focus({preventScroll:true});
 }
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
  const b=document.createElement("button");
  b.className="tile"+(isCover(x,y)?" cover":"");
  const player=x===e.px&&y===e.py,enemy=x===e.x&&y===e.y;
  const cell="column "+(x+1)+", row "+(y+1)+(isCover(x,y)?", cover":"");
  b.setAttribute("aria-label",player?"Your position, "+cell:enemy?name+", "+cell:"Move to "+cell);
  if(player||enemy){
   const i=document.createElement("img");
   i.src=asset+"Roll20%20Tokens/"+(player?playerTokens[s.id]:enemies[e.name])+".png";
   i.alt="";b.append(i);
  }else if(isCover(x,y))b.textContent="▧";
  b.disabled=!canMove(x,y);b.onclick=()=>move(x,y);
  grid.append(b);
 }
 const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 grid.onkeydown=event=>{
  const by=directions[event.key];
  if(!by)return;
  event.preventDefault();move(e.px+by[0],e.py+by[1]);
 };
 $("scene").append(grid);
 const stance=covered()?"You’re in cover.":"You’re exposed.";
 const warning=range()>foe.range?name+" must close the distance.":name+" is in striking range.";
 proseBlock($("scene"),[stance+" "+warning+(e.aimed?" Your next shot is aimed.":""),
  "Select an adjacent tile or use the arrow keys on the grid. Cover helps at a distance, not in a close assault."],"hint");
 function attack(stat,extra,weapon){
  e.aimed=false;
  if(test(stat,extra)){
   const raw=stat==="WP"?4+Math.floor(RicardoWorld.random(s)*8):RicardoRules.damage(weapon?.damage,()=>RicardoWorld.random(s));
   const damage=Math.max(2,raw-3);
   e.hp-=damage;note((stat==="WP"?"Psychic strike":weapon?.name||"Unarmed strike")+" inflicts "+damage+" wounds.");
  }else note("Your attack misses.");
  if(e.hp<=0){
   const rewards={attacked:"An unidentified eye-shaped signet recovered from the mortuary attacker.",rescued:"Molly's sister is free.",labwon:"You can now examine Halicor's lab.",ritualwon:"The ritual has been disrupted."};
   clue(e.reward,rewards[e.reward]||"Encounter resolved.");
   s.loc=e.next;s.enemy=null;
   note(e.reward==="attacked"?"The intruder falls. You recover an eye-shaped signet as the hospital alarms echo through the corridors.":"The immediate danger has passed.");
   return;
  }
  response();
 }
 if(firearm){
  act("Fire "+firearm.name+" · "+odds("BS",shotBonus)+"%",()=>attack("BS",shotBonus,firearm));
  if(!e.aimed)act("Aim next shot · +20",()=>{e.aimed=true;note("You steady your aim.");response();});
 }
 if(range()===1)act("Close assault"+(melee?" with "+melee.name:"")+" · "+odds("WS",30)+"%",()=>attack("WS",30,melee));
 if(s.id==="ehira-quihaj")act("Psychic strike · "+odds("WP",25)+"%",()=>{s.world.corruption++;attack("WP",25);});
 if(s.med>0&&s.hp<sheet().meta.wounds)act("Use medicae kit (+5 wounds)",()=>{e.aimed=false;heal();response();});
 if(s.fate>0&&s.hp<sheet().meta.wounds)act("Spend fate (+4 wounds)",()=>{e.aimed=false;s.fate--;s.hp=Math.min(sheet().meta.wounds,s.hp+4);response();});
}
