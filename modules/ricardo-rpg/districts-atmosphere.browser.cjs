/* Browser check for the district pass from an older, early hub save. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}});
   const errors=[],loaded=[];
   page.setDefaultTimeout(6000);
   page.on("pageerror",e=>errors.push(e.message));
   page.on("request",r=>{if(/art\/(ricardo-bar|observatory-reception).*webp/.test(r.url()))loaded.push(r.url());});
   page.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.url()+" "+r.status());});
   await page.addInitScript(()=>{
    if(localStorage.getItem("ricardo-solo-v2"))return;
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{
     id:"scratch",version:1,loc:"hub",flags:["attacked","hab-invite","observatory-known","viperlead"],clues:[],deductions:[],log:[],hp:11,med:2,fate:1,pressure:2,turn:8,
     world:{version:1,seed:12,time:7,party:[]}
    }}}));
   });
   const click=name=>page.getByRole("button",{name,exact:typeof name==="string"}).click();
   const scene=page.locator("#scene");
   const suffix=width===390?"-small.webp":".webp";
   const hasArt=stem=>loaded.some(u=>u.includes(stem+suffix));
   await page.goto(url.href);
   await click(/Resume saved/);
   assert.deepEqual(loaded,[]);
   await click("Ricardo's bar");
   await page.waitForFunction(()=>document.querySelector(".location-bar")?.naturalWidth>0);
   assert(hasArt("ricardo-bar"));
   assert(!hasArt("observatory-reception"));
   assert.match(await scene.innerText(),/RESERVED/);
   await click("Return to hive");
   await click("The Observatory");
   await page.waitForFunction(()=>document.querySelector(".location-cult")?.naturalWidth>0);
   assert(hasArt("observatory-reception"));
   assert.doesNotMatch(await scene.innerText(),/Open Eye|Halicor|Door Beneath Starlight/);
   await click("Return to hive");
   await click("Consult the Emperor’s Tarot");
   const signet="Ask about: The eye-shaped signet";
   await click(signet);await click("Confirm: "+signet);
   await scene.getByText(/papers you already hold/).waitFor();
   const sister="Ask about: Molly’s missing sister";
   await click(sister);await click("Confirm: "+sister);
   await scene.getByText(/Watch the depot/).waitFor();
   await scene.getByText(/1 of 3 readings left/).waitFor();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log(width+"px: district art loads on arrival only; early Observatory and saved Tarot are spoiler-safe");
   await page.close();
  }
  for(const [loc,stem,flags] of [
   ["mortuary","mortuary-aisle",["prologue-read"]],
   ["study","ricardo-study",[]],
   ["works","manufactorum-canteen",["molly-work"]],
   ["market","underhive-market",["bar-obscura"]],
   ["den","viper-depot",["viperlead"]],
   ["lab","mechanicus-annex",["xeno"]],
   ["ritual","ritual-gallery",["tome"]]
  ]){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   page.setDefaultTimeout(5000);
   const requests=[],errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("request",r=>{if(r.resourceType()==="image")requests.push(r.url());});
   page.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.url()+" "+r.status());});
   await page.addInitScript(({loc,flags})=>{
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{
     id:"scratch",version:1,loc,flags,clues:[],deductions:[],log:[],hp:11,med:2,fate:1,turn:8,
     world:{version:1,seed:12,time:7,party:[]}
    }}}));
   },{loc,flags});
   await page.goto(url.href);
   assert(!requests.some(u=>u.includes(stem)),"room art is not downloaded on selection");
   await page.getByRole("button",{name:/Resume saved/}).click();
   const art=page.locator(".location-"+loc);
   await page.waitForFunction(id=>document.querySelector(".location-"+id)?.naturalWidth>0,loc);
   assert((await art.evaluate(el=>el.currentSrc)).endsWith(stem+"-small.webp"));
   assert(await art.getAttribute("alt"));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log(loc+": responsive art visible at 390px");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
