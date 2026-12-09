const {test}=require("node:test");
const assert=require("node:assert/strict");
const O=require("./opening.js");
test("mortuary reveals only the appropriate three actions",()=>{
 const s={entry:"reception",flags:[]};
 assert.deepEqual(O.mortuaryOrder(s,["comfort","entry-threat","entry-visitors","room-service","room-chamber","room-records"]),["comfort","room-records","room-chamber"]);
 s.entry="records";
 assert.deepEqual(O.mortuaryOrder(s,["report","transfer","room-service","signature","disturbance"]),["report","signature","transfer"]);
 s.entry="service";
 assert.deepEqual(O.mortuaryOrder(s,["room-records","room-chamber","disturbance","escape","signature"]),["escape","disturbance","signature"]);
});
test("the early concourse prioritises the hab and bar but not unknown places",()=>{
 const routes=["bar","hab","study","precinct"].map(id=>({id}));
 const s={flags:["attacked","body","records"]};
 assert.deepEqual(O.earlyDestinations(s,routes),["hab","bar"]);
 assert.deepEqual(O.earlyDestinations(s,[{id:"bar"}]),["bar"]);
 s.flags.push("hab-visited");
 assert.deepEqual(O.earlyDestinations(s,routes),[]);
});
