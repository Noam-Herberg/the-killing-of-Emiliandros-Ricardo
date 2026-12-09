/* Mobile field kit: use a clue tool, trade one resource, and carry a spent kit between encounters. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  async function start(id,loc,flags=[],enemy=null){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   const p=await context.newPage(),errors=[];
   p.setDefaultTimeout(6000);p.on("pageerror",err=>errors.push(String(err)));
   await p.addInitScript(({id,loc,flags,enemy})=>{
    if(localStorage.getItem("ricardo-solo-v2"))return;
    const run={id,loc,version:1,flags,enemy,clues:[],deductions:[],log:[],hp:6,med:1,fate:1,turn:7,world:{version:1,seed:12,time:7}};
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:id,slots:{[id]:run}}));
   },{id,loc,flags,enemy});
   await p.goto(url.href);
   const b=(name,exact=true)=>p.getByRole("button",{name,exact}),click=name=>b(name).click(),resume=()=>b(/Resume saved/,false).click();
   await resume();
   const save=()=>p.evaluate(id=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots[id],id);
   return {p,context,b,click,resume,save,errors};
  }
  {
   const {p,context,b,click,resume,save,errors}=await start("mariana-0490","hab",["attacked"]);
   await click("Check useful kit");
   assert(await p.locator("#kit-heading").evaluate(el=>el===document.activeElement));
   const tool=b("Use your auspex to check whether the supply line failed");
   await tool.focus();await p.keyboard.press("Space");
   assert((await save()).flags.includes("hab-service"));
   assert(await p.locator(".evidence-notice").evaluate(el=>el===document.activeElement));
   await p.reload();await resume();
   assert.equal(await tool.count(),0);
   assert(await b("Unaffected supply line").isVisible());
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {p,context,b,click,resume,save,errors}=await start("scratch","market",["attacked","market-intro"]);
   await click("Sell your glow-globes for 7 thrones");await click("Keep the item");
   assert.equal((await save()).world.money,20);
   await click("Trade your glow-globes for a medicae kit");
   await click("Confirm: Trade your glow-globes for a medicae kit");
   assert.equal((await save()).med,2);assert.equal((await save()).world.money,20);
   await p.reload();await resume();assert.equal(await b("Sell your glow-globes for 7 thrones").count(),0);
   await p.getByText("Equipment",{exact:true}).click();
   await p.getByText("Glow-globes · spent",{exact:true}).waitFor({state:"visible"});
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {p,context,b,click,resume,save,errors}=await start("hammer","mortuary",["prologue-read"],{name:"Open Eye Cultist",hp:8,max:8,next:"hub",reward:"attacked"});
   await click("Use your stimm injector");assert.equal((await save()).hp,9);
   await p.reload();await resume();assert.equal(await b("Use your stimm injector").count(),0);
   assert((await save()).flags.includes("kit-spent-stimm"));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,b,click,save,errors}=await start("scratch","precinct",["attacked","tattoo"]);
   await click("Plot Renzo’s freight mark on your underhive maps");
   assert((await save()).flags.includes("xeno-location"));
   assert(!(await save()).flags.includes("market-freight"),"Scratch did not manufacture a Brill exhibit");
   await click("Visit the disused freight bay");
   assert((await save()).flags.includes("xeno"));
   await click("Return to hive");
   await click("Underhive market");
   assert.equal(await b("Ask Brill to sign the freight copy").count(),0);
   await click("Ask about Ricardo’s trade");
   await click("Examine · the broker’s freight slips");
   assert(await b("Ask Brill to sign the freight copy").isVisible());
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,click,save,errors}=await start("cali-hargrove","precinct",["attacked","records","precinct-official","koenig-link"]);
   await click("Compare the transfer with your notes on Koenig");
   const result=await save();
   assert(result.flags.includes("transfer-cracked")&&!result.flags.includes("precinct-order"));
   assert.deepEqual(errors,[]);await context.close();
  }
  console.log("Mobile kit: useful-kit jump, auspex clue, irreversible barter, stimm and save/reload");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
