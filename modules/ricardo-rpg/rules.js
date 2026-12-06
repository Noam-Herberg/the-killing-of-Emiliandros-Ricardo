/* Pure game rules. Also usable from Node regression tests. */
(function(root){
"use strict";
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const locations=new Set(["mortuary","hub","board","bar","den","precinct","study","cult","lab","ritual","ending"]);
const entryAreas=["reception","chamber","records","service"];
function fresh(id,sh){return normalize({version:1,id,loc:"mortuary",hp:sh.meta.wounds,fate:sh.meta.fate,med:2,flags:[],clues:[],log:["You arrive at Saint Drusus Memorial Hospital."],enemy:null,turn:0},sh)}
function normalize(s,sh){if(!s||s.version!==1||!locations.has(s.loc)||!sh||!Array.isArray(s.flags)||!Array.isArray(s.clues)||!Array.isArray(s.log)||!Number.isFinite(s.hp)||!Number.isFinite(s.med)||!Number.isFinite(s.fate))return null;
s.hp=clamp(s.hp,0,sh.meta.wounds);s.med=Math.max(0,s.med);s.fate=Math.max(0,s.fate);s.turn=Math.max(0,Number(s.turn)||0);s.pressure=Math.max(0,Number(s.pressure)||0);s.deductions=Array.isArray(s.deductions)?s.deductions:[];s.entry=entryAreas.includes(s.entry)?s.entry:"reception";s.trust=clamp(Number(s.trust)||0,-3,3);s.log=s.log.slice(0,200);
if(s.enemy){const e=s.enemy;if(!locations.has(e.next)||!Number.isFinite(e.hp)||!Number.isFinite(e.max)||e.hp<=0||e.max<=0)return null;for(const [k,v] of Object.entries({x:4,y:2,px:0,py:2}))e[k]=clamp(Number.isFinite(e[k])?Math.round(e[k]):v,0,4)}
return s}
const has=(s,k)=>s.flags.includes(k);
function flag(s,k){if(has(s,k))return false;s.flags.push(k);return true}
function clue(s,k,t){if(!flag(s,k))return false;s.clues.push(t);return true}
function check(stat,bonus=20,penalty=0,rng=Math.random){const target=clamp(stat+bonus-penalty,5,95),roll=1+Math.floor(rng()*100);return {target,roll,success:roll<=target}}
function damage(expression,rng=Math.random){const m=String(expression).match(/^(\d+)d(\d+)(?:\+(\d+))?/);if(!m)return 5;let raw=Number(m[3]||0);for(let i=0;i<Number(m[1]);i++)raw+=1+Math.floor(rng()*Number(m[2]));return raw}
function deduction(s,d,i){if(s.deductions.includes(d.id))return "known";if(!d.needs.every(k=>has(s,k)))return "locked";if(i!==d.correct)return "wrong";s.deductions.push(d.id);return "correct"}
function clocks(s){return [{name:"The Hand",value:has(s,"handExposed")?0:Math.min(100,s.pressure*9),done:has(s,"handExposed")},{name:"Open Eye",value:has(s,"ritualwon")?0:Math.min(100,s.pressure*8),done:has(s,"ritualwon")},{name:"Halicor",value:has(s,"vault")?0:Math.min(100,s.pressure*7),done:has(s,"vault")},{name:"Vipers",value:has(s,"rescued")?0:Math.min(100,s.pressure*6),done:has(s,"rescued")}]}
const api={fresh,normalize,has,flag,clue,check,damage,deduction,clocks,clamp};if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoRules=api;
})(typeof globalThis!=="undefined"?globalThis:this);
