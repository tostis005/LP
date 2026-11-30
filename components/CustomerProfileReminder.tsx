"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {db} from "@/lib/supabase";
import type {Account} from "@/components/AppFrame";
const INTERVAL=7*24*60*60*1000;
export function CustomerProfileReminder({account}:{account:Account}){
 const [prompt,setPrompt]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const key="kreyvi:profile-reminder:"+account.user.id;
 useEffect(()=>{let live=true;async function load(){
  const r=await db().from("profiles").select("birth_date,gender").eq("id",account.user.id).maybeSingle();
  if(!live||r.error||!r.data)return;
  let next=0;try{next=Number(localStorage.getItem(key)||0)}catch{}
  setPrompt((!r.data.birth_date||!r.data.gender)&&Date.now()>=next);
 }void load();return()=>{live=false}},[account.user.id,key]);
 function later(){try{localStorage.setItem(key,String(Date.now()+INTERVAL))}catch{}setPrompt(false)}
 async function resend(){setBusy(true);setMessage("");try{const r=await db().auth.resendVerification();setMessage(r.error?r.error.message:"Te hemos reenviado el correo. Revisa también el correo no deseado.")}catch{setMessage("No se pudo reenviar. Inténtalo de nuevo.")}finally{setBusy(false)}}
 return <>
 {account.user.email_verified===false&&<section className="customer-onboarding-notice" aria-label="Verifica tu correo"><strong>Confirma tu correo electrónico</strong><p>Verifica tu dirección para que podamos enviarte tus regalos y promociones por correo. Busca el mensaje de Kreyvi en tu bandeja de entrada.</p><div className="customer-onboarding-actions"><button disabled={busy} type="button" onClick={()=>void resend()}>{busy?"Enviando…":"Reenviar correo"}</button><Link href="/app/perfil">Corregir mi correo</Link></div>{message&&<p role="status">{message}</p>}</section>}
 {prompt&&<section className="customer-onboarding-notice" aria-label="Completa tu perfil"><strong>¡Más regalos para ti!</strong><p>Cuéntanos tu fecha de cumpleaños y, si quieres, tu género para recibir regalos de cumpleaños y promociones más relevantes.</p><div className="customer-onboarding-actions"><Link href="/app/perfil" onClick={later}>Completar mi perfil</Link><button type="button" onClick={later}>Más tarde</button><button type="button" onClick={()=>{try{localStorage.setItem(key,String(Number.MAX_SAFE_INTEGER))}catch{}setPrompt(false)}}>No volver a mostrar</button></div></section>}
 </>;
}
