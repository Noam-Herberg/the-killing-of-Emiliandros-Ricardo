/* "Beneath the Transit Pylons": an original procedural score for the solo game.
   Rendered only after the player opts in. No media requests, samples or timers. */
(function(root){
"use strict";
const rate=24000, seconds=32, tau=2*Math.PI;
const chords=[[38,45,53],[34,41,50],[31,41,48],[33,40,51]];
const tolls=[[1.8,62],[5.4,60],[10.4,57],[15.2,53],[19.4,55],[23.2,53],[27.6,57]];
const hz=midi=>440*2**((midi-69)/12);
function phrase(){
 const pcm=new Float32Array(rate*seconds);
 function layer(start,length,oscillator){
  const first=Math.round(start*rate), count=Math.min(pcm.length-first,Math.round(length*rate));
  for(let i=0;i<count;i++)pcm[first+i]+=oscillator(i/rate);
 }
 chords.forEach((chord,bar)=>{
  chord.forEach((pitch,i)=>{
   const length=bar===3?7.95:9.4,w=tau*hz(pitch),amp=[.075,.046,.031][i];
   layer(bar*8,length,t=>{
    const envelope=Math.sin(Math.PI*t/length)**1.55;
    const phase=w*t+.12*Math.sin(tau*.17*t+i);
    return amp*envelope*(Math.sin(phase)+.16*Math.sin(phase*2+.2));
   });
  });
 });
 tolls.forEach(([start,pitch])=>{
  const length=3.6,w=tau*hz(pitch);
  layer(start,length,t=>{
   const envelope=Math.min(t/.12,1)*Math.exp(-1.6*t)*(1-t/length);
   return .05*envelope*(.72*Math.sin(w*t)+.22*Math.sin(w*1.501*t)+.06*Math.sin(w*3.01*t));
  });
 });
 for(let i=0;i<8;i++){
  layer(.32+4*i,1.85,t=>{
   const envelope=Math.sin(Math.PI*t/1.85)**2;
   return .023*envelope*(.72*Math.sin(tau*(48*t-2*t*t))+.28*Math.sin(tau*65*t));
  });
 }
 // The short fall to zero at each end keeps the loop seam click-free.
 for(let i=0;i<pcm.length;i++){
  const t=i/rate;
  pcm[i]*=Math.min(1,t/.3,(pcm.length-1-i)/(.34*rate));
 }
 return pcm;
}

// Precinct Fortress Axi: overlapping grain, filtered breath and pitched flutter.
// No words, speech sampler or recordings; only the suggestion of a vox in a queue.
function voxRoom(){
 return voices(12,127,[
  [.3,1.35,118,1.08],[1.53,1.8,147,.64],[2.4,1.22,101,.62],[3.38,1.65,131,1.05],
  [4.59,1.69,155,.73],[5.68,1.18,110,.85],[6.54,1.48,124,.72],[7.52,1.36,94,1],
  [8.25,1.97,149,.67],[9.75,1.16,129,.93],[10.52,1.25,108,.8]
 ]);
}
function voices(seconds,seed,calls,rateFactor=1,grainFactor=1){
 const pcm=new Float32Array(rate*seconds);
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
 for(const [start,length,pitch,strength] of calls){
  const first=Math.round(start*rate), count=Math.round(length*rate);
  let phase=0, fil=0, slow=0;
  for(let i=0;i<count;i++){
   const t=i/rate, u=t/length;
   const movement=Math.sin(tau*(.8*t+start*.17));
   phase+=tau*(pitch+13*movement-8*u)/rate;
   fil+=.39*(noise()-fil);slow+=.09*(fil-slow);
   const pulse=.28+.72*Math.sin(Math.PI*(3.4*rateFactor*t+start))**2;
   const envelope=(Math.sin(Math.PI*u)**1.3)*pulse*strength;
   const grain=.029*Math.sin(phase*3)+(.022+.01*movement)*Math.sin(phase*5)+(.012-.006*movement)*Math.sin(phase*8);
   pcm[first+i]+=envelope*(grain*grainFactor+ .11*(fil-slow));
  }
 }
 return pcm;
}

function add(pcm,start,duration,sample){
 const first=Math.round(start*rate);
 const count=Math.min(pcm.length-first,Math.round(duration*rate));
 for(let i=0;i<count;i++)pcm[first+i]+=sample(i/rate);
}

function barRoom(){
 // Lower, slower, crowded table noise. The few close details are glass and bench.
 const pcm=voices(14,438,[
  [.18,2.58,103,.92],[.98,1.65,137,.55],[2.41,2.31,96,.9],[3.34,2.6,125,.68],
  [5.02,2.18,101,.7],[6.58,2.62,116,.78],[7.91,2.42,89,.68],[9.4,2.13,125,.76],
  [10.48,2.92,100,.89],[11.77,1.9,134,.74]
 ],.74,.73);
 for(const [at,note] of [[2.18,683],[7.71,934],[11.17,773]]){
  add(pcm,at,.66,t=>{
   const w=tau*note*t;
   return .047*(1-Math.exp(-t*230))*Math.exp(-t*13)*(1-t/.66)*
    (Math.sin(w)+.33*Math.sin(w*2.4)+.18*Math.sin(w*3.17));
  });
 }
 add(pcm,5.38,.73,t=>.024*Math.sin(Math.PI*t/.73)**3*Math.sin(tau*(87*t-16*t*t)));
 return pcm;
}

function observatoryRoom(){
 // Hanging harmonic echoes, regularly broken by isolated, soft movement.
 const pcm=new Float32Array(16*rate);
 for(const [at,length,pitch,strength] of [[.4,6.8,57,.83],[3.1,7,64,.68],[6.2,6.5,69,.68],[9.4,6.1,62,.79]]){
  const w=tau*hz(pitch);
  add(pcm,at,length,t=>{
   const phase=w*t+.48*Math.sin(tau*.1*t);
   return .034*strength*Math.sin(Math.PI*t/length)**1.8*
    (Math.sin(phase)+.24*Math.sin(1.5*phase)+.11*Math.sin(2.01*phase));
  });
 }
 for(const at of [2.33,2.8,7.81,8.26,12.34]){
  add(pcm,at,.49,t=>{
   const envelope=Math.sin(Math.PI*t/.49)**2*Math.exp(-4*t);
   return .023*envelope*(Math.sin(tau*(86*t-36*t*t))+.28*Math.sin(tau*287*t));
  });
 }
 return pcm;
}
// Short original motifs, voiced to fit beneath the D-minor score without covering it.
function motif(pcm,notes,timbre,level){
 for(const [at,length,note] of notes){
  const w=tau*hz(note);
  add(pcm,at,length,t=>{
   const bell=timbre==="bell",u=t/length;
   const env=bell?Math.min(t/.045,1)*Math.exp(-4*u)*(1-u):Math.sin(Math.PI*u)**1.38;
   const phase=w*t+.15*Math.sin(tau*.42*t);
   const harmonic=timbre==="reed"?.23*Math.sin(2*phase)+.09*Math.sin(3*phase):
    bell?.28*Math.sin(2.37*phase)+.11*Math.sin(3.19*phase):.19*Math.sin(2*phase);
   return level*env*(Math.sin(phase)+harmonic);
  });
 }
}
function distantMovement(pcm,events,seed){
 // Band-limited texture with a thud beneath; neither samples nor real speech.
 for(const [at,length,pitch,level] of events){
  let smooth=0,low=0;
  add(pcm,at,length,t=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   smooth+=.22*(seed/2147483648-1-smooth);low+=.035*(smooth-low);
   const u=t/length, phase=tau*pitch*t*(1-.22*u);
   return level*Math.sin(Math.PI*u)**2*(.46*Math.sin(phase)+.92*(smooth-low));
  });
 }
}

const cues={
 // [loop seconds, contour notes, timbre, musical level, room-volume, texture events]
 mortuary:[15,[[.4,3.7,50],[3.2,3.1,53],[7.1,2.5,48],[10.2,4.2,45]],"bell",.063,.49,
  [[2.7,.29,122,.04],[6,.64,79,.053],[11.8,.31,129,.048],[12.53,.28,142,.032]]],
 hab:[13,[[.2,3.4,50],[4,3.3,45],[8,4.1,53]],"air",.052,.39,
  [[1.2,2.2,47,.065],[5.3,2.1,52,.069],[9.1,2.8,61,.059]]],
 study:[17,[[.38,2.4,62],[2.48,2.6,65],[4.63,3.09,69],[8.6,2.6,64],[11,4.41,62]],"reed",.06,.43,
  [[2,.23,75,.038],[5.3,.19,84,.029],[8.14,.24,71,.042],[12.1,.34,80,.043],[15.2,.21,71,.032]]],
 works:[18,[[.45,2.05,45],[3.95,2.25,45],[7.46,2.56,50],[11.05,2.31,48],[14.56,2.45,45]],"reed",.061,.46,
  Array.from({length:9},(_,i)=>[1.06+i*1.81,.53,48+i%3*9,.062])],
 market:[19,[[.38,2.2,62],[2.29,2.17,65],[4.1,2.41,69],[7.04,2.34,65],[9.52,2.27,64],[13.2,3.68,60]],"bell",.086,.44,
  [[.7,1.3,81,.064],[3.1,1.7,86,.057],[6.8,2.28,72,.065],[10.4,1.82,88,.062],[15.3,2.42,72,.062]]],
 den:[20,[[.21,2.2,38],[4.1,2.09,45],[8.13,2.09,41],[12.13,2.46,38],[16.2,2.76,36]],"reed",.073,.46,
  [[1.18,.54,43,.074],[5.7,.48,39,.069],[9.32,.52,50,.077],[9.85,.48,46,.063],[16.17,.74,38,.075]]],
 lab:[21,[[.36,4.31,50],[4,3.2,57],[7.4,3.7,65],[10.9,3.5,64],[14.2,5.8,57]],"reed",.051,.46,
  [[1.4,2.3,108,.061],[5.23,2.5,119,.05],[9.15,2.3,107,.066],[13.5,3.4,96,.064],[17.4,2.72,104,.063]]],
 ritual:[22,[[.42,5.7,45],[3,8.1,50],[8.15,5.32,57],[12,7.2,53],[16.72,4.71,48]],"air",.056,.45,
  [[1.6,2.4,52,.056],[6.3,2.1,56,.062],[12.1,3.3,59,.068],[16.4,2.7,54,.059]]]
};
// Only the requested destination renders; retain a small cache of recently played rooms.
const rooms=Object.fromEntries(Object.entries(cues).map(([id,[duration,notes,timbre,level,volume,movement]])=>[id,{
 volume,build:()=>{
  const pcm=new Float32Array(duration*rate);
  distantMovement(pcm,movement,1729+duration);
  motif(pcm,notes,timbre,level);
  return pcm;
 }
}]));
function withMotif(build,notes,timbre,level){
 return ()=>{
  const pcm=build();
  for(let i=0;i<pcm.length;i++)pcm[i]*=.66;
  motif(pcm,notes,timbre,level);
  return pcm;
 };
}
Object.assign(rooms,{
 precinct:{build:withMotif(voxRoom,[[.53,2.55,45],[3.66,2.18,48],[6.23,2.4,50],[9.06,2.76,45]],"reed",.054),volume:.39},
 bar:{build:withMotif(barRoom,[[.23,2.4,57],[2.28,2.23,60],[4.4,2.41,62],[7.12,2.23,65],[9.6,3.23,62]],"bell",.086),volume:.43},
 cult:{build:withMotif(observatoryRoom,[[.23,2.8,69],[4.37,2.74,65],[8.36,2.9,72],[12.03,3.43,69]],"bell",.067),volume:.43}
});

function bind(button,Audio){
 if(!button||!Audio)return ()=>{};
 button.hidden=false;
 let context,buffer,score,room,location,activation=0,roomQuietAt=0;
 const roomBuffers=new Map();
 const state=enabled=>{
  button.setAttribute("aria-pressed",String(enabled));
  button.title=enabled?"Turn music off":"Turn music on";
 };
 const status=message=>{
  const id="score-status";
  let el=button.ownerDocument.getElementById(id);
  if(!el){
   el=button.ownerDocument.createElement("span");
   el.id=id;el.className="visually-hidden";el.setAttribute("role","status");button.after(el);
  }
  el.textContent=message;
 };
 const play=(wave,volume,fade,earliest=0)=>{
  const now=Math.max(context.currentTime,earliest), node=context.createBufferSource(), gain=context.createGain();
  node.buffer=wave;node.loop=true;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(volume,now+fade);
  node.connect(gain).connect(context.destination);
  node.start(now);
  return {node,gain,startAt:now};
 };
 const retire=(track,fade)=>{
  if(!track)return null;
  const {node,gain}=track, now=context.currentTime, envelope=gain.gain;
  if(envelope.cancelAndHoldAtTime)envelope.cancelAndHoldAtTime(now);
  else{
   const level=envelope.value;
   envelope.cancelScheduledValues(now);
   envelope.setValueAtTime(level,now);
  }
  envelope.setTargetAtTime(0,now,fade/6);
  node.onended=()=>{node.disconnect();gain.disconnect();};
  const silentAt=track.startAt>now?now:now+fade;
  node.stop(silentAt);
  return silentAt;
 };
 const soundBuffer=build=>{
  const samples=build(), wave=context.createBuffer(1,samples.length,rate);
  wave.copyToChannel(samples,0);
  return wave;
 };
 const syncRoom=()=>{
  const target=score&&Object.hasOwn(rooms,location)?location:null;
  if(room?.id===target)return;
  if(room){
   // Queue the next layer after this one falls silent; rapid travel cannot stack rooms.
   roomQuietAt=Math.max(roomQuietAt,retire(room,.53));
   room=null;
  }
  if(target){
   const spec=rooms[target];
   const wave=roomBuffers.get(target)||soundBuffer(spec.build);
   roomBuffers.delete(target);
   roomBuffers.set(target,wave);
   if(roomBuffers.size>4)roomBuffers.delete(roomBuffers.keys().next().value);
   room={...play(wave,spec.volume,.8,roomQuietAt),id:target};
  }
 };
 state(false);
 button.addEventListener("click",async ()=>{
  if(button.getAttribute("aria-pressed")==="true"){
   activation++;state(false);retire(score,.2);score=null;syncRoom();return;
  }
  const mine=++activation;
  state(true);
  try{
   context??=new Audio();
   // Resume in the original click event, including on gesture-restricted browsers.
   await context.resume();
   if(mine!==activation)return;
   buffer??=soundBuffer(phrase);
   score=play(buffer,.65,.6);
   syncRoom();
   status("");
  }catch{
   if(mine!==activation)return;
   retire(score,.2);score=null;syncRoom();state(false);
   status("Music could not start in this browser.");
  }
 });
 return value=>{
  if(location===value)return;
  location=value;
  syncRoom();
 };
}
if(typeof module==="object"&&module.exports)module.exports={phrase,voxRoom,barRoom,observatoryRoom,rooms,rate,seconds};
else root.RicardoScore={setLocation:bind(root.document.getElementById("score-toggle"),root.AudioContext||root.webkitAudioContext)};
})(typeof globalThis!=="undefined"?globalThis:this);
