const {test}=require("node:test");
const assert=require("node:assert/strict");
const {phrase,rate,seconds}=require("./score.js");

test("the original ambient score has a click-free loop seam and quiet headroom",()=>{
 const samples=phrase();
 assert.equal(samples.length,rate*seconds);
 assert.equal(samples[0],0);
 assert(Math.abs(samples.at(-1))===0);
 assert(Math.abs(samples[1]-samples.at(-2))<.0001);
 let power=0,peak=0;
 for(const sample of samples){
  assert(Number.isFinite(sample));
  peak=Math.max(peak,Math.abs(sample));power+=sample*sample;
 }
 const rms=Math.sqrt(power/samples.length);
 assert(peak>.06&&peak<.24);
 assert(rms>.015&&rms<.1);
 assert.notDeepEqual(samples.slice(rate*3,rate*3+300),samples.slice(rate*11,rate*11+300),"the phrase develops between bars");
});
