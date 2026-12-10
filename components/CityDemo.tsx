"use client";
import {useMemo,useState} from "react";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import {MerchantCard} from "@/components/StampCard";
import {demoVenues,type DemoVenue} from "@/lib/demo-city-venues";
import type {Business} from "@/lib/types";
import type {DirectoryPin} from "@/components/DirectoryMap";
import {MapPin,Clock,ArrowUpRight,Search,Gift} from "lucide-react";
const Map=dynamic(()=>import("@/components/DirectoryMap"),{ssr:false});
const palette:Record<string,[string,string,string,string[]]>={"café":["#5e3d2c","coffee","/brand/card-photos/cafe-noma-latte.webp",["Espresso","Cappuccino","Cold brew"]],"brunch":["#9c503a","coffee","/brand/card-photos/brunch-club.webp",["Tostada de aguacate","Huevos al gusto","Pancakes"]],"panadería":["#805331","coffee","/brand/card-photos/pan-mar.webp",["Croissant","Pan artesanal","Pastelería"]],"tacos":["#994b2b","restaurant","/brand/card-photos/taco-lumbre.webp",["Tacos de carne","Quesadilla","Agua fresca"]],"postres":["#8b4565","icecream","/brand/card-photos/dulce-frontera.webp",["Postre de la casa","Helado","Café"]]};
function design(v:DemoVenue){return palette[v.kind]||["#385b4d","restaurant","/brand/card-photos/brunch-club.webp",v.kind==="italiana"?["Pizza artesanal","Pasta fresca","Tiramisú"]:v.kind==="asiática"?["Entrante de la casa","Arroz","Plato principal"]:v.kind==="venezolana"?["Arepa","Cachapa","Jugo natural"]:["Entrante de temporada","Especialidad de la casa","Postre"]];}
const key=(v:DemoVenue)=>v.city+"-"+v.name;
const maps=(v:DemoVenue)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(v.lat!==null&&v.lng!==null?v.lat+","+v.lng:[v.name,v.address,v.zone,v.city,v.country].filter(Boolean).join(", "));
function business(v:DemoVenue):Business{const [color,icon]=design(v);return {id:key(v),name:v.name,slug:"demo",description:null,logo_url:null,category:v.kind,accent_color:color,card_text_color:"#ffffff",stamp_color:"#ffffff",card_background:design(v)[2],card_text:"Tarjeta de demostración",stamp_icon:icon,public_listing:false,active:true};}
function program(v:DemoVenue){return {type:"stamps" as const,reward_label:v.kind==="café"?"Café de cortesía":v.kind==="postres"?"Postre de cortesía":"Recompensa de la casa",reward_cost:8};}
export function CityDemo({initialCity="Tijuana",showCitySwitch=true}:{initialCity?:"Tijuana"|"Caracas";showCitySwitch?:boolean}){
 const [city,setCity]=useState<string>(initialCity),[zone,setZone]=useState("Todas"),[query,setQuery]=useState(""),[selected,setSelected]=useState<DemoVenue|null>(null),[saved,setSaved]=useState<string[]>([]);
 const venues=useMemo(()=>demoVenues.filter(v=>v.city===city&&(zone==="Todas"||v.zone===zone)&&[v.name,v.kind,v.zone].join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase())),[city,zone,query]);
 const exactPins:DirectoryPin[]=venues.flatMap(v=>v.lat===null||v.lng===null?[]:[{id:key(v),business_id:key(v),name:v.name,address:v.address||v.zone,city:v.city,country:v.country,lat:v.lat,lng:v.lng,businesses:{name:v.name,slug:"demo",category:v.kind},hasCard:saved.includes(key(v))}]);
 const center:[number,number]=city==="Tijuana"?(zone==="Hipódromo"?[32.5058,-116.9992]:zone==="La Cacho"?[32.52175,-117.02599]:[32.514,-117.014]):zone==="Baruta"?[10.483,-66.856]:zone==="Chacao"?[10.498,-66.850]:[10.490,-66.853];
 const zones=city==="Tijuana"?["Hipódromo","La Cacho"]:["Chacao","Baruta"];
 const zoneCenters:Record<string,[number,number]>={"Hipódromo":[32.5058,-116.9992],"La Cacho":[32.52175,-117.02599],"Chacao":[10.498,-66.850],"Baruta":[10.483,-66.856]};
 const pendingPins:DirectoryPin[]=zones.flatMap(z=>{const count=venues.filter(v=>v.zone===z&&(v.lat===null||v.lng===null)).length;if(!count)return [];const [lat,lng]=zoneCenters[z];return [{id:"pending:"+z,business_id:"pending:"+z,name:z+" · "+count+" ubicaciones pendientes (zona aproximada)",address:z,city,country:city==="Tijuana"?"México":"Venezuela",lat,lng,groupCount:count}];});
 const pins=[...exactPins,...pendingPins];
 function choosePin(p:DirectoryPin){if(p.groupCount){setZone(p.id.slice("pending:".length));setSelected(null);return;}setSelected(venues.find(v=>key(v)===p.id)||null);}

 function reset(){setSelected(null);setQuery("");}
 return <div className="city-demo">
 <div className="city-demo-intro"><span>DEMO · No son comercios afiliados</span><h2>Descubre tu ciudad</h2><p>Negocios reales, tarjetas y recompensas simuladas. Las imágenes de las tarjetas son diseños de ejemplo, no fotos de los locales. Los datos pendientes se indican en cada ficha.</p></div>
 {showCitySwitch&&<div className="city-demo-tabs">{["Tijuana","Caracas"].map(c=><button type="button" aria-pressed={city===c} key={c} onClick={()=>{setCity(c);setZone("Todas");reset()}}>{c}</button>)}</div>}
 <div className="city-demo-zones">{["Todas",...zones].map(z=><button type="button" aria-pressed={zone===z} key={z} onClick={()=>{setZone(z);reset()}}>{z}</button>)}</div>
 <label className="customer-map-search"><Search size={18}/><input aria-label="Buscar negocio" placeholder="Buscar por nombre o categoría" value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}}/></label>
 <div className="city-demo-map"><Map key={city+"-"+zone} locations={pins} center={center} zoom={zone==="Todas"?13:15} selectedId={selected?key(selected):null} onSelect={choosePin} onDismiss={()=>setSelected(null)}/></div>
 <p className="city-demo-meta">{venues.length} negocios · {exactPins.length} con ubicación exacta · {venues.length-exactPins.length} agrupados por zona. Los círculos numerados indican negocios con ubicación exacta pendiente.</p>
 {selected&&<article className="city-demo-detail"><div className="city-demo-detail-title"><h2>{selected.name}</h2><button type="button" onClick={()=>setSelected(null)} aria-label="Cerrar ficha">✕</button></div><p>{selected.kind} · {selected.zone}</p>
 <section className="demo-source-gallery"><h3>Fotos del establecimiento</h3><p>Consulta las fotografías publicadas por el negocio o en su ficha original. No se han incorporado a Kreyvi sin verificar los derechos de uso.</p><a className="button button-outline button-sm" href={selected.galleryUrl||selected.source} target="_blank" rel="noopener noreferrer">Ver fotografías originales <ArrowUpRight size={15}/></a></section>
 <MerchantCard business={business(selected)} program={program(selected)} balance={saved.includes(key(selected))?2:0}/>
 <button className="button button-dark" type="button" onClick={()=>setSaved(s=>s.includes(key(selected))?s.filter(k=>k!==key(selected)):[...s,key(selected)])}>{saved.includes(key(selected))?"Retirar tarjeta de prueba":"Añadir tarjeta de prueba"}</button>
 <h3><MapPin size={18}/> Ubicación</h3><p>{selected.address||"Dirección exacta pendiente de confirmar"} · {selected.zone}, {selected.city}</p>{selected.coordinateSource&&<a href={selected.coordinateSource} target="_blank" rel="noopener noreferrer">Fuente de coordenadas</a>}<a href={maps(selected)} target="_blank" rel="noopener noreferrer">Ver ubicación en Google Maps <ArrowUpRight size={14}/></a>
 <h3><Clock size={18}/> Horario publicado</h3><p>{selected.hours||"Pendiente de verificar"}</p>
 <h3>Carta y menú</h3>{selected.dishes?.length?<><p>Especialidades publicadas; consulta la carta original para los precios vigentes.</p><div className="city-demo-menu demo-menu-published">{selected.dishes.map(d=><div key={d}><strong>{d}</strong><small>Consultar precio en el local</small></div>)}</div></>:<p>La carta exacta aún no se ha incorporado.</p>}<a className="button button-outline button-sm" href={selected.menuUrl||selected.source} target="_blank" rel="noopener noreferrer">{selected.menuUrl?"Consultar carta publicada":"Consultar información del negocio"} <ArrowUpRight size={14}/></a>
 <p>Fuente de datos: <a href={selected.source} target="_blank" rel="noopener noreferrer">Consultar ficha o directorio original <ArrowUpRight size={14}/></a></p></article>}
 <h2>Tarjetas de demostración · {venues.length}</h2><div className="directory-results-grid">{venues.map(v=><article className="directory-card directory-card-rich directory-card-premium" key={key(v)}><div className="directory-merchant-card"><MerchantCard business={business(v)} program={program(v)} balance={saved.includes(key(v))?2:0}/></div><div className="directory-card-body"><strong>{v.name}</strong><p>{v.zone} · {v.kind}</p><small><Gift size={14}/> Recompensa simulada</small><p>{v.address||"Dirección pendiente"}</p><button className="button button-dark button-sm" type="button" onClick={()=>{setSelected(v);window.setTimeout(()=>document.querySelector(".city-demo-detail")?.scrollIntoView({behavior:"smooth",block:"start"}),0)}}>Ver ficha</button></div></article>)}</div>
 </div>;
}
