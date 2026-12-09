/* From a served checkout: node modules/ricardo-rpg/late-fail-forward.browser.cjs */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  async function run(loc,flags,world,exercise){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(7000);
    page.on("pageerror",error=>errors.push(String(error)));
    await page.addInitScript(({loc,flags,world})=>{
     if(!localStorage.getItem("ricardo-solo-v2"))localStorage.setItem("ricardo-solo-v2",JSON.stringify({
      version:2,activeId:"scratch",slots:{scratch:{id:"scratch",version:1,loc,flags,clues:[],deductions:[],log:[],
       hp:14,med:1,fate:1,turn:6,world:{version:1,seed:12,time:3,...world}}}
     }));
    },{loc,flags,world});
    const button=(name,exact=true)=>page.getByRole("button",{name,exact});
    const click=(name,exact=true)=>button(name,exact).click();
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
    await page.goto(url.href);await click(/Resume saved/,false);
    await exercise({page,button,click,save});
    assert.deepEqual(errors,[]);
   }finally{await context.close();}
  }
  await run("bar",["attacked","rescued","confession","den-proof"],{molly:"arrested"},async({page,button,click,save})=>{
   assert.match(await page.locator("#scene").innerText(),/taken into custody/);
   const label="Ask the independent investigators to pass a message to Molly’s sister";
   await click(label);
   const state=await save();
   assert(state.flags.includes("den-sister-request"));
   assert(state.world.testimony.some(row=>row.name==="Molly’s sister (written reply)"&&row.claim.includes("leave my name out")));
   assert.equal(await button(label).count(),0);
  });
  await run("precinct",["attacked","dieter-warning","precinct-official","precinct-clerk-shielded","precinct-access",
                         "voss-review-due","voss-review-answered","voss-clerk-protected","records"],{},async({page,button,click,save})=>{
   const label="Match your copy to the independent mortuary record";
   assert.equal(await button(label).count(),0);
   await click(/Examine · the posted requisition/,false);
   await page.getByRole("heading",{name:"A copy you can now corroborate"}).waitFor();
   await click(label);await click("Confirm: "+label);
   const state=await save();
   assert(state.flags.includes("voss-transfer-proven"));
   assert(!state.flags.includes("voss-signed-testimony"));
   assert.equal(await button(label).count(),0);
  });
  console.log("Late fail-forward: custody still permits protected witness consent; reserved copy can be independently corroborated");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
