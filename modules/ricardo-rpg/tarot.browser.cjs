const {clickOpening}=require("./opening-test-helpers.cjs");
/* A saved case at the early hub. Run against a served checkout. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}});
   page.setDefaultTimeout(6000);
   const errors=[],arts=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("request",r=>{if(/precinct-intake.*webp/.test(r.url()))arts.push(r.url());});
   page.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.status()+" "+r.url());});
   const flags=["attacked","body","records","molly-work"];
   await page.addInitScript(flags=>{
    if(!localStorage.getItem("ricardo-solo-v2"))localStorage.setItem("ricardo-solo-v2",JSON.stringify({
     version:2,activeId:"scratch",slots:{scratch:{id:"scratch",version:1,loc:"hub",flags,clues:[],deductions:[],log:[],hp:11,med:2,fate:1,pressure:2,turn:8,
      world:{version:1,seed:12,time:7,money:0,party:[]}}}
    }));
   },flags);
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   const button=name=>page.getByRole("button",{name,exact:typeof name==="string"});
   const click=name=>clickOpening(page,name,typeof name==="string");
   const scene=page.locator("#scene");
   await page.goto(url.href);
   await click(/Resume saved/);
   const initial=await save();
   assert.deepEqual(arts,[]);
   await click("Consult the Emperor’s Tarot");
   await scene.getByText(/3 of 3 readings left/).waitFor();
   assert.doesNotMatch(await page.locator("#game").innerText(),/Open Eye|Halicor|Mortis Abomina|Door Beneath Starlight/);
   const question="Ask about: Renzo’s transfer";
   await click(question);
   await click("Keep the decision open");
   assert.equal((await save()).flags.filter(f=>f.startsWith("tarot-reading-")).length,0);
   await click(question);
   await click("Confirm: "+question);
   await scene.getByText(/Every transfer makes an imprint/).waitFor();
   await scene.getByText(/2 of 3 readings left/).waitFor();
   assert.equal(await button(question).count(),0);
   await page.reload();
   await click(/Resume saved/);
   await scene.getByText(/Every transfer makes an imprint/).waitFor();
   for(const label of ["Ask about: The official cause of death","Ask about: Ricardo’s hab unit"]){
    await click(label);await click("Confirm: "+label);
   }
   await scene.getByText(/0 of 3 readings left/).waitFor();
   assert.equal(await button(/^Ask about:/).count(),0);
   await scene.getByText("Earlier readings (2)",{exact:true}).click();
   await scene.getByText(/Every transfer makes an imprint/).waitFor();
   const final=await save();
   assert.equal(final.turn,initial.turn);assert.equal(final.world.time,initial.world.time);assert.equal(final.pressure,initial.pressure);assert.equal(final.world.money,initial.world.money);
   assert.deepEqual(final.flags.filter(f=>!f.startsWith("tarot-reading-")),initial.flags);
   assert.deepEqual(final.clues,initial.clues);
   await click("Return to hive");
   assert.deepEqual(arts,[]);
   await click("Precinct archive");
   await page.waitForFunction(()=>document.querySelector(".location-precinct")?.naturalWidth>0);
   assert(arts.some(u=>u.includes(width===390?"precinct-intake-small.webp":"precinct-intake.webp")));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log(width+"px: three optional readings, cancel, free history, resumed shrine, spoiler gating and on-demand precinct artwork passed");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
