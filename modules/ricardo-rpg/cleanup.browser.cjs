/* Integration regressions from ordinary choices, not just steady-state saves. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
async function play(browser,fixture,test){
 const context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
 try{
  p.setDefaultTimeout(6000);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(f=>{
   if(localStorage.getItem("ricardo-solo-v2"))return;
   const id=f.id||"scratch",slot={id,version:1,loc:"bar",flags:[],clues:[],deductions:[],log:[],hp:12,med:0,fate:0,turn:9,world:{version:1,seed:12,time:10,money:20},...f};
   localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:id,slots:{[id]:slot}}));
  },fixture);
  await p.goto(url.href);
  const b=name=>p.getByRole("button",{name,exact:typeof name==="string"}),click=name=>b(name).click();
  const save=()=>p.evaluate(()=>{const r=JSON.parse(localStorage.getItem("ricardo-solo-v2"));return r.slots[r.activeId];});
  await click(/Resume saved/);
  await test({p,b,click,save});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  await play(browser,{loc:"den",flags:["attacked","viperlead","den-scouted"]},async({p,b,click,save})=>{
   await click(/Buy a guard’s cooperation/);
   assert((await save()).flags.includes("den-entered"));
   assert(!(await save()).world.events.includes("viper-transfer"));
   await click("Examine the watch roster");await click("Listen at the shutters");await click("Locate the rear holding room");
   await click("Return to hive");
   assert((await save()).world.events.includes("viper-transfer"));
   assert(!(await save()).flags.includes("den-cell-found"));
   await click("Viper depot");await p.getByRole("heading",{name:"Viper depot",exact:true}).waitFor();
   await click("Watch the shutter from the service road");
   assert.equal(await b(/Buy a guard’s cooperation/).count(),0,"old bribe has not been refunded");
   assert(await b(/Slip past the guard/).isVisible(),"no-cash route into new location remains");
  });
  await play(browser,{loc:"lab",flags:["attacked","xeno","halicor-introduced","halicor-ricardo"],enemy:{name:"Magos Halicor",hp:1,max:16,next:"lab",reward:"labwon"}},async({p,b,click,save})=>{
   await click("Break off and withdraw");
   assert(await b("Confirm: Break off and withdraw").isVisible());
   await p.locator("[data-encounter-action=press]").click();
   assert((await save()).flags.includes("labwon"));
   assert(await b("Erase the xenotech ledger").isVisible(),"a cancelled retreat cannot hide another real decision");
  });
  await play(browser,{loc:"bar",flags:["attacked","molly-work","bar-obscura","viperlead","molly-collector-cover","body","bar-ledger","hab-witness"]},async({p,b,click})=>{
   const desk=p.locator("#evidence");
   assert(await b("Official incident bulletin").isVisible(),"still in the combination pool");
   await click("Present to Molly");
   assert.equal(await desk.getByRole("button",{name:"Official incident bulletin"}).count(),0);
   assert.equal(await desk.getByRole("button",{name:"Cancelled delivery entries"}).count(),0,"already used");
   await click("Stack warden’s account");await click("Present selected evidence");
   assert.match(await desk.getByRole("status").innerText(),/Ask me where I was/);
   assert.equal(await b(/the counter's account book/).count(),0,"the confiscated original is not collectible");
   await click("Combine clues");await click("Medicae findings");await click("Official incident bulletin");
   await click("Test connection");
   assert.match(await desk.getByRole("status").innerText(),/Contradictory cause of death/);
  });
  await play(browser,{id:"ehira-quihaj",loc:"cult",flags:["attacked","warp-impression","hab-invite","cult-reception"]},async({p,b,click,save})=>{
   await click("Follow the attendant you recognised from the mortuary");
   assert((await save()).flags.includes("sana-introduced"));
   assert(!(await save()).flags.includes("cult-access"),"intuition is not accepted as documentary proof");
   assert.equal(await b(/the antiquities catalogue/).count(),0);
   assert.doesNotMatch(await p.locator("#scene h2").innerText(),/Open Eye/);
  });
  console.log("Cleanup: depot transfer timing, retreat confirmation, evidence routing, unavailable original and Ehira’s impression verified");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
