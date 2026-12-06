/* Opening chapter. New dialogue and room details are adaptation material, not changes to the GM canon. */
function mortuaryChapter(){
 const rooms={reception:["Reception","A queue of mourners has thinned to a handful. The attendant keeps checking the security shutters."],chamber:["Viewing chamber","Candles burn beneath a faded regimental standard. Ricardo's shroud conceals the worst of the damage."],records:["Intake office","A paper register and a battered cogitator disagree about the arrival of the dead."],service:["Service corridor","A humming ventilation grille overlooks a narrow maintenance passage. Footsteps echo beyond the door."]};
 const [title,body]=rooms[s.entry];scene("Saint Drusus · "+title,body);
 const art=document.createElement("img");art.className="hero";art.src="mortuary.svg";art.alt="Illustrated schematic of the gothic mortuary";$("scene").prepend(art);
 const quote=document.createElement("p");quote.className="dialogue";quote.textContent=s.entryQuote||"Attendant: Please keep your voices down. The Captain has had quite enough visitors."; $("scene").append(quote);
 function say(t){s.entryQuote=t;note(t)}
 function once(k,label,fn){if(!has(k))act(label,()=>{flag(k);fn()})}
 if(s.entry==="reception"){
 once("entry-comfort","Offer condolences and ask about the viewing",()=>{s.trust++;say("Attendant: I was told he died in a fire. But the medicae told me not to discuss the injuries.")});
 once("entry-threat","Demand to know who has been here",()=>{s.trust--;say("Attendant: I have orders. I suggest you speak to the precinct.")});
 once("entry-visitors","Ask about unusual visitors",()=>{say("Attendant: Two well-dressed strangers asked about personal effects, not the deceased.");clue("visitors","Unidentified visitors sought Ricardo's belongings before the viewing.")});
 }
 if(s.entry==="chamber"){
 if(!has("body"))act("Inspect the wounds · Per",()=>{if(test("Per",25)||s.trust>0){clue("body","A projectile wound predates the fire.");say("The wound is inconsistent with death by gas explosion.")}else{flag("body-doubt");s.pressure++;say("The burns obscure the injury. A medicae report may settle it.")}});
 if(s.id==="mariana-0490")once("entry-mariana","Use your auspex to analyse the injuries",()=>{clue("body","Auspex confirms a projectile wound predating the fire.");say("Your instrument registers metallic residue beneath the burns.")});
 if(s.id==="ehira-quihaj")once("entry-ehira","Sense the psychic residue · WP",()=>{if(test("WP",25))clue("warp-impression","A disturbing impression surrounds the visitors, not the corpse.");say("The dead man offers no clear answer. Something about the gathering feels wrong.")});
 }
 if(s.entry==="records"){
 if(!has("records"))act("Compare the transfer register · Int",()=>{if(!test("Int",25))s.pressure++;clue("records","Renzo's remains were transferred to securitor custody before the inquiry.");say("The transfer was authorised before the ordinary intake process.")});
 if(!has("body"))act("Read the medicae report",()=>{clue("body","The report records a projectile injury prior to thermal damage.");say("The official cause of death contradicts the medical report.")});
 if(s.id==="cali-hargrove")once("entry-cali","Compare the authorisation with Koenig's case",()=>{clue("koenig-link","The transfer bears a familiar irregular authorisation pattern.");say("You have seen this kind of interference before.")});
 if(s.id==="hogan-reams")once("entry-hogan","Invoke your regimental rank",()=>{s.trust++;clue("records","The attendant hands over Renzo's transfer record.");say("Attendant: Of course, Captain. But please do not tell anyone I showed you.")});
 }
 if(s.entry==="service"){
 once("entry-exit","Inspect the maintenance exit",()=>{say("There is a way out behind the service doors.");flag("escape-route")});
 if(s.id==="scratch")once("entry-scratch","Pick the service lock quietly",()=>{flag("escape-route");flag("entry-advantage");say("The lock opens. You can get behind anyone entering the main corridor.")});
 if(s.id==="hammer")once("entry-hammer","Brace the security door",()=>{flag("entry-advantage");say("The heavy door will slow down anyone coming through.")});
 }
 for(const [id,[name]] of Object.entries(rooms))if(id!==s.entry)act("Go to "+name.toLowerCase(),()=>{s.entry=id;s.entryQuote=null});
 if(!has("attacked")){
 act("Investigate the disturbance at the entrance",()=>{fight("Open Eye Cultist","assets/NPCs/Cultist.png",8,"hub","attacked");if(has("entry-advantage"))s.enemy.px=1});
 if(has("escape-route"))act("Escape through the service passage",()=>{clue("attacked","An Open Eye signet was dropped by the intruders during your escape.");flag("mortuary-escaped");go("hub")});
 }else act("Return to the hive",()=>go("hub"));
}
