"use client";
import {useEffect,useRef} from "react";
import {ArrowUpRight,MapPin,X,Clock3,Utensils,Images,Gift} from "lucide-react";
import {StampMark} from "@/components/StampMarks";
import {categoryStampKind} from "@/lib/business-categories";
import {VenueGallery} from "@/components/VenueGallery";
import type {MonterreyReference} from "@/lib/monterrey-references";
const typeLabel={stamps:"Sellos",points:"Puntos",cashback:"Cashback"};
const currency=new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"});
function CardPreview({item}:{item:MonterreyReference}){
 return <div className="mty-card-preview" style={{backgroundColor:item.color,backgroundImage:item.photos[0]?"linear-gradient(110deg,#161016d9,#16101655),url("+JSON.stringify(item.photos[0].url)+")":undefined}}><div className="mty-card-top"><span className="mty-card-mark"><StampMark kind={item.icon||categoryStampKind(item.category)} size={30}/></span><span className="mty-card-type">{typeLabel[item.programType]}</span></div><strong>{item.name}</strong><span>Diseño de tarjeta · no activado</span></div>;
}
export function MonterreyReferenceCards({items,onOpen}:{items:MonterreyReference[];onOpen:(item:MonterreyReference)=>void}){
 if(!items.length)return null;
 return <section className="directory-reference-section" aria-label="Otros negocios de Monterrey">
 <div className="customer-discover-results-heading"><h2>Otros negocios de Monterrey</h2></div>
 <p className="directory-reference-note">Explora sus cartas y ubicaciones. Los diseños de tarjetas no corresponden a programas de fidelización confirmados.</p>
 <div className="directory-results-grid">{items.map(item=><button type="button" className="directory-reference-card mty-rich-card" key={item.id} onClick={()=>onOpen(item)}><CardPreview item={item}/><span className="mty-card-info"><span className="directory-reference-copy"><strong>{item.name}</strong><small>{item.category}</small><span><MapPin size={14}/>{item.locations.length>1?item.locations.length+" sucursales · "+item.locations[0].city:item.locations[0].address}</span></span><ArrowUpRight size={19}/></span></button>)}</div>
 </section>;
}
export function MonterreyReferenceDetail({item,onClose}:{item:MonterreyReference;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close()}},[]);
 return <dialog ref={ref} className="directory-reference-dialog mty-reference-dialog" aria-label={item.name} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="directory-reference-detail">
 <header><span className="directory-reference-icon"><StampMark kind={categoryStampKind(item.category)} size={32}/></span><div><h2>{item.name}</h2><p>{item.category}</p></div><button type="button" className="profile-icon-button" aria-label="Cerrar ficha" autoFocus onClick={onClose}><X size={20}/></button></header>
 <CardPreview item={item}/><p className="directory-reference-note"><Gift size={15}/> Programa de fidelización no confirmado.</p>
 <section className="mty-detail-section"><h3><Images size={19}/> Galería gastronómica</h3><VenueGallery photos={item.photos} embedded/><p className="directory-reference-note">Fotografías ilustrativas de gastronomía, no del local ni de sus platos concretos.</p></section>
 <section className="mty-detail-section"><h3><Utensils size={19}/> Carta y menú</h3>
 <p className="directory-reference-note">{item.menuSource?"Selección de precios publicados en MXN; pueden variar en el local o con el tiempo. Fotografías ilustrativas.":"Selección orientativa; platos y precios aún no verificados."}</p>
 <div className="mty-menu-grid">{item.menu.map((dish,i)=><article key={i} className="mty-menu-item">{dish.image?<img src={dish.image} alt="Imagen gastronómica ilustrativa" loading="lazy" decoding="async"/>:<span className="mty-menu-placeholder"><Utensils size={24}/></span>}<div><strong>{dish.name}</strong><span>{dish.price===null?"Consultar precio":currency.format(dish.price/100)}</span></div></article>)}</div>
 {item.menuSource&&<a className="mty-source-link" href={item.menuSource.url} target="_blank" rel="noopener noreferrer">{item.menuSource.label} <ArrowUpRight size={15}/></a>}</section>
 <section className="mty-detail-section"><h3><MapPin size={19}/> Ubicaciones y horarios</h3>{item.locations.map(l=><div className="directory-reference-location" key={l.id}><MapPin size={19}/><div><strong>{l.name}</strong><p>{l.address}, {l.city}, {l.country}</p>{l.hours&&<p className="mty-hours"><Clock3 size={15}/> Horario de referencia: {l.hours}</p>}<a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(l.name+" "+l.address+" "+l.city+" "+l.country)} target="_blank" rel="noopener noreferrer">Ver ubicación <ArrowUpRight size={15}/></a></div></div>)}</section>
 {item.website&&<a className="mty-source-link" href={item.website} target="_blank" rel="noopener noreferrer">Información del establecimiento <ArrowUpRight size={15}/></a>}
 </div></dialog>;
}
