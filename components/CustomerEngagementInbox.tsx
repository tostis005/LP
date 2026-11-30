"use client";
import {useEffect,useState} from "react";
import {MessageCircle,Users,ArrowUpRight} from "lucide-react";
import {growth} from "@/lib/client/growth";
type Invitation={id:string;membership:string;business:string;business_id:string;kind:"review"|"follow";title:string;action_url:string;action_message:string};
export function CustomerEngagementInbox({business,refresh}:{business:string;refresh:number}){
 const [rows,setRows]=useState<Invitation[]>([]),[pending,setPending]=useState(""),[error,setError]=useState("");
 useEffect(()=>{let active=true;const load=async()=>{try{const value=await growth<Invitation[]>({scope:"engagement",action:"list"});if(active)setRows(value)}catch{}};void load();window.addEventListener("focus",load);return()=>{active=false;window.removeEventListener("focus",load)}},[refresh]);
 const shown=rows.filter(r=>!business||r.business_id===business);
 async function respond(row:Invitation,action:"link_open"|"link_dismiss"){if(pending)return;setPending(row.id);setError("");try{await growth({scope:"customer",membership:row.membership,action,campaign:row.id});setRows(old=>old.filter(r=>r.id!==row.id))}catch(e){setError((e as Error).message)}finally{setPending("")}}
 if(!shown.length)return null;
 return <section className="customer-engagement-inbox"><h3>Invitaciones de tus negocios</h3>{error&&<p role="alert">{error}</p>}{shown.map(r=><article className="customer-engagement-item" key={r.id}><div className="customer-engagement-title"><span className="panel-icon">{r.kind==="review"?<MessageCircle size={19}/>:<Users size={19}/>}</span><div><small>{r.business}</small><strong>{r.title}</strong></div></div><p>{r.action_message}</p><div className="customer-engagement-actions"><a className="button button-outline button-sm" href={r.action_url} target="_blank" rel="noopener noreferrer" onClick={()=>void respond(r,"link_open")}>{r.kind==="review"?"Dejar una reseña":"Ver perfil"} <ArrowUpRight size={14}/></a><button className="button button-outline button-sm" type="button" disabled={!!pending} onClick={()=>void respond(r,"link_dismiss")}>Ahora no</button></div></article>)}</section>
}
