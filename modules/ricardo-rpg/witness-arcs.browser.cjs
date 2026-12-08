/* From a served checkout: node modules/ricardo-rpg/witness-arcs.browser.cjs */
const {chromium}=require(process.env.PW_MODULE || "playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL || "http://127.0.0.1:8317").replace(/\/?$/, "/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE ? {executablePath:process.env.BROWSER_EXECUTABLE} : {});
 try{
  async function start(loc,flags){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   const page=await context.newPage(), errors=[];
   page.on("pageerror",x=>errors.push(String(x)));
   await page.addInitScript(({loc,flags})=>!localStorage.getItem("ricardo-solo-v2")&&localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{id:"scratch",version:1,loc,flags,clues:[],deductions:[],log:[],hp:14,med:1,fate:1,turn:4,world:{version:1,seed:12,time:3}}}})),{loc,flags});
   await page.goto(url.href);await page.getByRole("button",{name:/Resume saved/}).click();
   const click=(name,exact=true)=>page.getByRole("button",{name,exact}).click({timeout:6000});
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   return {context,page,click,save,errors};
  }
  {
   const {context,page,click,save,errors}=await start("den",["attacked","viperlead","den-entered","den-cell-found","den-rex-met","den-rex-threat","works-account"]);
   await click("Ask the captive how she wants to leave");
   assert.equal(await page.getByRole("button",{name:"Wait for her signal and leave together"}).count(),0);
   await click("Bring up the unpaid wages in Edda’s account");
   await click("Wait for her signal and leave together");
   assert.equal((await save()).loc,"bar");assert((await save()).flags.includes("den-private-testimony"));
   await click("Ask Molly’s sister what she heard");await click("Ask what she wants you to do with her statement");
   assert((await save()).flags.includes("den-proof"));assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,page,click,save,errors}=await start("cult",["attacked","cult-access","sana-introduced","sana-deal","inandara-introduced","tome","ritual-counterseal"]);
   await click("Ask Sana about the cancelled vigil");await click("Ask Inandara why the gallery is closed");await click("Compare what each sister thinks was cancelled");
   assert((await save()).flags.includes("vey-contradiction"));
   await click("Return to hive");await click("Door Beneath Starlight");
   assert.equal(await page.getByRole("button",{name:"Show Sana the break in the circle and ask her to open the gallery"}).count(),0);
   await click("Watch from the gallery before anyone sees you");
   await page.reload();
   await click(/Resume saved/,false);
   await click("Show Sana the break in the circle and ask her to open the gallery");
   assert((await save()).flags.includes("ritualwon"));assert((await save()).flags.includes("vey-sana-breaks"));
   assert(await page.locator("#scene .dialogue").getByText(/These people will remember who let them in/).isVisible());
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,click,save,errors}=await start("bar",["rescued","bar-obscura","viperlead"]);
   await click("Ask Molly’s sister what she heard");
   assert((await save()).flags.includes("den-proof"),"pre-existing rescued saves can still record testimony");
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,page,click,save,errors}=await start("precinct",["attacked","precinct-official","records","precinct-order"]);
   assert.equal(await page.getByRole("button",{name:"Invite Cali to join"}).count(),0);
   await click("Approach the securitor");
   await click("Why keep investigating if you've been reassigned?");
   await click("Agree to keep reluctant witnesses’ names out of your notes");
   await click("Invite Cali to join");
   await click("Ask Cali to arrange a supervised examination with both copies");
   assert((await save()).flags.includes("precinct-clerk-shielded"));
   assert(await page.getByRole("button",{name:"Examine Renzo's remains",exact:true}).isVisible());
   await page.reload();await click(/Resume saved/,false);
   assert((await save()).world.party.includes("cali-hargrove"));
   assert.equal(await page.getByRole("button",{name:"Ask Cali to arrange a supervised examination with both copies"}).count(),0);
   assert.deepEqual(errors,[]);await context.close();
  }
  {
   const {context,page,click,save,errors}=await start("hab",["attacked","hab-break"]);
   await click("Approach the tech-adept");
   await click("How did you know Ricardo?");
   await click("Offer to compare observations with Mariana");
   await click("Invite Mariana to join");
   assert((await save()).world.party.includes("mariana-0490"));
   assert.deepEqual(errors,[]);await context.close();
  }
  console.log("Mobile arcs: rescue, Sana’s intervention, legacy testimony and companion recruitment/access passed");
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
