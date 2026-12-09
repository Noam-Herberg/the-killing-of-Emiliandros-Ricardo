/* The first few minutes, via real clicks and native disclosures. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.url()+" "+r.status());});
   const scene=page.locator("#scene"),summary=key=>page.locator('details[data-opening-reveal="'+key+'"] > summary');
   const button=name=>page.getByRole("button",{name,exact:typeof name==="string"});
   const actions=()=>page.getByRole("region",{name:"Scene actions"}).getByRole("button").allTextContents();
   const click=name=>button(name).click();
   const fit=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
   await page.goto(url.href);
   assert.equal(await page.getByRole("button",{name:/^Start /}).count(),6);
   assert(await fit());
   await click("Start Scratch");
   assert.equal((await actions()).length,1);
   assert(!await page.locator("#sidebar").isVisible());
   assert.doesNotMatch(await scene.innerText(),/until the lighting of the furnace/);
   await summary("opening-dossier").press("Enter");
   assert.match(await scene.innerText(),/Your hands have started shaking/);
   await summary("opening-dossier").press("Enter");
   await click(/Descend to Saint Drusus/);
   assert.deepEqual(await actions(),["Offer condolences and ask about the viewing","Go to intake office","Go to viewing chamber"]);
   const image=page.locator(".location-mortuary");
   assert((await image.boundingBox()).height<(await image.boundingBox()).width*.55);
   const first=await button("Offer condolences and ask about the viewing").boundingBox();
   assert(first.y-first.height<844,"the first action is reached without a full-screen decorative scroll");
   assert(await page.locator("#evidence details:not([open])").isVisible());
   assert.equal(await button(/Go to evidence/).count(),0);
   assert(!await page.locator(".transmission-log").evaluate(el=>el.open));
   await summary("mortuary-reception").press("Enter");
   assert(await button("Ask about unusual visitors").isVisible());
   assert(await button("Go to service corridor").isVisible());
   await click("Go to intake office");
   assert((await actions()).includes("Read the medicae report"));
   await click("Read the medicae report");
   assert(await button("Go to evidence").isVisible());
   await click("Compare the transfer register · Int");
   await click("Go to service corridor");
   await click("Inspect the maintenance exit");
   await click("Escape through the service passage");
   assert.deepEqual(await page.getByRole("navigation",{name:"Starting leads"}).getByRole("button").allTextContents(),["Ricardo’s hab unit","Ricardo's bar"]);
   assert.equal(await button("Ricardo's study").count(),0);
   await summary("hub-locations").click();
   assert(await button("Ricardo's study").isVisible());
   await summary("hub-locations").click();
   assert.equal(await button("Consult the Emperor’s Tarot").count(),0);
   await summary("hub-tools").click();
   assert(await button("Consult the Emperor’s Tarot").isVisible());
   await click("Ricardo’s hab unit");
   await click("Return to hive");
   assert(await page.getByRole("navigation",{name:"Known locations",exact:true}).isVisible());
   assert(await button("Ricardo's study").isVisible());
   await page.reload();await click(/Resume saved/);
   assert(await button("Ricardo's study").isVisible());
   assert(await fit());
   assert.deepEqual(errors,[]);
   console.log(width+"px: personal intro, 3 mortuary choices, collapsed tools, keyboard, early leads and full map verified");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
