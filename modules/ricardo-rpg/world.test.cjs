const W=require("./world.js");
const assert=(x,m)=>{if(!x)throw Error(m)};
const state=()=>({id:"scratch",loc:"hub",flags:[],pressure:0});
let s=state();W.init(s);assert(W.recruit(s,"hammer"),"recruit");assert(W.recruit(s,"mariana-0490"),"second recruit");assert(!W.recruit(s,"cali-hargrove"),"party cap");assert(W.bonus(s,"WS")===10,"party bonus");s.flags.push("handExposed");assert(W.conflicts(s).length===1&&!s.world.party.includes("mariana-0490"),"conflicting companion leaves");
s=state();assert(W.tick(s,8).length===1,"hand transfer");assert(W.tick(s,0).length===0,"event once");W.tick(s,3);assert(s.world.events.includes("viper-transfer"),"hostage transfer");s=state();s.flags.push("rescued","ritualwon","xeno","blast");assert(W.tick(s,20).length===0,"prevention");
s=state();assert(!W.confront(s,"bar"),"locked confrontation");s.flags.push("body","rescued");assert(W.confront(s,"bar"),"unlocked confrontation");W.confront(s,"bar");assert(s.world.testimony.length===1,"dedupe");
assert(W.spend(s,15)&&!W.spend(s,6)&&s.world.money===5,"currency");
const saved=JSON.parse(JSON.stringify(s));assert(W.random(s)===W.random(saved),"seed persists");console.log("World regression checks passed");