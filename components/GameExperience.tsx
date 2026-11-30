"use client";
import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent} from "react";
import {createPortal,flushSync} from "react-dom";
import {Gift,Maximize2,RotateCcw,Sparkles,X,Heart} from "lucide-react";
import {CampaignArt,campaignKindLabel} from "./CampaignTypePicker";
import {ExpandableQr} from "./ScanCodeDialog";
import {wheelSegments,wheelResultSegment,wheelStopAngle} from "@/lib/campaign-wheel";
import {markScratch,previewOptions,simulatedGameResult,type GameKind,type GamePrize,type GameResult} from "@/lib/game-preview";
import "./growth-campaigns.css";

type Config={kind:GameKind;title:string;options:GamePrize[];chance:number;prize?:string};
type Play=()=>Promise<GameResult>;
const playLabel={wheel:"Girar ruleta",scratch:"Rascar tarjeta",surprise:"Abrir caja"};
const colors=["#b58436","#77394d","#438579","#b46162","#446eab","#9172a6","#758947","#bd784e"];
const sectorColor=(index:number)=>index<0?"#756c70":colors[index%colors.length];
const delay=(ms:number)=>new Promise<void>(resolve=>window.setTimeout(resolve,window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:ms));
export function GameReward({entry,title,prize,preview=false}:{entry:GameResult;title:string;prize?:string;preview?:boolean}){
 if(!entry.won)return <div className="reward-claim-panel"><strong>Esta vez no has ganado.</strong></div>;
 const label=entry.prize_label||prize||title;
 if(entry.bonus_transaction_id)return <div className="reward-claim-panel" role="status"><strong>{label}</strong><p>Premio añadido a tu tarjeta.</p></div>;
 if(entry.redeemed_at)return <p>Premio canjeado</p>;
 if(new Date(entry.expires_at)<=new Date())return <p>Premio caducado</p>;
 return <div className="reward-claim-panel"><strong>{label}</strong><p>Muestra el cupón en caja antes de {new Date(entry.expires_at).toLocaleDateString("es-ES")}.</p><ExpandableQr value={preview?"kreyvi:preview:no-valido":"kreyvi:coupon:"+entry.token} title={label} heading={preview?"PREMIO DE DEMOSTRACIÓN":"TU PREMIO"} hint={preview?"Código de prueba · no canjeable":"Mostrar premio en caja"}/></div>;
}
function Outcome({entry,title,prize,preview}:{entry:GameResult;title:string;prize?:string;preview:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{ref.current?.scrollIntoView({block:"nearest",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})},[]);
 return <div ref={ref} className={"game-outcome "+(entry.won?"is-win":"is-loss")} role="status">
 {entry.won&&<div className="game-confetti" aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} style={{left:(i*37%97)+"%",background:colors[i%colors.length],animationDelay:(i%5)*.065+"s",transform:"rotate("+i*29+"deg)"}}/>)}</div>}
 <div className="game-outcome-icon">{entry.won?<Gift size={36}/>:<Heart size={33}/>}</div>
 <h3>{entry.won?"¡Enhorabuena!":"¡Gracias por jugar!"}</h3>
 {entry.won?<GameReward entry={entry} title={title} prize={prize} preview={preview}/>:<p>Esta vez no ha habido premio.</p>}
 </div>;
}
function PrizeWheel({config,busy,play,entry}:{config:Config;busy:boolean;play:(reveal:(entry:GameResult)=>Promise<void>)=>void;entry:GameResult|null}){
 const disc=useRef<HTMLDivElement>(null),motion=useRef<Animation|null>(null);
 const [stockLoss,setStockLoss]=useState(false);
 const segments=wheelSegments(config.options,config.chance,stockLoss||entry?.won===false,config.prize||"Premio"),count=segments.length;
 const outcomes=segments.filter((s,i)=>segments.findIndex(x=>x.index===s.index)===i).sort((a,b)=>(a.index<0?Infinity:a.index)-(b.index<0?Infinity:b.index));
 const gradient=segments.map((s,i)=>sectorColor(s.index)+" "+i*100/count+"% "+(i+1)*100/count+"%").join(",");
 const dividers="repeating-conic-gradient(from -.55deg,#fff9f0 0deg 1.1deg,transparent 1.1deg "+360/count+"deg)";
 const selected=entry?wheelResultSegment(segments,entry):-1;
 useEffect(()=>()=>{motion.current?.cancel()},[]);
 async function reveal(result:GameResult){
  const el=disc.current;if(!el)return;
  const needsLoss=!result.won&&!segments.some(s=>s.index===-1);
  const landing=needsLoss?wheelSegments(config.options,config.chance,true,config.prize||"Premio"):segments;
  if(needsLoss)flushSync(()=>setStockLoss(true));
  const angle=wheelStopAngle(wheelResultSegment(landing,result),landing.length);
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||typeof el.animate!=="function"){el.style.transform="rotate("+angle+"deg)";return;}
  motion.current?.cancel();
  const animation=el.animate([{transform:"rotate(0deg)"},{transform:"rotate("+angle+"deg)"}],{duration:5200,easing:"cubic-bezier(.12,.68,.16,1)",fill:"forwards"});
  motion.current=animation;
  try{await animation.finished;el.style.transform="rotate("+angle+"deg)";animation.cancel()}catch{}
 }
 return <div className="growth-game prize-wheel-game">
  <div className="growth-wheel-stage prize-wheel-stage"><div className="growth-wheel-pointer"/><div ref={disc} className="growth-wheel prize-wheel-disc" aria-hidden="true" style={{background:dividers+",conic-gradient("+gradient+")",transform:selected>=0?"rotate("+wheelStopAngle(selected,count,0)+"deg)":undefined}}>
   {segments.map((s,i)=>{const angle=(i+.5)*2*Math.PI/count;return <div key={i} className="prize-wheel-number" style={{left:50+32*Math.sin(angle)+"%",top:50-32*Math.cos(angle)+"%"}}>{s.index<0?"—":s.index+1}</div>})}<span>★</span>
  </div></div>
  {!entry&&<button type="button" className="button button-dark game-action" disabled={busy} onClick={()=>play(reveal)}>{busy?"Girando…":"Girar ruleta"}</button>}
  <div className="growth-game-odds prize-wheel-legend">{outcomes.map(s=><span key={s.index} className={selected>=0&&segments[selected].index===s.index?"is-result":""}><i style={{background:sectorColor(s.index)}}/>{s.index<0?"—":s.index+1}. {s.label}</span>)}</div>
  <small>Los sectores son ilustrativos y no representan las probabilidades reales. Los premios están sujetos a disponibilidad.</small>
  <details><summary>Condiciones y probabilidades</summary><div className="growth-game-odds prize-wheel-legend">{outcomes.map(s=><span key={s.index}>{s.label} · {s.chance}% inicial</span>)}</div></details>
 </div>;
}
function ScratchCard({busy,entry,play}:{busy:boolean;entry:GameResult|null;play:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),cells=useRef(new Set<number>()),last=useRef<{x:number;y:number}|null>(null),pointer=useRef<number|null>(null),started=useRef(false);
 const [progress,setProgress]=useState(0);
 useEffect(()=>{const el=canvas.current,ctx=el?.getContext("2d");if(!el||!ctx)return;
  const gradient=ctx.createLinearGradient(0,0,640,340);gradient.addColorStop(0,"#9ca3ae");gradient.addColorStop(.27,"#eef0f3");gradient.addColorStop(.5,"#b0b6c2");gradient.addColorStop(.76,"#e3e7ed");gradient.addColorStop(1,"#89929f");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,640,340);ctx.strokeStyle="#ffffff32";ctx.lineWidth=1;for(let i=-340;i<640;i+=18){ctx.beginPath();ctx.moveTo(i,340);ctx.lineTo(i+340,0);ctx.stroke()}
  ctx.textAlign="center";ctx.fillStyle="#354052";ctx.font="bold 42px system-ui";ctx.fillText("RASCA AQUÍ",320,164);ctx.font="24px system-ui";ctx.fillText("Desliza el dedo",320,204);ctx.globalCompositeOperation="destination-out";
 },[]);
 function start(){if(busy||entry||started.current)return;started.current=true;play()}
 useEffect(()=>{if(!busy&&!entry)started.current=false},[busy,entry]);
 function scratch(e:PointerEvent<HTMLCanvasElement>){if(busy||entry)return;const el=e.currentTarget,r=el.getBoundingClientRect(),ctx=el.getContext("2d");if(!ctx||!r.width||!r.height)return;
  const next={x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*340/r.height},from=last.current||next;
  ctx.lineWidth=80;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(next.x+.01,next.y+.01);ctx.stroke();last.current=next;
  const fraction=markScratch(cells.current,from,next,40);setProgress(Math.round(fraction*100));if(fraction>=.48)start();
 }
 return <div className="growth-game game-scratch"><p>Rasca la superficie con el dedo o el ratón.</p>
 <div className={"game-scratch-surface"+(entry?" is-revealed":"")}><div className="game-scratch-underlay">{entry?<>{entry.won?<Gift size={48}/>:<Heart size={48}/>}<strong>{entry.won?entry.prize_label||"¡Premio!":"Sin premio"}</strong></>:<><Sparkles size={40}/><strong>{busy?"Descubriendo…":"Sigue rascando"}</strong></>}</div><canvas ref={canvas} width={640} height={340} aria-label="Superficie para rascar" onPointerDown={e=>{if(busy||entry||pointer.current!==null)return;e.preventDefault();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);last.current=null;scratch(e)}} onPointerMove={e=>{if(pointer.current===e.pointerId)scratch(e)}} onPointerUp={()=>{pointer.current=null;last.current=null}} onPointerCancel={()=>{pointer.current=null;last.current=null}} onLostPointerCapture={()=>{pointer.current=null;last.current=null}}/></div>
 {!entry&&<><div className="game-scratch-progress"><progress max={48} value={Math.min(48,progress)}/><small>{busy?"Revelando el resultado…":Math.min(100,Math.round(progress/48*100))+"% descubierto"}</small></div><button type="button" className="button button-outline game-action" disabled={busy} onClick={start}>{busy?"Descubriendo…":"Revelar sin rascar"}</button></>}
 </div>;
}
function SurpriseBox({busy,entry,play}:{busy:boolean;entry:GameResult|null;play:()=>void}){
 return <div className="growth-game game-surprise"><p>{entry?"Tu sorpresa se ha revelado.":"Toca la caja para descubrir qué hay dentro."}</p>
 <button type="button" disabled={busy||!!entry} aria-label="Abrir caja sorpresa" onClick={play} className={"game-box-stage"+(busy||entry?" is-open":"")}>
  <svg viewBox="0 0 260 230" aria-hidden="true"><ellipse cx="130" cy="210" rx="88" ry="12" fill="#2e1420" opacity=".12"/>
   <g className="game-box-spark" fill="#d9a34a"><path d="m46 39 6 18 18 6-18 6-6 18-6-18-18-6 18-6zM209 38l4 12 12 4-12 4-4 12-4-12-12-4 12-4zM130 12l5 14 14 5-14 5-5 14-5-14-14-5 14-5z"/></g>
   <g className="game-box-body"><path d="M44 108 130 132 216 108v88l-86 24-86-24z" fill="#99425b"/><path d="M130 132 216 108v88l-86 24z" fill="#68273f"/><path d="m44 108 86-24 86 24-86 24z" fill="#edc779"/><path d="M115 128 130 132 145 128v88l-15 4-15-4z" fill="#e4b65f"/></g>
   <g className="game-box-lid"><path d="m34 92 96-28 96 28-96 28z" fill="#c7657a"/><path d="M34 92v29l96 28v-29z" fill="#a74862"/><path d="m130 120 96-28v29l-96 28z" fill="#7b3049"/><path d="m111 115 19 5 19-5v29l-19 5-19-5z" fill="#f0c773"/><path d="M130 84c-35 0-57-16-48-30s40 3 48 30c8-27 39-44 48-30s-13 30-48 30" stroke="#e4ad4c" strokeWidth="11" fill="none" strokeLinecap="round"/><path d="m130 84-21 12m21-12 21 12" stroke="#f0c773" strokeWidth="8" strokeLinecap="round"/></g>
  </svg>
 </button>
 {!entry&&<button type="button" className="button button-dark game-action" disabled={busy} onClick={play}>{busy?"Abriendo…":"Abrir caja"}</button>}
 </div>;
}
function GameOdds({config}:{config:Config}){
 const options=config.options.length?config.options:[{label:config.prize||"Premio",chance:config.chance}];
 return <details className="game-odds"><summary>Condiciones y probabilidades</summary><div className="growth-game-odds">{options.map((o,i)=><span key={i}>{o.label} · {o.chance}% inicial</span>)}{config.chance<100&&<span>Sin premio · {100-config.chance}% inicial</span>}</div><small>Premios sujetos a disponibilidad.</small></details>;
}
export function GameExperience({config,claim,preview=false,onBusyChange}:{config:Config;claim:Play;preview?:boolean;onBusyChange:(busy:boolean)=>void}){
 const [entry,setEntry]=useState<GameResult|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const locked=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 async function play(reveal?:(entry:GameResult)=>Promise<void>){
  if(locked.current||entry)return;locked.current=true;setBusy(true);onBusyChange(true);setError("");
  try{const result=await claim();if(reveal)await reveal(result);else await delay(config.kind==="surprise"?1050:450);if(alive.current)setEntry(result)}
  catch(e){if(alive.current)setError((e as Error).message||"No se pudo completar la partida. Inténtalo de nuevo.")}
  finally{locked.current=false;if(alive.current){setBusy(false);onBusyChange(false)}}
 }
 return <div className="game-experience"><header className="game-title"><span>{campaignKindLabel(config.kind)}</span><h2>{config.title||campaignKindLabel(config.kind)}</h2><p>Participación gratuita · un intento.</p></header>
 {config.kind==="wheel"?<PrizeWheel config={config} entry={entry} busy={busy} play={reveal=>void play(reveal)}/>:config.kind==="scratch"?<ScratchCard busy={busy} entry={entry} play={()=>void play()}/>:<SurpriseBox busy={busy} entry={entry} play={()=>void play()}/>}
 {error&&<p className="alert error" role="alert">{error}</p>}
 {entry&&<Outcome entry={entry} title={config.title} prize={config.prize} preview={preview}/>}
 {config.kind!=="wheel"&&<GameOdds config={config}/>}
 </div>;
}
export function GameDialog({config,claim,onClose,preview=false,validityDays=7}:{config:Config;claim?:Play;onClose:()=>void;preview?:boolean;validityDays?:number}){
 const dialog=useRef<HTMLDialogElement>(null),close=useRef<HTMLButtonElement>(null),[busy,setBusy]=useState(false),[mode,setMode]=useState<"win"|"lose">("win"),[index,setIndex]=useState(()=>Math.max(0,config.options.findIndex(p=>p.chance>0))),[attempt,setAttempt]=useState(0);
 const hasWin=config.options.some(o=>o.chance>0);
 const win=mode==="win"&&hasWin;
 useLayoutEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement instanceof HTMLElement?document.activeElement:null,overflow=document.body.style.overflow;el.showModal();document.body.style.overflow="hidden";close.current?.focus({preventScroll:true});return()=>{el.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true})}},[]);
 function changeMode(next:"win"|"lose"){setMode(next);setAttempt(n=>n+1)}
 return createPortal(<dialog ref={dialog} className="game-fullscreen-dialog" aria-label={(preview?"Vista previa de ":"")+config.title} onCancel={e=>{e.preventDefault();e.stopPropagation();if(!busy)onClose()}} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!busy)onClose()}}} onClick={e=>e.stopPropagation()} onMouseDown={e=>e.stopPropagation()}>
 <header className="game-dialog-top"><div><strong>{preview?"Vista previa del cliente":"Tu experiencia"}</strong>{preview&&<small>Simulación · sin premios ni participaciones reales</small>}</div><button ref={close} type="button" className="button button-outline" disabled={busy} onClick={onClose}><X size={18}/> Cerrar</button></header>
 {preview&&<div className="game-preview-controls"><div role="group" aria-label="Resultado simulado"><button type="button" disabled={busy||!hasWin} aria-pressed={win} onClick={()=>changeMode("win")}><Gift size={17}/> Con premio</button><button type="button" disabled={busy} aria-pressed={!win} onClick={()=>changeMode("lose")}>Sin premio</button></div>{win&&<label>Premio de prueba<select disabled={busy} value={index} onChange={e=>{setIndex(Number(e.target.value));setAttempt(n=>n+1)}}>{config.options.map((p,i)=>p.chance>0?<option key={i} value={i}>{p.label}</option>:null)}</select></label>}<button className="button button-outline" type="button" disabled={busy} onClick={()=>setAttempt(n=>n+1)}><RotateCcw size={16}/> Reiniciar</button></div>}
 <main className="game-dialog-content"><GameExperience key={attempt} config={config} preview={preview} onBusyChange={setBusy} claim={preview?async()=>simulatedGameResult(config.options,win,index,validityDays):claim!}/></main></dialog>,document.body);
}
export function GamePreviewButton({kind,title,options,validityDays,disabled=false}:{kind:GameKind;title:string;options:GamePrize[];validityDays:number;disabled?:boolean}){
 const [open,setOpen]=useState(false);
 const prepared=previewOptions(options),config:Config={kind,title,options:prepared,chance:Math.min(100,prepared.reduce((n,o)=>n+o.chance,0))};
 return <><button type="button" className="button button-outline game-preview-button" disabled={disabled} onClick={()=>setOpen(true)}><Maximize2 size={18}/> Ver vista previa a pantalla completa</button>{open&&<GameDialog config={config} preview validityDays={validityDays} onClose={()=>setOpen(false)}/>}</>;
}
export function GameLaunchButton({kind,disabled,onOpen}:{kind:GameKind;disabled:boolean;onOpen:()=>void}){
 return <button className="game-launch-button" type="button" disabled={disabled} onClick={onOpen}><CampaignArt kind={kind}/><span><strong>{playLabel[kind]}</strong><small>Juega y descubre tu resultado</small></span><Maximize2 size={18}/></button>;
}
