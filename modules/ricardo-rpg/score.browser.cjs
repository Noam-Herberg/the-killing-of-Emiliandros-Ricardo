/* Run against a served repo with Playwright and Chromium. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("/modules/ricardo-rpg/index.html",process.env.BASE_URL||"http://127.0.0.1:8317");

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:844}});
   page.setDefaultTimeout(5000);
   const problems=[], media=[];
   page.on("pageerror",error=>problems.push(error.message));
   page.on("request",request=>{if(request.resourceType()==="media")media.push(request.url());});
   await page.addInitScript(()=>{
    const Original=window.AudioContext;
    window.scoreProbe={contexts:0,starts:0,stops:0};
    window.AudioContext=class extends Original{
     constructor(){
      super();
      window.scoreProbe.contexts++;
      window.scoreProbe.context=this;
     }
     createGain(){
      const node=super.createGain(),analyser=this.createAnalyser();
      analyser.fftSize=512;
      node.connect(analyser);
      window.scoreProbe.read=()=>{
       const pcm=new Float32Array(analyser.fftSize);
       analyser.getFloatTimeDomainData(pcm);
       return pcm.reduce((peak,n)=>Math.max(peak,Math.abs(n)),0);
      };
      return node;
     }
     createBufferSource(){
      const node=super.createBufferSource(),start=node.start.bind(node),stop=node.stop.bind(node);
      node.start=(...args)=>{window.scoreProbe.starts++;start(...args);};
      node.stop=(...args)=>{window.scoreProbe.stops++;stop(...args);};
      return node;
     }
    };
   });
   assert((await page.goto(url.href)).ok());
   const music=page.getByRole("button",{name:"Music",exact:true});
   await music.waitFor();
   assert.equal(await music.getAttribute("aria-pressed"),"false");
   assert.equal(await page.evaluate(()=>window.scoreProbe.contexts),0,"no context is allocated before opt-in");
   if(width===1280)await music.press("Enter");else await music.click();
   await page.waitForFunction(()=>window.scoreProbe.context?.state==="running"&&window.scoreProbe.read?.()>.003);
   assert.equal(await music.getAttribute("aria-pressed"),"true");
   await page.getByRole("button",{name:"Start Scratch",exact:true}).click();
   assert.equal(await music.getAttribute("aria-pressed"),"true");
   assert.equal(await page.evaluate(()=>window.scoreProbe.starts),1,"moving into the game does not restart the score");
   await music.click();
   assert.equal(await music.getAttribute("aria-pressed"),"false");
   await page.waitForFunction(()=>window.scoreProbe.stops===1&&window.scoreProbe.read()===0);
   await music.click();
   await page.waitForFunction(()=>window.scoreProbe.starts===2&&window.scoreProbe.read()>.003);
   assert.equal(await page.evaluate(()=>window.scoreProbe.contexts),1,"the same context is reused");
   await page.reload();
   await music.waitFor();
   assert.equal(await music.getAttribute("aria-pressed"),"false");
   assert.equal(await page.evaluate(()=>window.scoreProbe.contexts),0,"resuming a browser session never autoplays");
   assert.deepEqual(problems,[]);
   assert.deepEqual(media,[]);
   console.log(width+"px: optional score starts, sounds, holds through play, stops and reloads silent with no media requests");
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
