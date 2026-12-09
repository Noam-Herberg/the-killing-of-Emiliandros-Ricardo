const path=__dirname;
const fs=require("node:fs"),vm=require("node:vm"),E=require(path+"/encounters.js");
const calls=[["Open Eye Cultist",8],["Viper Ganger",12],["Rex Varn",16],["Halicor Servitor",10],["Magos Halicor",16],["Open Eye ritual guard",16]];
const sheets=JSON.parse(vm.runInNewContext(fs.readFileSync(path+"/../ricardo/character-sheets.js","utf8")+";JSON.stringify(characterSheets)"));
function win(id,sh,name,hp){
 const start={id,enemy:{name,hp,max:hp},world:{corruption:0,party:[]},hp:1,med:0,fate:0,flags:[]};
 const q=[{s:start,trail:[]}],seen=new Set();
 for(let i=0;i<q.length;i++){
  const {s,trail}=q[i],x=E.normalise(s.enemy);
  const k=[s.enemy.hp,x.beat%4,x.progress,x.zone,x.edge,x.shots,x.sidearm,x.feature,x.signature].join("/");
  if(seen.has(k))continue;
  seen.add(k);
  for(const a of E.choices(s,sh).filter(x=>!x.harm&&!x.item&&!x.blocked)){
   const next=structuredClone(s), r=E.step(next,sh,a.id);
   if(!r||r.outcome==="defeat")continue;
   if(r.outcome)return [...trail,a.id];
   q.push({s:next,trail:[...trail,a.id]});
  }
 }
 return null;
}
for(const [id,sh] of Object.entries(sheets))for(const [name,hp] of calls)require("node:assert/strict")(win(id,sh,name,hp),id+" can resolve "+name+" with one wound and no expendable resources");
