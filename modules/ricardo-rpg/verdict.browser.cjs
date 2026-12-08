/* From a served checkout: node modules/ricardo-rpg/verdict.browser.cjs */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  const flags=["attacked","body","confession","den-proof","den-sister-request","xeno","voss-transfer-proven","voss-clerk-protected"];
  await page.addInitScript(flags=>{
   if(!localStorage.getItem("ricardo-solo-v2"))localStorage.setItem("ricardo-solo-v2",JSON.stringify({
    version:2,activeId:"scratch",slots:{scratch:{id:"scratch",version:1,loc:"ending",flags,clues:[],deductions:["death","killer","motive"],log:[],hp:14,med:1,fate:1,turn:8,
     world:{version:1,seed:12,time:7,molly:"protected",party:["mariana-0490"]}}}
   }));
  },flags);
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
  const click=(name,exact=true)=>page.getByRole("button",{name,exact}).click({timeout:7000});
  await page.goto(url.href);await click(/Resume saved/,false);
  await page.getByText("Prepare a case filing",{exact:true}).click();
  await page.getByLabel("The shooting").selectOption("coercion");
  await click("Review filing");
  await page.getByText(/Choose supporting exhibits/).waitFor({timeout:5000});
  assert(!await page.getByRole("button",{name:"File this finding"}).isVisible());
  assert.equal((await save()).verdicts,undefined);
  for(const label of ["Medicae record of the projectile wound","Finding supported by Molly’s confession","Corroboration from the depot interview","Include the depot witness’s statement without her name"])
   await page.getByLabel(label).check();
  await click("Review filing");await click("File this finding");
  assert((await save()).verdicts.length===1);
  assert.equal((await save()).world.time,7,"filing does not tick the world clock");
  assert(!(await save()).flags.includes("handExposed"));
  await page.reload();await click(/Resume saved/,false);
  await page.getByRole("heading",{name:"Murder case filed"}).waitFor({timeout:5000});
  const cover=async publication=>{
   await page.getByText("Prepare a supplemental filing",{exact:true}).click();
   await page.getByLabel("The transfer and cover-up").selectOption("office");
   await page.getByLabel("The independently corroborated office transfer").check();
   await page.getByLabel("Include the annex copy without naming its source").check();
   await page.getByLabel("Where the evidence goes").selectOption(publication);
   await click("Review filing");
  };
  await cover("redacted");await click("File this finding");
  let state=await save();
  assert(state.flags.includes("ledger-redacted"));assert(!state.flags.includes("handExposed"));
  assert(state.world.party.includes("mariana-0490"));
  await cover("full");
  await page.getByText(/names that were left out of the earlier copy/).waitFor({timeout:5000});
  await click("File this finding");
  state=await save();
  assert(state.flags.includes("handExposed"));assert(!state.world.party.includes("mariana-0490"));
  assert.equal(state.verdicts.length,3);
  assert.equal(state.world.time,7);
  await page.getByText("Earlier filed findings (2)",{exact:true}).click();
  await page.getByRole("heading",{name:"Murder case filed"}).waitFor({timeout:5000});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  await click("Continue investigating");
  assert.equal((await save()).loc,"hub");
  assert.deepEqual(errors,[]);
  console.log("Verdict: exhibits, sealed murder filing, redacted/full exposure, companion consequence, reload and continued investigation passed");
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
