"use client";
import {useEffect} from "react";
export function PwaSetup(){
 useEffect(()=>{
  if(!("serviceWorker" in navigator)||!(location.protocol==="https:"||location.hostname==="localhost"))return;
  let live=true,reloadPending=false,reloading=false;
  let registration:ServiceWorkerRegistration|undefined;
  let controller=navigator.serviceWorker.controller;
  // Reload only safe entry/wallet screens after an actual worker upgrade.
  // Never interrupt a form, card dialog, scanner, or administrative operation.
  const refreshIfSafe=()=>{
   if(!live||!reloadPending||reloading||!navigator.onLine||document.visibilityState!=="visible")return;
   if(!["/entrar","/app"].includes(location.pathname)||location.search||location.hash)return;
   if(document.querySelector('[role="dialog"],[aria-modal="true"],.modal-backdrop')||document.activeElement?.matches("input,textarea,select,[contenteditable=true]"))return;
   reloading=true;window.location.reload();
  };
  const controllerChanged=()=>{
   const next=navigator.serviceWorker.controller;
   if(controller&&next&&controller!==next)reloadPending=true;
   controller=next;refreshIfSafe();
  };
  const update=()=>{if(live&&document.visibilityState==="visible"){refreshIfSafe();void registration?.update().catch(()=>{});}};
  navigator.serviceWorker.addEventListener("controllerchange",controllerChanged);
  navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(reg=>{if(live){registration=reg;update();}}).catch(()=>{});
  window.addEventListener("online",update);
  window.addEventListener("pageshow",update);
  window.addEventListener("focus",update);
  document.addEventListener("visibilitychange",update);
  return()=>{live=false;navigator.serviceWorker.removeEventListener("controllerchange",controllerChanged);window.removeEventListener("online",update);window.removeEventListener("pageshow",update);window.removeEventListener("focus",update);document.removeEventListener("visibilitychange",update)};
 },[]);
 return null;
}
