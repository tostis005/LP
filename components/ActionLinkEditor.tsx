"use client";
import {ExternalLink} from "lucide-react";
import {platforms,type ActionLink,type Platform} from "@/lib/action-links";
export function ActionLinkEditor({value,onChange,disabled=false,required=false}:{value:ActionLink|null;onChange:(v:ActionLink|null)=>void;disabled?:boolean;required?:boolean}){
 return <fieldset className="form-stack" disabled={disabled}><legend>Invitación a realizar una acción</legend><label>Plataforma<select required={required} value={value?.platform||""} onChange={e=>{const p=e.target.value as Platform;onChange(p?{platform:p,label:platforms[p][3],url:""}:null)}}><option value="">{required?"Selecciona una plataforma":"Sin invitación"}</option>{Object.entries(platforms).map(([p,m])=><option key={p} value={p}>{m[0]}</option>)}</select></label>
 {value&&<><label>URL de destino<input required type="url" maxLength={400} placeholder="https://" value={value.url} onChange={e=>onChange({...value,url:e.target.value})}/></label><label>Texto del botón<input required minLength={2} maxLength={60} value={value.label} onChange={e=>onChange({...value,label:e.target.value})}/></label><span className="button button-outline" aria-hidden="true">{value.label} <ExternalLink size={16}/></span><small>Acción voluntaria y sin premios. Solicita reseñas con criterios neutrales, sin exigir una puntuación.</small></>}
 </fieldset>;
}
