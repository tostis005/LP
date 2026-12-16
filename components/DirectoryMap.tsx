"use client";
import {MapContainer,TileLayer,Marker,useMap,useMapEvents} from "react-leaflet";
import {divIcon,latLngBounds} from "leaflet";
import {Plus,Minus,Maximize2} from "lucide-react";
import {useEffect,useMemo,useRef,useState} from "react";
import {KreyviLoading} from "@/components/KreyviLoading";
import type {Location} from "@/lib/types";
import type {MapViewport} from "@/lib/directory-viewport";

export type DirectoryPin=Omit<Location,"businesses">&{
 businesses?:{name:string;category:string|null;slug:string;accent_color?:string;description?:string|null;stamp_icon?:string|null;stamp_color?:string|null};
 offerText?:string;
 hasCard?:boolean;
 cardId?:string;
 /** Demo-only neighborhood count, not an individual business coordinate. */
 groupCount?:number;
};
function ResizeMap({locations,fitAll=false}:{locations:DirectoryPin[];fitAll?:boolean}){
 const map=useMap();
 const signature=JSON.stringify(locations.map(p=>[p.lat,p.lng]));
 useEffect(()=>{const points=JSON.parse(signature) as [number,number][];const node=map.getContainer();let frame=0;const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{map.invalidateSize({pan:false,debounceMoveend:true});if(fitAll&&points.length>1&&node.clientWidth>0&&node.clientHeight>0){map.fitBounds(latLngBounds(points),{paddingTopLeft:[40,60],paddingBottomRight:[65,25],maxZoom:16,animate:false});}})};const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;observer?.observe(node);resize();return()=>{observer?.disconnect();cancelAnimationFrame(frame)}},[map,fitAll,signature]);
 return null;
}
function Recenter({center,zoom}:{center:[number,number];zoom:number}){
 const map=useMap();
 const [lat,lng]=center;
 useEffect(()=>{const current=map.getCenter();if(current.lat!==lat||current.lng!==lng)map.setView([lat,lng],Math.abs(current.lat-lat)+Math.abs(current.lng-lng)>.15?zoom:Math.max(map.getZoom(),zoom),{animate:false})},[lat,lng,map,zoom]);
 return null;
}
/** Marcador independiente de la categoría: estrella rellena = tarjeta guardada. */
function pinIcon(hasCard:boolean,selected=false){
 const star='<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="25" height="25" aria-hidden="true" fill="'+(hasCard?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2.8 2.85 5.8 6.4.93-4.63 4.52 1.1 6.38L12 17.4l-5.72 3.03 1.1-6.38-4.63-4.52 6.4-.93L12 2.8Z"/></svg>';
 return divIcon({
  className:"loyally-map-marker",
  html:'<span class="loyally-map-pin '+(hasCard?'is-owned':'is-unowned')+(selected?' is-selected':'')+'"><span class="loyally-map-symbol">'+star+'</span></span>',
  iconSize:[46,53],iconAnchor:[23,52],popupAnchor:[0,-48]
 });
}
function pendingGroupIcon(count:number){
 return divIcon({className:"loyally-map-marker",html:'<span class="demo-zone-pending-pin" aria-hidden="true">'+Math.max(1,Math.floor(count))+'</span>',iconSize:[44,44],iconAnchor:[22,22]});
}
/** El marcador selecciona el negocio; no abre un segundo popup de Leaflet. */
function Pins({locations,onSelect,selectedId}:{locations:DirectoryPin[];onSelect?:(pin:DirectoryPin)=>void;selectedId?:string|null}){
 const icons=useMemo(()=>new Map(locations.map(l=>[l.id,l.groupCount?pendingGroupIcon(l.groupCount):pinIcon(Boolean(l.hasCard),l.id===selectedId)])),[locations,selectedId]);
 return <>{locations.map(x=><Marker key={x.id} position={[x.lat,x.lng]} icon={icons.get(x.id)!}
  title={x.businesses?.name||x.name} bubblingMouseEvents={false}
  eventHandlers={{click:()=>onSelect?.(x)}}/>)}</>;
}
function DismissOnMapClick({onDismiss}:{onDismiss?:()=>void}){
 useMapEvents({click:()=>onDismiss?.()});
 return null;
}
function ViewportReporter({onViewportChange}:{onViewportChange?:(bounds:MapViewport)=>void}){
 const map=useMap();
 const last=useRef("");
 function report(){if(!onViewportChange)return;const b=map.getBounds();const next={south:b.getSouth(),north:b.getNorth(),west:b.getWest(),east:b.getEast()};const signature=JSON.stringify(next);if(signature!==last.current){last.current=signature;onViewportChange(next);}}
 useMapEvents({moveend:report,zoomend:report,resize:report});
 useEffect(()=>{report()},[map,onViewportChange]);
 return null;
}
function MapTools({locations,center,zoom}:{locations:DirectoryPin[];center:[number,number];zoom:number}){
 const map=useMap();
 const [level,setLevel]=useState(map.getZoom());
 useMapEvents({zoomend:()=>setLevel(map.getZoom())});
 function fit(){if(locations.length>1)map.fitBounds(latLngBounds(locations.map(p=>[p.lat,p.lng] as [number,number])),{padding:[35,35],maxZoom:16,animate:false});else map.setView(locations.length?[locations[0].lat,locations[0].lng]:center,zoom,{animate:false});}
 return <div className="directory-map-tools" role="group" aria-label="Controles del mapa" onClick={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()}><button type="button" aria-label="Acercar mapa" title="Acercar mapa" disabled={level>=map.getMaxZoom()} onClick={()=>map.zoomIn()}><Plus size={21}/></button><button type="button" aria-label="Alejar mapa" title="Alejar mapa" disabled={level<=map.getMinZoom()} onClick={()=>map.zoomOut()}><Minus size={21}/></button><button type="button" aria-label="Ver todos los negocios en el mapa" title="Ver todos los negocios" onClick={fit}><Maximize2 size={18}/></button></div>;
}
export default function DirectoryMap({locations,center,onSelect,selectedId,onDismiss,zoom,onViewportChange,fitAll=false}:{locations:DirectoryPin[];center:[number,number];onSelect?:(pin:DirectoryPin)=>void;selectedId?:string|null;onDismiss?:()=>void;zoom?:number;fitAll?:boolean;onViewportChange?:(bounds:MapViewport)=>void}){
 const initialZoom=zoom??(locations.length===1?16:13);
 const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
 const [attempt,setAttempt]=useState(0);
 const loadedTiles=useRef(0);
 const tileEvents=useMemo(()=>({
  tileload:()=>{loadedTiles.current+=1;},
  load:()=>{setStatus(loadedTiles.current>0?"ready":"error");}
 }),[]);
 useEffect(()=>{if(status!=="loading")return;const timer=window.setTimeout(()=>setStatus("error"),12000);return()=>window.clearTimeout(timer)},[status,attempt]);
 function retry(){loadedTiles.current=0;setStatus("loading");setAttempt(n=>n+1);}
 // The local filter is mounted before the tiles: no external SVG fetch or
 // unfiltered frame while waiting for a separate palette asset.
 return <div className="kreyvi-map-shell"><svg width="0" height="0" aria-hidden="true" style={{position:"absolute",pointerEvents:"none"}}><defs>
  <filter id="kreyvi-map-cream-wine" colorInterpolationFilters="sRGB">
   <feColorMatrix type="matrix" values=".55 .25 .10 0 .10  .12 .71 .08 0 .035  .14 .40 .34 0 .045  0 0 0 1 0"/>
  </filter>
 </defs></svg><MapContainer key={attempt} center={center} zoom={initialZoom} fadeAnimation={false} zoomAnimation={false} scrollWheelZoom={true} touchZoom={true} doubleClickZoom={true} zoomControl={false} minZoom={3} maxZoom={19} style={{height:"100%",width:"100%",borderRadius:18}}>
  <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" eventHandlers={tileEvents}/>
  <ResizeMap locations={locations} fitAll={fitAll}/>
  <MapTools locations={locations} center={center} zoom={initialZoom}/>
  {!fitAll&&<Recenter center={center} zoom={initialZoom}/>}
  <DismissOnMapClick onDismiss={onDismiss}/>
  <ViewportReporter onViewportChange={onViewportChange}/>
  <Pins locations={locations} onSelect={onSelect} selectedId={selectedId}/>
 </MapContainer>{status!=="ready"&&<div className="kreyvi-map-placeholder kreyvi-map-overlay">{status==="loading"?<KreyviLoading compact label="Cargando mapa y ubicaciones"/>:<div className="kreyvi-map-error" role="status"><p>No se ha podido cargar el mapa.</p><button type="button" className="button button-outline" onClick={retry}>Reintentar</button></div>}</div>}</div>;
}
