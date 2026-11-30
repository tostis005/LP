"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {Cake,MailCheck,X} from "lucide-react";
import {db} from "@/lib/supabase";
import type {Account} from "@/components/AppFrame";
const INTERVAL=7*24*60*60*1000;
export function CustomerProfileReminder({account}:{account:Account}){
 const [prompt,setPrompt]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 const [birthDate,setBirthDate]=useState(""),[gender,setGender]=useState(""),[mode,setMode]=useState<"profile"|"verify">("profile");
 const dialog=useRef<HTMLDialogElement>(null);
 const key="kreyvi:profile-reminder:"+account.user.id;
 const verified=account.user.email_verified!==false;
 useEffect(()=>{let live=true;let timer:ReturnType<typeof setTimeout>|undefined;async function load(){
  const r=await db().from("profiles").select("birth_date,gender").eq("id",account.user.id).maybeSingle();
  if(!live||r.error||!r.data)return;
  setBirthDate(String(r.data.birth_date||"").slice(0,10));setGender(r.data.gender||"");
  let next=0;try{next=Number(localStorage.getItem(key)||0)}catch{}
  if((!r.data.birth_date||!r.data.gender)&&Date.now()>=next&&!new URLSearchParams(location.search).has("card")){
   timer=setTimeout(()=>{if(live&&!document.querySelector(".customer-card-detail-backdrop,.external-card-modal,.modal-backdrop")){setMode("profile");setPrompt(true)}},700);
  }
 }void load().catch(()=>{});return()=>{live=false;clearTimeout(timer)}},[account.user.id,key]);
 useEffect(()=>{const el=dialog.current;if(!el)return;if(prompt&&!el.open)el.showModal();else if(!prompt&&el.open)el.close()},[prompt]);
 function close(remind=true){if(mode==="profile"&&remind)try{localStorage.setItem(key,String(Date.now()+INTERVAL))}catch{}setPrompt(false);setError("");setMessage("")}
 function never(){try{localStorage.setItem(key,String(Number.MAX_SAFE_INTEGER))}catch{}close(false)}
 async function save(e:React.FormEvent){e.preventDefault();if(busy)return;setError("");
  if(birthDate&&(birthDate<"1900-01-01"||birthDate>new Date().toISOString().slice(0,10))){setError("Indica una fecha válida.");return;}
  setBusy(true);try{const r=await db().from("profiles").update({birth_date:birthDate||null,gender:gender||null}).eq("id",account.user.id);if(r.error)throw r.error;if(birthDate&&gender)never();else close();}
  catch(e){setError((e as Error).message||"No se pudo guardar tu perfil.");}finally{setBusy(false)}
 }
 async function resend(){setBusy(true);setMessage("");try{const r=await db().auth.resendVerification();setMessage(r.error?r.error.message:"Te hemos reenviado el correo. Revisa también el correo no deseado.")}catch{setMessage("No se pudo reenviar. Inténtalo de nuevo.")}finally{setBusy(false)}}
 return <>
 {!verified&&<button type="button" className="customer-verify-shortcut" onClick={()=>{setMode("verify");setPrompt(true)}} aria-label="Verificar correo electrónico"><MailCheck size={17}/><span>Verificar</span></button>}
 <dialog ref={dialog} className="customer-profile-popup" aria-labelledby="customer-profile-popup-title" onCancel={e=>{e.preventDefault();if(!busy)close()}} onClick={e=>{if(e.target===dialog.current&&!busy)close()}}>
 <div className="customer-profile-popup-body">
 <button type="button" className="modal-close" aria-label="Cerrar" disabled={busy} onClick={()=>close()}><X size={20}/></button>
 <div className="profile-popup-icon">{mode==="profile"?<Cake size={26}/>:<MailCheck size={26}/>}</div>
 {mode==="profile"?<>
 <h2 id="customer-profile-popup-title">¡Más regalos para ti!</h2><p>Cuéntanos cuándo es tu cumpleaños para que los negocios puedan sorprenderte. Estos datos son opcionales.</p>
 <form onSubmit={save}>
 <label>Fecha de nacimiento<input type="date" min="1900-01-01" max={new Date().toISOString().slice(0,10)} value={birthDate} onChange={e=>setBirthDate(e.target.value)} disabled={busy}/></label>
 <label>Género (opcional)<select value={gender} onChange={e=>setGender(e.target.value)} disabled={busy}><option value="">Prefiero no indicarlo</option><option value="man">Hombre</option><option value="woman">Mujer</option><option value="other">Otro</option></select></label>
 {error&&<p role="alert" className="alert error">{error}</p>}
 <button type="submit" className="button button-dark button-full" disabled={busy}>{busy?"Guardando…":"Guardar mis datos"}</button>
 </form>
 <div className="profile-popup-actions"><button type="button" disabled={busy} onClick={()=>close()}>Más tarde</button><button type="button" disabled={busy} onClick={never}>No volver a mostrar</button></div>
 </>:<>
 <h2 id="customer-profile-popup-title">Confirma tu correo electrónico</h2><p>Verifica tu dirección para recibir regalos y promociones por correo.</p>
 <button type="button" className="button button-dark button-full" disabled={busy} onClick={()=>void resend()}>{busy?"Enviando…":"Reenviar correo"}</button>
 <Link href="/app/perfil" onClick={()=>close()}>Corregir mi correo</Link>{message&&<p role="status">{message}</p>}
 </>}
 </div></dialog>
 </>;
}
