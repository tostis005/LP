"use client";
import {useEffect,useRef,useState} from "react";
import {Bold,Italic,Link2,List,ListOrdered,Smile,Eye,Edit3,ImagePlus} from "lucide-react";
import {safeCampaignHtml,CAMPAIGN_IMAGE_PATH,campaignImageMarkup,campaignImagePaths} from "@/lib/marketing-rich";
import {db} from "@/lib/supabase";

type Props={value:string;onChange:(next:string)=>void;channel:"email"|"whatsapp"|"campaign";placeholder?:string;maxLength?:number;disabled?:boolean;businessId?:string;onUploadState?:(uploading:boolean)=>void};
const EMOJIS=["❤️","🎉","✨","☕","🍕","🎁","🥳","😊","🔥","⭐","💌","🙌"];
function toMarkdown(root:HTMLElement){
 function walk(node:Node):string{
  if(node.nodeType===Node.TEXT_NODE)return (node.textContent||"").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"");
  if(node.nodeType!==Node.ELEMENT_NODE)return "";
  const el=node as HTMLElement,tag=el.tagName.toLowerCase();
  const child=Array.from(el.childNodes).map(walk).join("");
  if(tag==="img"){
   try{const path=new URL(el.getAttribute("src")||"",window.location.origin).pathname;if(CAMPAIGN_IMAGE_PATH.test(path))return "\n"+campaignImageMarkup(path)+"\n";}catch{}
   return "";
  }
  if(tag==="br")return "\n";
  if(tag==="strong"||tag==="b")return child.trim()?"**"+child+"**":"";
  if(tag==="i"||tag==="em")return child.trim()?"_"+child+"_":"";
  if(tag==="a"){
   const href=el.getAttribute("href")||"";
   return /^https?:\/\/[^\s"<>]+$/i.test(href)?"["+child+"]("+href+")":child;
  }
  if(tag==="li")return "- "+child.trim()+"\n";
  if(tag==="div"||tag==="p")return child+"\n";
  if(tag==="ul"||tag==="ol")return "\n"+child+"\n";
  return child;
 }
 return Array.from(root.childNodes).map(walk).join("").replace(/\n{3,}/g,"\n\n").trim().slice(0,12000);
}
export function RichMessageEditor({value,onChange,channel,placeholder="Escribe aquí tu mensaje...",maxLength=12000,disabled=false,businessId,onUploadState}:Props){
 const editor=useRef<HTMLDivElement>(null),lastEmitted=useRef("");
 const fileInput=useRef<HTMLInputElement>(null),range=useRef<Range|null>(null),alive=useRef(true),uploadingRef=useRef(false);
 const [uploading,setUploading]=useState(false),[imageError,setImageError]=useState("");
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 const [preview,setPreview]=useState(false),[emojis,setEmojis]=useState(false);
 useEffect(()=>{
  if(editor.current&&value!==lastEmitted.current){
   editor.current.innerHTML=safeCampaignHtml(value);
   lastEmitted.current=value;
  }
 },[value]);
 function emit(){if(!editor.current||disabled)return;const next=toMarkdown(editor.current).slice(0,maxLength);lastEmitted.current=next;onChange(next);}
 function command(type:string,value?:string){if(disabled||uploadingRef.current||preview)return;editor.current?.focus();document.execCommand(type,false,value);emit();}
 function chooseImage(){
  if(disabled||uploading||preview||!businessId)return;
  const selection=window.getSelection();
  range.current=selection?.rangeCount&&editor.current?.contains(selection.getRangeAt(0).commonAncestorContainer)?selection.getRangeAt(0).cloneRange():null;
  fileInput.current?.click();
 }
 async function uploadImages(files:File[]){
  if(!businessId||disabled||uploadingRef.current||!files.length||!editor.current)return;
  setImageError("");
  const count=campaignImagePaths(toMarkdown(editor.current)).length;
  if(count+files.length>8){setImageError("Puedes incluir hasta 8 imágenes en el mensaje.");return;}
  if(files.some(f=>f.size>5*1024*1024||!["image/png","image/jpeg","image/webp"].includes(f.type))){setImageError("Selecciona imágenes JPG, PNG o WEBP de hasta 5 MB cada una.");return;}
  uploadingRef.current=true;setUploading(true);onUploadState?.(true);
  try{
   for(const file of files){
    const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
    const key=businessId+"/oferta-"+crypto.randomUUID()+"."+ext;
    const uploaded=await db().storage.from("business-assets").upload(key,file,{contentType:file.type});
    if(uploaded.error)throw Error(uploaded.error.message);
    if(!uploaded.data?.path)throw Error("No se recibió la ruta de la imagen.");
    const path=new URL(db().storage.from("business-assets").getPublicUrl(uploaded.data.path).data.publicUrl).pathname;
    if(!CAMPAIGN_IMAGE_PATH.test(path))throw Error("La ruta de imagen no es válida.");
    if(!alive.current||!editor.current)return;
    if(toMarkdown(editor.current).length+campaignImageMarkup(path).length+4>maxLength)throw Error("No hay espacio suficiente en el mensaje para otra imagen.");
    const root=editor.current;
    root.focus();
    const selection=window.getSelection();
    const target=range.current&&root.contains(range.current.commonAncestorContainer)?range.current:document.createRange();
    if(!range.current||!root.contains(range.current.commonAncestorContainer)){target.selectNodeContents(root);target.collapse(false);}
    // Insert at the saved cursor without deleting any selected text.
    target.collapse(false);selection?.removeAllRanges();selection?.addRange(target);
    // Insert directly into the DOM: the editor is temporarily read-only while uploading.
    const fragment=document.createDocumentFragment(),before=document.createElement("br"),img=document.createElement("img"),after=document.createElement("br");
    img.src=path;img.alt="Imagen de campaña";img.style.cssText="display:block;max-width:100%;height:auto;margin:12px auto;border-radius:8px";
    fragment.append(before,img,after);target.insertNode(fragment);
    const next=document.createRange();next.setStartAfter(after);next.collapse(true);
    range.current=next.cloneRange();selection?.removeAllRanges();selection?.addRange(next);
    emit();
   }
  }catch(err){if(alive.current)setImageError(err instanceof Error?err.message:"No se pudo subir la imagen.");}
  finally{uploadingRef.current=false;onUploadState?.(false);if(alive.current)setUploading(false);}
 }
 function insertEmoji(emoji:string){command("insertText",emoji);setEmojis(false);}
 function link(){
  const selection=window.getSelection()?.toString().trim()||"";
  if(!selection)return;
  const entered=window.prompt("Enlace a una página segura (https://):","https://");
  if(!entered)return;
  try{const url=new URL(entered);if(!["https:","http:"].includes(url.protocol))return;command("createLink",url.toString());}catch{}
 }
 return <div className="rich-message-field">
  <div className="rich-message-tools" onMouseDown={e=>e.preventDefault()} role="toolbar" aria-label="Formato del mensaje">
   <button title="Negrita" aria-label="Negrita" type="button" onClick={()=>command("bold")}><Bold size={17}/></button>
   <button title="Cursiva" aria-label="Cursiva" type="button" onClick={()=>command("italic")}><Italic size={17}/></button>
   <button title="Lista" aria-label="Lista" type="button" onClick={()=>command("insertUnorderedList")}><List size={17}/></button>
   <button title="Lista numerada" aria-label="Lista numerada" type="button" onClick={()=>command("insertOrderedList")}><ListOrdered size={17}/></button>
   <button title="Añadir enlace" aria-label="Añadir enlace" type="button" onClick={link}><Link2 size={17}/></button>
   <button title="Emojis" aria-label="Emojis" type="button" aria-expanded={emojis} onClick={()=>setEmojis(x=>!x)}><Smile size={17}/></button>
   {businessId&&channel==="campaign"&&<button title="Insertar imágenes" aria-label="Insertar imágenes" type="button" disabled={disabled||uploading||preview} onClick={chooseImage}><ImagePlus size={17}/></button>}
   <span className="rich-message-tool-space"/>
   <button title={preview?"Volver a editar":"Vista previa"} aria-label={preview?"Volver a editar":"Vista previa"} type="button" disabled={uploading} onClick={()=>{emit();setPreview(x=>!x)}}>{preview?<Edit3 size={17}/>:<Eye size={17}/>}</button>
  </div>
  {businessId&&channel==="campaign"&&<><input ref={fileInput} type="file" hidden multiple accept="image/png,image/jpeg,image/webp" onChange={e=>{const files=Array.from(e.currentTarget.files||[]);e.currentTarget.value="";void uploadImages(files)}}/><div className="rich-message-foot"><span>{uploading?"Subiendo imágenes…":"Inserta hasta 8 imágenes desde el botón de imagen. JPG, PNG o WEBP · 5 MB por imagen."}</span></div>{imageError&&<div role="alert" className="alert error">{imageError}</div>}</>}
  {emojis&&<div className="rich-message-emojis" role="group" aria-label="Añadir emoji">
   {EMOJIS.map(e=><button key={e} title={e} aria-label={"Añadir "+e} type="button" onClick={()=>insertEmoji(e)}>{e}</button>)}
  </div>}
  <div style={{display:preview?"none":"block"}} ref={editor} contentEditable={!disabled&&!uploading} role="textbox" aria-disabled={disabled} aria-multiline="true"
   aria-label={channel==="campaign"?"Contenido completo de la campaña":channel==="email"?"Contenido del correo":"Contenido de WhatsApp"}
   data-placeholder={placeholder} className="rich-message-editor" suppressContentEditableWarning
   onInput={emit} onBlur={emit}
   onPaste={e=>{e.preventDefault();if(disabled||uploadingRef.current)return;const plain=e.clipboardData.getData("text/plain").slice(0,10000);document.execCommand("insertText",false,plain);emit();}}/>
  {preview&&<div className="rich-message-preview"><div className="rich-message-preview-heading">Vista previa del mensaje</div>
   <div dangerouslySetInnerHTML={{__html:safeCampaignHtml(value)}}/>
  </div>}
  <div className="rich-message-foot"><span>{channel==="whatsapp"?"Los emojis y las negritas se adaptan al formato de WhatsApp. El envío requiere una plantilla aprobada.":"La presentación se adaptará al correo y a los avisos del cliente."}</span><small>{value.length}/{maxLength}</small></div>
 </div>;
}
