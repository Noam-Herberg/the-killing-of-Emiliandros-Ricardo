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
 const pcm=new Float32Array(rate*12);
 let seed=127;
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
 const calls=[
  [.3,1.35,118,1.08],[1.53,1.8,147,.64],[2.4,1.22,101,.62],[3.38,1.65,131,1.05],
  [4.59,1.69,155,.73],[5.68,1.18,110,.85],[6.54,1.48,124,.72],[7.52,1.36,94,1],
  [8.25,1.97,149,.67],[9.75,1.16,129,.93],[10.52,1.25,108,.8]
 ];
 for(const [start,length,pitch,strength] of calls){
  const first=Math.round(start*rate), count=Math.round(length*rate);
  let phase=0, fil=0, slow=0;
  for(let i=0;i<count;i++){
   const t=i/rate, u=t/length;
   const movement=Math.sin(tau*(.8*t+start*.17));
   phase+=tau*(pitch+13*movement-8*u)/rate;
   fil+=.39*(noise()-fil);slow+=.09*(fil-slow);
   const pulse=.28+.72*Math.sin(Math.PI*(3.4*t+start))**2;
   const envelope=(Math.sin(Math.PI*u)**1.3)*pulse*strength;
   const grain=.029*Math.sin(phase*3)+(.022+.01*movement)*Math.sin(phase*5)+(.012-.006*movement)*Math.sin(phase*8);
   pcm[first+i]+=envelope*(grain+ .11*(fil-slow));
  }
 }
 return pcm;
}

function bind(button,Audio){
 if(!button||!Audio)return ()=>{};
 button.hidden=false;
 let context,buffer,murmur,score,queue,location,activation=0;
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
 const play=(wave,volume,fade)=>{
  const now=context.currentTime, node=context.createBufferSource(), gain=context.createGain();
  node.buffer=wave;node.loop=true;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(volume,now+fade);
  node.connect(gain).connect(context.destination);
  node.start(now);
  return {node,gain};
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
  node.stop(now+fade);
  return null;
 };
 const soundBuffer=build=>{
  const samples=build(), wave=context.createBuffer(1,samples.length,rate);
  wave.copyToChannel(samples,0);
  return wave;
 };
 const syncQueue=()=>{
  if(!score||location!=="precinct"){
   queue=retire(queue,.53);
  }else if(!queue){
   murmur??=soundBuffer(voxRoom);
   queue=play(murmur,.29,.8);
  }
 };
 state(false);
 button.addEventListener("click",async ()=>{
  if(button.getAttribute("aria-pressed")==="true"){
   activation++;state(false);score=retire(score,.2);syncQueue();return;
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
   syncQueue();
   status("");
  }catch{
   if(mine!==activation)return;
   score=retire(score,.2);syncQueue();state(false);
   status("Music could not start in this browser.");
  }
 });
 return value=>{
  if(location===value)return;
  location=value;
  syncQueue();
 };
}
if(typeof module==="object"&&module.exports)module.exports={phrase,voxRoom,rate,seconds};
else root.RicardoScore={setLocation:bind(root.document.getElementById("score-toggle"),root.AudioContext||root.webkitAudioContext)};
})(typeof globalThis!=="undefined"?globalThis:this);
