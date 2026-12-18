"use client";
import {trackProfile} from "@/lib/business-profile";
import {useEffect,useState} from "react";
import {Utensils,RefreshCw,ChevronDown} from "lucide-react";
import {MenuLanguagePicker} from "@/components/MenuLanguagePicker";
import {menuLanguage,menuText,menuPrice,type PublicMenu} from "@/lib/business-menu";
import {catalogDishPhoto,catalogDishReference} from "@/lib/catalog-profile";
import {logoImageUrl,retryArturosOfficialPhoto} from "@/lib/asset-images";
import "./business-menu.css";
const labels:Record<string,{title:string;language:string;fallback:string;price:string}>={es:{title:"Carta y menú",language:"Idioma de la carta",fallback:"Algunos textos se muestran en su idioma original.",price:"Consultar precio"},en:{title:"Menu",language:"Menu language",fallback:"Some text is shown in the original language.",price:"Ask for price"},fr:{title:"Carte",language:"Langue de la carte",fallback:"Certains textes sont dans la langue originale.",price:"Prix sur demande"},de:{title:"Speisekarte",language:"Sprache",fallback:"Einige Texte erscheinen in der Originalsprache.",price:"Preis auf Anfrage"},it:{title:"Menù",language:"Lingua del menù",fallback:"Alcuni testi sono nella lingua originale.",price:"Prezzo su richiesta"},pt:{title:"Menu",language:"Idioma do menu",fallback:"Alguns textos estão no idioma original.",price:"Consultar preço"}};
export function MenuContents({menu,language,catalog=false}:{menu:PublicMenu;language:string;catalog?:boolean}){
 const copy=labels[language]||labels.en;
 const fallback=menu.categories.some(c=>menuText(c.translations,language,menu.default_language).fallback||c.items.some(i=>menuText(i.translations,language,menu.default_language).fallback));
 return <div className="business-menu-content" lang={language} dir={["ar","he","fa","ur"].includes(language.split("-")[0])?"rtl":"ltr"}>
  {fallback&&<p className="menu-fallback">{copy.fallback} ({menuLanguage(menu.default_language)})</p>}
  {catalog&&menu.categories.some(c=>c.items.some(i=>!i.image_url))&&<p className="menu-fallback">Imágenes ilustrativas generadas con IA. Las referencias de categoría no representan el plato exacto.</p>}
  {menu.categories.map(cat=><section key={cat.id} className="menu-public-category"><h3>{menuText(cat.translations,language,menu.default_language).name}</h3>
   {cat.items.map(dish=>{const text=menuText(dish.translations,language,menu.default_language);const generated=catalog&&!dish.image_url?catalogDishPhoto(text.name):undefined;const reference=catalog&&!dish.image_url&&!generated?catalogDishReference(text.name,menuText(cat.translations,language,menu.default_language).name):undefined;const image=dish.image_url||generated||reference?.url;return <article key={dish.id} className="menu-public-item">
    {image?<img src={logoImageUrl(image,512)} alt={reference?reference.label:generated?"Imagen ilustrativa generada para "+text.name:text.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{if(retryArturosOfficialPhoto(e.currentTarget,dish.image_url))return;if(catalog){const fallback="/catalog/reference/menu-neutral.svg";if(!e.currentTarget.src.endsWith(fallback)){e.currentTarget.src=fallback;e.currentTarget.alt="Imagen no disponible";}}}}/>:null}
    <div className="menu-public-copy"><strong>{text.name}</strong>{reference&&<small className="menu-image-reference">{reference.url.endsWith(".svg")?"Sin foto específica":"Imagen de referencia · "+reference.label}</small>}{text.description&&<p>{text.description}</p>}</div>
    {(!catalog||dish.price_cents!==null)&&<span className="menu-public-price">{dish.price_cents===null?copy.price:menuPrice(dish.price_cents,menu.currency,language)}</span>}
   </article>})}
  </section>)}
 </div>;
}
export function BusinessMenu({slug,publishedMenu}:{slug:string;publishedMenu?:PublicMenu|null}){
 const [menu,setMenu]=useState<PublicMenu|null>(null),[language,setLanguage]=useState(""),[loadedSlug,setLoadedSlug]=useState(""),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{
  if(publishedMenu!==undefined)return;
  let alive=true;const controller=new AbortController();setMenu(null);setLanguage("");setError(false);
  const load=async()=>{try{
   const r=await fetch("/api/local/business-menu?slug="+encodeURIComponent(slug),{cache:"no-store",signal:controller.signal});if(!r.ok)throw Error("Menu unavailable");
   const result=await r.json() as {menu:PublicMenu|null};if(!alive||!result.menu)return;
   const categories=result.menu.categories.filter(category=>category.items.length>0);
   if(!categories.length)return;
   const next={...result.menu,categories};let preference="";
   try{preference=localStorage.getItem("kreyvi_menu_language")||""}catch{}
   const browser=navigator.languages||[navigator.language];
   setLanguage([preference,...browser,...browser.map(l=>l.split("-")[0]),next.default_language].find(l=>next.languages.includes(l))||next.default_language);
   setMenu(next);setLoadedSlug(slug);
  }catch{if(alive)setError(true)}};
  void load();return()=>{alive=false;controller.abort()};
 },[slug,retry,publishedMenu]);
 if(publishedMenu!==undefined)return publishedMenu?.categories.length?<details className="customer-card-accordion business-menu-public customer-card-menu" id="carta" aria-label="Carta y menú"><summary className="integrated-address-heading menu-public-header"><span className="panel-icon"><Utensils size={21}/></span><span className="customer-card-accordion-title">Carta y menú</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content">{publishedMenu&&<MenuContents menu={publishedMenu} language="es" catalog/>}</div></details>:null;
 if(error)return <details className="customer-card-accordion business-menu-public customer-card-menu"><summary className="integrated-address-heading menu-public-header"><span className="panel-icon"><Utensils size={21}/></span><span className="customer-card-accordion-title">Carta y menú</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content"><p role="status">No hemos podido consultar la carta.</p><button type="button" className="button button-outline button-sm" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={15}/> Reintentar</button></div></details>;
 if(!menu||!language||loadedSlug!==slug)return null;
 const copy=labels[language]||labels.en;
 return <details className="customer-card-accordion business-menu-public customer-card-menu" id="carta" aria-label={copy.title} onToggle={e=>{if(e.currentTarget.open)trackProfile(slug,"menu")}}>
 <summary className="integrated-address-heading menu-public-header"><span className="panel-icon"><Utensils size={21}/></span><span className="customer-card-accordion-title">{copy.title}</span><ChevronDown className="customer-card-accordion-chevron" size={19}/></summary><div className="customer-card-accordion-content">
 {menu.languages.length>1&&<div className="menu-public-languages" role="group" aria-label={copy.language}>{menu.languages.length<=4?menu.languages.map(l=><button key={l} type="button" lang={l} aria-pressed={language===l} onClick={()=>{setLanguage(l);try{localStorage.setItem("kreyvi_menu_language",l)}catch{}}}>{menuLanguage(l)}</button>):<MenuLanguagePicker options={menu.languages} value={language} placeholder={copy.language} label={copy.language} onChange={l=>{setLanguage(l);try{localStorage.setItem("kreyvi_menu_language",l)}catch{}}}/>}</div>}
 {slug.startsWith("showcase-caracas-")&&<p className="menu-fallback">Fotografías gastronómicas ilustrativas. Los precios orientativos se identifican en cada plato; confirma su vigencia con el comercio.</p>}
 {slug.startsWith("mty-demo-")&&<p className="menu-fallback">{menu.categories.some(c=>c.items.some(i=>i.price_cents!==null))?"Los precios pueden variar. Algunas fotografías son ilustrativas.":"Selección orientativa. Consulta los precios en el establecimiento."}</p>}
 <MenuContents menu={menu} language={language}/>
 </div></details>
}
