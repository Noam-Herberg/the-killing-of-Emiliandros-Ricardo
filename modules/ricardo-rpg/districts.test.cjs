const assert=require("node:assert/strict");
const E=require("./evidence.js"),C=require("./casebook.js"),R=require("./rules.js");
const fresh=()=>({id:"scratch",flags:[],clues:[],deductions:[]});
let s=fresh();assert(!C.knownLocations(s).some(x=>x.id==="works"));s.flags.push("molly-work");assert(C.knownLocations(s).some(x=>x.id==="works"));
for(const [a,b,out] of [["works-chit","works-account","bar-obscura-link"],["bar-ledger","works-chit","bar-obscura-link"],["tattoo","market-freight","xeno-location"],["study-cipher","barracks-grid","pict-location"]]){
 s=fresh();E.collect(s,a);E.collect(s,b);assert.equal(E.combine(s,a,b).status,"success");assert(s.flags.includes(out));assert(E.items[out].every(Boolean));assert(!E.inventory(s).active.some(([id])=>id===a)||E.recipes.some(r=>r.needs.includes(a)&&r.out!==out));
}
s=fresh();s.flags.push("tattoo","study-cipher");assert(C.knownLocations(s).some(x=>x.id==="market"));assert(C.knownLocations(s).some(x=>x.id==="barracks"));
for(const loc of ["works","market","barracks"]){const sh={meta:{wounds:12,fate:3}};const save=R.fresh("scratch",sh);save.loc=loc;assert(R.normalize(JSON.parse(JSON.stringify(save)),sh));}
console.log("District checks passed");