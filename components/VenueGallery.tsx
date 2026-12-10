"use client";
import {useEffect,useRef,useState} from "react";
import {ChevronLeft,ChevronRight,Images} from "lucide-react";
export type VenuePhoto={url:string;alt:string};
export function VenueGallery({photos,illustrative=false,showCaptions=false,embedded=false}:{photos:VenuePhoto[];illustrative?:boolean;showCaptions?:boolean;embedded?:boolean}){
 const track=useRef<HTMLDivElement>(null);const [index,setIndex]=useState(0);
 useEffect(()=>{setIndex(0);track.current?.scrollTo({left:0});},[photos]);
 if(!photos.length)return null;
 function go(i:number){const el=track.current;if(!el)return;const next=Math.max(0,Math.min(photos.length-1,i));const child=el.children[next] as HTMLElement|undefined;if(child)el.scrollTo({left:el.scrollLeft+child.getBoundingClientRect().left-el.getBoundingClientRect().left,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});setIndex(next);}
 return <section className={"venue-gallery"+(embedded?" is-embedded":"")} aria-label="Galería de imágenes">
 <div className="venue-gallery-heading">{!embedded&&<h3><Images size={18}/> {illustrative?"Inspiración visual":"Fotos del local"}</h3>}<span>{index+1} / {photos.length}</span></div>
 <div className="venue-gallery-frame"><div ref={track} className="venue-gallery-track" tabIndex={0} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(index+(e.key==="ArrowRight"?1:-1));}}} onScroll={()=>{const el=track.current;if(el&&el.clientWidth)setIndex(Math.max(0,Math.min(photos.length-1,Math.round(el.scrollLeft/el.clientWidth))));}}>{photos.map((p,i)=><div className="venue-gallery-slide" key={p.url+"-"+i}><img src={p.url} alt={p.alt||"Foto del establecimiento"} referrerPolicy="no-referrer" loading={i?"lazy":"eager"} decoding="async"/></div>)}</div>
 {photos.length>1&&<><button type="button" className="venue-gallery-prev" aria-label="Foto anterior" disabled={index===0} onClick={()=>go(index-1)}><ChevronLeft size={20}/></button><button type="button" className="venue-gallery-next" aria-label="Siguiente foto" disabled={index===photos.length-1} onClick={()=>go(index+1)}><ChevronRight size={20}/></button></>}</div>
 {photos.length>1&&<div className="venue-gallery-dots">{photos.map((p,i)=><button type="button" key={p.url+i} aria-label={"Ver foto "+(i+1)} aria-current={index===i} onClick={()=>go(i)}/>)}</div>}
 {showCaptions&&<small className="venue-gallery-caption">{photos[index]?.alt}</small>}{illustrative&&<small>Imágenes ilustrativas; no son fotografías verificadas del establecimiento.</small>}
 </section>;
}
