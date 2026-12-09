const assert=require("node:assert/strict");
const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const K=require("./kit"),E=require("./encounters");
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,"../ricardo/character-sheets.js"),"utf8"),ctx);
const sheets=vm.runInContext("characterSheets",ctx);
const state=(id,loc,...flags)=>({id,loc,flags,clues:[],deductions:[],world:{money:20,corruption:2,party:[]},hp:6,med:1,fate:1});
for(const id of Object.keys(K.names)){
 const s=state(id,"hub");
 assert(K.list(s).length>=4);
 for(const {name} of K.list(s))assert(sheets[id].gear.includes(name),id+" starts with "+name);
}
{
 const s=state("scratch","market","market-intro");
 assert.equal(K.atScene(s).filter(a=>a.item==="globes").length,2);
 assert(K.apply(s,"trade-globes-money"));
 assert.equal(s.world.money,27);assert.equal(s.med,1);
 assert(K.list(s).find(x=>x.id==="globes").spent);
 assert.equal(K.apply(JSON.parse(JSON.stringify(s)),"trade-globes-med"),null);
 assert(!K.apply(s,"trade-lho"),"a character cannot use another character’s kit");
}
{
 const s=state("mariana-0490","hab");
 assert(K.apply(s,"check-hab"));
 assert(s.flags.includes("hab-service"));assert(!s.flags.includes("hab-deliberate"));
 assert(!K.apply(s,"check-hab"));
 assert(!K.list(s).find(x=>x.id==="auspex").spent);
 s.loc="lab";s.flags.push("lab-dispatch");
 assert(K.apply(s,"observance"));
 assert(s.flags.includes("lab-sentry-cleared"));
 assert(K.list(s).find(x=>x.id==="unguents").spent);
}
{
 const s=state("hogan-reams","study","study-cipher");
 assert(K.apply(s,"ask-quartermaster"));
 assert(s.flags.includes("barracks-grid"));assert(!s.flags.includes("pict-location"));
}
{
 const s=state("cali-hargrove","precinct","records","precinct-order","precinct-official");
 assert(K.apply(s,"match-koenig"));assert(!s.flags.includes("precinct-access"));
 assert(!K.apply(s,"certified-copy"));s.flags.push("precinct-clear");
 assert(K.apply(s,"certified-copy"));assert(s.flags.includes("precinct-side-grille"));
}
{
 const s=state("hammer","mortuary");
 s.enemy={name:"Open Eye Cultist",hp:8,max:8};
 assert(E.choices(s,sheets.hammer).some(a=>a.id==="kit-stimm"));
 const move=E.step(s,sheets.hammer,"kit-stimm");assert(move);assert.equal(s.hp,9);
 assert(K.list(s).find(x=>x.id==="stimm").spent);
 s.enemy={name:"Rex Varn",hp:16,max:16};
 assert(!E.choices(s,sheets.hammer).some(a=>a.id==="kit-stimm"));
 assert(!E.choices(s,sheets.hammer).some(a=>a.id==="kit-tools"));
 E.step(s,sheets.hammer,"forward");
 assert(E.choices(s,sheets.hammer).some(a=>a.id==="kit-tools"));
}
{
 const s=state("ehira-quihaj","hub");
 assert(K.apply(s,"burn-incense"));assert.equal(s.world.corruption,0);
 assert(K.list(s).find(x=>x.id==="incense").spent);
 s.loc="ritual";s.flags.push("tome");assert(K.apply(s,"sit-with-tarot"));
 assert(s.flags.includes("kit-tarot-read"));
}

{
 const s=state("scratch","precinct","tattoo");
 assert(K.apply(s,"read-warehouse-maps"));
 assert(s.flags.includes("xeno-location"));
 assert(!s.flags.includes("market-freight"),"maps are not a fabricated Brill exhibit");
 assert(!K.apply(s,"read-warehouse-maps"));
}
{
 const s=state("cali-hargrove","precinct","records","precinct-official");
 assert(!K.apply(s,"match-koenig"));
 s.flags.push("koenig-link");
 assert(K.apply(s,"match-koenig"),"his comparison at the mortuary can substitute for the posted order");
 assert(s.flags.includes("transfer-cracked"));
 assert(!s.flags.includes("precinct-order")&&!s.flags.includes("precinct-access"),"do not award a document or an escort");
}
{
 const s=state("scratch","den","viperlead");
 assert(!K.apply(s,"pick-depot"));
 s.flags.push("den-scouted");
 assert(K.apply(s,"pick-depot"));assert(s.flags.includes("den-entered"));
 assert(!s.flags.includes("rescued"),"picks don't complete the rescue");
 assert(!K.list(s).find(x=>x.id==="picks").spent);
 assert.equal(K.describe(s,"Lock picks"),"Lock picks · situational");
}
{
 const s=state("ehira-quihaj","ritual","tome");
 assert(K.apply(s,"take-sedative"));assert.equal(s.world.corruption,1);
 assert.equal(K.describe(s,"Sedatives"),"Sedatives · spent");
 s.loc="hub";assert(K.apply(s,"burn-incense"),"the supplies are distinct");
}
{
 const s=state("scratch","market","market-intro","market-brill-withdrawn");
 assert.equal(K.atScene(s).length,0,"no bargaining with a witness who left");
 assert.equal(K.describe(s,"Mesh-lined coat"),"Mesh-lined coat · worn");
 assert.equal(K.describe(s,"Obscura withdrawal shakes"),"Obscura withdrawal shakes · character detail");
 assert.equal(K.describe(s,"False ident papers"),"False ident papers · sheet only");
}
for(const [id,item] of [["hammer","Oversized rebreather"],["scratch","Reclaimed respirator"]]){
 const s=state(id,"mortuary");s.enemy={name:"Open Eye Cultist",hp:8,max:8};
 assert(E.choices(s,sheets[id]).some(a=>a.id==="kit-rebreather"));
 assert(E.step(s,sheets[id],"kit-rebreather"));
 assert(!E.choices(s,sheets[id]).some(a=>a.id==="kit-rebreather"),"usable once in an encounter");
 s.enemy={name:"Halicor Servitor",hp:9,max:9};
 assert(E.choices(s,sheets[id]).some(a=>a.id==="kit-rebreather"),"reusable later");
 assert.equal(K.describe(s,item),item+" · encounter kit");
}
{
 const s=state("mariana-0490","lab");s.enemy={name:"Halicor Servitor",hp:8,max:8};
 assert(!E.choices(s,sheets[s.id]).some(a=>a.id==="kit-combi"));
 assert(E.step(s,sheets[s.id],"forward"));
 assert(E.step(s,sheets[s.id],"kit-combi"));
 assert(!E.choices(s,sheets[s.id]).some(a=>a.id==="kit-combi"));
}
