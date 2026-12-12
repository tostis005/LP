"use client";
import {useEffect,useRef,useState,type SyntheticEvent} from "react";
import {ChevronLeft,ChevronRight,Images,Maximize2,X} from "lucide-react";
import {qualityPhotoUrl,qualityPhotoDimensions} from "@/lib/catalog-photo-quality";
import "./venue-gallery-viewer.css";
export type VenuePhoto={url:string;alt:string};
const photoAlt=(p:VenuePhoto)=>p.alt.split(" · ")[0]||"Foto del establecimiento";
// The gallery must not stretch a small source across a large display.
function limitPhotoSize(event:SyntheticEvent<HTMLImageElement>){
 const image=event.currentTarget;
 if(!image.naturalWidth||!image.naturalHeight)return;
 const density=Math.max(1,window.devicePixelRatio||1);
 image.style.maxWidth=Math.floor(image.naturalWidth/density)+"px";
 image.style.maxHeight=Math.floor(image.naturalHeight/density)+"px";
}
function galleryPhotoUrl(url:string){
 url=qualityPhotoUrl(url);
 // Uploaded business assets may include an old thumbnail width. The gallery uses the original.
 if(!url.includes("/api/assets/business-assets/"))return url;
 try{const parsed=new URL(url,"https://kreyviapp.com");parsed.searchParams.delete("w");parsed.searchParams.delete("fit");return url.startsWith("/")?parsed.pathname+parsed.search:parsed.href}catch{return url}
}
export function VenueGallery({photos:sourcePhotos,illustrative=false,embedded=false}:{photos:VenuePhoto[];illustrative?:boolean;showCaptions?:boolean;embedded?:boolean}){
 const track=useRef<HTMLDivElement>(null),thumbs=useRef<HTMLDivElement>(null),viewer=useRef<HTMLDialogElement>(null),touchStart=useRef<number|null>(null);
 const [index,setIndex]=useState(0),[expanded,setExpanded]=useState<number|null>(null);
 const [failed,setFailed]=useState<Set<string>>(()=>new Set());
 const sourceSignature=JSON.stringify(sourcePhotos.map(p=>p.url));
 useEffect(()=>{setFailed(new Set());},[sourceSignature]);
 const available=sourcePhotos.filter(p=>!failed.has(p.url));
 const crisp=available.filter(p=>{const d=qualityPhotoDimensions(p.url);return d&&Math.min(d.width,d.height)>=480;});
 const photos=crisp.length>=2?available.filter(p=>{const d=qualityPhotoDimensions(p.url);return !d||Math.min(d.width,d.height)>=480;}):available;
 const signature=JSON.stringify(photos.map(p=>p.url));
 function unavailable(url:string){setFailed(old=>old.has(url)?old:new Set([...old,url]));}
 useEffect(()=>{setIndex(0);setExpanded(null);track.current?.scrollTo({left:0,behavior:"auto"});thumbs.current?.scrollTo({left:0,behavior:"auto"});},[signature]);
 useEffect(()=>{const dialog=viewer.current;if(!dialog)return;if(expanded!==null&&!dialog.open)dialog.showModal();else if(expanded===null&&dialog.open)dialog.close();},[expanded]);
 useEffect(()=>{
  const rail=thumbs.current,button=rail?.children[index] as HTMLElement|undefined;
  if(!rail||!button)return;
  const r=rail.getBoundingClientRect(),b=button.getBoundingClientRect();
  if(b.left<r.left||b.right>r.right)rail.scrollTo({left:rail.scrollLeft+b.left-r.left-(r.width-b.width)/2,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 },[index,signature]);
 if(!photos.length)return null;
 const clamp=(i:number)=>Math.max(0,Math.min(photos.length-1,i));
 const selected=clamp(index);
 function go(i:number){const next=clamp(i),el=track.current;const child=el?.children[next] as HTMLElement|undefined;if(el&&child)el.scrollTo({left:el.scrollLeft+child.getBoundingClientRect().left-el.getBoundingClientRect().left,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});setIndex(next);}
 function step(i:number){const next=clamp(i);setExpanded(next);go(next);}
 const active=expanded===null?null:photos[expanded];
 return <section className={"venue-gallery venue-gallery-modern"+(embedded?" is-embedded":"")} aria-label="Galería de imágenes" aria-roledescription="carrusel">
 {!embedded&&<div className="venue-gallery-heading"><h3><Images size={18}/> {illustrative?"Inspiración visual":"Fotos del local"}</h3><span>{photos.length} {photos.length===1?"foto":"fotos"}</span></div>}
 <div className="venue-gallery-frame">
  <div ref={track} className="venue-gallery-track" tabIndex={0} aria-label="Desliza para ver más fotografías" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(selected+(e.key==="ArrowRight"?1:-1));}}} onScroll={()=>{const el=track.current;if(el&&el.clientWidth)setIndex(clamp(Math.round(el.scrollLeft/el.clientWidth)));}}>
   {photos.map((p,i)=><div className="venue-gallery-slide" key={p.url+"-"+i} role="group" aria-label={(i+1)+" de "+photos.length}><button type="button" className="venue-photo-open" aria-label={"Ampliar foto "+(i+1)} tabIndex={i===selected?0:-1} onClick={()=>setExpanded(i)}><img src={galleryPhotoUrl(p.url)} alt={photoAlt(p)} referrerPolicy="no-referrer" loading={i?"lazy":"eager"} decoding="async" onLoad={limitPhotoSize} onError={()=>unavailable(p.url)}/><span className="venue-photo-expand" aria-hidden="true"><Maximize2 size={17}/></span></button></div>)}
  </div>
  <div className="venue-gallery-overlay"><span className="venue-gallery-counter" aria-live="polite"><Images size={14}/>{selected+1} / {photos.length}</span></div>
  {photos.length>1&&<><button type="button" className="venue-gallery-prev" aria-label="Foto anterior" disabled={selected===0} onClick={()=>go(selected-1)}><ChevronLeft size={22}/></button><button type="button" className="venue-gallery-next" aria-label="Siguiente foto" disabled={selected===photos.length-1} onClick={()=>go(selected+1)}><ChevronRight size={22}/></button></>}
 </div>
 {photos.length>1&&<div ref={thumbs} className="venue-gallery-thumbs" aria-label="Seleccionar fotografía">{photos.map((p,i)=><button type="button" key={p.url+i} aria-label={"Ver foto "+(i+1)} aria-current={selected===i} onClick={()=>go(i)}><img src={galleryPhotoUrl(p.url)} alt="" referrerPolicy="no-referrer" loading="lazy" decoding="async" onError={()=>unavailable(p.url)}/></button>)}</div>}
 {illustrative&&<small>Imágenes ilustrativas; no son fotografías verificadas del establecimiento.</small>}
 <dialog ref={viewer} className="venue-photo-viewer" aria-label="Fotografía a tamaño completo" onCancel={e=>{e.preventDefault();setExpanded(null)}} onClose={()=>setExpanded(null)} onKeyDown={e=>{if(expanded===null)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();step(expanded+(e.key==="ArrowRight"?1:-1));}}} onClick={e=>{if(e.target===e.currentTarget)setExpanded(null)}}>
 {active&&expanded!==null&&<><header className="venue-viewer-header"><span><Images size={17}/> {expanded+1} / {photos.length}</span><button type="button" className="venue-viewer-control" aria-label="Cerrar fotografía" autoFocus onClick={()=>setExpanded(null)}><X size={25}/></button></header>
 <div className="venue-viewer-stage" onTouchStart={e=>{touchStart.current=e.touches.length===1?e.touches[0]?.clientX??null:null}} onTouchCancel={()=>{touchStart.current=null}} onTouchEnd={e=>{const start=touchStart.current;touchStart.current=null;if(start===null)return;const delta=(e.changedTouches[0]?.clientX??start)-start;if(Math.abs(delta)>50)step(expanded+(delta<0?1:-1));}}><img key={active.url} src={galleryPhotoUrl(active.url)} alt={photoAlt(active)} referrerPolicy="no-referrer" decoding="async" onLoad={limitPhotoSize} onError={()=>unavailable(active.url)}/></div>
 {photos.length>1&&<><button type="button" className="venue-viewer-control venue-viewer-prev" aria-label="Foto anterior" disabled={expanded===0} onClick={()=>step(expanded-1)}><ChevronLeft size={28}/></button><button type="button" className="venue-viewer-control venue-viewer-next" aria-label="Siguiente foto" disabled={expanded===photos.length-1} onClick={()=>step(expanded+1)}><ChevronRight size={28}/></button></>}</>}
 </dialog>
 </section>;
}
