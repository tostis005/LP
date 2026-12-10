"use client";
import {useEffect,useRef} from "react";
import {ArrowUpRight,Clock3,MapPin,Menu,Images,ChevronDown,X,Check} from "lucide-react";
import {MerchantCard} from "@/components/StampCard";
import {VenueGallery} from "@/components/VenueGallery";
import {showcaseById,showcasePrograms,proposedCardBusiness} from "@/lib/showcase-directory";
import type {Business} from "@/lib/types";
import dynamic from "next/dynamic";
const Map=dynamic(()=>import("@/components/DirectoryMap"),{ssr:false});
export function ShowcaseCardDetail({business,saved=false,onToggle,onClose,readOnly=false}:{business:Business;saved?:boolean;onToggle?:()=>void;onClose:()=>void;readOnly?:boolean}){
 const ref=useRef<HTMLDialogElement>(null);const v=showcaseById.get(business.id);const program=showcasePrograms.find(p=>p.business_id===business.id);
 useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[]);
 if(!v)return null;
 const located=v.lat!==null&&v.lng!==null;
 const maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(located?v.lat+","+v.lng:[v.name,v.address,v.zone,v.city,v.country].filter(Boolean).join(", "));
 return <dialog ref={ref} className="showcase-card-dialog" aria-label={v.name} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="showcase-card-content"><header><div><h2>{v.name}</h2><p>{business.category} · {v.zone}, {v.city}</p></div><button type="button" className="modal-close" aria-label="Cerrar ficha" onClick={onClose}><X size={21}/></button></header>
 {readOnly&&<><p className="directory-proposal-label">Programa propuesto · no disponible para acumular ni canjear</p><MerchantCard business={proposedCardBusiness(business)} program={program} balance={0}/></>}
 {!readOnly&&<><MerchantCard business={business} program={program} balance={0}/><button type="button" className="button button-dark button-full" onClick={onToggle}>{saved?<><Check size={18}/> Tarjeta añadida · retirar</>:"Añadir tarjeta"}</button></>}
 {!!v.photos?.length&&<VenueGallery key={business.id} photos={v.photos}/>}
 {v.hours&&<details className="customer-card-accordion"><summary><span className="panel-icon"><Clock3 size={21}/></span><span className="customer-card-accordion-title">Horario</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content"><p>{v.hours}</p></div></details>}
 {(v.dishes?.length||v.menuUrl)&&<details className="customer-card-accordion"><summary><span className="panel-icon"><Menu size={21}/></span><span className="customer-card-accordion-title">Carta y menú</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content">{v.dishes?.map(d=><div className="showcase-menu-item" key={d}>{d}</div>)}<a href={v.menuUrl||v.source} target="_blank" rel="noopener noreferrer">Consultar carta original <ArrowUpRight size={14}/></a></div></details>}
 <details className="customer-card-accordion"><summary><span className="panel-icon"><MapPin size={21}/></span><span className="customer-card-accordion-title">Ubicación</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content"><p>{v.address||v.zone}, {v.city}, {v.country}</p>{located&&<div className="join-mini-map"><Map locations={[{id:business.id,business_id:business.id,name:v.name,address:v.address||v.zone,city:v.city,country:v.country,lat:v.lat!,lng:v.lng!,businesses:business}]} center={[v.lat!,v.lng!]} zoom={16}/></div>}<a href={maps} target="_blank" rel="noopener noreferrer">Cómo llegar <ArrowUpRight size={14}/></a></div></details>
 {v.galleryUrl&&<details className="customer-card-accordion"><summary><span className="panel-icon"><Images size={21}/></span><span className="customer-card-accordion-title">Fotografías y sitio web</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content"><a href={v.galleryUrl} target="_blank" rel="noopener noreferrer">Ver galería original <ArrowUpRight size={14}/></a></div></details>}
 <a className="showcase-source-link" href={v.source} target="_blank" rel="noopener noreferrer">Información publicada del establecimiento <ArrowUpRight size={13}/></a>
 </div></dialog>;
}
