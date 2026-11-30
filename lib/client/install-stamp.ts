"use client";
import {useEffect,useState} from "react";
export function installedApp(){return window.matchMedia("(display-mode: standalone)").matches||(navigator as Navigator&{standalone?:boolean}).standalone===true;}
export function useInstallStamp(user:string,verified:boolean|undefined,ready:boolean,refresh:(quiet?:boolean)=>Promise<void>){
 const [notice,setNotice]=useState("");
 useEffect(()=>{if(!ready||!user)return;let active=true,busy=false;
  async function claim(){if(busy||!navigator.onLine||document.visibilityState!=="visible"||!installedApp())return;busy=true;try{
   const r=await fetch("/api/local/install-promotion",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"observe",installed:true})});
   if(!r.ok)return;const v=await r.json();if(!active)return;
   if(v.status==="granted"){setNotice("¡Un sello extra de "+v.business+" por instalar Kreyvi!");void refresh(true);}
   else if(v.status==="pending")setNotice("Tu sello extra de "+v.business+" está reservado. Confirma tu correo para recibirlo.");
   else if(v.status==="none"||v.status==="already")setNotice("");
  }catch{}finally{busy=false}}
  void claim();window.addEventListener("online",claim);window.addEventListener("focus",claim);document.addEventListener("visibilitychange",claim);
  return()=>{active=false;window.removeEventListener("online",claim);window.removeEventListener("focus",claim);document.removeEventListener("visibilitychange",claim)};
 },[user,verified,ready,refresh]);
 return notice;
}
