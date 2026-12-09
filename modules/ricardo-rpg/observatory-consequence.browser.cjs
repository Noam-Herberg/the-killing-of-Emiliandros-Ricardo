/* From a served checkout: node modules/ricardo-rpg/observatory-consequence.browser.cjs */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  for(const path of ["public","private"]){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const page=await context.newPage(), errors=[];
    page.setDefaultTimeout(7000);
    page.on("pageerror",error=>errors.push(String(error)));
    await page.addInitScript(()=>{
     if(!localStorage.getItem("ricardo-solo-v2"))localStorage.setItem("ricardo-solo-v2",JSON.stringify({
      version:2,activeId:"scratch",slots:{scratch:{id:"scratch",version:1,loc:"cult",
       flags:["attacked","cult-access","cult-fragment","cult-index","tome","sana-deal","sana-introduced","inandara-introduced","vey-contradiction","ritual-counterseal"],
       clues:[],deductions:[],log:[],hp:14,med:1,fate:1,turn:6,
       world:{version:1,seed:12,time:3}}}
     }));
    });
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
    const button=(name,exact=true)=>page.getByRole("button",{name,exact});
    const click=(name,exact=true)=>button(name,exact).click();
    const scene=page.locator("#scene");
    const publicChoice="Send the named register to the Ecclesiarchy visitor";
    const privateChoice="Give the register to Orris so he can warn them privately";
    const audit="Collect the visitor’s signed inspection return";
    const escort="Ask Orris to bring the guarantors down the service stair";
    await page.goto(url.href);await click(/Resume saved/,false);
    assert.equal(await button(publicChoice).count(),0);
    await click("Examine the loose sheet tucked in the catalogue");
    await click("Ask Orris what the visitors stood surety for");
    await click(publicChoice);
    await page.locator(".decision-notice").getByText(/names will be on the public docket/).waitFor();
    await click("Keep the decision open");
    assert(!(await save()).flags.includes("obs-petition-filed"));
    const choice=path==="public"?publicChoice:privateChoice;
    await click(choice);await click("Confirm: "+choice);
    assert.equal(await button(publicChoice).count(),0);
    assert.equal(await button(privateChoice).count(),0);
    await page.reload();await click(/Resume saved/,false);
    assert.match(await scene.innerText(),path==="public"?/notice of an Ecclesiarchy inspection/:/The loose sheet is missing/);
    await click("Return to hive");await click("Door Beneath Starlight");
    // The independent vigil remains available whichever petition route was taken.
    assert(await button("Watch from the gallery before anyone sees you").isVisible());
    assert.equal(await button(path==="public"?escort:audit).count(),0);
    await click(path==="public"?audit:escort);
    const flags=(await save()).flags;
    assert(flags.includes(path==="public"?"obs-public-audit":"obs-guarantors-away"));
    assert(!flags.includes("ritualwon"));
    await click("Return to hive");await click("Review case outcome");
    assert.match(await scene.innerText(),path==="public"?/independent copy survives/:/able to leave without their names/);
    assert.deepEqual(errors,[]);
   }finally{await context.close();}
  }
  console.log("Observatory consequences: both choices, confirmation, reload, changed ritual access, and distinct epilogues passed");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
