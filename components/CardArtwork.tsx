"use client";
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import {cardArtworkSrcSet,cardArtworkUrl,cardArtworkAlternates} from "@/lib/card-images";

/** An image is requested only after measuring its untransformed layout width.
 * The browser selects a single srcset candidate for the actual pixel density.
 * No old background is painted underneath a pending new photograph. */
export function CardArtwork({source,fallback,shade,priority=false,critical=false}:{source:string;fallback?:string;shade:string;priority?:boolean;critical?:boolean}){
 const box=useRef<HTMLSpanElement>(null);
 const [width,setWidth]=useState(0);
 const [status,setStatus]=useState<"pending"|"ready"|"error">("pending");
 const [candidate,setCandidate]=useState(0);
 const sources=[...new Set([source,...cardArtworkAlternates(source),fallback].filter((url):url is string=>!!url))];
 const active=sources[candidate]||source;
 function nextImage(){
  if(candidate+1<sources.length){setCandidate(candidate+1);setStatus("pending");}
  else setStatus("error");
 }
 useLayoutEffect(()=>{
  const node=box.current;if(!node)return;
  const measure=()=>{const w=Math.ceil(node.clientWidth);if(w>0)setWidth(w);};
  measure();
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):null;
  observer?.observe(node);window.addEventListener("resize",measure);
  return()=>{observer?.disconnect();window.removeEventListener("resize",measure)};
 },[]);
 useEffect(()=>{
  if(!priority||status!=="pending"||width===0)return;
  const timer=window.setTimeout(nextImage,12000);
  return()=>window.clearTimeout(timer);
 },[priority,status,active,width]);
 const src=cardArtworkUrl(active,540);
 const srcSet=cardArtworkSrcSet(active);
 return <span ref={box} className="card-artwork" data-artwork-pending={status==="pending"} data-artwork-critical={critical} data-artwork-state={status} aria-hidden="true" style={{"--card-artwork-shade":shade} as CSSProperties}>
  {width>0&&status!=="error"&&<img key={active} className="card-artwork-image" alt="" draggable={false} loading={priority?"eager":"lazy"} fetchPriority={critical?"high":"auto"} decoding="async" sizes={srcSet?width+"px":undefined} srcSet={srcSet} src={src}
   onLoad={e=>{const image=e.currentTarget;
    // Keep every photograph full bleed. Source quality is handled before rendering,
    // never by shrinking the image into a coloured strip or letterboxed thumbnail.
    void image.decode().catch(()=>{}).then(()=>{if(image.isConnected)setStatus(s=>s==="pending"?"ready":s);});}}
   onError={nextImage}/>}
  {status==="pending"&&<span className="card-artwork-loading"><img src="/brand/kreyv-pegada-vino-mostaza-claro.svg" alt="" draggable={false}/></span>}
 </span>;
}
