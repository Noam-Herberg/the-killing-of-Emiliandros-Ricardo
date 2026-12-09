const {openFor,clickOpening}=require("./opening-test-helpers.cjs");
/* Run against a served repo: node modules/ricardo-rpg/browser-smoke.cjs
   Requires Playwright and Chromium (BROWSER_EXECUTABLE is optional). */
const { chromium } = require(process.env.PW_MODULE || "playwright");
const assert = require("node:assert/strict");
const {voice}=require("./voices.js");
const url = new URL("/modules/ricardo-rpg/index.html", process.env.BASE_URL || "http://127.0.0.1:8317");
const seed=Number(process.env.RICARDO_TEST_SEED??.27);
assert(seed>=0&&seed<1,"RICARDO_TEST_SEED must be at least 0 and below 1");

const profiles={
 scratch:{id:"scratch",name:"Scratch",opening:/One last drink/},
 hammer:{id:"hammer",name:"Hammer",opening:/The Boss is gone/},
 hogan:{id:"hogan-reams",name:"Captain Hogan Reams",opening:/A debt to the dead/},
 mariana:{id:"mariana-0490",name:"Mariana 0490",opening:/An unanswered summons/},
 ehira:{id:"ehira-quihaj",name:"Ehira Quihaj",opening:/An operation gone wrong/},
 cali:{id:"cali-hargrove",name:"Secutor Cali Hargrove",opening:/An unofficial inquiry/}
};

async function winBattle(page,save,{strategy="objective"}={}){
 const get=id=>page.locator('[data-encounter-action="'+id+'"]');
 for(let i=0;i<18;i++){
  const st=await save();
  if(!st.enemy){assert(st.hp>0,"the investigator survived");return;}
  if(st.hp<=4&&await get("med").isVisible()){await get("med").click();continue;}
  if(st.hp<=3&&await get("fate").isVisible()){await get("fate").click();continue;}
  if(strategy==="resistance"){
   if(await get("feature").isVisible()){await get("feature").click();continue;}
   if(!st.enemy.exchange.edge&&st.enemy.hp>3&&i%2===0){await get("guard").click();continue;}
   if(await get("press").isVisible()){await get("press").click();continue;}
   if(await get("assault").isVisible()){await get("assault").click();continue;}
   if(await get("reload").isVisible()){await get("reload").click();continue;}
   await get("forward").click();continue;
  }
  if(await get("feature").isVisible()){await get("feature").click();continue;}
  if(await get("assist").isVisible()){await get("assist").click();continue;}
  if(st.id==="scratch"&&st.enemy.exchange.zone<2&&await get("signature").isVisible()){await get("signature").click();continue;}
  if(await get("forward").isVisible()){await get("forward").click();continue;}
  if(await get("leverage").isVisible()){await get("leverage").click();continue;}
  if(await get("goal").isEnabled()){await get("goal").click();continue;}
  if(await get("signature").isVisible()){await get("signature").click();continue;}
  await get("guard").click();
 }
 assert.fail("encounter took more than eighteen exchanges");
}

