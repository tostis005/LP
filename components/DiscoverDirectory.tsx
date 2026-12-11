"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {KreyviLoading} from "@/components/KreyviLoading";
import {migrateSavedCards} from "@/lib/client/migrate-saved-cards";
import {isLegacyFixture} from "@/lib/showcase-directory";
import dynamic from "next/dynamic";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import {Compass,MapPin,Navigation,Search,ArrowUpRight,Check,Gift,SlidersHorizontal,X} from "lucide-react";
import type {Account} from "@/components/AppFrame";
import {StampMark} from "@/components/StampMarks";
import {db} from "@/lib/supabase";
import {cardStateChanged,useLiveCardBalances} from "@/lib/client/live-card-balances";
import type {Location,Business,Program,Membership} from "@/lib/types";
import {MerchantCard} from "@/components/StampCard";
import {LoyaltyCard} from "@/components/LoyaltyCard";
import {logoImageUrl} from "@/lib/asset-images";
import {cardBackgroundUrl,showcaseCardPhoto} from "@/lib/card-images";
import {BUSINESS_CATEGORIES,PROGRAM_TYPES,categoryStampKind} from "@/lib/business-categories";
import {programPromise} from "@/lib/program-presentation";
import type {MilestoneRule} from "@/lib/milestones";
import type {DirectoryPin} from "@/components/DirectoryMap";
import {inMapViewport,type MapViewport} from "@/lib/directory-viewport";
import {MONTERREY_REFERENCES,type MonterreyReference} from "@/lib/monterrey-references";
import {MonterreyReferenceCards,MonterreyReferenceDetail} from "@/components/MonterreyReferenceCards";
type Entry=Location&{businesses:Business;visible?:boolean};
const DirectoryMapView=dynamic(()=>import("@/components/DirectoryMap"),{ssr:false,loading:()=> <div className="kreyvi-map-placeholder"><KreyviLoading compact label="Preparando el mapa de negocios"/></div>});

