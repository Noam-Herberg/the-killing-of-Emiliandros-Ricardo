/* From a served repo, run: node modules/ricardo-rpg/hab.browser.cjs */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const scenario of [
   {id:"hammer",label:"Get the warden out",kind:"witness",width:390},
   {id:"hammer",label:"Carry the spool through under seal",kind:"exhibit",width:390},
   {id:"scratch",label:"Use your underhive maps to get both out",kind:"both",width:1280},
   {id:"hammer",party:["scratch","cali-hargrove"],label:"Take the service route with Scratch",kind:"both",width:390}
  ]){
   const {id,party=[],label,kind,width}=scenario;
   const witness=kind!=="exhibit",exhibit=kind!=="witness";
   const page=await browser.newPage({viewport:{width,height:844}});
   page.setDefaultTimeout(6000);
   const errors=[],pictures=[];
   page.on("pageerror",e=>errors.push(String(e)));
   page.on("request",r=>{if(/hab-landing.*webp/.test(r.url()))pictures.push(r.url());});
   page.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.status()+" "+r.url());});
   await page.addInitScript(({id,party})=>{
    if(!localStorage.getItem("ricardo-solo-v2"))localStorage.setItem("ricardo-solo-v2",JSON.stringify({
     version:2,activeId:id,slots:{[id]:{id,version:1,loc:"hub",flags:["attacked","hab-visited","hab-deliberate"],clues:[],deductions:[],log:[],hp:10,med:1,fate:1,turn:8,
      world:{version:1,seed:12,time:7,party}}}
    }));
   },{id,party});
   const save=()=>page.evaluate(id=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots[id],id);
   const button=(name,exact=true)=>page.getByRole("button",{name,exact});
   const click=(name,exact=true)=>button(name,exact).click();
   const scene=page.locator("#scene");
   await page.goto(url.href);
   assert.deepEqual(pictures,[],"hab art stays off the start screen");
   await click(/Resume saved/,false);
   assert.deepEqual(pictures,[],"hab art is not loaded at the concourse");
   await click("Ricardo’s hab unit");
   await page.waitForFunction(()=>document.querySelector(".hab-illustration")?.naturalWidth>0);
   assert(pictures.some(u=>u.includes(width===390?"hab-landing-small.webp":"hab-landing.webp")));
   await click("Return to hive");
   assert.equal(await page.evaluate(()=>document.activeElement.textContent),"The cordon is closing");
   assert.doesNotMatch(await scene.innerText(),/Halicor|Open Eye/);
   if(party.length){
    assert.match(await scene.innerText(),/took off the map/);
    assert.match(await scene.innerText(),/custody seal/);
   }
   if(id==="hammer"&&!party.length)assert.equal(await page.locator("#actions button").count(),2);
   await click(label);
   await click("Keep the decision open");
   assert(!(await save()).flags.includes("hab-cordon-done"));
   await page.reload();await click(/Resume saved/,false);
   await scene.getByRole("heading",{name:"The cordon is closing"}).waitFor();
   await click(label);
   await click("Confirm: "+label);
   assert.equal((await save()).loc,"hub");
   assert.equal(await button("Meet the stack warden by the shuttered shrine").count(),Number(witness));
   if(witness){
    await click("Meet the stack warden by the shuttered shrine");
    assert.match(await scene.innerText(),/kettle tag/);
   }
   await click("Precinct archive");
   assert.equal(await button("Have the clerk register the original spool").count(),Number(exhibit));
   if(exhibit){
    await click("Have the clerk register the original spool");
    assert.match(await scene.innerText(),kind==="exhibit"?/held her through her shift/:/date and seal/);
   }
   await click("Return to hive");
   if(kind==="exhibit"){
    await click("Ricardo’s hab unit");
    await click(/Ask whether anyone left/);
    assert((await save()).flags.includes("hab-witness"),"the alternative alibi clue still exists");
    await click("Return to hive");
    assert.equal((await save()).loc,"hub","the cordon fires only once");
   }
   await click("Review case outcome");
   await page.getByText("Prepare a case filing",{exact:true}).click();
   const testimony=page.getByLabel("Include the stack warden’s statement under seal");
   assert(!await testimony.isVisible(),"unrelated witness is hidden until the blast finding is chosen");
   await page.getByLabel("The explosion").selectOption("deliberate");
   assert.equal(await testimony.isVisible(),witness);
   if(witness)await testimony.check();
   const spool=page.getByLabel("The original maintenance spool, registered under seal");
   assert.equal(await spool.isVisible(),exhibit);
   await (exhibit?spool:page.getByLabel("Physical findings from the hab unit")).check();
   await click("Review filing");await click("File this finding");
   const [report]=(await save()).verdicts;
   assert.deepEqual(report.exhibits,[exhibit?"hab-spool":"hab-deliberate"]);
   assert.deepEqual(report.witnesses,witness?["warden"]:[]);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log(width+"px: "+id+" "+kind+" route, reload, aftermath and filing passed");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
