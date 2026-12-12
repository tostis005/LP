"use client";
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import {qualityPhotoDimensions} from "@/lib/catalog-photo-quality";
import {cardArtworkSrcSet,cardArtworkUrl} from "@/lib/card-images";

/** An image is requested only after measuring its untransformed layout width.
 * The browser selects a single srcset candidate for the actual pixel density.
 * No old background is painted underneath a pending new photograph. */
export function CardArtwork({source,fallback,shade,priority=false,critical=false}:{source:string;fallback?:string;shade:string;priority?:boolean;critical?:boolean}){
 const box=useRef<HTMLSpanElement>(null);
 const [width,setWidth]=useState(0);
 const [status,setStatus]=useState<"pending"|"ready"|"error">("pending");
 const [useFallback,setUseFallback]=useState(false);
 const active=useFallback&&fallback?fallback:source;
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
  const timer=window.setTimeout(()=>setStatus(s=>s==="pending"?"error":s),12000);
  return()=>window.clearTimeout(timer);
 },[priority,status,active,width]);
 const src=cardArtworkUrl(active,540);
 const srcSet=cardArtworkSrcSet(active);
 return <span ref={box} className="card-artwork" data-artwork-pending={status==="pending"} data-artwork-critical={critical} data-artwork-state={status} aria-hidden="true" style={{"--card-artwork-shade":shade} as CSSProperties}>
  {width>0&&status!=="error"&&<img key={active} className="card-artwork-image" alt="" draggable={false} loading={priority?"eager":"lazy"} fetchPriority={critical?"high":"auto"} decoding="async" sizes={srcSet?width+"px":undefined} srcSet={srcSet} src={src}
   onLoad={e=>{const image=e.currentTarget;const dimensions=qualityPhotoDimensions(active);const density=Math.max(1,window.devicePixelRatio||1);
    // A thumbnail must never be stretched into a full card. Keep its actual detail.
    if(!srcSet&&!/^(?:data:image\/svg|[^?]*\.svg(?:\?|$))/.test(active)){
     const w=dimensions?.width||image.naturalWidth,h=dimensions?.height||image.naturalHeight;
     const boxHeight=box.current?.clientHeight||0;
     if(w<width*density||h<boxHeight*density){
      image.style.objectFit="contain";image.style.width=Math.floor(w/density)+"px";image.style.height=Math.floor(h/density)+"px";
      image.style.maxWidth="100%";image.style.maxHeight="100%";image.style.left="50%";image.style.top="50%";image.style.transform="translate(-50%,-50%)";
     }
    }
    void image.decode().catch(()=>{}).then(()=>setStatus(s=>s==="pending"?"ready":s));}}
   onError={()=>{if(!useFallback&&fallback&&fallback!==source){setUseFallback(true);}else setStatus("error");}}/>}
  {status==="pending"&&<span className="card-artwork-loading"><img src="/brand/kreyv-pegada-vino-mostaza-claro.svg" alt="" draggable={false}/></span>}
 </span>;
}