function mergeDirectory(live:Entry[]):Entry[]{return live.filter(e=>!!e.businesses&&!isLegacyFixture(e.businesses?.slug));}
const monterreyMetro=new Set(["Monterrey","Apodaca","Cadereyta Jiménez","Ciénega de Flores","General Escobedo","García","Guadalupe","Juárez","San Nicolás de los Garza","San Pedro Garza García","Santa Catarina","Santiago"]);
const searchCity=(e:Entry)=>monterreyMetro.has(e.city)?"Monterrey área metropolitana":"";
const listingName=(e:Entry)=>e.name===e.businesses.name?e.businesses.name:e.name;
const listingSlug=(e:Entry)=>e.businesses.slug;
export function DiscoverDirectory({account}:{account:Account}){
 const [entries,setEntries]=useState<Entry[]>(()=>mergeDirectory([]));
 const [programs,setPrograms]=useState<Program[]>([]);
 const [markers,setMarkers]=useState<Record<string,MilestoneRule[]>>({});
 const [myCards,setMyCards]=useState<Record<string,string>>({});
 const [membersById,setMembersById]=useState<Record<string,Membership>>({});
 const [openCardId,setOpenCardId]=useState<string|null>(null),[openLocationId,setOpenLocationId]=useState<string>();
 const [referenceDetail,setReferenceDetail]=useState<MonterreyReference|null>(null);
 const [filter,setFilter]=useState(""),[category,setCategory]=useState("Todos"),[rewardType,setRewardType]=useState("Todos"),[selectedId,setSelectedId]=useState<string|null>(null),[filtersOpen,setFiltersOpen]=useState(false);
 const [center,setCenter]=useState<[number,number]>([25.6866,-100.3161]),[hasLocation,setHasLocation]=useState(false);
 const [viewport,setViewport]=useState<MapViewport|null>(null),[showAll,setShowAll]=useState(false);
 const onViewportChange=useCallback((next:MapViewport)=>{setViewport(next);setShowAll(false)},[]);
 const [error,setError]=useState(""),[loading,setLoading]=useState(true),[directoryFailed,setDirectoryFailed]=useState(false);
 useEffect(()=>{let active=true;setLoading(true);setDirectoryFailed(false);
  async function load(){
  try{
  await migrateSavedCards(account.user.id).catch(()=>{});
   const [loc,members,p]=await Promise.all([
   db().from("business_locations").select("*,businesses(*)").eq("visible",true).limit(500),
   db().from("loyalty_memberships").select("id,business_id,customer_id,balance,total_earned,created_at,card_token,customer_favorite,customer_hidden").eq("customer_id",account.user.id),
   db().from("loyalty_programs").select("*").limit(500)
  ]);
  if(!active)return;
  if(loc.error||members.error||p.error)setDirectoryFailed(true);
  if(members.error)setError(members.error.message);
  if(loc.error)setError(loc.error.message);else setEntries(mergeDirectory((loc.data||[]) as Entry[]));
  if(p.error)setError(p.error.message);else setPrograms((p.data||[]) as Program[]);
  const mark=await db().rpc("directory_stamp_markers");if(active&&!mark.error)setMarkers(Object.fromEntries((mark.data||[]).map((r:{business_id:string;rules:MilestoneRule[]})=>[r.business_id,r.rules])));
  const owned=(members.data||[]) as Membership[];
  setMyCards(Object.fromEntries(owned.filter(x=>!x.customer_hidden).map(x=>[x.business_id,x.id])));
  setMembersById(Object.fromEntries(owned.map(x=>[x.id,x])));
  }catch(e){if(active){setDirectoryFailed(true);setError((e as Error).message);}}finally{if(active)setLoading(false);}
 }void load();return()=>{active=false};},[account.user.id]);
 useEffect(()=>{const listener=(event:Event)=>{const {id,...patch}=(event as CustomEvent<{id:string;customer_favorite?:boolean;customer_hidden?:boolean}>).detail;setMembersById(prev=>{const m=prev[id];return m?{...prev,[id]:{...m,...patch}}:prev;});};window.addEventListener("kreyvi:card-display-changed",listener);return()=>window.removeEventListener("kreyvi:card-display-changed",listener);},[]);
 useEffect(()=>{setMyCards(Object.fromEntries(Object.values(membersById).filter(x=>!x.customer_hidden).map(x=>[x.business_id,x.id])));},[membersById]);
 useLiveCardBalances(account.user.id,!!openCardId,rows=>{if(!cardStateChanged(Object.values(membersById),rows))return;const byId=new Map(rows.map(r=>[r.id,r]));setMembersById(prev=>Object.fromEntries(Object.entries(prev).map(([id,m])=>[id,{...m,...byId.get(id)}])));});
 const hiddenBusinesses=new Set(Object.values(membersById).filter(x=>x.customer_hidden).map(x=>x.business_id));
 function locate(){
  if(!navigator.geolocation){setError("Tu navegador no puede consultar la ubicación.");return}
  navigator.geolocation.getCurrentPosition(p=>{setCenter([p.coords.latitude,p.coords.longitude]);setHasLocation(true);setError("")},
   ()=>setError("No hemos podido conocer tu ubicación. Seguimos mostrando los negocios disponibles."),{enableHighAccuracy:false,timeout:8000});
 }
 useEffect(()=>{setSelectedId(null)},[filter,category,rewardType]);
 const categories=["Todos",...BUSINESS_CATEGORIES.map(x=>x.name).filter(x=>entries.some(e=>e.businesses?.category===x)||MONTERREY_REFERENCES.some(e=>e.category===x))];
 const programByBusiness=useMemo(()=>new Map(programs.map(p=>[p.business_id,p])),[programs]);
 const distance=(e:Entry)=>{if(!Number.isFinite(e.lat)||!Number.isFinite(e.lng))return Number.POSITIVE_INFINITY;const [a,b]=center,deg=Math.PI/180;const x=(e.lng-b)*Math.cos((a+e.lat)/2*deg),y=e.lat-a;return Math.round(Math.sqrt(x*x+y*y)*111.2*10)/10};
 const filtered=useMemo(()=>entries.filter(e=>
  e.businesses?.active&&e.businesses?.public_listing&&
  (category==="Todos"||e.businesses?.category===category)&&
  (rewardType==="Todos"||(programByBusiness.get(e.business_id))?.type===rewardType)&&
  [e.businesses?.name,e.businesses?.description,e.name,e.city,e.country,e.address,searchCity(e),programByBusiness.get(e.business_id)?.reward_label]
   .join(" ").toLocaleLowerCase().includes(filter.toLocaleLowerCase())
 ).sort((a,b)=>hasLocation?distance(a)-distance(b):a.businesses.name.localeCompare(b.businesses.name,"es")),[entries,category,rewardType,filter,center,hasLocation,programByBusiness]);
 const newBusinesses=filtered.filter(e=>!myCards[e.business_id]);
 const availableEntries=entries.filter(e=>e.businesses?.active&&e.businesses?.public_listing);
 const allCardsOwned=availableEntries.length>0&&availableEntries.every(e=>!!myCards[e.business_id]);
 const matchingCardsOwned=filtered.length>0&&newBusinesses.length===0;
 const hasFilters=!!filter.trim()||category!=="Todos"||rewardType!=="Todos";
 function clearFilters(){setFilter("");setCategory("Todos");setRewardType("Todos");}
 const normalizedName=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const liveNames=new Set(availableEntries.filter(e=>monterreyMetro.has(e.city)).map(e=>normalizedName(e.businesses.name)));
 const referenceMatches=rewardType==="Todos"?MONTERREY_REFERENCES.filter(r=>!liveNames.has(normalizedName(r.name))&&(category==="Todos"||r.category===category)&&[r.name,r.category,"Monterrey San Pedro Garza García",...r.locations.map(l=>l.address)].join(" ").toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase())):[];
 // Addresses without coordinates are listed by city, never assigned invented map pins.
 const sanPedroInView=!viewport||viewport.south<=25.70&&viewport.north>=25.60&&viewport.west<=-100.30&&viewport.east>=-100.45;
 const referenceList=showAll||filter.trim()||sanPedroInView?referenceMatches:[];
 const referencePins:DirectoryPin[]=referenceMatches.flatMap(r=>r.locations.flatMap(l=>l.lat!==null&&l.lng!==null?[{...l,lat:l.lat,lng:l.lng,business_id:r.id,referenceOnly:true,coordinate_precision:"address",businesses:{name:r.name,category:r.category,slug:r.id}}]:[]));
 const pins:DirectoryPin[]=filtered.filter(e=>Number.isFinite(e.lat)&&Number.isFinite(e.lng)).map(e=>({...e,hasCard:Boolean(myCards[e.business_id]),cardId:myCards[e.business_id],offerText:programPromise(programByBusiness.get(e.business_id))}));
 pins.push(...referencePins);
 // Una pulsación en un marcador no debe recentrar el mapa y perder la posición del usuario.
 const firstLocated=filtered.find(e=>Number.isFinite(e.lat)&&Number.isFinite(e.lng))||referencePins[0];
 const searchAcross=!hasLocation&&!filter.trim()&&category==="Todos"&&rewardType==="Todos";
 const mapCenter=useMemo<[number,number]>(()=>hasLocation?center:searchAcross?[25.6866,-100.3161]:firstLocated?[firstLocated.lat,firstLocated.lng]:[25.6866,-100.3161],[hasLocation,center,searchAcross,firstLocated?.lat,firstLocated?.lng]);
 const selected=selectedId?filtered.find(entry=>entry.id===selectedId)||null:null;
 const selectedPhoto=selected?(selected.businesses.card_photo_url||showcaseCardPhoto(selected.businesses.slug,selected.businesses.card_background)||cardBackgroundUrl(selected.businesses.card_background)):undefined;
 const selectedCard=selected?myCards[selected.business_id]:null;
 const selectedProgram=selected?(programByBusiness.get(selected.business_id)):undefined;
 const viewingMembership=openCardId?membersById[openCardId]:undefined;
 const viewingBusiness=viewingMembership?entries.find(e=>e.business_id===viewingMembership.business_id)?.businesses:undefined;
 const eligibleEntries=filtered;
 const visibleEntries=showAll||!viewport?eligibleEntries:eligibleEntries.filter(e=>inMapViewport(e,viewport));
 const candidates=filter.trim()&&!showAll&&viewport?[...visibleEntries,...eligibleEntries.filter(e=>!Number.isFinite(e.lat)||!Number.isFinite(e.lng))]:visibleEntries;
 const byBusiness=new Map<string,Entry>();
 for(const entry of candidates){const previous=byBusiness.get(entry.business_id);if(!previous||distance(entry)<distance(previous))byBusiness.set(entry.business_id,entry);}
 const listEntries=Array.from(byBusiness.values());
 const branchCounts=new Map<string,number>();
 for(const entry of availableEntries)branchCounts.set(entry.business_id,(branchCounts.get(entry.business_id)||0)+1);
 const outsideViewport=!showAll&&!!viewport&&listEntries.length<new Set(eligibleEntries.map(e=>e.business_id)).size;
 return <>
  {error&&<div className="alert error" role="alert">{error}</div>}
  <div className="customer-discover-tools">
   <div className="customer-map-search">
    <Search size={19}/><input aria-label="Buscar negocios" placeholder="Busca por negocio, ciudad o categoría..." value={filter} onChange={e=>setFilter(e.target.value)}/>
    {filter&&<button type="button" onClick={()=>setFilter("")} aria-label="Borrar búsqueda"><X size={18}/></button>}
   </div>
   <div className="customer-discover-filterbar">
    <div className="customer-discover-filter-header">
     <span className="customer-discover-filter-label">Categorías</span>
     <button type="button" className={"customer-filter-toggle"+(filtersOpen||rewardType!=="Todos"?" active":"")} aria-expanded={filtersOpen} aria-controls="discover-reward-filters" onClick={()=>setFiltersOpen(open=>!open)}><SlidersHorizontal size={17}/> Filtros{rewardType!=="Todos"?" · 1":""}</button>
    </div>
    <div className="customer-map-categories" role="group" aria-label="Categorías de negocios">{categories.map(c=><button key={c} type="button" className={"filter-chip"+(category===c?" selected":"")} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c!=="Todos"&&<StampMark kind={categoryStampKind(c)} size={16}/>} {c}</button>)}</div>
   </div>
   {filtersOpen&&<div id="discover-reward-filters" className="customer-map-filter-panel">
    <label>Tipo de recompensa <select aria-label="Tipo de recompensa" value={rewardType} onChange={e=>setRewardType(e.target.value)}>{["Todos",...PROGRAM_TYPES.map(x=>x.id)].map(t=><option key={t} value={t}>{t==="Todos"?"Todas":PROGRAM_TYPES.find(x=>x.id===t)?.label}</option>)}</select></label>
    {rewardType!=="Todos"&&<button type="button" onClick={()=>setRewardType("Todos")}>Limpiar</button>}
   </div>}
   <div className="customer-map-legend-row">
    <div className="directory-map-legend" aria-label="Significado de las estrellas">
     <span><span className="map-legend-star filled" aria-hidden="true">★</span> Ya tengo tarjeta</span>
     <span><span className="map-legend-star outline" aria-hidden="true">☆</span> Aún no la tengo</span>
     {!!referencePins.length&&<span><MapPin size={16}/> Otros negocios</span>}
    </div>
   </div>
  </div>
  <section className="customer-map-stage" aria-label="Explorar negocios en el mapa">
   <div className="directory-map directory-map-primary">{loading?<div className="kreyvi-map-placeholder"><KreyviLoading compact label="Cargando negocios"/></div>:directoryFailed&&entries.length===0?<div className="kreyvi-map-placeholder"><p>No se han podido cargar los negocios.</p></div>:<DirectoryMapView locations={pins} onSelect={pin=>{if(pin.referenceOnly){setSelectedId(null);setReferenceDetail(referenceMatches.find(r=>r.id===pin.business_id)||null)}else setSelectedId(pin.id)}} selectedId={selectedId} onDismiss={()=>setSelectedId(null)} center={mapCenter} zoom={searchAcross?11:undefined} onViewportChange={onViewportChange}/>}</div>
   <button type="button" className="customer-map-locate" onClick={locate} aria-label={hasLocation?"Actualizar mi ubicación":"Encontrar negocios cerca de mí"} title="Mi ubicación"><Navigation size={20}/></button>
   {selected&&<article className="customer-map-business-card" aria-label={"Negocio seleccionado: "+listingName(selected)}>
    <button type="button" className="customer-map-card-close" onClick={()=>setSelectedId(null)} aria-label="Cerrar ficha del negocio"><X size={18}/></button>
    <div className="customer-map-business-heading">
     <div className={"customer-map-business-icon"+(selectedPhoto?" has-photo":"")} style={{backgroundColor:selected.businesses.accent_color||"#7c2944",backgroundImage:selectedPhoto?"url("+JSON.stringify(selectedPhoto)+")":undefined}}>
      {!selectedPhoto&&(selected.businesses.logo_url?<img src={logoImageUrl(selected.businesses.logo_url,96)} alt="" loading="lazy" decoding="async"/>:<StampMark kind={selected.businesses.stamp_icon||categoryStampKind(selected.businesses.category)} size={29} color={selected.businesses.stamp_color||"#fff"}/>)}
     </div>
     <div className="customer-map-business-name"><h2>{listingName(selected)}</h2><span>{selected.businesses.category||"Negocio local"} · {hasLocation&&Number.isFinite(distance(selected))?distance(selected)+" km aprox.":selected.city}</span></div>
     {<span className={"customer-map-ownership"+(selectedCard?" owned":"")}>{selectedCard?"La tengo":hiddenBusinesses.has(selected.business_id)?"Retirada":"Me falta"}</span>}
    </div>
    {selected.coordinate_precision==="address"&&<p className="directory-location">Ubicación aproximada por dirección</p>}
    {selectedProgram&&<p className="customer-map-business-reward">{programPromise(selectedProgram)}</p>}
    <div className="customer-map-business-actions">
     {selectedCard?
      <button type="button" className="customer-map-primary-action" onClick={()=>{setOpenLocationId(selected.id);setOpenCardId(selectedCard)}}>Ver tarjeta</button>:
      <Link href={"/unirse/"+encodeURIComponent(listingSlug(selected))+"?location="+encodeURIComponent(selected.id)} className="customer-map-primary-action">{hiddenBusinesses.has(selected.business_id)?"Recuperar tarjeta":"Añadir tarjeta"}</Link>}
     <a className="customer-map-secondary-action" href={"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(Number.isFinite(selected.lat)&&Number.isFinite(selected.lng)?selected.lat+","+selected.lng:selected.name+" "+selected.address)} target="_blank" rel="noopener noreferrer"><Navigation size={16}/> Cómo llegar</a>
    </div>
   </article>}
  </section>
  {!loading&&!directoryFailed&&eligibleEntries.length>0&&<div className="customer-discover-results-heading"><h2>{showAll?"Descubre negocios":"Negocios en esta zona"}</h2>{(outsideViewport||showAll)&&<button type="button" className="directory-area-toggle" onClick={()=>setShowAll(v=>!v)}>{showAll?"Ver esta zona":"Ver todos"}</button>}</div>}
  <div className="directory-results-grid">
   {loading?<div className="empty-state compact" role="status"><Compass size={26}/><h3>Buscando negocios…</h3></div>:directoryFailed&&listEntries.length===0?<div className="empty-state compact"><Compass size={26}/><h3>No hemos podido cargar todos los negocios</h3><p>Vuelve a abrir esta sección para intentarlo de nuevo.</p></div>:listEntries.length===0&&referenceList.length>0?null:listEntries.length===0?<div className="customer-discover-empty" role="status">
    {outsideViewport?<><span className="customer-discover-empty-icon"><Compass size={23}/></span><div><h3>No hay negocios en esta zona</h3><p>Mueve el mapa o aléjalo para explorar otros lugares.</p></div><button className="button button-outline button-sm" type="button" onClick={()=>setShowAll(true)}>Ver todos</button></>:allCardsOwned?<><span className="customer-discover-empty-icon"><Check size={23}/></span><div><h3>¡Ya tienes todas las tarjetas disponibles!</h3><p>Mientras llegan nuevos negocios, puedes consultar tus tarjetas y explorar sus ubicaciones en el mapa.</p></div><Link className="button button-outline button-sm" href="/app">Mis tarjetas <ArrowUpRight size={15}/></Link></>:matchingCardsOwned?<><span className="customer-discover-empty-icon"><Check size={23}/></span><div><h3>Ya tienes las tarjetas de esta selección</h3><p>Prueba otras categorías para descubrir nuevos negocios.</p></div><button className="button button-outline button-sm" type="button" onClick={clearFilters}>Ver todos</button></>:<><span className="customer-discover-empty-icon"><Compass size={23}/></span><div><h3>{hasFilters?"No encontramos negocios con estos filtros":"Pronto podrás descubrir nuevos negocios"}</h3><p>{hasFilters?"Cambia la búsqueda o elimina los filtros.":"Los nuevos establecimientos aparecerán aquí cuando estén disponibles."}</p></div>{hasFilters&&<button className="button button-outline button-sm" type="button" onClick={clearFilters}>Quitar filtros</button>}</>}
   </div>:
   listEntries.map(e=>{const program=programByBusiness.get(e.business_id),cardId=myCards[e.business_id],already=!!cardId;return <article key={e.business_id} className="directory-card directory-card-rich directory-card-premium directory-card-clickable" onClick={event=>{
     // Keep the native card action as the single navigation target; independent links still work.
     if(event.defaultPrevented||!(event.target instanceof Element)||event.target.closest("a,button,input,select,textarea,[role=button],[role=link]"))return;
     if(window.getSelection()?.toString())return;
     event.currentTarget.querySelector<HTMLElement>("[data-directory-card-action]")?.click();
    }}>
    <div className="directory-merchant-card">{<MerchantCard business={e.businesses} program={program} balance={cardId?membersById[cardId]?.balance||0:0} milestones={markers[e.business_id]}/>}{already&&<span className="directory-merchant-owned"><Check size={13}/> Ya tienes tarjeta</span>}</div>
    <div className="directory-card-body">
     <div className="directory-card-heading"><strong>{e.businesses.name}</strong></div>
     {e.businesses.description&&<p className="directory-business-description">{e.businesses.description}</p>}
     {program&&<div className="directory-reward-highlight"><span><Gift size={16}/> Recompensa</span><strong>{programPromise(program)}</strong></div>}
     <p className="directory-location"><MapPin size={15}/><span>{(branchCounts.get(e.business_id)||0)>1?`${branchCounts.get(e.business_id)} sucursales · ${e.city}, ${e.country}`:<>{e.address} · {e.city}, {e.country}{e.coordinate_precision==="address"?" · Ubicación aproximada":""}</>}</span></p>
     {(!Number.isFinite(e.lat)||!Number.isFinite(e.lng))&&<a className="button button-sm" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(e.name+" "+e.address)} target="_blank" rel="noopener noreferrer">Buscar dirección en el mapa</a>}
     <div className="directory-card-footer">
      {hasLocation&&Number.isFinite(distance(e))&&<span className="distance-tag">{distance(e)} km aprox.</span>}
      {already?<button type="button" onClick={()=>{setOpenLocationId(e.id);setOpenCardId(cardId)}} className="button button-dark button-sm" data-directory-card-action aria-label={"Ver tarjeta de "+e.businesses.name}>Ver tarjeta <ArrowUpRight size={16}/></button>:
        <Link href={"/unirse/"+encodeURIComponent(listingSlug(e))+"?location="+encodeURIComponent(e.id)} className="button button-dark button-sm" data-directory-card-action aria-label={(hiddenBusinesses.has(e.business_id)?"Recuperar tarjeta de ":"Conseguir tarjeta de ")+e.businesses.name}>{hiddenBusinesses.has(e.business_id)?"Recuperar tarjeta":"Conseguir tarjeta"} <ArrowUpRight size={16}/></Link>}
     </div>
    </div>
   </article>})}
  </div>
  {!loading&&<MonterreyReferenceCards items={referenceList} onOpen={setReferenceDetail}/>}
  {referenceDetail&&<MonterreyReferenceDetail key={referenceDetail.id} item={referenceDetail} onClose={()=>setReferenceDetail(null)}/>}
  {viewingMembership&&viewingBusiness&&<LoyaltyCard key={viewingMembership.id} membership={viewingMembership} business={viewingBusiness} program={programByBusiness.get(viewingMembership.business_id)} autoOpen modalOnly preferredLocation={openLocationId} onClose={()=>setOpenCardId(null)}/>}
 </>;
}
