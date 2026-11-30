"use client";
import {useEffect,useRef,useState} from "react";
import {BusinessSectionHeading} from "@/components/BusinessSectionHeading";
import {Utensils,Plus,ArrowUp,ArrowDown,Trash2,ImagePlus,Globe,ExternalLink,Eye,EyeOff,ChevronDown,Layers,RotateCcw,Pencil} from "lucide-react";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {MenuLanguagePicker} from "@/components/MenuLanguagePicker";
import {db} from "@/lib/supabase";
import {logoImageUrl} from "@/lib/asset-images";
import {MENU_LANGUAGES,menuLanguage,moveMenuItem,type MenuCategory,type MenuDish,type MenuTranslations,type MenuDocument,type OwnerMenu} from "@/lib/business-menu";
import {MenuContents} from "@/components/BusinessMenu";
import "./business-menu.css";
const blankTranslation=(language:string):MenuTranslations=>({[language]:{name:""}});
const totalItems=(doc:MenuDocument)=>doc.categories.reduce((n,c)=>n+c.items.length,0);
async function request(url:string,init?:RequestInit){const response=await fetch(url,{cache:"no-store",credentials:"same-origin",...init});const value=await response.json();if(!response.ok)throw Error(value.error||"No se pudo guardar la carta.");return value;}
export function BusinessMenuEditor({business,slug,adminMode=false,businessName}:{business:string;slug:string;adminMode?:boolean;businessName?:string}){
 const [doc,setDoc]=useState<MenuDocument|null>(null),[version,setVersion]=useState(0),[currency,setCurrency]=useState("MXN"),[lang,setLang]=useState("es"),[newLang,setNewLang]=useState("");
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[uploading,setUploading]=useState<string|null>(null),[error,setError]=useState(""),[notice,setNotice]=useState(""),[dirty,setDirty]=useState(false),[preview,setPreview]=useState(false);
 const [expanded,setExpanded]=useState<Record<string,boolean>>({});
 const current=useRef(0),saving=useRef(false);
 async function load(){
  const seq=++current.current;setLoading(true);setError("");
  try{const value=await request("/api/local/business-menu?business="+encodeURIComponent(business)) as OwnerMenu;if(seq!==current.current)return;setDoc(value.document);setVersion(value.version);setCurrency(value.currency);setLang(value.document.default_language);setDirty(false);setNotice("");setExpanded({});}
  catch(e){if(seq===current.current)setError((e as Error).message)}finally{if(seq===current.current)setLoading(false)}
 }
 useEffect(()=>{void load();return()=>{current.current++}},[business]);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[dirty]);
 async function loadDemo(){
  if(!doc||doc.categories.length||dirty||busy||saving.current||!adminMode)return;
  if(!confirm("¿Cargar y publicar la carta de ejemplo de Café Noma en "+(businessName||slug)+"? Los precios son ficticios."))return;
  const seq=current.current;saving.current=true;setBusy(true);setError("");setNotice("");
  try{const x=await request("/api/local/business-menu",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({business,version,action:"load_demo"})}) as OwnerMenu;if(seq!==current.current)return;setDoc(x.document);setVersion(x.version);setCurrency(x.currency);setLang(x.document.default_language);setDirty(false);setNotice("Carta de ejemplo publicada en español e inglés.");setExpanded({});}
  catch(e){if(seq===current.current)setError((e as Error).message)}finally{saving.current=false;if(seq===current.current)setBusy(false)}
 }
 function change(fn:(d:MenuDocument)=>MenuDocument){setDoc(old=>old?fn(old):old);setDirty(true);setNotice("");}
 function updateCategory(id:string,fn:(c:MenuCategory)=>MenuCategory){change(d=>({...d,categories:d.categories.map(c=>c.id===id?fn(c):c)}));}
 function updateDish(cat:string,id:string,fn:(d:MenuDish)=>MenuDish){updateCategory(cat,c=>({...c,items:c.items.map(d=>d.id===id?fn(d):d)}));}
 function translated(t:MenuTranslations,field:"name"|"description",value:string){return {...t,[lang]:{...(t[lang]||{name:""}),[field]:value}};}
 function addLanguage(){if(!doc||!newLang||doc.languages.includes(newLang)||doc.languages.length>=12)return;change(d=>({...d,languages:[...d.languages,newLang]}));setLang(newLang);setNewLang("");}
 function removeLanguage(){if(!doc||lang===doc.default_language||!confirm("¿Eliminar "+menuLanguage(lang)+" y sus traducciones?"))return;
  const without=(t:MenuTranslations)=>Object.fromEntries(Object.entries(t).filter(([code])=>code!==lang));
  change(d=>({...d,languages:d.languages.filter(l=>l!==lang),categories:d.categories.map(c=>({...c,translations:without(c.translations),items:c.items.map(i=>({...i,translations:without(i.translations)}))}))}));setLang(doc.default_language);
 }
 function addCategory(){if(!doc||doc.categories.length>=40)return;const id=crypto.randomUUID();change(d=>({...d,categories:[...d.categories,{id,translations:blankTranslation(d.default_language),items:[]}]}));setExpanded(o=>({...o,[id]:true}));setLang(doc.default_language);}
 function addDish(cat:string){if(!doc||totalItems(doc)>=300)return;const id=crypto.randomUUID();updateCategory(cat,c=>({...c,items:[...c.items,{id,translations:blankTranslation(doc.default_language),price_cents:null,image_url:null,available:true}]}));setExpanded(o=>({...o,[cat]:true,[id]:true}));setLang(doc.default_language);}
 async function upload(cat:string,id:string,file?:File){
  if(!file||uploading||busy)return;setError("");
  if(file.size>5*1024*1024||!["image/png","image/jpeg","image/webp"].includes(file.type)){setError("Usa una imagen JPG, PNG o WEBP de hasta 5 MB.");return;}
  setUploading(id);const seq=current.current;
  try{const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg",path=business+"/menu-"+crypto.randomUUID()+"."+ext;
   const result=await db().storage.from("business-assets").upload(path,file,{contentType:file.type});if(result.error)throw result.error;
   if(seq===current.current)updateDish(cat,id,d=>({...d,image_url:"/api/assets/business-assets/"+path}));
  }catch(e){if(seq===current.current)setError((e as Error).message||"No se pudo subir la foto.");}finally{if(seq===current.current)setUploading(null)}
 }
 async function save(published:boolean){
  if(!doc||busy||uploading||saving.current)return;setError("");setNotice("");
  const missing=doc.categories.some(c=>!c.translations[doc.default_language]?.name?.trim()||c.items.some(i=>!i.translations[doc.default_language]?.name?.trim()));
  if(missing){setError("Completa el nombre de todas las categorías y platos en "+menuLanguage(doc.default_language)+".");return}
  if(published&&!doc.categories.some(c=>c.items.some(i=>i.available))){setError("Añade al menos un plato disponible antes de publicar.");return}
  const document={...doc,published};saving.current=true;setBusy(true);const seq=current.current;
  try{const value=await request("/api/local/business-menu",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({business,version,document})});if(seq===current.current){setVersion(value.version);setDoc(value.document);setDirty(false);setNotice(published?"Carta publicada en tu QR de fidelización.":"Carta guardada y no visible para los clientes.");}}
  catch(e){if(seq===current.current)setError((e as Error).message)}finally{saving.current=false;if(seq===current.current)setBusy(false)}
 }
 const disabled=busy||loading||!!uploading;
 return <section id="menu" className="panel-card business-menu-editor">
 <BusinessSectionHeading icon={<Utensils size={22}/>} title="Carta y menú" description="Crea tu carta y sus traducciones. Aparecerá debajo del mapa y el horario, con el mismo QR de siempre."/>
 {error&&<p className="alert error" role="alert">{error}</p>}{notice&&<p className="alert success" role="status">{notice}</p>}
 {loading?<p role="status">Cargando carta…</p>:!doc?<button type="button" className="button button-outline" onClick={()=>void load()}>Reintentar</button>:<>
 <div className="menu-editor-toolbar"><span className="menu-state"><span className={doc.published?"menu-state-dot published":"menu-state-dot"}/>{doc.published?"Publicada":"No publicada"}</span><a className="text-link" href={"/unirse/"+encodeURIComponent(slug)} target="_blank" rel="noopener noreferrer">Ver ficha pública <ExternalLink size={14}/></a></div>
 {!doc.categories.length&&adminMode&&!dirty&&<div className="menu-demo-empty"><div><strong>Carta de ejemplo de Café Noma</strong><p>22 productos, cinco categorías, español e inglés. Precios de demostración.</p></div><button type="button" className="button button-outline" disabled={disabled} onClick={()=>void loadDemo()}><Plus size={16}/> Cargar y publicar ejemplo</button></div>}
 <div className="menu-editor-summary"><div><small>Categorías</small><strong>{doc.categories.length}</strong></div><div><small>Productos</small><strong>{totalItems(doc)}</strong></div><div><small>Idiomas</small><strong>{doc.languages.length}</strong></div></div>
 <fieldset disabled={disabled} className="menu-editor-fields">
 <div className="menu-languages"><div className="menu-language-header"><Globe size={18}/><strong>Idiomas de la carta</strong></div>
 <div className="menu-language-chips">{doc.languages.map(l=><button key={l} type="button" className="menu-language-chip" aria-pressed={lang===l} onClick={()=>setLang(l)}>{menuLanguage(l)}{l===doc.default_language?" · Principal":""}</button>)}</div>
 <div className="menu-add-language"><MenuLanguagePicker options={MENU_LANGUAGES.filter(([l])=>!doc.languages.includes(l)).map(([l])=>l)} value={newLang} onChange={setNewLang} placeholder="Añadir otro idioma…" label="Nuevo idioma" disabled={disabled||doc.languages.length>=12}/><button type="button" className="button button-outline button-sm" disabled={!newLang||doc.languages.length>=12} onClick={addLanguage}><Plus size={16}/> Añadir</button></div>
 {lang!==doc.default_language&&<div className="menu-translation-note"><small>Traduciendo a {menuLanguage(lang)}. Si falta un texto, se mostrará en el idioma principal. Los precios y fotos se comparten.</small><button type="button" className="text-link" onClick={()=>{if(doc.categories.some(c=>!c.translations[lang]?.name?.trim()||c.items.some(i=>!i.translations[lang]?.name?.trim()))){setError("Completa todos los nombres en "+menuLanguage(lang)+" antes de convertirlo en idioma principal.");return;}setError("");change(d=>({...d,default_language:lang}));}}>Establecer como principal</button><button type="button" className="text-link menu-delete" onClick={removeLanguage}>Eliminar idioma</button></div>}
 </div>
 {doc.categories.map((cat,ci)=>{
 const name=cat.translations[lang]?.name||cat.translations[doc.default_language]?.name||"Nueva categoría";
 return <section key={cat.id} className="menu-edit-category">
 <div className="menu-edit-row menu-category-heading"><button type="button" className="menu-edit-expand menu-category-expand" aria-expanded={!!expanded[cat.id]} onClick={()=>setExpanded(o=>({...o,[cat.id]:!o[cat.id]}))}><span className="menu-category-icon"><Layers size={19}/></span><span className="menu-category-copy"><strong>{name}</strong><small>{cat.items.length} {cat.items.length===1?"producto":"productos"} · {cat.items.filter(d=>d.available).length} disponibles</small></span><ChevronDown className="menu-category-chevron" size={19}/></button>
 <button type="button" className="menu-icon-button" aria-label="Subir categoría" disabled={ci===0} onClick={()=>change(d=>({...d,categories:moveMenuItem(d.categories,ci,-1)}))}><ArrowUp size={17}/></button>
 <button type="button" className="menu-icon-button" aria-label="Bajar categoría" disabled={ci===doc.categories.length-1} onClick={()=>change(d=>({...d,categories:moveMenuItem(d.categories,ci,1)}))}><ArrowDown size={17}/></button>
 <button type="button" className="menu-icon-button menu-delete" aria-label="Eliminar categoría" onClick={()=>{if(confirm("¿Eliminar esta categoría y todos sus platos?"))change(d=>({...d,categories:d.categories.filter(c=>c.id!==cat.id)}));}}><Trash2 size={17}/></button></div>
 {expanded[cat.id]&&<div className="menu-category-body"><label className="menu-category-name"><span><Pencil size={15}/> Nombre de la categoría <small>{menuLanguage(lang)}</small></span><input maxLength={120} value={cat.translations[lang]?.name||""} placeholder={lang===doc.default_language?"Ej. Entrantes":cat.translations[doc.default_language]?.name||""} onChange={e=>updateCategory(cat.id,c=>({...c,translations:translated(c.translations,"name",e.target.value)}))}/></label>
 {cat.items.map((dish,di)=><div className="menu-edit-dish" key={dish.id}><div className="menu-edit-row">
 <button type="button" className="menu-edit-expand" aria-expanded={!!expanded[dish.id]} onClick={()=>setExpanded(o=>({...o,[dish.id]:!o[dish.id]}))}><strong>{dish.translations[lang]?.name||dish.translations[doc.default_language]?.name||"Nuevo plato"}</strong><small>{dish.available?"Disponible":"Oculto"} · {dish.price_cents===null?"Sin precio":(dish.price_cents/100).toFixed(2)+" "+currency}</small></button>
 <button type="button" className="menu-icon-button" aria-label="Subir plato" disabled={di===0} onClick={()=>updateCategory(cat.id,c=>({...c,items:moveMenuItem(c.items,di,-1)}))}><ArrowUp size={16}/></button>
 <button type="button" className="menu-icon-button" aria-label="Bajar plato" disabled={di===cat.items.length-1} onClick={()=>updateCategory(cat.id,c=>({...c,items:moveMenuItem(c.items,di,1)}))}><ArrowDown size={16}/></button>
 <button type="button" className="menu-icon-button menu-delete" aria-label="Eliminar plato" onClick={()=>{if(confirm("¿Eliminar este plato?"))updateCategory(cat.id,c=>({...c,items:c.items.filter(i=>i.id!==dish.id)}));}}><Trash2 size={16}/></button></div>
 {expanded[dish.id]&&<div className="menu-dish-fields">
 <label>Nombre · {menuLanguage(lang)}<input maxLength={120} value={dish.translations[lang]?.name||""} placeholder={lang===doc.default_language?"Ej. Tacos de pescado":dish.translations[doc.default_language]?.name||""} onChange={e=>updateDish(cat.id,dish.id,d=>({...d,translations:translated(d.translations,"name",e.target.value)}))}/></label>
 <label>Descripción · {menuLanguage(lang)}<textarea rows={3} maxLength={1200} value={dish.translations[lang]?.description||""} placeholder={lang===doc.default_language?"Ingredientes y detalles (opcional)":dish.translations[doc.default_language]?.description||""} onChange={e=>updateDish(cat.id,dish.id,d=>({...d,translations:translated(d.translations,"description",e.target.value)}))}/></label>
 <label>Precio ({currency})<input type="number" min="0" max="10000000" step="0.01" value={dish.price_cents===null?"":dish.price_cents/100} placeholder="Consultar precio" onChange={e=>{const v=e.target.value;const n=Number(v);if(v===""||(Number.isFinite(n)&&n>=0&&n<=10000000))updateDish(cat.id,dish.id,d=>({...d,price_cents:v===""?null:Math.round(n*100)}));}}/></label>
 <div className="menu-dish-photo">{dish.image_url&&<img src={logoImageUrl(dish.image_url,192)} alt="Foto del plato"/>}<label className="file-input"><ImagePlus size={17}/>{uploading===dish.id?"Subiendo…":"Foto (opcional)"}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>void upload(cat.id,dish.id,e.target.files?.[0])}/></label>{dish.image_url&&<button type="button" className="text-link" onClick={()=>updateDish(cat.id,dish.id,d=>({...d,image_url:null}))}>Quitar foto</button>}</div>
 <label className="menu-available kreyvi-setting-row"><span><strong>Disponible en la carta</strong><small>{dish.available?"Visible para tus clientes":"Oculto para tus clientes"}</small></span><KreyviSwitch checked={dish.available} onChange={e=>updateDish(cat.id,dish.id,d=>({...d,available:e.target.checked}))}/></label>
 </div>}</div>)}
 <button type="button" className="button button-outline button-sm" disabled={totalItems(doc)>=300} onClick={()=>addDish(cat.id)}><Plus size={16}/> Añadir plato</button>
 </div>}
 </section>})}
 <button type="button" className="button button-outline" disabled={doc.categories.length>=40} onClick={addCategory}><Plus size={17}/> Añadir categoría</button>
 </fieldset>
 <button type="button" className="button button-outline button-sm" aria-expanded={preview} onClick={()=>setPreview(v=>!v)}><Eye size={17}/> {preview?"Cerrar vista previa":"Vista previa en "+menuLanguage(lang)}</button>
 {preview&&<div className="menu-preview"><MenuContents menu={{currency,languages:doc.languages,default_language:doc.default_language,categories:doc.categories.map(c=>({...c,items:c.items.filter(i=>i.available)})).filter(c=>c.items.length)}} language={lang}/></div>}
 <div className="menu-save-actions"><button type="button" className="button button-dark" disabled={disabled} onClick={()=>void save(true)}>{busy?"Guardando…":doc.published?"Guardar cambios publicados":"Publicar carta"}</button><button type="button" className="button button-outline" disabled={disabled} onClick={()=>{if(!doc.published||confirm("¿Ocultar la carta pública?"))void save(false)}}>{doc.published?<><EyeOff size={16}/> Guardar y ocultar</>:"Guardar sin publicar"}</button>{dirty&&<button type="button" className="button button-outline kreyvi-discard" disabled={disabled} onClick={()=>{if(confirm("¿Descartar cambios sin guardar?"))void load()}}><RotateCcw size={16}/> Descartar cambios</button>}</div>
 </>}
 </section>;
}
