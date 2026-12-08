const assert=require("node:assert/strict");
const A=require("./suspect-arcs");
const E=require("./evidence");
const state=(...flags)=>({flags,clues:[],deductions:[]});
for(const mode of ["protect","public"]){
 const s=state("precinct-official","precinct-clear");
 assert.equal(E.present(s,"precinct","precinct-clear").status,"success");
 assert.equal(A.archiveStage(s),"denial");
 assert.equal(A.fileArchive(s,mode),false);
 s.flags.push("precinct-clerk-denial");
 assert.deepEqual(A.archiveOptions(s),["protect","public"]);
 assert(A.fileArchive(s,mode));assert.equal(A.archiveStage(s),"escort");
 assert(s.flags.includes(mode==="protect"?"precinct-clerk-shielded":"precinct-clerk-on-record"));
 assert(!A.fileArchive(s,mode==="protect"?"public":"protect"));
 assert(E.inventory(s).archive.some(([id])=>id==="precinct-clear"));
}
assert.equal(A.archiveStage(state("precinct-access")),"escort");
assert.equal(A.archiveStage(state("tattoo")),"escort");
assert.deepEqual(A.labConsultations(state("xeno")),[]);
assert.deepEqual(A.labConsultations(state("halicor-ricardo")),["hypothetical"]);
assert.deepEqual(A.labConsultations(state("halicor-ricardo","lab-access")),[]);
const lab=state("halicor-ricardo","hab-deliberate");
assert(A.recordConsultation(lab,"field"));
assert(lab.flags.includes("lab-shared-findings"));
assert(!A.recordConsultation(lab,"hypothetical"));
