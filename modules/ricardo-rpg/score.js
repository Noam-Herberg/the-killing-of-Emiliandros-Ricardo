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

function bind(button,Audio){
 if(!button||!Audio)return;
 button.hidden=false;
 let context,buffer,source,mix,activation=0;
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
 const stop=()=>{
  if(!source)return;
  const node=source, gain=mix, now=context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setTargetAtTime(0,now,.035);
  node.stop(now+.2);
  node.onended=()=>{node.disconnect();gain.disconnect();};
  source=null;mix=null;
 };
 state(false);
 button.addEventListener("click",async ()=>{
  if(button.getAttribute("aria-pressed")==="true"){
   activation++;state(false);stop();return;
  }
  const mine=++activation;
  state(true);
  try{
   context??=new Audio();
   // Resume in the original click event, including on gesture-restricted browsers.
   await context.resume();
   if(mine!==activation)return;
   if(!buffer){
    buffer=context.createBuffer(1,seconds*rate,rate);
    buffer.copyToChannel(phrase(),0);
   }
   source=context.createBufferSource();source.buffer=buffer;source.loop=true;
   mix=context.createGain();
   const now=context.currentTime;
   mix.gain.setValueAtTime(0,now);
   mix.gain.linearRampToValueAtTime(.65,now+.6);
   source.connect(mix).connect(context.destination);
   source.start(now);
   status("");
  }catch{
   if(mine!==activation)return;
   source=null;mix=null;state(false);
   status("Music could not start in this browser.");
  }
 });
}
if(typeof module==="object"&&module.exports)module.exports={phrase,rate,seconds};
else bind(root.document.getElementById("score-toggle"),root.AudioContext||root.webkitAudioContext);
})(typeof globalThis!=="undefined"?globalThis:this);
