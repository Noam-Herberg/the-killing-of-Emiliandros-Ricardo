const {test}=require("node:test");
const assert=require("node:assert/strict");
const T=require("./tarot.js");
const R=require("./rules.js");
function state(...flags){return {flags,deductions:[],turn:20,pressure:3,world:{money:0,time:18}}}
test("no unknown locations, characters or leads are revealed by reading options",()=>{
 const s=state("bulletin","attacked","records");
 assert.deepEqual(T.available(s).map(r=>r.id),["hab-check","transfer-check"]);
 assert.equal(T.draw(s,"signet-check"),null);
 s.flags.push("hab-invite");
 assert(T.available(s).some(r=>r.id==="signet-compare"));
 assert.doesNotMatch(T.available(s).map(r=>r.label+" "+r.line).join(" "),/Open Eye|Halicor|Door Beneath Starlight/);
});
test("reading only spends one of three saved uses; can't repeat a reading to spend another",()=>{
 const s=state("attacked","records","body","molly-work");
 const originalFlags=[...s.flags];
 assert.equal(T.remaining(s),3);
 assert.equal(T.draw(s,"death-check").card,"The Hourglass");
 assert.equal(T.draw(s,"death-check"),null);
 assert.equal(T.draw(s,"hab-check").card,"The Broken Tower");
 assert.equal(T.draw(s,"bar-accounts").card,"The Empty Scale");
 const read=JSON.parse(JSON.stringify(s));
 assert.equal(T.remaining(read),0);
 assert.equal(T.history(read).length,3);
 assert.deepEqual(T.available(read),[]);
 assert.equal(T.draw(read,"transfer-check"),null);
 assert.deepEqual({flags:read.flags.filter(f=>!f.startsWith("tarot-reading-")),deductions:read.deductions,turn:read.turn,pressure:read.pressure,world:read.world},{flags:originalFlags,deductions:[],turn:20,pressure:3,world:{money:0,time:18}});
});
test("progress retires stale advice and offers the next step only if it is relevant",()=>{
 const s=state("molly-work","records","body");
 assert.equal(T.draw(s,"bar-accounts").id,"bar-accounts");
 s.flags.push("bar-obscura-link","viperlead","precinct-access","tattoo","blast-contradiction");
 assert(!T.available(s).map(r=>r.id).some(id=>id.startsWith("transfer-")||id.startsWith("bar-")));
 assert(T.available(s).some(r=>r.id==="death-board"));
 s.deductions.push("death");
 assert(!T.available(s).some(r=>r.id.startsWith("death-")));
 assert.equal(T.history(s)[0].id,"bar-accounts");
});
test("a shrine save remains valid",()=>{
 const sh={meta:{wounds:12,fate:2}};
 const s=R.fresh("scratch",sh);
 s.loc="tarot";
 assert.equal(R.normalize(s,sh).loc,"tarot");
});

test("the shrine follows the bar, depot and Observatory without anticipating the next witness",()=>{
 const s=state("molly-work","attacked","observatory-known");
 const ids=()=>T.available(s).map(r=>r.id);
 assert(ids().includes("signet-reception"));
 assert(!ids().some(id=>id.startsWith("depot-")||id.startsWith("vigil-")));
 s.flags.push("sana-introduced","viperlead");
 assert(ids().includes("signet-check"));
 assert(ids().includes("depot-watch"));
 s.flags.push("den-entered","cult-access","inandara-introduced","vey-sana-account");
 assert(ids().includes("depot-room"));
 assert(ids().includes("vigil-accounts"));
 s.flags.push("den-cell-found","vey-contradiction");
 assert(ids().includes("depot-choice"));
 assert(!ids().some(id=>id.startsWith("vigil-")),"unknown vigil venue is not named");
 s.flags.push("rescued","tome");
 assert(ids().includes("depot-after"));
 assert(ids().includes("vigil-gallery"));
 s.flags.push("den-proof","vey-vigil-seen");
 assert(ids().includes("bar-testimony"));
 assert(!ids().some(id=>id.startsWith("depot-")||id.startsWith("vigil-")));
});
