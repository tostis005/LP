"use client";
import {useEffect,useId,useRef,useState} from "react";
import {Bold,Italic,Link2,List,ListOrdered,Smile,Eye,Edit3,ImagePlus,X,ChevronUp,ChevronLeft,ChevronRight} from "lucide-react";
import {db} from "@/lib/supabase";
import {safeCampaignHtml,campaignInlineImagePath} from "@/lib/marketing-rich";

type Props={value:string;onChange:(next:string)=>void;channel:"email"|"whatsapp"|"campaign";placeholder?:string;maxLength?:number;disabled?:boolean;businessId?:string;onUploadingChange?:(uploading:boolean)=>void};
const EMOJI_GROUPS=[
 {
  "label": "Promociones y comunicación",
  "emojis": [
   "🎉",
   "🥳",
   "🎊",
   "🎈",
   "🎁",
   "🎀",
   "🏷️",
   "💸",
   "💰",
   "🪙",
   "💳",
   "🛍️",
   "🛒",
   "🎟️",
   "🎫",
   "🏆",
   "🥇",
   "⭐",
   "🌟",
   "✨",
   "💫",
   "🔥",
   "⚡",
   "💥",
   "🎯",
   "📣",
   "📢",
   "🔔",
   "💌",
   "📩",
   "📲",
   "📅",
   "⏰",
   "⏳",
   "📍",
   "🆕",
   "🆓",
   "✅",
   "✔️",
   "💯",
   "👍",
   "🙌",
   "👏",
   "🤩",
   "😍",
   "😊",
   "😉",
   "❤️",
   "💛",
   "💜",
   "🫶",
   "👀",
   "👉"
  ]
 },
 {
  "label": "Restaurantes y comida",
  "emojis": [
   "🍽️",
   "🍴",
   "🥄",
   "🔪",
   "🧑‍🍳",
   "👩‍🍳",
   "👨‍🍳",
   "🍕",
   "🍔",
   "🍟",
   "🌭",
   "🥪",
   "🌮",
   "🌯",
   "🫔",
   "🥙",
   "🧆",
   "🍗",
   "🍖",
   "🥩",
   "🥓",
   "🍳",
   "🥚",
   "🥘",
   "🍲",
   "🍜",
   "🍝",
   "🍛",
   "🍚",
   "🍣",
   "🍱",
   "🍤",
   "🍙",
   "🍘",
   "🥟",
   "🍢",
   "🍥",
   "🥗",
   "🥑",
   "🥦",
   "🥕",
   "🌽",
   "🍅",
   "🥒",
   "🫑",
   "🌶️",
   "🧄",
   "🧅",
   "🧀",
   "🥔",
   "🫘",
   "🐟",
   "🦐",
   "🦞",
   "🦀",
   "🦪"
  ]
 },
 {
  "label": "Cafeterías y panaderías",
  "emojis": [
   "☕",
   "🍵",
   "🫖",
   "🧋",
   "🥛",
   "🫗",
   "🥤",
   "🧃",
   "🍹",
   "🍋",
   "🍊",
   "🍓",
   "🫐",
   "🥐",
   "🥖",
   "🍞",
   "🥨",
   "🥯",
   "🥞",
   "🧇",
   "🧈",
   "🍯",
   "🍪",
   "🍩",
   "🧁",
   "🎂",
   "🍰",
   "🥧",
   "🍫",
   "🍬",
   "🍮"
  ]
 },
 {
  "label": "Heladerías y dulces",
  "emojis": [
   "🍦",
   "🍨",
   "🍧",
   "🧊",
   "🍭",
   "🍡",
   "🍥",
   "🍫",
   "🍬",
   "🍪",
   "🍩",
   "🍰",
   "🧁",
   "🍮",
   "🍓",
   "🍒",
   "🍌",
   "🥭",
   "🍍",
   "🥥",
   "🍉",
   "🍇",
   "🍑",
   "🥝",
   "🍋",
   "🫐",
   "🍯",
   "🥜",
   "🌰"
  ]
 },
 {
  "label": "Barberías y peluquerías",
  "emojis": [
   "💈",
   "✂️",
   "💇",
   "💇‍♀️",
   "💇‍♂️",
   "🪒",
   "🧔",
   "🧔‍♂️",
   "🧔‍♀️",
   "👨‍🦱",
   "👩‍🦱",
   "👨‍🦰",
   "👩‍🦰",
   "👱‍♀️",
   "👱‍♂️",
   "👨‍🦳",
   "👩‍🦳",
   "🪮",
   "🪞",
   "🧴",
   "🧼",
   "🚿",
   "💦",
   "🖤",
   "🤍",
   "😎"
  ]
 },
 {
  "label": "Estética, belleza y bienestar",
  "emojis": [
   "💅",
   "💄",
   "💋",
   "🪞",
   "🧴",
   "🧼",
   "🫧",
   "🧖",
   "🧖‍♀️",
   "🧖‍♂️",
   "💆",
   "💆‍♀️",
   "💆‍♂️",
   "🛁",
   "🌿",
   "🍃",
   "🌱",
   "🌸",
   "🌺",
   "🌷",
   "🌹",
   "🪷",
   "🪻",
   "🕯️",
   "🧘",
   "🧘‍♀️",
   "🧘‍♂️",
   "💎",
   "💍",
   "🦷",
   "🩺",
   "🌞",
   "🌙"
  ]
 },
 {
  "label": "Tiendas y moda",
  "emojis": [
   "🛍️",
   "🛒",
   "🏪",
   "🏬",
   "👕",
   "👚",
   "👗",
   "👖",
   "🧥",
   "🧣",
   "🧤",
   "🧦",
   "👟",
   "👠",
   "👡",
   "🥾",
   "👜",
   "👛",
   "🎒",
   "🧢",
   "👒",
   "🎩",
   "🕶️",
   "👓",
   "⌚",
   "💍",
   "💎",
   "🧵",
   "🪡",
   "🧶",
   "🛋️",
   "🪑",
   "🛏️",
   "🏠",
   "🪴",
   "📦"
  ]
 },
 {
  "label": "Deporte y ocio",
  "emojis": [
   "🏋️",
   "🏋️‍♀️",
   "🏋️‍♂️",
   "💪",
   "🏃",
   "🚴",
   "🏊",
   "⚽",
   "🏀",
   "🎾",
   "🏐",
   "🥊",
   "🥋",
   "🧗",
   "🛹",
   "🛼",
   "🏓",
   "🏸",
   "⛳",
   "🎳",
   "🎮",
   "🎲",
   "🧩",
   "🎨",
   "🎭",
   "🎬",
   "🎵",
   "🎶",
   "🎸",
   "🎤",
   "🎧",
   "🎪",
   "🎡",
   "🎢"
  ]
 },
 {
  "label": "Mascotas y servicios",
  "emojis": [
   "🐶",
   "🐱",
   "🐾",
   "🐕",
   "🐈",
   "🐩",
   "🐇",
   "🐦",
   "🐠",
   "🦴",
   "🦮",
   "🐕‍🦺",
   "🚗",
   "🚙",
   "🚲",
   "🛵",
   "🔧",
   "🛠️",
   "⚙️",
   "🔑",
   "🧰",
   "🧹",
   "🧽",
   "🧺",
   "📷",
   "📚",
   "✏️",
   "🎓",
   "💻",
   "📱",
   "🖨️",
   "🚚",
   "🏨",
   "🏖️"
  ]
 },
 {
  "label": "Fechas y temporadas",
  "emojis": [
   "🎄",
   "🎅",
   "🤶",
   "🎃",
   "👻",
   "🕸️",
   "🐣",
   "🐰",
   "🥚",
   "💘",
   "💝",
   "💖",
   "💐",
   "🌼",
   "🌻",
   "🌈",
   "☀️",
   "🏝️",
   "⛱️",
   "🌊",
   "❄️",
   "⛄",
   "🍂",
   "🍁",
   "🎆",
   "🎇",
   "🎂",
   "🥂",
   "🍾",
   "🕊️"
  ]
 }
];
const EMOJI_COUNT=new Set(EMOJI_GROUPS.flatMap(group=>group.emojis)).size;
function toMarkdown(root:HTMLElement){
 function walk(node:Node):string{
  if(node.nodeType===Node.TEXT_NODE)return (node.textContent||"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
  if(node.nodeType!==Node.ELEMENT_NODE)return "";
  const el=node as HTMLElement,tag=el.tagName.toLowerCase();
  const child=Array.from(el.childNodes).map(walk).join("");
  if(tag==="br")return "\n";
  if(tag==="img"){
   const src=el.getAttribute("src")||"";
   return campaignInlineImagePath(src)?"![Imagen]("+src+")":"";
  }
  if((tag==="strong"||tag==="b")&&child.includes("![Imagen]("))return child;
  if((tag==="i"||tag==="em")&&child.includes("![Imagen]("))return child;
  if(tag==="strong"||tag==="b")return child.trim()?"**"+child+"**":"";
  if(tag==="i"||tag==="em")return child.trim()?"_"+child+"_":"";
  if(tag==="a"){
   const href=el.getAttribute("href")||"";
   return /^https?:\/\/[^\s"<>]+$/i.test(href)?"["+child+"]("+href+")":child;
  }
  if(tag==="li")return (el.parentElement?.tagName==="OL"?String(Array.from(el.parentElement.children).indexOf(el)+1)+". ":"- ")+child.trim()+"\n";
  if(tag==="div"||tag==="p")return child+"\n";
  if(tag==="ul"||tag==="ol")return "\n"+child+"\n";
  return child;
 }
 return Array.from(root.childNodes).map(walk).join("").replace(/\n{3,}/g,"\n\n").trim().slice(0,12000);
}
export function RichMessageEditor({value,onChange,channel,placeholder="Escribe aquí tu mensaje...",maxLength=12000,disabled=false,businessId,onUploadingChange}:Props){
 const editor=useRef<HTMLDivElement>(null),lastEmitted=useRef<string|null>(null),savedRange=useRef<Range|null>(null),fileInput=useRef<HTMLInputElement>(null);
 const [preview,setPreview]=useState(false),[emojis,setEmojis]=useState(false);
 const [emojiGroup,setEmojiGroup]=useState("Todos");
 const emojiPanelId=useId(),emojiToggle=useRef<HTMLButtonElement>(null),emojiScroll=useRef<HTMLDivElement>(null),emojiCategories=useRef<HTMLDivElement>(null);
 const [categoryScroll,setCategoryScroll]=useState({left:false,right:true});
 function moveCategories(direction:number){const el=emojiCategories.current;if(el)el.scrollBy({left:direction*Math.max(100,el.clientWidth*.75),behavior:"smooth"});}
 useEffect(()=>{if(!emojis)return;const el=emojiCategories.current;if(!el)return;const update=()=>setCategoryScroll({left:el.scrollLeft>1,right:el.scrollLeft+el.clientWidth<el.scrollWidth-1});update();el.addEventListener("scroll",update,{passive:true});const observer=new ResizeObserver(update);observer.observe(el);return()=>{el.removeEventListener("scroll",update);observer.disconnect();};},[emojis]);
 function closeEmojis(){setEmojis(false);emojiToggle.current?.focus({preventScroll:true});}
 const [linkOpen,setLinkOpen]=useState(false),[linkText,setLinkText]=useState(""),[linkUrl,setLinkUrl]=useState(""),[error,setError]=useState(""),[uploading,setUploading]=useState(false);
 useEffect(()=>{
  if(editor.current&&value!==lastEmitted.current){
   savedRange.current=null;
   editor.current.innerHTML=safeCampaignHtml(value);
   lastEmitted.current=value;
  }
 },[value]);
 function emit(){if(!editor.current||disabled)return;const next=toMarkdown(editor.current).slice(0,maxLength);lastEmitted.current=next;onChange(next);}
 function remember(){
  const selection=window.getSelection();if(!editor.current||!selection?.rangeCount)return;
  const range=selection.getRangeAt(0);
  if(editor.current.contains(range.startContainer)&&editor.current.contains(range.endContainer))savedRange.current=range.cloneRange();
 }
 function restore(){
  const root=editor.current;if(!root)return null;root.focus();
  const range=savedRange.current;
  const valid=range&&root.contains(range.startContainer)&&root.contains(range.endContainer)?range:document.createRange();
  if(valid!==range){valid.selectNodeContents(root);valid.collapse(false);}
  const sel=window.getSelection();sel?.removeAllRanges();sel?.addRange(valid);return valid;
 }
 function command(type:string,value?:string){if(disabled||preview)return;restore();document.execCommand(type,false,value);remember();emit();}
 function insertEmoji(emoji:string){command("insertText",emoji);}
 function link(){
  if(disabled||preview)return;remember();setError("");setEmojis(false);
  setLinkText(savedRange.current?.toString().trim().slice(0,120)||"");setLinkUrl("");setLinkOpen(true);
 }
 function insertNode(node:HTMLElement,replaceSelection=true){
  const range=restore();if(!range)return;
  if(replaceSelection)range.deleteContents();else range.collapse(false);
  range.insertNode(node);range.setStartAfter(node);range.collapse(true);
  const sel=window.getSelection();sel?.removeAllRanges();sel?.addRange(range);remember();emit();
 }
 function addLink(){
  try{
   const text=linkText.trim();const url=new URL(linkUrl.trim());
   if(!text||/[\]\r\n]/.test(text)||!["https:","http:"].includes(url.protocol)||url.username||url.password||url.href.length>400||/[)]/.test(url.href))throw Error();
   const anchor=document.createElement("a");anchor.textContent=text;anchor.setAttribute("href",url.href);anchor.rel="noopener noreferrer";
   setLinkOpen(false);setError("");insertNode(anchor);
  }catch{setError("Introduce un texto y un enlace web válido (https://).");}
 }
 async function upload(file:File){
  if(!businessId||disabled||uploading)return;
  setError("");
  if(file.size>5*1024*1024||!["image/png","image/jpeg","image/webp"].includes(file.type)){setError("Selecciona una imagen JPG, PNG o WEBP de hasta 5 MB.");return;}
  setUploading(true);onUploadingChange?.(true);
  try{
   const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
   const key=businessId+"/oferta-"+crypto.randomUUID()+"."+ext;
   const result=await db().storage.from("business-assets").upload(key,file,{contentType:file.type});
   if(result.error)throw result.error;
   const src=new URL(db().storage.from("business-assets").getPublicUrl(result.data?.path||key).data.publicUrl).pathname;
   if(!editor.current||!campaignInlineImagePath(src))throw Error("No se pudo recuperar la imagen.");
   if(toMarkdown(editor.current).length+src.length+12>maxLength)throw Error("El mensaje no tiene espacio para otra imagen.");
   const img=document.createElement("img");img.setAttribute("src",src);img.alt="Imagen de la campaña";img.style.cssText="display:block;max-width:100%;height:auto;border-radius:10px;margin:8px 0";
   insertNode(img,false);
  }catch(e){setError((e as Error).message||"No se pudo subir la imagen.");}
  finally{setUploading(false);onUploadingChange?.(false);}
 }
 return <div className="rich-message-field">
  <div className="rich-message-tools" onMouseDown={e=>{remember();e.preventDefault()}} role="toolbar" aria-label="Formato del mensaje">
   <button title="Negrita" aria-label="Negrita" type="button" onClick={()=>command("bold")}><Bold size={17}/></button>
   <button title="Cursiva" aria-label="Cursiva" type="button" onClick={()=>command("italic")}><Italic size={17}/></button>
   <button title="Lista" aria-label="Lista" type="button" onClick={()=>command("insertUnorderedList")}><List size={17}/></button>
   <button title="Lista numerada" aria-label="Lista numerada" type="button" onClick={()=>command("insertOrderedList")}><ListOrdered size={17}/></button>
   <button title="Añadir enlace" aria-label="Añadir enlace" type="button" onClick={link}><Link2 size={17}/></button>
   <button ref={emojiToggle} title={emojis?"Ocultar emojis":"Añadir emojis"} aria-label={emojis?"Ocultar emojis":"Añadir emojis"} type="button" aria-expanded={emojis} aria-controls={emojis?emojiPanelId:undefined} disabled={disabled||preview} onClick={()=>{remember();setLinkOpen(false);setEmojis(x=>!x)}}><Smile size={17}/></button>
   {businessId&&<button title="Insertar imagen" aria-label="Insertar imagen" type="button" disabled={disabled||preview||uploading} onClick={()=>{remember();fileInput.current?.click()}}><ImagePlus size={17}/></button>}
   <span className="rich-message-tool-space"/>
   <button title={preview?"Volver a editar":"Vista previa"} aria-label={preview?"Volver a editar":"Vista previa"} type="button" disabled={uploading} onClick={()=>{if(!preview)emit();setLinkOpen(false);setEmojis(false);setPreview(x=>!x)}}>{preview?<Edit3 size={17}/>:<Eye size={17}/>}</button>
  </div>
  {businessId&&<input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void upload(file)}}/>}
  {linkOpen&&<div className="rich-link-dialog" role="dialog" aria-label="Insertar enlace" onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addLink()}if(e.key==="Escape"){setLinkOpen(false);setError("")}}}>
   <div className="rich-link-heading"><strong>Insertar enlace</strong><button type="button" aria-label="Cerrar" onClick={()=>{setLinkOpen(false);setError("")}}><X size={18}/></button></div>
   <label>Texto visible<input autoFocus value={linkText} maxLength={120} onChange={e=>setLinkText(e.target.value)} placeholder="Por ejemplo, Ver menú"/></label>
   <label>Enlace<input type="text" inputMode="url" value={linkUrl} onChange={e=>setLinkUrl(e.target.value)} placeholder="https://..."/></label>
   <div className="rich-link-actions"><button type="button" className="button button-outline button-sm" onClick={()=>{setLinkOpen(false);setError("")}}>Cancelar</button><button type="button" className="button button-dark button-sm" onClick={addLink}>Insertar enlace</button></div>
  </div>}
  {error&&<p className="rich-message-error" role="alert">{error}</p>}
  {uploading&&<p className="rich-message-status" role="status">Subiendo imagen…</p>}
  {emojis&&<div id={emojiPanelId} className="rich-message-emoji-panel" role="group" aria-label="Selector de emojis" onKeyDown={event=>{if(event.key==="Escape"){event.preventDefault();closeEmojis()}}}>
   <div className="rich-emoji-header"><div><strong>Emojis</strong><small>{EMOJI_COUNT} opciones para tu campaña</small></div><button type="button" className="rich-emoji-close" aria-label="Plegar panel de emojis" onClick={closeEmojis}>Plegar <ChevronUp size={16}/></button></div>
   <div className="rich-emoji-category-navigation">
    <button type="button" className="rich-emoji-scroll-arrow" aria-label="Categorías anteriores" disabled={!categoryScroll.left} onClick={()=>moveCategories(-1)}><ChevronLeft size={16}/></button>
    <div ref={emojiCategories} className="rich-emoji-categories" role="group" aria-label="Categorías de emojis" tabIndex={0}>
     {["Todos",...EMOJI_GROUPS.map(group=>group.label)].map(label=><button key={label} type="button" aria-pressed={emojiGroup===label} onClick={()=>{setEmojiGroup(label);if(emojiScroll.current)emojiScroll.current.scrollTop=0}}>{label}</button>)}
    </div>
    <button type="button" className="rich-emoji-scroll-arrow" aria-label="Más categorías" disabled={!categoryScroll.right} onClick={()=>moveCategories(1)}><ChevronRight size={16}/></button>
   </div>
   <div ref={emojiScroll} className="rich-message-emojis" role="region" aria-label="Emojis disponibles, desplazamiento vertical" tabIndex={0}>
    {EMOJI_GROUPS.filter(group=>emojiGroup==="Todos"||group.label===emojiGroup).map(group=><section key={group.label} className="rich-emoji-group" aria-label={group.label}>
     <strong>{group.label}</strong>
     <div className="rich-emoji-grid">{group.emojis.map(e=><button key={e} title={e} aria-label={"Añadir "+e} type="button" disabled={disabled||preview} onMouseDown={event=>event.preventDefault()} onClick={()=>insertEmoji(e)}>{e}</button>)}</div>
    </section>)}
   </div>
   <div className="rich-emoji-footer"><button type="button" className="rich-emoji-close" aria-label="Plegar panel de emojis" onClick={closeEmojis}>Plegar panel <ChevronUp size={16}/></button></div>
  </div>}
  <div style={{display:preview?"none":"block"}} ref={editor} contentEditable={!disabled} role="textbox" aria-disabled={disabled} aria-multiline="true"
   aria-label={channel==="campaign"?"Contenido completo de la campaña":channel==="email"?"Contenido del correo":"Contenido de WhatsApp"}
   data-placeholder={placeholder} className="rich-message-editor" suppressContentEditableWarning
   onInput={()=>{remember();emit()}} onBlur={emit} onMouseUp={remember} onKeyUp={remember} onTouchEnd={remember}
   onPaste={e=>{e.preventDefault();if(disabled)return;const plain=e.clipboardData.getData("text/plain").slice(0,10000);document.execCommand("insertText",false,plain);emit();}}/>
  {preview&&<div className="rich-message-preview"><div className="rich-message-preview-heading">Vista previa del mensaje</div>
   <div dangerouslySetInnerHTML={{__html:safeCampaignHtml(value)}}/>
  </div>}
  <div className="rich-message-foot"><span>{channel==="whatsapp"?"Los emojis y las negritas se adaptan al formato de WhatsApp. El envío requiere una plantilla aprobada.":"La presentación se adaptará al correo y a los avisos del cliente."}</span><small>{value.length}/{maxLength}</small></div>
 </div>;
}
