/* Verify approachable evidence orders through the live game interface. */
const assert=require("node:assert/strict");
const {chromium}=require(process.env.PW_MODULE||"playwright");
const {voice}=require("./voices.js");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));

async function play(browser,loc,flags,run){
 const context=await browser.newContext({viewport:{width:390,height:844}});
 try{
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(6500);
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(({loc,flags})=>{
   const key="ricardo-solo-v2",id="scratch";
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:2,activeId:id,slots:{[id]:{
    id,version:1,loc,flags,clues:[],deductions:[],log:[],hp:14,med:1,fate:1,turn:4,world:{version:1,seed:12,time:3}
   }}}));
  },{loc,flags});
  await p.goto(url.href);
  const desk=p.locator("#evidence"), scene=p.locator("#scene");
  const b=(name,exact=typeof name==="string")=>p.getByRole("button",{name,exact}),click=name=>b(name).click();
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
  const combine=async(a,c)=>{
   if(!await b("Test connection").count())await click("Combine clues");
   await click(a);await click(c);await click("Test connection");
  };
  const present=async(who,evidence)=>{
   await click("Present to "+who);await click(evidence);await click("Present selected evidence");
  };
  await click(/Resume saved/);
  await run({p,b,click,desk,scene,save,combine,present});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,args:["--no-sandbox"]});
 try{
  await play(browser,"bar",["attacked","hab-witness","works-chit","works-account"],async({scene,b,click,desk,save,combine,present})=>{
   assert.match(await scene.innerText(),/accounts are stacked under Molly’s hand/);
   const before=await save();
   await present("Molly","Stack warden’s account");
   assert.match(await desk.getByRole("status").innerText(),/Ask me where I was/);
   assert.equal((await save()).world.time,before.world.time);
   await click(voice("scratch","molly-work"));
   assert.match(await scene.innerText(),/lets you leaf through the counter book/);
   assert(!await b(/worn family pict/).count());
   await combine("Manufactorum gate chit","Timekeeper’s account");
   await present("Molly","A dispute over payments");
   assert.match(await desk.getByRole("status").innerText(),/Keep those notes off the counter/);
   assert.match(await scene.innerText(),/Molly lets you behind the counter/);
   assert(!(await save()).flags.includes("bar-token"));
   await click(/torn vox transcript/);await click(/worn family pict/);
   await present("Molly","Family pict");
   assert.match(await desk.getByRole("status").innerText(),/Turn it over/);
   assert(!(await save()).flags.includes("viperlead"));
   await combine("Threatening vox transcript","Family pict");
   await present("Molly","Viper leverage");
   assert((await save()).flags.includes("viperlead"));
  });
  for(const path of ["programme","invitation"]){
   const flags=["attacked","observatory-known",...(path==="invitation"?["hab-invite"]:[])];
   await play(browser,"cult",flags,async({scene,b,click,desk,save,combine,present})=>{
    assert.doesNotMatch(await scene.innerText(),/Open Eye|Inandara/);
    assert(!await b(/the antiquities catalogue/).count());
    if(path==="programme"){
     await click(/reception programme/);
     assert((await save()).flags.includes("cult-program"));
    }
    assert(!(await save()).flags.includes("sana-introduced"));
    await click("Ask who arranged Ricardo’s invitation");
    await click("Approach the man with the silver eye");
    await click("Request an audience with the patron’s secretary");
    await combine("Eye-shaped signet",path==="programme"?"Observatory programme":"Invitation to the Observatory");
    await present("Sana Vey","Identified eye emblem");
    assert.match(await desk.getByRole("status").innerText(),/ask what the Captain came here to buy/);
    assert(!(await save()).flags.includes("cult-access"));
    await click(voice("scratch","sana-deal"));
    await present("Sana Vey","Identified eye emblem");
    assert.match(await desk.getByRole("status").innerText(),/won’t show you the membership list/);
    assert.match(await scene.innerText(),/supervised reading table/);
    await click(/the antiquities catalogue/);
    await present("Sana Vey","Antiquities catalogue");
    assert.match(await desk.getByRole("status").innerText(),/aisle on its own/);
    assert(!await b("Search the hidden repository").count());
    await click(/the damaged dataslate/);
    await combine("Antiquities catalogue","Damaged dataslate fragment");
    await click("Search the hidden repository");
    assert((await save()).flags.includes("tome"));
    assert.equal((await save()).flags.includes("cult-program"),path==="programme");
   });
  }
  console.log("Mobile district inquiry: bar trust cues, recoverable evidence mistakes, and both Observatory identification routes passed.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
