"use client";
import {useState} from "react";
import {Share2,Check} from "lucide-react";
import {publicJoinUrl} from "@/lib/public-url";
export function ShareBusinessButton({slug,name}:{slug:string;name:string}){
 const [copied,setCopied]=useState(false);
 async function share(){
  const url=publicJoinUrl(slug);
  if(typeof navigator.share==="function"){
   try{await navigator.share({title:name,text:"Descubre "+name+" en KREYVI",url});return;}
   catch(e){if(e instanceof Error&&e.name==="AbortError")return;}
  }
  try{await navigator.clipboard.writeText(url);setCopied(true);}
  catch{window.prompt("Copia el enlace de la ficha pública:",url);}
 }
 return <button type="button" className="customer-card-favorite" title={copied?"Enlace copiado":"Compartir ficha"} aria-label={copied?"Enlace copiado":"Compartir ficha"} onClick={()=>void share()}>{copied?<Check size={22}/>:<Share2 size={22}/>}</button>;
}
