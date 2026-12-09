/* Player-facing narrative only. The GM timeline remains authoritative. */
const openingBrief=[
 "The cremation order has already been signed. Someone has pencilled an hour between the last ward round and the lighting of the furnace. That is all the time Ricardo’s old associates have been given to see him.",
 "Three nights ago there was an explosion in a mid-hive hab unit. Captain Emiliandros Ricardo, late of the Purinan 442nd, was among the dead. The public bulletin blamed a ruptured gas line. By the next shift the manufactorum sirens were sounding again and the file was closed.",
 "The Captain used to command Guardsmen. Later he kept a bar where a labourer could find a loan and a noble could buy something the priesthood had forbidden. Tonight the same lift will carry former comrades, customers and people who would rather not say how they knew him."
];
const personalOpenings={
 "hogan-reams":["A debt to the dead","You remember Ricardo before the expensive drinks and the civilian clothes, when the two of you were lieutenants of the Purinan 442nd. You remember the men who never made it home. It would be fitting to stand beside his coffin in uniform.","But another memory intrudes: the ash wastes of Khepra Delta, Commissar Henrietta, and a pict recording that Ricardo kept instead of turning over to the Commissariat. If it survived him, your commission and your life may be forfeit. Find out what happened to your old captain, and find that recording before someone else does."],
 hammer:["The Boss is gone","The Boss gave you boots that fit, a proper bed and food that did not taste of metal. He gave you a job you understood. Keep the bad people away from him. You were good at that job. You were not there when he died.","You remember the skinny people with the eye symbols. You remember shouting in the study and the Boss saying there were things even he would not do. You do not know whether they killed him. But you will find out. Nobody gets to take the Boss away and walk off as if nothing happened."],
 "mariana-0490":["An unanswered summons","Your augmetics repeat the notification you have refused to erase. Ricardo requested a private meeting shortly before his death. He had found something, he said, that was not merely illegal but wrong. You never attended.","You have acquired and studied technology forbidden by the Cult Mechanicus, and Ricardo was both your supplier and something far more personal. His records might condemn you to servitorisation. That is the rational reason to attend the viewing. It does not explain why you have replayed his last message so many times."],
 scratch:["One last drink","Your hands have started shaking. You tell yourself it is the cold, although you know exactly what it is. Ricardo used to keep you supplied with obscura. Then he cut you off, told you to get clean, and let Hammer drag you out of the bar after you threatened him.","That was the last time you saw him alive. You would give a fair few thrones to take back what you said, but the dead do not accept apologies. Perhaps his stash still exists. Perhaps somebody owes him a reckoning. Either way, you had better get to the mortuary before the rest of the scavengers."],
 "ehira-quihaj":["An operation gone wrong","You endured the Black Ships, the trials of Terra and sanctioning in the service of the Emperor. Your reward was a posting to the governor's court, where frightened nobles mistake your silence for obedience. You wanted to uncover a conspiracy worthy of the Holy Ordos.","The Mortis Abomina was bait. You arranged its passage through Ricardo and leaked word of it to patrons at the Observatory. You intended to find out whether the rumours of a cult were true, not lose control of a genuine heretical text. Now Ricardo is dead, the tome is missing, and your dreams have become increasingly difficult to dismiss. You must recover it without revealing your involvement."],
 "cali-hargrove":["An unofficial inquiry","Six months ago your partner, Bran Koenig, told you that someone inside the securitors was moving forbidden cargo through the hive. Two days later he was dead. His evidence vanished, and your superiors advised you to forget him.","When Ricardo's hab exploded you saw damage that did not fit an accidental gas leak. Before you could finish examining the scene, the case was reassigned. You recognise the pattern. Your badge is not a warrant to investigate this death any longer, so you are going to Saint Drusus as a private mourner. You need evidence, names, and an explanation for why two investigations ended the same way."]
};
function proseBlock(parent,lines,cls=""){for(const line of lines){const p=document.createElement("p");if(cls)p.className=cls;p.textContent=line;parent.append(p)}}
const firstThought={
 scratch:"You threatened Ricardo the last time you saw him. You’d give a fair few thrones to take it back.",
 hammer:"The Boss kept you fed and gave you a job you understood. You weren’t there when he died.",
 "hogan-reams":"You should be able to stand beside your old captain’s coffin without thinking about what he kept from the Commissariat.",
 "mariana-0490":"Ricardo asked to meet you before he died. Your augmetics are still carrying the message you’ve refused to erase.",
 "ehira-quihaj":"You meant to draw someone out at the Observatory. Instead your intermediary is dead and the bait is missing.",
 "cali-hargrove":"The last time an investigation was taken off you, your partner ended up dead. You recognise the way the paperwork has been made to disappear."
};
function prologue(){
 const c=getChar(),personal=personalOpenings[s.id];
 scene("Prologue · The dead do not rest","Saint Drusus Memorial Hospital · Mid-hive. The public notice blames a gas leak. You have until the furnace is lit to see Ricardo.","assets/Player%20Characters/4fe3f929-f056-469f-8570-948c34a160f2.png",true);
 const h=document.createElement("h3");h.textContent=personal[0];$("scene").append(h);
 proseBlock($("scene"),[firstThought[s.id]]);
 openingLead($("scene"),"Your purpose:",objectives[c.id]+" First, go down to the viewing.");
 const brief=openingDisclosure("opening-dossier","Read your private dossier",$("scene"));
 proseBlock(brief,personal.slice(1));
 const context=openingDisclosure("opening-brief","Read the incident briefing",$("scene"));
 proseBlock(context,openingBrief);
 act("Descend to Saint Drusus Memorial Hospital",()=>{flag("prologue-read");s.entry="reception";note("You pass beneath the hospital’s votive arch and descend to the mortuary.");},false);
}
