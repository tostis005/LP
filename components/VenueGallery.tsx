"use client";
import {useEffect,useRef,useState} from "react";
import {ChevronLeft,ChevronRight,Images,Maximize2,X} from "lucide-react";
import "./venue-gallery-viewer.css";
export type VenuePhoto={url:string;alt:string};
export function VenueGallery({photos,illustrative=false,embedded=false}:{photos:VenuePhoto[];illustrative?:boolean;showCaptions?:boolean;embedded?:boolean}){
 const track=useRef<HTMLDivElement>(null),viewer=useRef<HTMLDialogElement>(null),touchStart=useRef<number|null>(null);
 const [index,setIndex]=useState(0),[expanded,setExpanded]=useState<number|null>(null);
 const signature=JSON.stringify(photos.map(p=>p.url));
 useEffect(()=>{setIndex(0);setExpanded(null);track.current?.scrollTo({left:0});},[signature]);
 useEffect(()=>{const dialog=viewer.current;if(!dialog)return;if(expanded!==null&&!dialog.open)dialog.showModal();else if(expanded===null&&dialog.open)dialog.close();},[expanded]);
 if(!photos.length)return null;
 const clamp=(i:number)=>Math.max(0,Math.min(photos.length-1,i));
 function go(i:number){const next=clamp(i),el=track.current;const child=el?.children[next] as HTMLElement|undefined;if(el&&child)el.scrollTo({left:el.scrollLeft+child.getBoundingClientRect().left-el.getBoundingClientRect().left,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});setIndex(next);}
 function step(i:number){const next=clamp(i);setExpanded(next);go(next);}
 const active=expanded===null?null:photos[expanded];
 return <section className={"venue-gallery"+(embedded?" is-embedded":"")} aria-label="Galería de imágenes">
 <div className="venue-gallery-heading">{!embedded&&<h3><Images size={18}/> {illustrative?"Inspiración visual":"Fotos del local"}</h3>}<span>{index+1} / {photos.length}</span></div>
 <div className="venue-gallery-frame"><div ref={track} className="venue-gallery-track" tabIndex={0} onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(index+(e.key==="ArrowRight"?1:-1));}}} onScroll={()=>{const el=track.current;if(el&&el.clientWidth)setIndex(clamp(Math.round(el.scrollLeft/el.clientWidth)));}}>{photos.map((p,i)=><div className="venue-gallery-slide" key={p.url+"-"+i}><button type="button" className="venue-photo-open" aria-label={"Ampliar foto "+(i+1)} onClick={()=>setExpanded(i)}><img src={p.url} alt={p.alt.split(" · ")[0]||"Foto del establecimiento"} referrerPolicy="no-referrer" loading={i?"lazy":"eager"} decoding="async"/><span className="venue-photo-expand" aria-hidden="true"><Maximize2 size={17}/></span></button></div>)}</div>
 {photos.length>1&&<><button type="button" className="venue-gallery-prev" aria-label="Foto anterior" disabled={index===0} onClick={()=>go(index-1)}><ChevronLeft size={20}/></button><button type="button" className="venue-gallery-next" aria-label="Siguiente foto" disabled={index===photos.length-1} onClick={()=>go(index+1)}><ChevronRight size={20}/></button></>}</div>
 {photos.length>1&&<div className="venue-gallery-dots">{photos.map((p,i)=><button type="button" key={p.url+i} aria-label={"Ver foto "+(i+1)} aria-current={index===i} onClick={()=>go(i)}/>)}</div>}
 {illustrative&&<small>Imágenes ilustrativas; no son fotografías verificadas del establecimiento.</small>}
 <dialog ref={viewer} className="venue-photo-viewer" aria-label="Fotografía a tamaño completo" onCancel={e=>{e.preventDefault();setExpanded(null)}} onClose={()=>setExpanded(null)} onKeyDown={e=>{if(expanded===null)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();step(expanded+(e.key==="ArrowRight"?1:-1));}}} onClick={e=>{if(e.target===e.currentTarget)setExpanded(null)}}>
 {active&&expanded!==null&&<><header className="venue-viewer-header"><span>{expanded+1} / {photos.length}</span><button type="button" className="venue-viewer-control" aria-label="Cerrar fotografía" autoFocus onClick={()=>setExpanded(null)}><X size={25}/></button></header>
 <div className="venue-viewer-stage" onTouchStart={e=>{touchStart.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{const start=touchStart.current;touchStart.current=null;if(start===null)return;const delta=(e.changedTouches[0]?.clientX??start)-start;if(Math.abs(delta)>50)step(expanded+(delta<0?1:-1));}}><img src={active.url} alt={active.alt.split(" · ")[0]||"Foto del establecimiento"} referrerPolicy="no-referrer" decoding="async"/></div>
 {photos.length>1&&<><button type="button" className="venue-viewer-control venue-viewer-prev" aria-label="Foto anterior" disabled={expanded===0} onClick={()=>step(expanded-1)}><ChevronLeft size={28}/></button><button type="button" className="venue-viewer-control venue-viewer-next" aria-label="Siguiente foto" disabled={expanded===photos.length-1} onClick={()=>step(expanded+1)}><ChevronRight size={28}/></button></>}</>}
 </dialog>
 </section>;
}
