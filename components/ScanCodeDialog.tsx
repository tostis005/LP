"use client";
import {useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {QRCodeSVG} from "qrcode.react";
import {Maximize2,X} from "lucide-react";

export function ScanCodeDialog({title,heading="TU TARJETA",children,extra,onClose,linear=false,live=false,help="Muestra este código al personal para escanearlo."}:{title:string;heading?:string;children:ReactNode;extra?:ReactNode;onClose:()=>void;linear?:boolean;live?:boolean;help?:string}){
 const ref=useRef<HTMLDialogElement>(null),closeRef=useRef<HTMLButtonElement>(null);
 useLayoutEffect(()=>{
  const dialog=ref.current;if(!dialog)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const overflow=document.body.style.overflow;
  dialog.showModal();document.body.style.overflow="hidden";closeRef.current?.focus({preventScroll:true});
  return()=>{dialog.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true})};
 },[]);
 return <dialog ref={ref} className="qr-fullscreen-overlay scan-code-dialog" aria-label={heading+": "+title}
 onCancel={e=>{e.preventDefault();e.stopPropagation();onClose()}}
 onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onClose()}}}
 onMouseDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
 <section className={"qr-fullscreen-content"+(linear?" external-fullscreen-content is-linear":"")+(live?" has-live-earned":"")}>
 <button ref={closeRef} type="button" className="qr-fullscreen-close" onClick={onClose}><X size={21}/> Cerrar</button>
 <div className="qr-fullscreen-heading"><span>{heading}</span><strong>{title}</strong></div>
 <div className={"qr-fullscreen-image"+(linear?" external-fullscreen-image":"")}>{children}</div>
 {extra}<p className="qr-fullscreen-help">{help}</p>
 </section></dialog>;
}

export function ExpandableQr({value,title,heading="TU TARJETA",size=200,margin=4,compact=false,hideHint=false,hint="Mostrar código en caja",help}:{value:string;title:string;heading?:string;size?:number;margin?:number;compact?:boolean;hideHint?:boolean;hint?:string;help?:string}){
 const [expanded,setExpanded]=useState(false);
 return <><button type="button" className={compact?"stamp-qr-white stamp-qr-expandable":"qr-enlarge-button shared-qr-enlarge"} aria-label={"Ampliar código QR de "+title} onClick={e=>{e.stopPropagation();setExpanded(true)}}>
 {compact?<QRCodeSVG value={value} size={size} marginSize={margin} level="M"/>:<><span className="qr-box"><QRCodeSVG value={value} size={size} marginSize={margin} level="M"/></span>{!hideHint&&<span className="qr-enlarge-hint"><Maximize2 size={16}/> {hint}</span>}</>}
 </button>
 {expanded&&<ScanCodeDialog title={title} heading={heading} help={help} onClose={()=>setExpanded(false)}><QRCodeSVG value={value} size={480} level="M" marginSize={4}/></ScanCodeDialog>}</>;
}

/** Each claimable reward has its actual label, its own QR, and its expiry when known. */
export function PrizeQr({value,title,expiresAt}:{value:string;title:string;expiresAt?:string|null}){
 const expiry=expiresAt?new Date(expiresAt):null;
 return <div className="customer-prize-qr"><strong className="customer-prize-title">{title}</strong><ExpandableQr value={value} title={title} heading="TU PREMIO" size={160} hideHint/>{expiry&&Number.isFinite(expiry.getTime())&&<small className="customer-prize-expiry">Vence el {expiry.toLocaleDateString("es-ES",{day:"2-digit",month:"short",year:"numeric"})}</small>}</div>;
}
