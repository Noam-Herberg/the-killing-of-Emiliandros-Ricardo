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

/* Atmosphere art belongs to its location, not the startup roster. */
const locationArtwork={
 hab:{stem:"hab-landing",alt:"A charred doorway opens beside an intact hab door, with washing hanging over the misty landing."},
 precinct:{stem:"precinct-intake",alt:"Coat-clad petitioners queue before a clerk behind a brass grille."},
 bar:{stem:"ricardo-bar",alt:"An empty leather booth and a worn bar beneath a defaced devotional print."},
 cult:{stem:"observatory-reception",alt:"Distant guests gather beneath a painted night sky in a candlelit observatory."},
 mortuary:{stem:"mortuary-aisle",alt:"Votive lamps flank a shrouded bier in a cold stone chapel."},
 study:{stem:"ricardo-study",alt:"An amber lamp lights campaign maps on a worn desk beneath a faded banner."},
 market:{stem:"underhive-market",alt:"Salvage stalls glow amber beneath towering transit pylons in a teal mist."},
 works:{stem:"manufactorum-canteen",alt:"Workers queue beside steaming ration vats beneath tall factory windows."},
 den:{stem:"viper-depot",height:550,alt:"A white serpent painted on a shutter between stacks of ration tins."},
 lab:{stem:"mechanicus-annex",height:550,alt:"A bronze cog-gate and turquoise terminal in a cold industrial hall."},
 ritual:{stem:"ritual-gallery",alt:"A brass orrery hangs above an empty Gothic gallery and a candlelit ring in the stone floor."}
};
function sceneIllustration(location){
 const art=locationArtwork[location];
 if(!art)return;
 const img=document.createElement("img");
 img.alt=art.alt;
 img.className="location-illustration location-"+location;
 img.width=1100;
 img.height=art.height||733;
 img.decoding="async";
 img.sizes="(max-width: 650px) calc(100vw - 52px), (max-width: 1080px) calc(67vw - 75px), 644px";
 img.srcset="art/"+art.stem+"-small.webp 550w, art/"+art.stem+".webp 1100w";
 img.src="art/"+art.stem+".webp";
 return img;
}
