/* Mobile Chromium: real entry point, legacy mid-fight save, forecast, retreat and objective. */
const {chromium}=require(process.env.PW_MODULE||"playwright");
const assert=require("node:assert/strict");
const url=new URL("modules/ricardo-rpg/index.html",(process.env.BASE_URL||"http://127.0.0.1:8317").replace(/\/?$/,"/"));
(async()=>{
 const browser=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{});
 try{
  async function start({loc,name,next,reward,max=16,hp=16,flags=[],party=[],wounds=8,aimed=false,legacyX=1}){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   const page=await context.newPage(),errors=[];
   page.on("pageerror",err=>errors.push(String(err)));
   page.setDefaultTimeout(6000);
   await page.addInitScript(input=>{
    if(localStorage.getItem("ricardo-solo-v2"))return;
    const run={id:"scratch",loc:input.loc,version:1,flags:input.flags,clues:[],log:[],deductions:[],hp:input.wounds,med:1,fate:1,turn:8,
     world:{version:1,seed:12,time:7,party:input.party,relations:{}},
     enemy:{name:input.name,hp:input.hp,max:input.max,next:input.next,reward:input.reward,aimed:input.aimed,x:3,y:1,px:input.legacyX,py:1}};
    localStorage.setItem("ricardo-solo-v2",JSON.stringify({version:2,activeId:"scratch",slots:{scratch:run}}));
   },{loc,name,next,reward,hp,max,party,flags,wounds,aimed,legacyX});
   await page.goto(url.href);
   const b=(n,exact=true)=>page.getByRole("button",{name:n,exact}),resume=()=>b(/Resume saved/,false).click();
   await resume();
   const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   const action=id=>page.locator('[data-encounter-action="'+id+'"]');
   return {page,context,errors,b,resume,save,action};
  }
  {
   const {page,context,errors,resume,save,action}=await start({
    loc:"den",name:"Rex Varn",next:"bar",reward:"rescued",hp:7,aimed:true,legacyX:3,
    flags:["attacked","viperlead","den-entered","den-cell-found","den-rex-met","den-captive-route"],party:["hammer"]});
   const region=page.getByRole("region",{name:"Encounter state"});
   assert.match(await region.innerText(),/Enemy resistance · 7\/16/);
   assert.match(await region.innerText(),/Edge · 1\/2/);
   assert.match(await region.innerText(),/Next move/);
   await action("assist").click();
   assert((await save()).enemy.exchange.assist);
   assert.equal((await save()).world.time,7);
   assert.equal((await save()).world.seed,12);
   await page.reload();await resume();
   assert.match(await region.innerText(),/Objective · 2\/5/);
   assert.equal(await action("assist").count(),0);
   assert.match(await page.locator("#encounter-detail-leverage").innerText(),/Response: 2 Wounds/);
   await action("leverage").click();
   assert.equal((await save()).hp,6);
   assert.match(await page.locator("#encounter-detail-goal").innerText(),/Ends the encounter/);
   await action("goal").click();
   const done=await save();
   assert.equal(done.enemy,null);assert.equal(done.loc,"bar");assert.equal(done.world.time,8);
   assert(done.flags.includes("encounter-rex-objective")&&done.flags.includes("rescued"));
   assert(done.flags.includes("den-private-testimony"));assert.deepEqual(errors,[]);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await context.close();
  }
  {
   const {page,context,errors,save,action,b}=await start({loc:"lab",name:"Magos Halicor",next:"lab",reward:"labwon",flags:["attacked","xeno","halicor-ricardo"]});
   assert.equal(await action("goal").isDisabled(),true,"cannot take the archive from the arch");
   assert.equal(await action("assault").count(),0);
   await action("forward").click();
   assert.equal(await action("assault").count(),1);
   assert.match(await page.locator("#encounter-detail-forward").innerText(),/Response: 3 Wounds/);
   assert.match(await page.locator("#encounter-detail-back").innerText(),/Response: 1 Wound/);
   await b("Break off and withdraw").click();
   await b("Keep the decision open").click();
   assert((await save()).enemy);
   await b("Break off and withdraw").click();
   await b("Confirm: Break off and withdraw").click();
   const retreated=await save();
   assert.equal(retreated.loc,"hub");assert.equal(retreated.enemy,null);assert.equal(retreated.hp,8);
   assert(!retreated.flags.includes("labwon"));assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log("Mobile combat: migrated wounds and aim, forecast accuracy, companion, objective victory, retreat");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
