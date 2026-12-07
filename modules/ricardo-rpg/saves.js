/* Independent protagonist slots. A v1 autosave is read as that protagonist’s
   first slot; its original storage key is left intact. */
(function(root){
"use strict";
const KEY="ricardo-solo-v2",LEGACY="ricardo-solo-v1";
const blank=()=>({version:2,activeId:null,slots:Object.create(null)});
function parse(storage,key){
 try{return JSON.parse(storage.getItem(key))}catch{return null}
}
function decode(raw,validate){
 if(!raw||typeof raw!=="object")return null;
 const result=blank();
 if(raw.version===2&&raw.slots&&typeof raw.slots==="object"&&!Array.isArray(raw.slots)){
  for(const [id,data] of Object.entries(raw.slots)){
   const save=data?.id===id?validate(data):null;
   if(save)result.slots[id]=save;
  }
  result.activeId=result.slots[raw.activeId]?raw.activeId:Object.keys(result.slots)[0]||null;
 }else{
  const old=validate(raw);
  if(!old)return null;
  result.slots[old.id]=old;
  result.activeId=old.id;
 }
 return result;
}
function rack(storage,validate){
 const raw=parse(storage,KEY);
 if(raw?.version===2){
  const latest=decode(raw,validate);
  if(latest?.activeId)return latest;
 }
 return decode(parse(storage,LEGACY),validate)||blank();
}
function persist(storage,saves){
 try{storage.setItem(KEY,JSON.stringify(saves));return true}catch{return false}
}
function write(storage,state,validate){
 const saves=rack(storage,validate);
 const id=state.id;
 saves.slots[id]=state;
 saves.activeId=id;
 return persist(storage,saves);
}
function merge(existing,incoming,{replace=false}={}){
 const result=blank(),added=[],skipped=[],replaced=[];
 Object.assign(result.slots,existing.slots);
 for(const [id,save] of Object.entries(incoming.slots)){
  if(result.slots[id]){
   if(!replace){skipped.push(id);continue;}
   replaced.push(id);
  }else added.push(id);
  result.slots[id]=save;
 }
 result.activeId=existing.activeId||incoming.activeId||null;
 return {result,added,skipped,replaced};
}
const api={KEY,LEGACY,decode,rack,persist,write,merge};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoSaves=api;
})(typeof globalThis!=="undefined"?globalThis:this);
