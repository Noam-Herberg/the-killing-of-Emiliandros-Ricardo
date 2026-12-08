/* Mobile integration: action-triggered precinct review and companion ledger dispute. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/, "/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  async function start({loc="precinct",id="scratch",flags=[],party=[],pressure=5}){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   const p=await context.newPage(),errors=[];
   p.on("pageerror",e=>errors.push(String(e)));
   p.setDefaultTimeout(6000);
   await p.addInitScript(({id,loc,flags,party,pressure})=>{
    if(localStorage.getItem("ricardo-solo-v2"))return;
    const run={id,loc,version:1,flags,clues:[],deductions:[],log:[],hp:14,med:1,fate:1,turn:8,pressure,world:{version:1,seed:12,time:7,party,relations:{}}};
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:id,slots:{[id]:run}}));
   },{loc,id,flags,party,pressure});
   await p.goto(url.href);
   const b=(name,exact=typeof name==="string")=>p.getByRole("button",{name,exact}), click=(name)=>b(name).click();
   await click(/Resume saved/);
   const save=()=>p.evaluate(id=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots[id],id);
   return {p,context,b,click,save,errors};
  }
  const basics=["attacked","records","precinct-order","precinct-official","precinct-access","dieter-warning"];
  for(const [path,option,certified] of [
   ["named","Stand by the signed correction with the clerk","voss-signed-testimony"],
   ["named","Replace the clerk’s testimony with the mortuary record","voss-transfer-proven"],
   ["shielded","Match your copy to the independent mortuary record","voss-transfer-proven"]
  ]){
   const {p,context,b,click,save,errors}=await start({id:"cali-hargrove",flags:[...basics,path==="named"?"precinct-clerk-on-record":"precinct-clerk-shielded"]});
   assert.equal(await b(option).count(),0,"the review does not begin on the same visit");
   await click("Return to hive");
   assert((await save()).flags.includes("voss-review-due"));
   await click("Precinct archive");
   assert(await p.getByRole("heading",{name:path==="named"?"The clerk’s summons":"Your copy is challenged"}).isVisible());
   await p.reload();await click(/Resume saved/);
   const before=await save();
   await click(option);await click("Confirm: "+option);
   const after=await save();
   assert(after.flags.includes(certified));
   assert.equal(after.pressure,before.pressure);
   assert.equal(after.world.time,before.world.time);
   assert(after.flags.includes("records"));
   assert.equal(after.flags.includes("voss-clerk-protected"),!option.startsWith("Stand by"));
   assert.equal(await b(option).count(),0);
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,b,click,save,errors}=await start({flags:basics});
   await click("Return to hive");await click("Precinct archive");
   assert(!(await save()).flags.includes("voss-review-due"));
   assert(await b("Examine Renzo's remains").isVisible(),"old precinct saves still progress");
   assert.deepEqual(errors,[]);await context.close();
  }
  for(const [label,flag,party] of [
   ["Send the full ledger to independent investigators","handExposed",["cali-hargrove"]],
   ["Let Mariana seal the original under Mechanicus custody","xenosecured",["mariana-0490"]],
   ["Send a redacted extract with the precinct records","ledger-redacted",["cali-hargrove","mariana-0490"]]
  ]){
   const {p,context,b,click,save,errors}=await start({loc:"hub",flags:[...basics,"xeno"],party:["cali-hargrove","mariana-0490"]});
   assert.equal(await b("Transmit the ledger to independent investigators").count(),0);
   assert(await p.getByRole("heading",{name:"What goes in the inquiry"}).isVisible());
   await click(label);await click("Keep the decision open");
   assert.equal((await save()).flags.includes(flag),false);
   await click(label);await click("Confirm: "+label);
   assert((await save()).flags.includes(flag));assert.deepEqual((await save()).world.party,party);
   await p.reload();await click(/Resume saved/);
   assert.deepEqual((await save()).world.party,party);
   assert(await b("Mechanicus annex").isVisible(),"the lab remains available");
   assert.deepEqual(errors,[]);await context.close();
  }
  console.log("Mobile: three precinct outcomes, legacy saves and all three companion ledger choices passed");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
