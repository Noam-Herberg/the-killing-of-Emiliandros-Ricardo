const assert=require("node:assert/strict");
const {KEY,LEGACY,rack,write}=require("./saves.js");
const storage=()=>{
 const m=new Map();
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
};
const validate=s=>s&&(["scratch","hammer","cali"].includes(s.id))&&typeof s.turn==="number"?s:null;
const disk=storage();
assert.equal(rack(disk,validate).activeId,null);
const old={id:"scratch",turn:12};
disk.setItem(LEGACY,JSON.stringify(old));
assert.deepEqual(rack(disk,validate).slots.scratch,old);
assert(write(disk,{id:"hammer",turn:2},validate));
let result=rack(disk,validate);
assert.deepEqual(result.slots.scratch,old);
assert.equal(result.activeId,"hammer");
assert.equal(result.slots.hammer.turn,2);
assert(write(disk,{id:"scratch",turn:14},validate));
assert.equal(rack(disk,validate).slots.hammer.turn,2);
assert.equal(JSON.parse(disk.getItem(LEGACY)).turn,12);
disk.setItem(KEY,JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{id:"hammer",turn:8},hammer:{id:"hammer",turn:9}}}));
result=rack(disk,validate);
assert.equal(result.slots.scratch,undefined);
assert.equal(result.activeId,"hammer");
assert.equal(write({getItem:()=>null,setItem:()=>{throw Error("quota")}},old,validate),false);
const {decode,merge}=require("./saves.js");
assert.equal(decode({version:3,slots:{}},validate),null);
const incoming=decode({version:2,activeId:"cali",slots:{
 scratch:{id:"scratch",turn:70},cali:{id:"cali",turn:4}
}},validate);
const existing=decode({version:2,activeId:"scratch",slots:{scratch:old}},validate);
const disjoint=merge(existing,incoming);
assert.deepEqual(disjoint.added,["cali"]);
assert.deepEqual(disjoint.skipped,["scratch"]);
assert.equal(disjoint.result.slots.scratch.turn,12);
assert.equal(disjoint.result.slots.cali.turn,4);
assert.equal(disjoint.result.activeId,"scratch");
const replaced=merge(existing,incoming,{replace:true});
assert.deepEqual(replaced.replaced,["scratch"]);
assert.equal(replaced.result.slots.scratch.turn,70);

disk.setItem(KEY,JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{id:"scratch"}}}));
assert.deepEqual(rack(disk,validate).slots.scratch,old,"a damaged v2 record must not hide the intact v1 slot");
