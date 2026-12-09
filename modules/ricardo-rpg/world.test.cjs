const W=require("./world.js");
const assert=(x,m)=>{if(!x)throw Error(m)};
const state=()=>({id:"scratch",loc:"hub",flags:[],pressure:0});
let s=state();W.init(s);assert(W.recruit(s,"hammer"),"recruit");assert(W.recruit(s,"mariana-0490"),"second recruit");assert(!W.recruit(s,"cali-hargrove"),"party cap");assert(W.bonus(s,"WS")===10,"party bonus");s.flags.push("handExposed");assert(W.conflicts(s).length===1&&!s.world.party.includes("mariana-0490"),"conflicting companion leaves");
s=state();s.flags.push("records");assert(W.tick(s,8).length===1,"hand transfer");assert(W.tick(s,0).length===0,"event once");W.tick(s,3);assert(s.world.events.includes("viper-transfer"),"hostage transfer");s=state();s.flags.push("rescued","ritualwon","xeno","blast");assert(W.tick(s,20).length===0,"prevention");
s=state();assert(!W.confront(s,"bar"),"locked confrontation");s.flags.push("body","rescued");assert(W.confront(s,"bar"),"unlocked confrontation");W.confront(s,"bar");assert(s.world.testimony.length===1,"dedupe");
assert(W.spend(s,15)&&!W.spend(s,6)&&s.world.money===5,"currency");
const saved=JSON.parse(JSON.stringify(s));assert(W.random(s)===W.random(saved),"seed persists");console.log("World regression checks passed");const partial={...state(),world:{version:1,time:3,money:0,seed:0}};
const restored=W.init(partial);
assert(restored.time===3&&restored.seed===0&&restored.money===0,"partial saves restore defaults without replacing real zeroes");
assert(Array.isArray(restored.party)&&Array.isArray(restored.events),"partial saves restore collections");

const denFight={...state(),loc:"den",enemy:{name:"Rex Varn"}};
W.tick(denFight,11);
assert(!denFight.world.events.includes("viper-transfer"),"the hostage cannot be moved during the den confrontation");
denFight.enemy=null;denFight.loc="hub";W.tick(denFight);
assert(denFight.world.events.includes("viper-transfer"),"leave without the hostage and the Vipers can move her");

const unaware=state();
assert(W.tick(unaware,20).length===0,"do not reveal hidden developments before the player discovers the factions");
assert(unaware.world.events.includes("halicor-purge")&&unaware.world.events.includes("viper-transfer"),"world still reacts offscreen");

const inside={...state(),loc:"den",flags:["viperlead","den-entered","den-roster","den-cell-found","den-rex-met","den-rex-threat","den-captive-route"]};
W.tick(inside,12);
assert(!inside.world.events.includes("viper-transfer"),"a successful entry isn't immediately erased by its own tick");
inside.loc="hub";W.tick(inside);
assert(inside.world.events.includes("viper-transfer"),"the Vipers move if the investigator leaves");
assert(!inside.flags.some(f=>["den-entered","den-roster","den-cell-found"].includes(f)),"old physical access does not move to the new building");
assert(inside.flags.includes("den-captive-route")&&inside.flags.includes("den-rex-threat"),"learned conversations still count");
