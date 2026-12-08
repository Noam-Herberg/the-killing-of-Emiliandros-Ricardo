const assert=require("node:assert/strict");
const E=require("./encounters");
const sheet={meta:{wounds:14},weapons:[{name:"Lasgun",class:"Basic"},{name:"Knife",class:"Melee"}]};
const cases=[["Open Eye Cultist",8],["Viper Ganger",12],["Rex Varn",16],["Halicor Servitor",10],["Magos Halicor",16],["Open Eye ritual guard",16]];
const ids=["hogan-reams","hammer","mariana-0490","scratch","ehira-quihaj","cali-hargrove"];
function start(name="Open Eye Cultist",hp=8,id="hammer"){
 return {id,enemy:{name,hp,max:hp},world:{corruption:0},hp:14,fate:1,med:2,flags:[]};
}
const actions=s=>E.choices(s,sheet);
for(const [name,hp] of cases){
 for(const id of ids){
  for(const strategy of ["objective","resistance"]){
   const s=start(name,hp,id);
   let outcome;
   for(let i=0;i<18&&!outcome;i++){
    const list=actions(s), pick=key=>list.find(x=>x.id===key);
    const move=strategy==="objective"
     ?pick("feature")||pick("forward")||(!pick("goal").blocked?pick("goal"):pick("guard"))
     :pick("feature")||(i%2===0&&s.enemy.exchange.edge===0?pick("guard"):pick("press")||pick("reload"));
    const prior=s.hp;
    const result=E.step(s,sheet,move.id);
    assert.equal(prior-s.hp,move.harm,"the preview predicts damage exactly");
    outcome=result.outcome;
   }
   assert.equal(outcome,strategy,id+" / "+name);
   assert(s.hp>0);
  }
 }
}
for(const id of ids){
 const s=start("Magos Halicor",16,id);
 const ability=actions(s).find(x=>x.id==="signature");
 assert(ability);
 E.step(s,sheet,"signature");
 assert(!actions(s).some(x=>x.id==="signature"));
 assert.equal(s.world.corruption,id==="ehira-quihaj"?1:0);
}
const legacy=start("Rex Varn",7,"scratch");
legacy.enemy.max=16;legacy.enemy.aimed=true;legacy.enemy.px=3;legacy.hp=6;
assert.equal(E.normalise(legacy.enemy).edge,1);
assert.equal(E.normalise(legacy.enemy).zone,2);
const stored=JSON.parse(JSON.stringify(legacy));
assert.equal(stored.enemy.hp,7);assert.equal(stored.hp,6);
assert.deepEqual(actions(legacy),actions(stored));
const saved=E.step(stored,sheet,"goal");
assert(!saved.outcome);
assert(E.normalise(stored.enemy).progress>0);
assert.equal(E.intent(stored.enemy).type,"hit");
const blocked=start("Magos Halicor",16);
assert.equal(actions(blocked).find(x=>x.id==="goal").blocked,true);
assert.equal(E.step(blocked,sheet,"goal"),null);
assert.equal(E.normalise(blocked.enemy).beat,0);
blocked.enemy.exchange.progress=2;
assert.equal(actions(blocked).find(x=>x.id==="guard").setback,1);
E.step(blocked,sheet,"guard");
assert.equal(blocked.enemy.exchange.progress,1);
const rex=start("Rex Varn",16);
rex.flags.push("den-captive-route");rex.world.party=["scratch"];
assert.equal(actions(rex).find(x=>x.id==="leverage").gain,2);
assert(actions(rex).some(x=>x.id==="assist"));
E.step(rex,sheet,"assist");
assert(!actions(rex).some(x=>x.id==="assist"));

const tact=start("Magos Halicor",16,"mariana-0490");
assert.equal(E.position(tact.enemy).cover,2);
assert(!actions(tact).some(x=>x.id==="assault"));
assert(actions(tact).find(x=>x.id==="goal").blocked);
E.step(tact,sheet,"forward");
assert.equal(E.position(tact.enemy).zone,1);
assert(actions(tact).some(x=>x.id==="assault"));
const before=actions(tact);
assert.equal(before.find(x=>x.id==="forward").harm,3);
assert.equal(before.find(x=>x.id==="back").harm,1);
E.step(tact,sheet,"back");
assert.equal(tact.hp,13);
const shoot=start();
E.step(shoot,sheet,"press");E.step(shoot,sheet,"press");
assert.equal(shoot.enemy.exchange.shots,0);
assert(!actions(shoot).some(x=>x.id==="press"));
assert(actions(shoot).some(x=>x.id==="reload"));
E.step(shoot,sheet,"reload");
assert.equal(shoot.enemy.exchange.shots,2);
