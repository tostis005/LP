"use client";
import {useEffect,useRef,useState} from "react";
import {Check,ChevronDown,Globe,Search} from "lucide-react";
import {menuLanguage} from "@/lib/business-menu";
import "./business-menu.css";
export function MenuLanguagePicker({options,value,onChange,placeholder,label,disabled=false}:{options:readonly string[];value:string;onChange:(value:string)=>void;placeholder:string;label:string;disabled?:boolean}){
 const [open,setOpen]=useState(false),[query,setQuery]=useState("");
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),search=useRef<HTMLInputElement>(null);
 const filtered=options.filter(l=>(menuLanguage(l)+" "+l).normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().includes(query.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim()));
 useEffect(()=>{if(!open)return;search.current?.focus();const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[open]);
 useEffect(()=>{if(disabled)setOpen(false)},[disabled]);
 function choose(l:string){onChange(l);setOpen(false);trigger.current?.focus()}
 return <div className="menu-language-picker" ref={root} onKeyDown={e=>{if(e.key==="Escape"&&open){e.preventDefault();e.stopPropagation();setOpen(false);trigger.current?.focus()}}}>
 <button ref={trigger} type="button" className="menu-language-trigger" aria-label={label} aria-expanded={open} disabled={disabled||!options.length} onClick={()=>{setQuery("");setOpen(v=>!v)}}><Globe size={17}/><span>{value?menuLanguage(value):placeholder}</span><ChevronDown size={17}/></button>
 {open&&<div className="menu-language-popover"><label className="menu-language-search"><Search size={16}/><input ref={search} value={query} aria-label="Buscar idioma / Search language" placeholder="Buscar / Search" onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="ArrowDown"||e.key==="Enter"){e.preventDefault();if(e.key==="Enter"&&filtered.length===1)choose(filtered[0]);else root.current?.querySelector<HTMLButtonElement>(".menu-language-results button")?.focus()}}}/></label><div className="menu-language-results" role="group" aria-label={label}>{filtered.length?filtered.map(l=><button key={l} type="button" aria-pressed={l===value} onClick={()=>choose(l)}><span lang={l}>{menuLanguage(l)}</span><small>{l.toUpperCase()}</small>{l===value&&<Check size={16}/>}</button>):<p>No hay resultados / No results</p>}</div></div>}
 </div>
}
