const {test}=require("node:test");
const assert=require("node:assert/strict");
const {phrase,voxRoom,barRoom,observatoryRoom,rooms,rate,seconds}=require("./score.js");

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

test("the precinct murmur is a distinct, quiet, deterministic and seam-safe texture",()=>{
 const samples=voxRoom();
 assert.equal(samples.length,12*rate);
 assert.deepEqual(samples,voxRoom());
 assert(samples.slice(0,rate/4).every(x=>x===0));
 assert(samples.slice(-rate/5).every(x=>x===0));
 let peak=0,energy=0;
 for(const sample of samples){
  assert(Number.isFinite(sample));
  peak=Math.max(peak,Math.abs(sample));energy+=sample*sample;
 }
 assert(peak>.08&&peak<.2);
 const rms=Math.sqrt(energy/samples.length);
 assert(rms>.01&&rms<.025);
});

test("bar and Observatory have distinct quiet loops with silent endpoints",()=>{
 for(const [duration,render] of [[14,barRoom],[16,observatoryRoom]]){
  const samples=render();
  assert.equal(samples.length,rate*duration);
  assert.deepEqual(samples,render());
  assert.equal(samples[0],0);
  assert.equal(samples.at(-1),0);
  let peak=0,energy=0;
  for(const sample of samples){
   assert(Number.isFinite(sample));
   peak=Math.max(peak,Math.abs(sample));energy+=sample*sample;
  }
  assert(peak>.025&&peak<.15);
  const rms=Math.sqrt(energy/samples.length);
  assert(rms>.006&&rms<.025);
 }
});

test("each scene cue is distinct, seam-safe and below the base score's mix level",()=>{
 const ids=["precinct","bar","cult","mortuary","hab","study","works","market","den","lab","ritual"];
 assert.deepEqual(Object.keys(rooms).sort(),ids.sort());
 const sizes=new Set();
 for(const [id,{volume,build}] of Object.entries(rooms)){
  const samples=build();
  assert(!sizes.has(samples.length),id+" has its own musical timing");
  sizes.add(samples.length);
  assert.equal(samples[0],0);
  assert.equal(samples.at(-1),0);
  let peak=0,energy=0;
  for(const sample of samples){
   assert(Number.isFinite(sample),id);
   peak=Math.max(peak,Math.abs(sample));energy+=sample*sample;
  }
  const rms=Math.sqrt(energy/samples.length)*volume;
  assert(rms>.005&&rms<.016,id+" stays present but beneath the score");
  assert(peak*volume<.07,id+" preserves headroom");
 }
});
