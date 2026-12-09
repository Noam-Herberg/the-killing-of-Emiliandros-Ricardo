/* Verify both sources leave the underlying freight clue playable. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const signed of [true,false]){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   await page.addInitScript(()=>{
    if(localStorage.getItem("ricardo-solo-v2"))return;
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:"scratch",slots:{scratch:{
     id:"scratch",version:1,loc:"market",flags:["attacked","precinct-access","precinct-official","tattoo","market-intro","freight-index"],clues:[],deductions:[],log:[],hp:11,med:2,fate:1,pressure:2,turn:8,
     world:{version:1,seed:12,time:7,party:[]}
    }}}));
   });
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   const button=name=>page.getByRole("button",{name,exact:typeof name==="string"});
   const click=name=>button(name).click();
   const scene=page.locator("#scene");
   await page.goto(url.href);await click(/Resume saved/);
   assert.equal(await button("Ask Brill to sign the freight copy").count(),0);
   await click(/broker’s freight slips/);
   const label=signed?"Ask Brill to sign the freight copy":"Keep Brill’s name off the freight copy";
   await click(label);await click("Keep the decision open");
   assert(!(await save()).flags.includes("market-source-agreed"));
   await click(label);await click("Confirm: "+label);
   assert.equal(await button("Buy a salvaged medicae kit · 4 thrones").count(),Number(!signed));
   assert.equal(await button("Sell your glow-globes for 7 thrones").count(),Number(!signed));
   assert.match(await scene.innerText(),signed?/stall is shuttered/:/keeps his stall|stays at the stall/);
   await click("Broker’s freight slips");await click("Renzo's tattoo");await click("Test connection");
   await click("Return to hive");await click("Precinct archive");await click("Visit the disused freight bay");
   const review=signed?"Ask the review clerk to check Brill’s signed freight copy":"Compare the anonymous bay code with the freight register";
   await click(review);
   const outcome=await save();
   assert(outcome.flags.includes(signed?"market-chain-verified":"market-route-verified"));
   assert(!outcome.flags.includes("handExposed"));
   await page.reload();await click(/Resume saved/);
   assert.equal(await button(review).count(),0);
   assert.deepEqual(errors,[]);
   console.log("Market "+(signed?"named":"anonymous")+": still reaches the freight bay, with different proof and lasting stall consequences");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
