"use client";
import {ChevronDown,MapPin} from "lucide-react";
export type BranchOption={id:string;name:string;city?:string|null};
export function BranchPicker({locations,value,onChange,label="Sucursal",placeholder="Selecciona una sucursal",help,disabled=false}:{locations:BranchOption[];value:string;onChange:(id:string)=>void;label?:string;placeholder?:string;help?:string;disabled?:boolean}){
 return <label className="kreyvi-branch-picker"><span className="kreyvi-branch-label">{label}</span><span className="kreyvi-branch-control"><MapPin aria-hidden="true" size={20}/><select value={value} onChange={e=>onChange(e.target.value)} disabled={disabled}><option value="">{placeholder}</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}{l.city?" · "+l.city:""}</option>)}</select><ChevronDown className="kreyvi-branch-chevron" aria-hidden="true" size={18}/></span>{help&&<small>{help}</small>}</label>;
}
export function AssignedBranch({location}:{location:BranchOption}){
 return <div className="kreyvi-assigned-branch"><MapPin size={20} aria-hidden="true"/><div><small>Sucursal de la operación</small><strong>{location.name}</strong>{location.city&&<span>{location.city}</span>}</div></div>;
}
