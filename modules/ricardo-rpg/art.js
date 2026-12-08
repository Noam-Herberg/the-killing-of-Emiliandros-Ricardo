/* Use an appropriately sized lossless variant; keep the archive PNG as a fallback. */
function artPicture(reference,{kind="portrait",alt="",lazy=false}={}){
 const picture=document.createElement("picture");
 let key=reference;
 try{key=decodeURI(reference);}catch{}
 const info=Object.hasOwn(RicardoArt,key)?RicardoArt[key]:null;
 if(info){
  const source=document.createElement("source");
  source.type="image/webp";
  source.sizes=kind==="roster"?"(max-width: 420px) 45vw, 240px"
   :kind==="hero"?"(max-width: 540px) calc(100vw - 54px), (max-width: 650px) calc(100vw - 68px), 670px"
   :"95px";
  source.srcset=info.variants.map(([url,width])=>"art/"+url+" "+width+"w").join(", ");
  picture.append(source);
 }
 const img=document.createElement("img");
 img.alt=alt;img.decoding="async";
 if(lazy)img.loading="lazy";
 if(kind==="hero")img.fetchPriority="high";
 if(kind!=="roster")img.className=kind;
 picture.append(img);
 img.src=asset+reference;
 return picture;
}
