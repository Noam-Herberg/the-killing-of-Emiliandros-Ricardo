/* Cold Chromium load: all six cards, opening, sidebar, and an NPC scene. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  for(const [width,dpr] of [[390,2],[1280,1]]){
   const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:dpr});
   const p=await context.newPage(),errs=[];
   p.on("pageerror",err=>errs.push(String(err)));
   await p.goto(url.href);
   await p.waitForFunction(()=>document.querySelectorAll("#roster img").length===6&&[...document.querySelectorAll("#roster img")].every(i=>i.complete&&i.naturalWidth>0));
   const data=await p.evaluate(()=>{
    const pics=[...document.querySelectorAll("#roster img")];
    const urls=pics.map(i=>i.currentSrc);
    return {urls,plain:pics.map(i=>i.getAttribute("src")),
     sizes:pics.map(i=>Math.round(i.getBoundingClientRect().width)),
     bytes:performance.getEntriesByType("resource").filter(x=>urls.includes(x.name)).reduce((n,x)=>n+x.encodedBodySize,0),
     pngRequests:performance.getEntriesByType("resource").filter(x=>x.initiatorType==="img"&&x.name.endsWith(".png")).length};
   });
   assert(data.urls.every(x=>x.endsWith(".webp"))&&data.plain.every(x=>x.endsWith(".png")));
   assert.equal(await p.evaluate(()=>performance.getEntriesByType("resource").filter(r=>/mortuary-aisle|ricardo-bar|observatory-reception|underhive-market/.test(r.name)).length),0,"no room illustrations fetched for the roster");
   assert.equal(data.pngRequests,0,"no PNG fallback is requested by modern Chromium");
   assert(data.bytes<2_500_000&&data.bytes>0,"roster stays within a 2.5 MB cold-load budget");
   assert(data.sizes.every((w,i)=>Number(data.urls[i].match(/-(\d+)\.webp$/)[1])>=w*dpr),"renders are at least display pixel width");
   await p.getByRole("button",{name:"Start Scratch",exact:true}).click();
   await p.waitForFunction(()=>document.querySelector("#scene .hero")?.currentSrc?.endsWith(".webp"));
   await p.getByRole("button",{name:/Descend to Saint Drusus/}).click();
   await p.waitForFunction(()=>document.querySelector("#scene .location-mortuary")?.naturalWidth>0);
   await p.getByRole("button",{name:"Go to service corridor",exact:true}).click();
   await p.getByRole("button",{name:"Inspect the maintenance exit",exact:true}).click();
   await p.getByRole("button",{name:"Escape through the service passage",exact:true}).click();
   await p.getByRole("button",{name:"Ricardo's bar",exact:true}).click();
   await p.waitForFunction(()=>document.querySelector("#scene .location-bar")?.naturalWidth>0);
   assert.deepEqual(errs,[]);
   console.log(width+"px @"+dpr+"x: roster "+data.bytes+" art bytes; opening and district art use responsive images");
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