async function investigation(browser,width,{ritualMethod="fight",profile=profiles.scratch}={}) {
 const context = await browser.newContext({viewport:{width,height:844}});
 try {
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{
   if(r.status()>=400&&!r.url().endsWith("/favicon.ico"))errors.push(r.status()+" "+r.url());
  });
  page.setDefaultTimeout(5000);
  await page.addInitScript(value=>{Math.random=()=>value;},seed);
  const response=await page.goto(url.href);
  assert.equal(response.status(),200);
  const button=(name,exact=false)=>page.getByRole("button",{name,exact});
  const click=(name,exact=false)=>clickOpening(page,name,exact);
  const scene=page.locator("#scene");
  const desk=page.locator("#evidence");
  const save=()=>page.evaluate(id=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots[id],profile.id);
  const heading=(name)=>scene.getByRole("heading",{name});
  const visible=async(locator)=>locator.waitFor({state:"visible"});
  assert.equal(await button(/Resume saved/).isVisible(),false);
  await click("Start "+profile.name,true);
  await visible(heading(/Prologue/));
  assert.match(await scene.innerText(),profile.opening);
  assert.match(await scene.innerText(),/Your purpose:/);
  await click(/Descend to Saint Drusus/);
  await click("Go to intake office",true);
  await click("Read the medicae report",true);
  await click(/Compare the transfer register/);
  await click("Go to service corridor",true);
  await click("Inspect the maintenance exit",true);
  await click("Escape through the service passage",true);
  assert.equal(await button("The Observatory",true).count(),0);
  assert.doesNotMatch(await page.locator("#game").innerText(),/Open Eye|Halicor|Door Beneath Starlight/);
  await click("Ricardo’s hab unit",true);
  await visible(heading("Ricardo’s hab unit"));
  assert.doesNotMatch(await scene.innerText(),/Someone made sure/);
  await click(/Speak to the stack warden/);
  await click(/the ruined doorway/);
  await click(/maintenance servitor’s record/);
  await click("Blast confined to one unit",true);
  await click("Unaffected supply line",true);
  await click("Test connection",true);
  assert.match(await desk.getByRole("status").innerText(),/Deliberate blast/);
  assert.equal(await button("Blast confined to one unit",true).count(),0);
  assert.equal(await button("Unaffected supply line",true).count(),0);
  const archive=desk.getByText(/Filed evidence/);
  await archive.click();
  assert.equal(await desk.getByText(/Blast confined to one unit · Observation/).isVisible(),true);
  await click(/undelivered post/);
  assert.doesNotMatch(await scene.innerText(),/Halicor|Open Eye/);
  await page.reload();
  await click(/Resume saved/);
  await visible(heading("Ricardo’s hab unit"));
  assert.match(await scene.innerText(),/Someone made sure/);
  await click("Return to hive",true);
  await click("Get the warden out",true);
  await click("Confirm: Get the warden out",true);
  assert.equal(await button("The Observatory",true).isVisible(),true);
  await click("Ricardo's bar",true);
  assert.equal(await button(/sister|Rex threatening|family pict|vox transcript/i).count(),0);
  await click(voice(profile.id,"molly-work"),true);
  await click(/counter's account book/);
  await click(/discarded tally token/);

  if(width===1280){
   await click("Present to Molly",true);
   await click("Serpent-marked tally token",true);
   await click("Present selected evidence",true);
   assert.match(await desk.getByRole("status").innerText(),/all over the district/);
   await click("Combine clues",true);
  }
  await click("Back to scene actions",true);
  assert.equal(await page.getByRole("region",{name:"Scene actions"}).evaluate(el=>el===document.activeElement),true);
  await click("Go to evidence",true);
  assert.equal(await desk.getByRole("heading").evaluate(el=>el===document.activeElement),true);
  const search=desk.getByRole("searchbox");
  await search.fill("serpent");
  assert.equal(await button("Cancelled delivery entries",true).isVisible(),true,"the ledger now makes its shared stamp readable");
  await search.fill("cheap metal");
  assert.equal(await button("Cancelled delivery entries",true).count(),0);
  assert.equal(await button("Serpent-marked tally token",true).isVisible(),true);
  await search.clear();
  const card=button("Cancelled delivery entries",true);
  await card.focus();
  const scroll=await card.evaluate(el=>el.closest(".evidence-grid").scrollTop);
  if(width<450)assert(scroll>0,"narrow evidence list must scroll");
  await page.keyboard.press("Space");
  assert.equal(await card.getAttribute("aria-pressed"),"true");
  assert.equal(await card.evaluate(el=>el===document.activeElement),true);
  assert.equal(await card.evaluate(el=>el.closest(".evidence-grid").scrollTop),scroll);
  await page.keyboard.press("Tab");
  assert.equal(await button("Serpent-marked tally token",true).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press("Space");
  assert.equal(await button("Serpent-marked tally token",true).getAttribute("aria-pressed"),"true");
  await click("Test connection",true);
  assert.match(await desk.getByRole("status").innerText(),/New deduction: A dispute over payments/);

  assert.equal(await button("Cancelled delivery entries",true).count(),0,"spent source leaves active desk");
  assert.equal(await button("Serpent-marked tally token",true).count(),profile===profiles.scratch?1:0,"Scratch may still need the tally token");
  const present=button("Present to Molly",true);
  await present.focus();
  await page.keyboard.press("Space");
  assert.equal(await present.evaluate(el=>el===document.activeElement),true);
  await click("A dispute over payments",true);
  await click("Present selected evidence",true);
  assert.match(await desk.getByRole("status").innerText(),/Keep that token off the counter/);
  await visible(button(/worn family pict/));
  await visible(button(/torn vox transcript/));
  await click(/worn family pict/);
  await click(/torn vox transcript/);
  await click("Combine clues",true);
  await click("Family pict",true);
  await click("Threatening vox transcript",true);
  await click("Test connection",true);
  assert.match(await desk.getByRole("status").innerText(),/New deduction: Viper leverage/);
  assert.equal(await button("Family pict",true).count(),0);
  assert.equal(await button("Threatening vox transcript",true).count(),0);
  await click("Present to Molly",true);
  await click("Viper leverage",true);
  await click("Present selected evidence",true);
  assert.match(await scene.innerText(),/The girl in the pict is my sister/);
  assert.equal(await button("Hostage location",true).count(),0,"a travel lead is not something to present to its author");
  await click("Combine clues",true);
  assert.equal(await button("Hostage location",true).isVisible(),true);

  await page.reload();
  await click(/Resume saved/);
  await visible(heading("Ricardo's bar"));
  assert.equal(await button("Hostage location",true).isVisible(),true);
  await scene.getByText("Earlier in this conversation",{exact:true}).click();
  assert.equal(await scene.getByText(/Keep that token off the counter/).isVisible(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await click("Return to hive",true);
  await click("Open investigation board",true);
  await visible(heading("Investigation board"));
  assert.match(await page.locator("#actions").innerText(),/Insufficient evidence/);
  await click("Official incident bulletin",true);
  await click("Medicae findings",true);
  await click("Test connection",true);
  assert.equal(await button("A shooting before the explosion",true).isVisible(),true);
  await click("Return to hive",true);
  if(ritualMethod==="clues"){
   await click("Ricardo's study",true);
   await click(/coded inventory/);
   await click(/regimental campaign map/);
   await click("Field-coded inventory",true);
   await click("Regimental campaign map",true);
   await click("Test connection",true);
   await click("Open the identified military locker",true);
   const pict=profile===profiles.hogan?"Destroy the recording":"Transmit the recording to the Commissariat";
   await click(pict,true);
   await click("Confirm: "+pict,true);
   await click("Return to hive",true);
   if(!await button("Viper depot",true).isVisible()){
    await click("Precinct archive",true);
    await click(voice(profile.id,"precinct-official"),true);
    await click("Return to hive",true);
   }
   assert.equal(await button("Viper depot",true).isVisible(),true);
  }
  await click(/Viper (holding site|depot)/);
  assert.equal(await button(/Call in an old favour/).count(),0);
  await click(/Watch the shutter/);
  assert.match(await page.locator("#log-preview").innerText(),/side entrance/);
  await page.locator(".transmission-log > summary").click();
  assert.match(await page.locator("#log").innerText(),/side entrance/);
  await page.locator(".transmission-log > summary").click();
  assert.equal(await button(/Call in an old favour/).isVisible(),profile===profiles.scratch);
  if(profile===profiles.scratch&&ritualMethod==="clues"&&seed===.27){
   await click(/Call in an old favour/);
   const {world:{money}}=await save();
   assert.equal(money,20,"Scratch’s favour gets him inside without paying");
  }else await click(/Buy a guard’s cooperation/);
  await visible(heading("Inside the Viper depot"));
  await click("Examine the watch roster",true);
  await click("Listen at the shutters",true);
  await click("Locate the rear holding room",true);
  await click("Address the man with the key",true);
  await click("Ask why Ricardo’s arrangement broke down",true);
  await click("Ask the captive how she wants to leave",true);
  await click(/Distract Rex and reach the shutter/);
  await winBattle(page,save);
  if(await heading("Someone in Ricardo’s booth").isVisible()){
   await click("Order a drink and let Molly deny knowing you",true);
   await click("Confirm: Order a drink and let Molly deny knowing you",true);
  }
  await visible(heading("Ricardo's bar"));
  assert.equal(await button("Sister's testimony",true).count(),0);
  await click("Ask Molly’s sister what she heard",true);
  assert.equal(await button("Sister's testimony",true).isVisible(),true);
  await click("Present to Molly",true);
  await click("Sister's testimony",true);
  await click("Present selected evidence",true);
  assert.match(await scene.innerText(),/I shot Ricardo/);
  await click(/Follow Molly's directions to the obscura cache/);
  assert((await save()).flags.includes("obscura"));
  assert.equal(await button("Sister's testimony",true).count(),0);
  await click("Protect Molly from the Vipers",true);
  assert.match(await page.locator(".decision-notice").innerText(),/stay out of custody/);
  await click("Keep the decision open",true);
  assert.equal(await page.locator(".decision-notice").count(),0);
  assert.equal(await button("Hand Molly over to independent investigators",true).isVisible(),true);
  await click("Protect Molly from the Vipers",true);
  await click("Confirm: Protect Molly from the Vipers",true);
  assert.equal(await button("Hand Molly over to independent investigators",true).count(),0);
  await click("Return to hive",true);
  await click("Open investigation board",true);
  const readTime=async()=>(await save()).world.time;
  const beforeTheory=await readTime();
  await click("The gas explosion",true);
  assert.match(await page.locator("#actions").getByRole("status").innerText(),/doesn’t fit/);
  await click("A shooting before the explosion",true);
  await click("Molly",true);
  await click("Coercion by the Vipers",true);
  assert.equal(await readTime(),beforeTheory);
  assert.match(await scene.innerText(),/3 of 4 conclusions/);
  assert.equal(await button("Contradictory cause of death",true).count(),0);
  assert.equal(await button("Medicae findings",true).isVisible(),true,"source remains for the later detonation audit");
  await click("Return to character selection",true);
  const other=profile===profiles.hammer?profiles.scratch:profiles.hammer;
  await click("Start "+other.name,true);
  assert.match(await scene.innerText(),other.opening);
  await click("Return to character selection",true);
  await click("Resume "+profile.name,true);
  assert.match(await scene.innerText(),/3 of 4 conclusions/);
  if(width===1280)await finishCampaign({profile,page,save,button,click,scene,ritualMethod});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
}

async function finishCampaign({profile,page,save,button,click,scene,ritualMethod}) {
 const combine=async(a,b)=>{
  if(await button("Combine clues",true).getAttribute("aria-pressed")==="false")await click("Combine clues",true);
  await click(a,true);await click(b,true);await click("Test connection",true);
 };
 const present=async(mode,clue)=>{
  await click(mode,true);await click(clue,true);await click(mode.startsWith("Analyse")?"Analyse selected evidence":"Present selected evidence",true);
 };
 const hub=()=>click("Return to hive",true);
 const heal=async()=>{
  if(await button(/Visit a chirurgeon/).isVisible())await click(/Visit a chirurgeon/);
 };
 const win=()=>winBattle(page,save,{strategy:ritualMethod==="fight"?"resistance":"objective"});
 await hub();await click("Precinct archive",true);
 if(await button(voice(profile.id,"precinct-official"),true).isVisible())
  await click(voice(profile.id,"precinct-official"),true);
 await present("Present to Duty securitor","Deliberate blast");
 assert.match(await scene.innerText(),/That entry disappeared/);
 await click(/posted requisition/);
 await click(/public freight register/);
 await combine("Mortuary transfer register","Sealed requisition");
 await present("Present to Duty securitor","Transfer discrepancy");
 assert.equal(await button("Examine Renzo's remains",true).count(),0);
 await click("Speak to the man waiting away from the queue",true);
 assert.doesNotMatch(await scene.innerText(),/Dieter Voss/);
 await click("Return to the clerk at the side grille",true);
 assert.match(await scene.innerText(),/I said no such thing/);
 if(profile===profiles.cali)await click(/Demand a signed correction/);
 else await click(/File your own copy/);
 await click(/Ask the observer why the shift roster/);
 assert.match(await scene.innerText(),/Inspector Dieter Voss/);
 await click("Examine Renzo's remains",true);
 await combine("Renzo's tattoo","Freight district index");
 await click("Visit the disused freight bay",true);
 await hub();
 await click("Mechanicus annex",true);
 await click("Ask the data-adept about Ricardo’s consignments",true);
 await click("Examine the servitor’s identification plate",true);
 await click("Ask the adept why the serial was replaced",true);
 await click("Approach the service station",true);
 if((await save()).enemy)await win();
 await click("Request a formal audience using the ledger reference",true);
 await click(voice(profile.id,"halicor-ricardo"),true);
 assert.equal(await button("Confront Halicor",true).count(),0);
 await click("Ask Halicor to review your findings from the hab",true);
 assert.match(await scene.innerText(),/Compare dates yourself/);
 if(ritualMethod==="clues"){
  await click(/return docket on the cogitator/);
  await combine("Xenotech ledger","Mechanicus return docket");
  await present("Present to Magos Halicor","Mismatched consignment");
  assert.match(await scene.innerText(),/This one remembers the hab/);
  assert(!(await save()).flags.includes("labwon"),"the archive must be accessible without combat");
 }else{
  await click("Confront Halicor",true);
  await win();
 }
 await click(/servitor (command archive|’s backup spool)|backup spool/);
 await combine("Medicae findings","Servitor command trace");
 await present("Analyse evidence","Independent detonation");
 await click("Seal the Vault",true);
 if(profile===profiles.mariana){
  await click("Put the ledger under Mechanicus seal",true);
  await click("Confirm: Put the ledger under Mechanicus seal",true);
 }
 await hub();
 if(profile===profiles.cali){
  await click("Transmit the ledger to independent investigators",true);
  await click("Confirm: Transmit the ledger to independent investigators",true);
 }
 await heal();
 await click("The Observatory",true);
 assert.doesNotMatch(await scene.innerText(),/Open Eye/);
 await click("Ask who arranged Ricardo’s invitation",true);
 await click("Approach the man with the silver eye",true);
 await click("Request an audience with the patron’s secretary",true);
 await click(voice(profile.id,"sana-deal"),true);
 await click(/reception programme/);
 await combine("Eye-shaped signet","Observatory programme");
 await present("Present to Sana Vey","Identified eye emblem");
 assert.match(await scene.innerText(),/Our inner circle calls itself the Open Eye/);
 await click(/damaged dataslate/);
 await click(/antiquities catalogue/);
 await combine("Damaged dataslate fragment","Antiquities catalogue");
 await click("Search the hidden repository",true);
 await hub();
 await click("Door Beneath Starlight",true);
 if(ritualMethod==="clues"){
  assert.equal(await button(/Isolate the loose station/).count(),0);
  await click(/diagram in the tome’s margin/);
  await click(/outer ring from the gallery/);
  await combine("Tome’s marginal diagram","Broken station in the circle");
  await click(profile===profiles.ehira?/Turn the chant against the circle/:/Isolate the loose station/);
  if((await save()).enemy){
   assert((await save()).enemy.max<=12,"failed alternative still weakens the guard");
   await win();
  }else assert.match(await scene.innerText(),/circle is broken/);
 }else{
  await click("Disrupt the ritual",true);
  await win();
 }
 await hub();
 await click("Open investigation board",true);
 await click("Magos Halicor",true);
 assert.match(await scene.innerText(),/4 of 4 conclusions/);
 await hub();
 await click("Review case outcome",true);
 assert.match(await scene.innerText(),/The affair resolved/);
 assert.match(await scene.innerText(),/Personal objective: achieved/);
 console.log(profile.name+" resolved all four conclusions and completed their personal objective; ritual path: "+ritualMethod);
}

async function openingsAndMigration(browser) {
 const choices=[
  ["Hogan","A debt to the dead","Go to intake office",/Invoke your regimental rank/],
  ["Hammer","The Boss is gone","Go to service corridor",/Brace the security door/],
  ["Mariana","An unanswered summons","Go to viewing chamber",/Use your auspex/],
  ["Scratch","One last drink","Go to service corridor",/Pick the service lock/],
  ["Ehira","An operation gone wrong","Go to viewing chamber",/Sense the psychic residue/],
  ["Cali","An unofficial inquiry","Go to intake office",/Compare the authorisation/]
 ];
 const context=await browser.newContext({viewport:{width:390,height:844}});
 try{
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  await page.addInitScript(()=>{
   if(!localStorage.getItem("ricardo-solo-v1"))
    localStorage.setItem("ricardo-solo-v1",JSON.stringify({
     version:1,id:"scratch",loc:"hub",hp:10,fate:1,med:1,turn:14,pressure:2,
     flags:["prologue-read","attacked","body","molly-work"],clues:["A legacy clue"],log:[]
    }));
  });
  await page.goto(url.href);
  const button=(name,exact=false)=>page.getByRole("button",{name,exact});
  const scene=page.locator("#scene");
  await button(/Resume saved investigation · Scratch/).click();
  assert.match(await scene.innerText(),/The hive/);
  await button("Return to character selection",true).click();
  for(const [name,title,room,action] of choices){
   let dialog;
   if(name==="Scratch"){
    dialog=page.waitForEvent("dialog").then(async d=>{
     assert.match(d.message(),/replace only this investigator’s save/);
     await d.accept();
    });
   }
   await button(new RegExp("^Start .*"+name,"i")).click();
   if(dialog)await dialog;
   assert.match(await scene.innerText(),new RegExp(title));
   await button(/Descend to Saint Drusus/).click();
   assert.equal(await button(/Investigate the disturbance/).count(),0);
   await clickOpening(page,room);
   assert.equal(await button(action).isVisible(),true);
   if(name==="Hogan"){
    await clickOpening(page,"Go to service corridor");
    await clickOpening(page,"Inspect the maintenance exit");
    await clickOpening(page,"Escape through the service passage");
    await clickOpening(page,"Ricardo's study");
    await button(/coded inventory/).click();
    await button(/Reconstruct the 442nd’s old field grid/).click();
    await button("Field-coded inventory",true).click();
    await button("Hogan’s remembered field grid",true).click();
    await button("Test connection",true).click();
    assert.equal(await button("Open the identified military locker",true).isVisible(),true);
   }
   await button("Return to character selection",true).click();
  }
  const sizes=await page.evaluate(()=>({
   migrated:Object.keys(JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots).length,
   original:JSON.parse(localStorage.getItem("ricardo-solo-v1")).turn
  }));
  assert.deepEqual(sizes,{migrated:6,original:14});
  await page.getByText("Move saves to another device",{exact:true}).click();
  const [download]=await Promise.all([
   page.waitForEvent("download"),
   button("Download save backup",true).click()
  ]);
  const backup=await download.path();
  const second=await browser.newContext();
  try{
   const other=await second.newPage();
   await other.goto(url.href);
   await other.getByRole("button",{name:"Start Scratch",exact:true}).click();
   await other.getByRole("button",{name:/Descend to Saint Drusus/}).click();
   await other.getByRole("button",{name:"Return to character selection",exact:true}).click();
   await other.getByText("Move saves to another device",{exact:true}).click();
   const file=other.locator("#backup-file");
   await file.setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from("{bad")});
   await other.locator("#backup-status").getByText(/doesn’t contain/).waitFor({state:"visible"});
   await file.setInputFiles(backup);
   const status=other.locator("#backup-status");
   await status.getByText(/Restored 5 saves.*Kept the existing saves for Scratch/).waitFor({state:"visible"});
   let run=await other.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   assert.equal(run.entry,"reception","the overlapping local save must be kept");
   other.once("dialog",d=>d.accept());
   await other.getByRole("button",{name:"Replace matching local saves",exact:true}).click();
   await status.getByText(/Replaced 1 save/).waitFor({state:"visible"});
   run=await other.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.scratch);
   assert.equal(run.entry,"service","explicit replacement uses the backup");
  }finally{await second.close();}
  console.log("Six openings, independent slots, v1 migration and backup round-trip passed");
 }finally{await context.close();}
}
async function openingBattleKeyboard(browser) {
 const context=await browser.newContext({viewport:{width:390,height:844}});
 try{
  const page=await context.newPage();
  await page.addInitScript(value=>{Math.random=()=>value;},seed);
  await page.goto(url.href);
  const button=(name,exact=false)=>page.getByRole("button",{name,exact});
  await button(/Start .*Hammer/).click();
  await button(/Descend to Saint Drusus/).click();
  await button(/Offer condolences/).click();
  await button(/Investigate the disturbance/).click();
  const state=page.getByRole("region",{name:"Encounter state"});
  assert.match(await state.innerText(),/Get the attendant clear/);
  assert.match(await state.innerText(),/Next move/);
  assert.doesNotMatch(await page.locator("#game").innerText(),/Open Eye/);
  const guard=button("Hold your ground and read the room",true);
  await guard.focus();await page.keyboard.press("Space");
  assert.match(await state.innerText(),/Edge · 1\/2/);
  await page.reload();
  await button(/Resume saved investigation.*Hammer/).click();
  assert.match(await state.innerText(),/Edge · 1\/2/);
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ricardo-solo-v2")).slots.hammer);
  await winBattle(page,save);
  assert.equal(await state.count(),0);
  assert.match(await page.locator("#scene").innerText(),/The hive/);
  assert((await save()).flags.includes("encounter-mortuary-objective"));
  console.log("Opening encounter, keyboard action, mid-fight resume and rescue passed");
 }finally{await context.close();}
}

(async()=>{
 const opts=process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{};
 const browser=await chromium.launch(opts);
 try{
  await openingsAndMigration(browser);
  await openingBattleKeyboard(browser);
  for(const width of [390,1280]){
   await investigation(browser,width);
   console.log("Scratch evidence, keyboard, rescue, resume and board passed at "+width+"px");
  }
  await investigation(browser,1280,{ritualMethod:"clues"});
  if(process.env.RICARDO_ALL_CHARACTERS==="1"){
   for(const profile of Object.values(profiles)){
    if(profile!==profiles.scratch)await investigation(browser,1280,{profile,ritualMethod:"clues"});
   }
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
