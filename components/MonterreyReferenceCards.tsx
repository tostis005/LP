"use client";
import {useEffect,useRef} from "react";
import {ArrowUpRight,MapPin,X} from "lucide-react";
import {StampMark} from "@/components/StampMarks";
import {categoryStampKind} from "@/lib/business-categories";
import type {MonterreyReference} from "@/lib/monterrey-references";
export function MonterreyReferenceCards({items,onOpen}:{items:MonterreyReference[];onOpen:(item:MonterreyReference)=>void}){
 if(!items.length)return null;
 return <section className="directory-reference-section" aria-label="Otros negocios de Monterrey">
 <div className="customer-discover-results-heading"><h2>Otros negocios de Monterrey</h2></div>
 <p className="directory-reference-note">Consulta sus direcciones. Estos establecimientos no tienen un programa de fidelización confirmado en Kreyvi.</p>
 <div className="directory-results-grid">{items.map(item=><button type="button" className="directory-reference-card" key={item.id} onClick={()=>onOpen(item)}><span className="directory-reference-icon"><StampMark kind={categoryStampKind(item.category)} size={29}/></span><span className="directory-reference-copy"><strong>{item.name}</strong><small>{item.category}</small><span><MapPin size={14}/>{item.locations.length>1?item.locations.length+" sucursales · "+item.locations[0].city:item.locations[0].address}</span></span><ArrowUpRight size={19}/></button>)}</div>
 </section>;
}
export function MonterreyReferenceDetail({item,onClose}:{item:MonterreyReference;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close()}},[]);
 return <dialog ref={ref} className="directory-reference-dialog" aria-label={item.name} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="directory-reference-detail">
 <header><span className="directory-reference-icon"><StampMark kind={categoryStampKind(item.category)} size={32}/></span><div><h2>{item.name}</h2><p>{item.category}</p></div><button type="button" className="profile-icon-button" aria-label="Cerrar ficha" autoFocus onClick={onClose}><X size={20}/></button></header>
 <p className="directory-reference-note">Programa de fidelización no confirmado.</p>
 <h3>Ubicaciones</h3>
 {item.locations.map(l=><div className="directory-reference-location" key={l.id}><MapPin size={19}/><div><strong>{l.name}</strong><p>{l.address}, {l.city}, {l.country}</p><a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(l.name+" "+l.address+" "+l.city+" "+l.country)} target="_blank" rel="noopener noreferrer">Ver ubicación <ArrowUpRight size={15}/></a></div></div>)}
 </div></dialog>;
}
