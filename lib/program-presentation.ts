import type {ProgramType} from "@/lib/types";

export type PublicProgram={
 type:ProgramType;
 reward_label?:string|null;
 reward_cost?:number|null;
 points_per_euro?:number|null;
 cashback_bps?:number|null;
};

// The catalogue keeps its stored programme designation, separate from the reward title.
const previewPrefix=/^(?:Demostración:|Muestra ·|Ejemplo ·)\s*/i;
export function isPreviewReward(label?:string|null):boolean{return previewPrefix.test((label||"").trim());}
export function displayRewardLabel(label?:string|null,fallback="Tu próxima recompensa"):string{return (label||"").trim().replace(previewPrefix,"").trim()||fallback;}

export function programPromise(p?:PublicProgram|null):string{
 if(!p)return "Descubre las recompensas de este negocio";
 const reward=displayRewardLabel(p.reward_label,"una recompensa especial");
 const cost=Number(p.reward_cost)>0?Math.max(1,Math.floor(Number(p.reward_cost))):null;
 if(p.type==="stamps")return (cost?"Cada "+cost+" sellos, "+reward:"Acumula sellos para conseguir: "+reward);
 if(p.type==="points"){
  // Tiered catalogues already express the minimum in their reward label.
  if(/^(?:elige|escoge|selecciona)\s+(?:tu|un|una)\s+(?:premio|recompensa)\s+desde\b/i.test(reward))return reward;
  return cost?"Canjea "+cost+(cost===1?" punto por ":" puntos por ")+reward:"Acumula puntos para conseguir: "+reward;
 }
 const percentage=Math.max(0,Number(p.cashback_bps)||0)/100;
 return (percentage>0?"Recupera el "+new Intl.NumberFormat("es-ES",{maximumFractionDigits:2}).format(percentage)+" % de tus compras como saldo":"Recupera parte de tus compras como saldo");
}

export function programExplanation(p?:PublicProgram|null):string{
 if(!p)return "Consulta las condiciones al entrar.";
 if(p.type==="stamps")return "Acumula un sello por cada visita o compra válida, según las reglas del negocio. Cuando completes tu tarjeta, podrás pedir tu premio.";
 if(p.type==="points")return "Suma puntos con tus compras y utilízalos cuando alcances los necesarios para la recompensa.";
 return "Una parte de cada compra válida se añade a tu saldo para que puedas disfrutarla en tus próximas visitas.";
}

export function cardProgramLabel(type?:ProgramType|null,locale:"es"|"en"="es"){if(!type)return "";return type==="stamps"?(locale==="es"?"Sellos":"Stamps"):type==="points"?(locale==="es"?"Puntos":"Points"):"Cashback";}
