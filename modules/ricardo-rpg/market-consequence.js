/* The market reacts to one deliberate filing choice, not to a time threshold. */
(function(root){
"use strict";
const has=(s,id)=>s.flags.includes(id);
const choices={
 sign:{
  label:"Ask Brill to sign the freight copy",
  question:"Would you put your name to the K–4 entry? They can challenge the signature, but then they’ll have to explain the voucher.",
  detail:"A signed statement can tie the loading at K–4 to a precinct freight account. Brill agrees only if he can close the stall and get his family clear. You’ll lose his trade and any questions you haven’t asked him.",
  flags:["market-attestation-signed","market-brill-withdrawn"],
  reply:"That's my mark beside the weigh-stamp. I carried one of those loads myself. The voucher cleared on a precinct account, not the broker's. Here. I'll sign it plain. If you come back tomorrow, don't ask my neighbours where I've gone."
 },
 protect:{
  label:"Keep Brill’s name off the freight copy",
  question:"Keep your name. I’ll find the public freight register and see what it can prove on its own.",
  detail:"Brill will keep his stall open. An anonymous copy may still help verify where the freight went, but it can’t establish which office paid for the loading.",
  flags:["market-source-protected"],
  reply:"Then use the bay code and leave the handwriting out of it. The register has a map even the precinct can't contradict. It won't say who paid us. That's the part I'm not putting in your hands."
 }
};
const reviewed={
 chain:{
  label:"Ask the review clerk to check Brill’s signed freight copy",
  question:"Brill signed for that load. Can you match his copy to the precinct voucher book?",
  flag:"market-chain-verified",
  reply:"K–4, behind the freight scales. His weigh-stamp matches our voucher. The charge went to a precinct freight account despite the bay being listed as disused. That proves which office paid for that load, not who signed the Ledger or why."
 },
 route:{
  label:"Compare the anonymous bay code with the freight register",
  question:"Check the bay code against the public register. I’m not asking you to rely on the source.",
  flag:"market-route-verified",
  reply:"The public index puts K–4 behind the freight scales. It matches your copy, and it matches the bay in your working notes. I can verify the route, but an address alone doesn’t tell me which office paid to move the freight."
 }
};
function pending(s){
 return s.loc==="market"&&has(s,"market-freight")
  &&!["market-attestation-signed","market-source-protected","handExposed","xenodestroyed","xenosecured"].some(id=>has(s,id));
}
function choose(s,id){
 const choice=Object.hasOwn(choices,id)?choices[id]:null;
 if(!choice||!pending(s))return null;
 s.flags.push(...choice.flags);
 return choice;
}
function review(s){
 if(s.loc!=="precinct"||!has(s,"xeno")||!has(s,"precinct-official")||has(s,"xenodestroyed")
  ||has(s,"market-chain-verified")||has(s,"market-route-verified"))return null;
 if(has(s,"market-attestation-signed"))return "chain";
 if(has(s,"market-source-protected")&&has(s,"freight-index"))return "route";
 return null;
}
function verify(s,id){
 if(!id||review(s)!==id)return null;
 const next=reviewed[id];
 s.flags.push(next.flag);return next;
}
const api={pending,choose,review,verify,choices,reviewed};
if(typeof module==="object"&&module.exports)module.exports=api;else root.RicardoMarketConsequence=api;
})(typeof globalThis!=="undefined"?globalThis:this);

function marketConsequence(loc){
 const market=RicardoMarketConsequence;
 if(loc==="market"){
  if(market.pending(s)){
   proseBlock($("scene"),["The freight slip has two marks: a weigh-stamp and Brill’s loader’s tally. Brill catches you turning it over. ‘A copy with my name on it isn't just a map. Is that what you're after?’"],"hint");
   for(const [id,option] of Object.entries(market.choices))
    decision("market-source-"+id,option.label,option.detail,()=>{
     const selected=market.choose(s,id);
     if(selected)villainTalk("market","market-source-agreed","Brill",selected.question,selected.reply);
    });
  }
  if(has("market-brill-withdrawn"))proseBlock($("scene"),["Brill’s stall is shuttered. A square of clean stone shows where a nameplate used to be. He took it with him."],"hint");
  else if(has("market-source-protected"))proseBlock($("scene"),["Brill stays at the stall. The bay code can still be checked against the precinct’s public freight index."],"hint");
 }
 if(loc==="precinct"){
  const id=market.review(s);
  if(id)act(market.reviewed[id].label,()=>{
   const result=market.verify(s,id);
   if(result)villainTalk("precinct","market-source-review","Review clerk",result.question,result.reply);
  },false);
 }
}
