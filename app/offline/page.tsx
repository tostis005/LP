"use client";
import {useEffect,useState} from "react";
import {KreyviLoading} from "@/components/KreyviLoading";
import {CachedCustomerSpace} from "@/components/CachedCustomerSpace";
import StaffPage from "@/app/empleado/page";
import {offlineAccount,type OfflineAccount} from "@/lib/client/offline";
export default function Offline(){
 const [account,setAccount]=useState<OfflineAccount|null>(null),[ready,setReady]=useState(false);
 useEffect(()=>{setAccount(offlineAccount());setReady(true)},[]);
 // An installation without a saved account must never remain in the offline shell.
 useEffect(()=>{
  if(!ready||account)return;
  let live=true,running=false;
  const recover=async()=>{
   if(!live||running||!navigator.onLine||document.visibilityState==="hidden")return;
   running=true;
   try{
    const res=await fetch("/entrar",{cache:"no-store",credentials:"same-origin"});
    if(live&&res.ok&&res.headers.get("Content-Type")?.includes("text/html"))window.location.replace("/entrar");
   }catch{}finally{running=false}
  };
  void recover();window.addEventListener("online",recover);window.addEventListener("focus",recover);
  document.addEventListener("visibilitychange",recover);
  const timer=window.setInterval(recover,10000);
  return()=>{live=false;window.removeEventListener("online",recover);window.removeEventListener("focus",recover);document.removeEventListener("visibilitychange",recover);window.clearInterval(timer)};
 },[ready,account]);

 if(!ready)return <KreyviLoading label="Preparando tu espacio"/>;
 if(account?.area==="customer")return <CachedCustomerSpace recover/>;
 if(account?.area==="staff")return <StaffPage/>;
 return <main className="empty-page"><h1>Bienvenido a KREYVI</h1><p>Accede a tu cuenta para ver tus tarjetas.</p><a className="button button-dark" href="/entrar">Iniciar sesión</a></main>;
}
