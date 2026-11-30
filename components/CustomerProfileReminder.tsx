"use client";
import {useEffect,useRef,useState} from "react";
import {Cake,MailCheck,Mail,CalendarDays,Pencil,Send,X,CheckCircle2,Check} from "lucide-react";
import {db} from "@/lib/supabase";
import type {Account} from "@/components/AppFrame";
import {PROFILE_INTERVAL,VERIFY_INTERVAL,verificationDue,birthdayValue} from "@/lib/profile-reminder";
type Mode="profile"|"verify";
const genderOptions=[["woman","Mujer"],["man","Hombre"],["other","Otro"],["","Prefiero no indicarlo"]];
function readNext(key:string){try{return Number(localStorage.getItem(key)||0)||0}catch{return 0}}
function writeNext(key:string,value:number){try{localStorage.setItem(key,String(value))}catch{}}
export function CustomerProfileReminder({account}:{account:Account}){
 const [mode,setMode]=useState<Mode>("profile"),[prompt,setPrompt]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 const [day,setDay]=useState(""),[month,setMonth]=useState(""),[year,setYear]=useState(""),[gender,setGender]=useState("");
 const [profileMissing,setProfileMissing]=useState(false),[editing,setEditing]=useState(false),[email,setEmail]=useState(account.user.email||""),[draftEmail,setDraftEmail]=useState("");
 const dialog=useRef<HTMLDialogElement>(null),sessionNext=useRef({profile:0,verify:0}),manual=useRef(false);
 const key="kreyvi:profile-reminder:"+account.user.id,verifyKey="kreyvi:verify-reminder:"+account.user.id;
 const verified=account.user.email_verified!==false;
 useEffect(()=>{setEmail(account.user.email||"")},[account.user.email]);
 useEffect(()=>{let live=true;
  void db().from("profiles").select("birth_date,gender").eq("id",account.user.id).maybeSingle().then(r=>{
   if(!live||r.error||!r.data)return;
   const [y,m,d]=String(r.data.birth_date||"").slice(0,10).split("-");
   setDay(d||"");setMonth(m||"");setYear(y||"");setGender(r.data.gender||"");setProfileMissing(!r.data.birth_date||!r.data.gender);
  }).catch(()=>{});return()=>{live=false};
 },[account.user.id]);
 useEffect(()=>{
  if(prompt||busy)return;
  const check=()=>{
   if(!navigator.onLine||document.visibilityState==="hidden"||new URLSearchParams(location.search).has("card")||document.querySelector(".customer-card-detail-backdrop,.external-card-modal,.modal-backdrop,dialog[open]"))return;
   const now=Date.now(),verifyNext=Math.max(readNext(verifyKey),sessionNext.current.verify),profileNext=Math.max(readNext(key),sessionNext.current.profile);
   if(verificationDue(account.user.email_verified,account.user.created_at,verifyNext,now)){manual.current=false;setMode("verify");setPrompt(true)}
   else if(profileMissing&&now>=profileNext){manual.current=false;setMode("profile");setPrompt(true)}
  };
  const first=window.setTimeout(check,900),timer=window.setInterval(check,30000);
  window.addEventListener("focus",check);document.addEventListener("visibilitychange",check);
  return()=>{clearTimeout(first);clearInterval(timer);window.removeEventListener("focus",check);document.removeEventListener("visibilitychange",check)};
 },[account.user.email_verified,account.user.created_at,profileMissing,prompt,busy,key,verifyKey]);
 useEffect(()=>{const el=dialog.current;if(!el)return;if(prompt&&!el.open)el.showModal();else if(!prompt&&el.open)el.close()},[prompt]);
 useEffect(()=>{if(verified&&prompt&&mode==="verify"){setPrompt(false);setEditing(false);setMessage("");setError("")}},[verified,prompt,mode]);
 function close(remind=true){
  if(remind){const next=Date.now()+(mode==="profile"?PROFILE_INTERVAL:VERIFY_INTERVAL);sessionNext.current[mode]=next;writeNext(mode==="profile"?key:verifyKey,next)}
  setPrompt(false);setEditing(false);setError("");setMessage("");
 }
 function never(){sessionNext.current.profile=Number.MAX_SAFE_INTEGER;writeNext(key,Number.MAX_SAFE_INTEGER);close(false)}
 function openVerify(){manual.current=true;setEditing(false);setDraftEmail(email);setError("");setMessage("");setMode("verify");setPrompt(true)}
 async function save(e:React.FormEvent){e.preventDefault();if(busy)return;setError("");
  const birthday=birthdayValue(day,month,year,new Date().toISOString().slice(0,10));
  if(birthday===null){setError("Revisa el día, mes y año de nacimiento.");return}
  setBusy(true);try{const r=await db().from("profiles").update({birth_date:birthday||null,gender:gender||null}).eq("id",account.user.id);if(r.error)throw r.error;setProfileMissing(!birthday||!gender);if(birthday)never();else close()}
  catch(e){setError((e as Error).message||"No se pudo guardar tu perfil.");}finally{setBusy(false)}
 }
 async function resend(){if(busy)return;setBusy(true);setMessage("");setError("");try{const r=await db().auth.resendVerification();if(r.error)throw r.error;setMessage("Correo reenviado. Revisa tu bandeja de entrada y la carpeta de spam.")}catch(e){setError((e as Error).message||"No se pudo reenviar. Inténtalo de nuevo.")}finally{setBusy(false)}}
 async function changeEmail(e:React.FormEvent){e.preventDefault();if(busy)return;const next=draftEmail.trim().toLowerCase();setError("");setMessage("");
  if(!next||next===email.toLowerCase()){setError("Introduce una dirección de correo diferente.");return;}
  setBusy(true);try{const r=await db().auth.updateUser({email:next});if(r.error)throw r.error;setEmail(next);setEditing(false);setMessage("Dirección actualizada. Comprueba el mensaje de verificación o pulsa Reenviar correo.");account.refresh()}
  catch(e){setError((e as Error).message||"No se pudo cambiar el correo.")}finally{setBusy(false)}
 }
 return <>
 {!verified&&<button type="button" className="customer-verify-shortcut" onClick={openVerify} aria-label="Verificar correo electrónico"><MailCheck size={17}/><span>Verificar</span></button>}
 <dialog ref={dialog} className="customer-profile-popup" aria-labelledby="customer-profile-popup-title" onCancel={e=>{e.preventDefault();if(!busy)close()}} onClick={e=>{if(e.target===dialog.current&&!busy)close()}}>
 <div className="customer-profile-popup-body">
 <button type="button" className="modal-close" aria-label="Cerrar" disabled={busy} onClick={()=>close()}><X size={20}/></button>
 <div className="profile-popup-icon">{mode==="profile"?<Cake size={26}/>:<MailCheck size={26}/>}</div>
 {mode==="profile"?<>
 <h2 id="customer-profile-popup-title">¡Más regalos para ti!</h2><p>Cuéntanos cuándo es tu cumpleaños para que los negocios puedan sorprenderte. Estos datos son opcionales.</p>
 <form onSubmit={save}>
 <fieldset className="profile-popup-fieldset"><legend><CalendarDays size={16}/> Fecha de nacimiento</legend>
 <div className="profile-birthday-fields">
 {([["Día","DD",day,setDay,2],["Mes","MM",month,setMonth,2],["Año","AAAA",year,setYear,4]] as const).map(([label,placeholder,value,setter,length])=><label key={label}><span>{label}</span><input aria-label={label} type="text" inputMode="numeric" autoComplete={label==="Día"?"bday-day":label==="Mes"?"bday-month":"bday-year"} placeholder={placeholder} maxLength={length} value={value} onChange={e=>setter(e.target.value.replace(/\D/g,"").slice(0,length))} disabled={busy}/></label>)}
 </div></fieldset>
 <fieldset className="profile-popup-fieldset"><legend>Género <small>Opcional</small></legend>
 <div className="profile-gender-options" role="group" aria-label="Género opcional">{genderOptions.map(([value,label])=><button type="button" key={label} aria-pressed={gender===value} disabled={busy} onClick={()=>setGender(value)}>{label}{gender===value&&<Check size={14}/>}</button>)}</div></fieldset>
 {error&&<p role="alert" className="profile-popup-error">{error}</p>}
 <button type="submit" className="button button-dark button-full profile-primary-action" disabled={busy}>{busy?"Guardando…":"Guardar mis datos"}</button>
 </form>
 <div className="profile-popup-actions"><button type="button" disabled={busy} onClick={()=>close()}>Más tarde</button><button type="button" disabled={busy} onClick={never}>No volver a mostrar</button></div>
 </>:<>
 <h2 id="customer-profile-popup-title">Confirma tu correo electrónico</h2><p>Verifica tu dirección para recibir tus regalos y promociones. Puedes seguir utilizando tus tarjetas mientras tanto.</p>
 {editing?<form onSubmit={changeEmail}><label className="profile-email-label">Nuevo correo electrónico<div className="profile-email-input"><Mail size={18}/><input type="email" autoComplete="email" required value={draftEmail} onChange={e=>setDraftEmail(e.target.value)} disabled={busy}/></div></label><button type="submit" className="button button-dark button-full profile-primary-action" disabled={busy}>{busy?"Guardando…":"Guardar nuevo correo"}</button><button type="button" className="profile-secondary-action" disabled={busy} onClick={()=>{setEditing(false);setError("")}}>Cancelar cambio</button></form>:<>
 <div className="profile-email-current"><Mail size={20}/><div><small>Tu correo actual</small><strong>{email}</strong></div></div>
 <button type="button" className="button button-dark button-full profile-primary-action" disabled={busy} onClick={()=>void resend()}><Send size={17}/>{busy?"Enviando…":"Reenviar correo"}</button>
 <button type="button" className="profile-secondary-action" disabled={busy} onClick={()=>{setDraftEmail(email);setEditing(true);setMessage("");setError("")}}><Pencil size={16}/> Modificar correo</button>
 </>}
 {message&&<p role="status" className="profile-popup-success"><CheckCircle2 size={18}/>{message}</p>}
 {error&&<p role="alert" className="profile-popup-error">{error}</p>}
 <div className="profile-popup-actions"><button type="button" disabled={busy} onClick={()=>close()}>Más tarde</button></div>
 </>}
 </div></dialog>
 </>;
}
