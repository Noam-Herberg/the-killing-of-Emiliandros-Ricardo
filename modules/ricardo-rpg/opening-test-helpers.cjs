/* Use the visible disclosure a player uses when a scripted route needs a secondary action. */
async function openFor(page,name,exact=true){
 const target=page.getByRole("button",{name,exact});
 if(await target.isVisible())return target;
 const source=name instanceof RegExp?name.source:null,flags=name instanceof RegExp?name.flags:"";
 for(const key of await page.evaluate(({source,flags,name,exact})=>{
  const matches=source?text=>new RegExp(source,flags).test(text):exact?text=>text===name:text=>text.toLowerCase().includes(name.toLowerCase());
  return [...document.querySelectorAll("details[data-opening-reveal]:not([open])")].filter(el=>
   [...el.querySelectorAll("button")].some(b=>matches(b.textContent.trim()))).map(el=>el.dataset.openingReveal);
 },{source,flags,name:source?null:name,exact})){
  const summary=page.locator('details[data-opening-reveal="'+key+'"] > summary');
  if(await summary.isVisible())await summary.click();
  if(await target.isVisible())break;
 }
 return target;
}
async function clickOpening(page,name,exact=true){return (await openFor(page,name,exact)).click();}
module.exports={openFor,clickOpening};
