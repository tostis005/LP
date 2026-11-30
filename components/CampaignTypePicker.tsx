"use client";
import {Check,Ticket,Gift,Cake,Users,Target,Zap,Sparkles,ArrowRight,CalendarDays,UserPlus,ShoppingBag,Wallet,Stamp,Coins,MessageSquareText} from "lucide-react";
import "./growth-campaigns.css";

const meta={
 coupon:{label:"Premio garantizado",description:"Regala saldo, un producto o un descuento.",action:"Conseguir premio"},
 multiplier:{label:"Doble o triple saldo",description:"Multiplica las recompensas en días y horas concretos.",action:"Compra y gana más"},
 wheel:{label:"Ruleta",description:"Gira la ruleta y descubre qué premio te toca.",action:"Girar ruleta"},
 scratch:{label:"Rasca y gana",description:"Rasca una tarjeta para descubrir el resultado.",action:"Rascar y revelar"},
 surprise:{label:"Caja sorpresa",description:"Abre un regalo y descubre qué hay dentro.",action:"Abrir regalo"},
 birthday:{label:"Cumpleaños",description:"Celebra el cumpleaños de tus clientes con un premio.",action:"Recibir mi regalo"},
 referral:{label:"Referidos",description:"Premia a ambos cuando el amigo haga su primera compra.",action:"Invitar a un amigo"},
 review:{label:"Solicitar reseña",description:"Invita a compartir una opinión sincera en una plataforma externa.",action:"Dejar una reseña"},
 follow:{label:"Seguir en redes",description:"Invita a seguir el perfil de tu negocio.",action:"Ver perfil"},
 challenge:{label:"Reto de compras",description:"Recompensa a quienes completen un objetivo de compras.",action:"Ver mi progreso"},
} as const;
export type CampaignKind=keyof typeof meta;
export const campaignKindLabel=(kind:CampaignKind)=>meta[kind].label;
export const manualKinds=["coupon","multiplier","wheel","scratch","surprise","review","follow"] as const;
export const automaticKinds=["birthday","referral","challenge"] as const;
export const attachedKinds=["coupon","wheel","scratch","surprise","review","follow"] as const;
export const isLinkKind=(kind:string)=>kind==="review"||kind==="follow";
export function CampaignArt({kind}:{kind:CampaignKind}){
 const common={width:64,height:64,viewBox:"0 0 64 64","aria-hidden":true as const,focusable:false as const};
 if(kind==="wheel")return <svg {...common}><circle cx="32" cy="31" r="25" fill="#fff" stroke="#692b43" strokeWidth="3"/>{["#a64360","#ecb94e","#218a78","#f1ddad","#4778ae","#de785b"].map((color,i)=>{const a=i*Math.PI/3,b=(i+1)*Math.PI/3;return <path key={color} d={`M32 31 L${32+22*Math.sin(a)} ${31-22*Math.cos(a)} A22 22 0 0 1 ${32+22*Math.sin(b)} ${31-22*Math.cos(b)} Z`} fill={color} stroke="#fff" strokeWidth="1.5"/>})}<circle cx="32" cy="31" r="5" fill="#fff" stroke="#692b43" strokeWidth="2"/><path d="M25 2h14l-7 14Z" fill="#692b43" stroke="#fff" strokeWidth="1.3"/><path d="M28 56h8l5 5H23Z" fill="#692b43"/></svg>;
 if(kind==="scratch")return <svg {...common}><rect x="4" y="12" width="54" height="40" rx="7" fill="#f8e6b9" stroke="#8d6634" strokeWidth="2"/><rect x="10" y="18" width="42" height="27" rx="4" fill="#a5a9b0"/><path d="M13 41 27 21 36 21 23 41Z" fill="#fff"/><path d="m24 32 3-5 3 5 6 1-4 4 1 5-6-3-5 3 1-5-4-4Z" fill="#a27637"/><circle cx="46" cy="21" r="12" fill="#eab74d" stroke="#986623" strokeWidth="2"/><circle cx="46" cy="21" r="8" fill="none" stroke="#fff3c5" strokeWidth="1.5"/><path d="M46 15v12m-4-10h6m-6 8h6" stroke="#986623" strokeWidth="1.7" strokeLinecap="round"/><path d="m35 48 3-3m4 5 4-4" stroke="#692b43" strokeWidth="2" strokeLinecap="round"/></svg>;
 const Icon=kind==="review"?MessageSquareText:kind==="follow"?UserPlus:kind==="coupon"?Gift:kind==="multiplier"?Zap:kind==="surprise"?Gift:kind==="birthday"?Cake:kind==="referral"?Users:Target;
 return <span className={"campaign-art-icon campaign-art-"+kind} aria-hidden="true"><Icon size={32} strokeWidth={1.7}/>{kind==="surprise"&&<Sparkles className="campaign-art-spark" size={16}/>}</span>;
}
export function CampaignTypePicker<T extends CampaignKind>({kinds,value,onChange,disabled=false}:{kinds:readonly T[];value:T|null;onChange:(kind:T)=>void;disabled?:boolean}){
 return <div className="campaign-type-picker" role="group" aria-label="Tipo de campaña">{kinds.map(kind=><button key={kind} type="button" disabled={disabled} aria-pressed={kind===value} className={"campaign-type-card"+(kind===value?" is-active":"")} onClick={()=>onChange(kind)}><span className="campaign-type-check" aria-hidden="true">{kind===value&&<Check size={13} strokeWidth={3}/>}</span><CampaignArt kind={kind}/><span className="campaign-type-copy"><strong>{meta[kind].label}</strong><span>{meta[kind].description}</span></span></button>)}</div>;
}
export function CampaignPreview({kind,multiplier=2,target=5,prize,title}:{kind:CampaignKind;multiplier?:number;target?:number;prize?:string;title?:string}){
 const steps=Math.max(1,Math.min(8,target||5));
 return <div className="campaign-preview"><div className="campaign-preview-info"><span className="campaign-preview-kicker">Así lo verá tu cliente</span><strong>{title?.trim()||meta[kind].label}</strong><p>{meta[kind].description}</p><small>Vista previa ilustrativa · no activa ni canjea premios.</small></div><div className="campaign-preview-card" aria-hidden="true">
 {kind==="challenge"?<><Target size={24}/><div className="campaign-preview-progress">{Array.from({length:steps},(_,i)=><span key={i} className={i<Math.floor(steps/2)?"done":""}>{i<Math.floor(steps/2)?<Check size={12}/>:<ShoppingBag size={11}/>}</span>)}</div><small>Ejemplo de progreso · {target||5} compras</small></>:kind==="referral"?<><div className="campaign-preview-referral"><Users size={27}/><ArrowRight size={16}/><UserPlus size={27}/></div><small>Invita · Primera compra · Premio</small></>:kind==="multiplier"?<><div className="campaign-preview-multiplier"><Zap size={24}/><strong>×{multiplier}</strong></div><small><CalendarDays size={13}/> En el horario de tu promoción</small></>:<><CampaignArt kind={kind}/>{kind==="coupon"&&<span className="campaign-preview-reward">{prize?.trim()||"Tu premio especial"}</span>}{kind==="birthday"&&<span>¡Feliz cumpleaños!</span>}</>}
 <span className="campaign-preview-action">{meta[kind].action}</span></div></div>;
}
export function PrizeTypePicker<T extends "coupon"|"stamps"|"points"|"cashback">({value,onChange,kinds}:{value:T;onChange:(kind:T)=>void;kinds:readonly T[]}){
 const options={coupon:{label:"Producto o descuento",Icon:Ticket},stamps:{label:"Sellos extra",Icon:Stamp},points:{label:"Puntos extra",Icon:Coins},cashback:{label:"Cashback extra",Icon:Wallet}};
 return <div className="campaign-prize-picker" role="group" aria-label="Tipo de premio">{kinds.map(kind=>{const {label,Icon}=options[kind];return <button type="button" key={kind} aria-pressed={kind===value} className={"campaign-prize-choice"+(kind===value?" is-active":"")} onClick={()=>onChange(kind)}><Icon size={19} aria-hidden="true"/><span>{label}</span>{kind===value&&<Check size={15} aria-hidden="true"/>}</button>})}</div>;
}
