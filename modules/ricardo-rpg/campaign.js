/* Data-driven dialogue, deduction and location content for the solo campaign. */
const campaignLocations=[
 ["bar","Ricardo's bar",22,40,"Molly and the Vipers"],
 ["precinct","Precinct archive",74,24,"Renzo's missing remains"],
 ["study","Ricardo's study",45,30,"Military records"],
 ["cult","Open Eye gathering",78,57,"The cult's dataslate"],
 ["den","Viper den",15,77,"Hostage rescue","viperlead"],
 ["lab","Halicor's laboratory",53,75,"Forbidden technology","xeno"],
 ["ritual","Door Beneath Starlight",86,86,"The ritual","tome"]
];
const interviews={
 bar:{speaker:"Molly",intro:"If you're here to mourn, buy a drink. If you're here to ask questions, leave.",topics:[
 {id:"molly-work",q:"How long did you work for Ricardo?",a:"Years. Long enough to know that his generosity always came with a price."},
 {id:"molly-obscura",q:"Why did he stop selling obscura?",a:"He thought he had found something more profitable. The Vipers didn't see it that way.",evidence:"Ricardo ended his obscura operation, angering the Vipers."},
 {id:"molly-sister",q:"Who are you afraid of?",a:"Rex. They have my sister. If I say anything, she'll disappear.",requires:"molly-obscura",evidence:"Molly fears Rex Varn and her sister is being held.",unlock:"viperlead"},
 {id:"molly-hammer",q:"Hammer: Boss trusted you. Tell me what happened.",a:"Oh, Hammer. You really didn't know what he was like, did you?",character:"hammer"},
 {id:"molly-scratch",q:"Scratch: We both know what the Vipers do to people.",a:"Then you'll understand why I can't just walk away.",character:"scratch"}
 ]},
 cult:{speaker:"Sana Vey",intro:"The Captain was a man of remarkably broad interests. A tragedy that his curiosity ended so abruptly.",topics:[
 {id:"sana-deal",q:"What business did you have with Ricardo?",a:"A private acquisition. He became reluctant to fulfil our arrangement.",evidence:"The Open Eye had a transaction Ricardo refused to complete."},
 {id:"sana-door",q:"What is the Door Beneath Starlight?",a:"A metaphor, naturally. Some doors are best left closed.",requires:"sana-deal",evidence:"Sana recognises the phrase Door Beneath Starlight."},
 {id:"sana-ehira",q:"Ehira: Our arrangement was supposed to remain private.",a:"And yet here you are. Perhaps we should both be more careful.",character:"ehira-quihaj",evidence:"Sana recognises Ehira's involvement in the transaction."}
 ]},
 precinct:{speaker:"Duty securitor",intro:"Records are sealed. If you have a complaint, file it with the division.",topics:[
 {id:"precinct-transfer",q:"Who authorised the transfer of Renzo's body?",a:"The order came down from above. I didn't ask for names.",evidence:"An exceptional order transferred Renzo before the inquiry."},
 {id:"precinct-cali",q:"Cali: I recognise the procedure. Show me the reassignment order.",a:"Hargrove? You're off the case. But... look at the order yourself.",character:"cali-hargrove",evidence:"The reassignment order resembles the interference in Koenig's case."}
 ]}
};
const deductions=[
 {id:"death",question:"What actually killed Ricardo?",answers:["The gas explosion","A shooting before the explosion","A ritual sacrifice"],correct:1,needs:["body","confession"]},
 {id:"killer",question:"Who killed Ricardo and Renzo?",answers:["Molly","Magos Halicor","Sana Vey"],correct:0,needs:["confession","viperlead"]},
 {id:"motive",question:"Why was the killer acting?",answers:["To seize the Tesseract Vault","On behalf of the cult","Coercion by the Vipers"],correct:2,needs:["confession","rescued"]},
 {id:"blast",question:"Who arranged the subsequent explosion?",answers:["Rex Varn","Magos Halicor","The Hand"],correct:1,needs:["blast","xeno"]}
];
