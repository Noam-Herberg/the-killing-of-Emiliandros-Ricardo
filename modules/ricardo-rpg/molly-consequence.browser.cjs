/* Exercise the return to Molly via actual clue presentation, not a fixture-owned consequence. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const [route,label] of [
   ["cover","Order a drink and let Molly deny knowing you"],
   ["press","Ask the collector to sign for the book in front of Molly"],
   ["follow","Leave Molly out of it and ask Edda about the collection"]
  ]){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   page.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.url());});
   await page.addInitScript(()=>{
    if(localStorage.getItem("ricardo-solo-v2"))return;
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{
     id:"scratch",version:1,loc:"bar",flags:["attacked","molly-work","bar-obscura-link"],clues:[],deductions:[],log:[],hp:11,med:2,fate:1,pressure:2,turn:8,
     world:{version:1,seed:12,time:7,party:[]}
    }}}));
   });
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   const button=name=>page.getByRole("button",{name,exact:typeof name==="string"});
   const click=name=>button(name).click();
   const scene=page.locator("#scene");
   await page.goto(url.href);
   await click(/Resume saved/);
   await click("Present to Molly");await click("A dispute over payments");await click("Present selected evidence");
   assert((await save()).flags.includes("molly-collector-armed"));
   assert(!(await save()).flags.includes("molly-collector-due"));
   assert.equal(await button(label).count(),0);
   await click("Return to hive");await click("Ricardo's bar");
   await scene.getByRole("heading",{name:"Someone in Ricardo’s booth"}).waitFor();
   await page.reload();await click(/Resume saved/);
   await scene.getByRole("heading",{name:"Someone in Ricardo’s booth"}).waitFor();
   await click(label);await click("Keep the decision open");
   assert(!(await save()).flags.includes("molly-collector-"+route));
   await click(label);await click("Confirm: "+label);
   if(route==="follow"){
    await click("Ricardo's bar");
    assert.match(await scene.innerText(),/Find out at the canteen/);
    assert.equal(await button(/worn family pict/).count(),0);
    await click("Return to hive");await click("Manufactorum canteen");
    await click("Ask Edda who paid for the collection");
    assert((await save()).flags.includes("bar-collection-docket"));
    await click("Return to hive");await click("Ricardo's bar");
    assert.match(await scene.innerText(),/Edda’s message/);
   }else{
    assert.match(await scene.innerText(),route==="press"?/I won’t sign anything/:/knew when to be a stranger/);
    assert.equal((await save()).flags.includes("bar-signed-demand"),route==="press");
   }
   await click(/worn family pict/);
   assert((await save()).flags.includes("bar-photo"),"the original investigation still continues");
   await click("Return to hive");await click("Ricardo's bar");
   assert.equal(await button(label).count(),0,"the collector scene does not repeat");
   assert.deepEqual(errors,[]);
   console.log("Molly "+route+": return, reload, real consequence and investigation passed");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
