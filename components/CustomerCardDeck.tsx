"use client";
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent} from "react";
import {ChevronDown,ChevronUp,Gift,ArrowUpRight,Star} from "lucide-react";
import {ExternalCardDetail,ExternalCardFace} from "@/components/ExternalCardModal";
import {externalFormats,type ExternalCard} from "@/lib/external-card-types";
import {LoyaltyCard} from "@/components/LoyaltyCard";
import {useRouter} from "next/navigation";
import {showcaseById} from "@/lib/showcase-directory";
import {cardTitleFont} from "@/lib/card-fonts";
import {readableCardText} from "@/lib/customer-card-contrast";
import {logoImageUrl} from "@/lib/asset-images";
import {showcaseCardPhoto} from "@/lib/card-images";
import {cardProgramLabel} from "@/lib/program-presentation";
import {CardArtwork} from "@/components/CardArtwork";
import {KreyviLoading} from "@/components/KreyviLoading";
import {emptyMilestones,type MilestoneDetails} from "@/lib/milestones";
import {StampGrid,LiveBalanceValue} from "@/components/StampMarks";
import {units} from "@/lib/format";
import {wheelStep,wrapIndex,wheelSlots,wheelTransform,wheelDestination,wheelRadius} from "@/lib/customer-wheel";
import type {Business,Membership,Program} from "@/lib/types";
type Card=Membership&{businesses:Business};
type WalletItem={id:string;customer_favorite?:boolean;created_at:string;native?:Card;personal?:ExternalCard};
type Drag={capture:HTMLElement;id:number;y:number;x:number;start:number;last:number;time:number;velocity:number;moved:boolean};
export function CustomerCardDeck({cards,programs,milestones,offerCounts,external=[],user="",externalSelected,onExternalOpened,onExternalChanged}:{cards:Card[];programs:Program[];milestones:Record<string,MilestoneDetails>;offerCounts:Record<string,number>;external?:ExternalCard[];user?:string;externalSelected?:string|null;onExternalOpened?:()=>void;onExternalChanged?:(cards:ExternalCard[])=>void}){
 const router=useRouter();
 const items:WalletItem[]=[...cards.map(c=>({id:c.id,customer_favorite:c.customer_favorite,created_at:c.created_at,native:c})),...external.map(c=>({id:c.id,customer_favorite:c.customer_favorite,created_at:c.created_at,personal:c}))].sort((a,b)=>Number(!!b.customer_favorite)-Number(!!a.customer_favorite)||b.created_at.localeCompare(a.created_at)||a.id.localeCompare(b.id));
 const [position,setPosition]=useState(0),[openId,setOpenId]=useState<string|null>(null),[dragging,setDragging]=useState(false);
 const [transitionFrom,setTransitionFrom]=useState<DOMRect|undefined>();
 const [radius,setRadius]=useState(95);
 const [desktop,setDesktop]=useState(false);
 const [initialArtworkReady,setInitialArtworkReady]=useState(false);
 useLayoutEffect(()=>{const mq=window.matchMedia("(min-width: 901px)");const sync=()=>setDesktop(mq.matches);sync();mq.addEventListener("change",sync);return()=>mq.removeEventListener("change",sync)},[]);
 const pos=useRef(0),frame=useRef(0),wheelTimer=useRef<ReturnType<typeof setTimeout>|null>(null),drag=useRef<Drag|null>(null),suppress=useRef(0),stage=useRef<HTMLDivElement>(null),count=items.length;
 useLayoutEffect(()=>{
  const node=stage.current;if(!node||desktop)return;
  let frame=0;
  const viewport=window.visualViewport;
  const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   const card=node.querySelector<HTMLElement>(".customer-wallet-tab");if(!card)return;
   const top=node.getBoundingClientRect().top+window.scrollY;
   const viewBottom=viewport&&Math.abs(viewport.scale-1)<.01?viewport.height+viewport.offsetTop:window.innerHeight;
   const nav=document.querySelector<HTMLElement>(".loyalty-nav-customer"),rect=nav?.getBoundingClientRect();
   const visibleNav=rect&&rect.height>0&&rect.top>0&&rect.top<viewBottom;
   const bottom=visibleNav?rect.top:viewBottom-(window.innerWidth<=700?76:16);
   const action=node.closest(".customer-first-layout")?.querySelector<HTMLElement>(".customer-wallet-add");
   const actionReserve=action?Math.ceil(action.getBoundingClientRect().height)+12:0;
   const available=Math.floor(bottom-top-10-actionReserve);
   // Short landscape/zoomed views can scroll rather than clipping the active card.
   const height=Math.max(220,card.offsetHeight+24,available);
   node.style.setProperty("--wallet-available-height",height+"px");
   setRadius(wheelRadius(node.clientHeight,card.offsetHeight));
  })};
  resize();
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;
  observer?.observe(node);const first=node.querySelector<HTMLElement>(".customer-wallet-tab");if(first)observer?.observe(first);
  const layout=node.closest(".customer-first-layout");if(layout){observer?.observe(layout);const action=layout.querySelector(".customer-wallet-add");if(action)observer?.observe(action);}
  const header=document.querySelector(".customer-native-header");if(header)observer?.observe(header);
  const navObserver=typeof MutationObserver!=="undefined"?new MutationObserver(resize):null;
  navObserver?.observe(document.body,{childList:true});const nav=document.querySelector(".loyalty-nav-customer");if(nav)observer?.observe(nav);
  window.addEventListener("resize",resize);viewport?.addEventListener("resize",resize);viewport?.addEventListener("scroll",resize);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();navObserver?.disconnect();window.removeEventListener("resize",resize);viewport?.removeEventListener("resize",resize);viewport?.removeEventListener("scroll",resize);node.style.removeProperty("--wallet-available-height");};
 },[count,desktop]);
 const update=(value:number)=>{pos.current=value;setPosition(value);};
 function cancel(){cancelAnimationFrame(frame.current);if(wheelTimer.current){clearTimeout(wheelTimer.current);wheelTimer.current=null;}}
 function settle(target:number){
  cancel();
  const from=pos.current,delta=target-from;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||Math.abs(delta)<.005){update(wrapIndex(target,count));return;}
  const start=performance.now(),duration=Math.min(950,240+Math.abs(delta)*95);
  const tick=(now:number)=>{const t=Math.min(1,(now-start)/duration);update(from+delta*(1-Math.pow(1-t,3)));if(t<1)frame.current=requestAnimationFrame(tick);else update(wrapIndex(target,count));};
  frame.current=requestAnimationFrame(tick);
 }
 const move=(delta:number)=>{if(count>1)settle(Math.round(pos.current)+delta);};
 const current=count?wrapIndex(Math.round(position),count):0;
 const program=(card:Card)=>programs.find(p=>p.business_id===card.business_id);
 const details=(card:Card)=>milestones[card.id]||emptyMilestones;
 const lastDeepLink=useRef("");
 useEffect(()=>{
  const open=(id:string)=>{const i=items.findIndex(c=>c.id===id);if(i>=0){cancel();setTransitionFrom(undefined);update(i);setOpenId(id);}};
  const id=new URLSearchParams(window.location.search).get("card");if(id&&id!==lastDeepLink.current){lastDeepLink.current=id;open(id);}
  const listener=(e:Event)=>open((e as CustomEvent<string>).detail);
  window.addEventListener("kreyv:open-card",listener);return()=>window.removeEventListener("kreyv:open-card",listener);
 },[cards,external]);
 useEffect(()=>{
  const node=stage.current;if(!node||desktop||count<2)return;
  function onWheel(e:WheelEvent){if(Math.abs(e.deltaY)<Math.abs(e.deltaX))return;e.preventDefault();cancel();const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*node!.clientHeight:e.deltaY;update(pos.current+delta/wheelStep);wheelTimer.current=setTimeout(()=>settle(Math.round(pos.current)),120);}
  node.addEventListener("wheel",onWheel,{passive:false});
  return()=>{node.removeEventListener("wheel",onWheel);cancel();};
 },[count,desktop]);
 // Older touch browsers without Pointer Events still support one-finger rotation.
 useEffect(()=>{
  const node=stage.current;if(!node||desktop||count<2||"PointerEvent" in window)return;
  let touch:{id:number;x:number;y:number;start:number;last:number;time:number;velocity:number;moved:boolean}|null=null;
  const start=(e:TouchEvent)=>{if(e.touches.length!==1){touch=null;setDragging(false);return;}const t=e.touches[0];cancel();suppress.current=0;touch={id:t.identifier,x:t.clientX,y:t.clientY,start:pos.current,last:t.clientY,time:performance.now(),velocity:0,moved:false};};
  const moveTouch=(e:TouchEvent)=>{const d=touch;if(!d)return;const t=Array.from(e.touches).find(t=>t.identifier===d.id);if(!t)return;const dy=t.clientY-d.y,dx=t.clientX-d.x;if(!d.moved){if(Math.abs(dy)<5||Math.abs(dy)<Math.abs(dx))return;d.moved=true;setDragging(true);}if(e.cancelable)e.preventDefault();const now=performance.now(),elapsed=Math.max(8,now-d.time);d.velocity=d.velocity*.55-(t.clientY-d.last)/wheelStep/elapsed*.45;d.last=t.clientY;d.time=now;update(d.start-dy/wheelStep);};
  const end=(e:TouchEvent)=>{const d=touch;if(!d)return;if(!Array.from(e.changedTouches).some(t=>t.identifier===d.id))return;touch=null;setDragging(false);if(d.moved){suppress.current=Date.now()+350;settle(wheelDestination(pos.current,e.type==="touchcancel"||performance.now()-d.time>110?0:d.velocity));}};
  node.addEventListener("touchstart",start,{passive:true});node.addEventListener("touchmove",moveTouch,{passive:false});node.addEventListener("touchend",end);node.addEventListener("touchcancel",end);
  return()=>{node.removeEventListener("touchstart",start);node.removeEventListener("touchmove",moveTouch);node.removeEventListener("touchend",end);node.removeEventListener("touchcancel",end);cancel();};
 },[count,desktop]);
 function pointerDown(e:ReactPointerEvent<HTMLDivElement>){
  if(desktop||count<2||!e.isPrimary||(e.pointerType==="mouse"&&e.button!==0))return;
  cancel();suppress.current=0;
  // Capture on the pressed card (not the stage) so taps still activate the button.
  const capture=(e.target instanceof Element?e.target.closest<HTMLButtonElement>(".customer-wallet-tab"):null)||e.currentTarget;
  drag.current={capture,id:e.pointerId,x:e.clientX,y:e.clientY,start:pos.current,last:e.clientY,time:performance.now(),velocity:0,moved:false};
  try{capture.setPointerCapture(e.pointerId);}catch{/* Safari may cancel an inactive pointer. */}
 }
 function pointerMove(e:ReactPointerEvent<HTMLDivElement>){
  const d=drag.current;if(!d||d.id!==e.pointerId)return;
  const dy=e.clientY-d.y,dx=e.clientX-d.x;
  if(!d.moved){if(Math.abs(dy)<5||Math.abs(dy)<Math.abs(dx))return;d.moved=true;setDragging(true);
   // The pressed card can leave the rendered wheel during a long drag.
   if(d.capture!==e.currentTarget){d.capture=e.currentTarget;try{d.capture.setPointerCapture(e.pointerId);}catch{/* Keep tracking inside the stage. */}}}
  if(e.cancelable)e.preventDefault();
  const now=performance.now(),elapsed=Math.max(8,now-d.time),v=-(e.clientY-d.last)/wheelStep/elapsed;
  d.velocity=d.velocity*.55+v*.45;d.last=e.clientY;d.time=now;
  update(d.start-dy/wheelStep);
 }
 function pointerEnd(e:ReactPointerEvent<HTMLDivElement>,cancelled=false){
  const d=drag.current;if(!d||d.id!==e.pointerId)return;
  drag.current=null;setDragging(false);
  try{if(d.capture.hasPointerCapture(e.pointerId))d.capture.releasePointerCapture(e.pointerId);}catch{/* Already released by the browser. */}
  if(d.moved){suppress.current=Date.now()+350;const velocity=cancelled||performance.now()-d.time>110?0:d.velocity;settle(wheelDestination(pos.current,velocity));}
 }
 function open(card:WalletItem,element:HTMLButtonElement){if(card.native&&showcaseById.has(card.native.business_id)){router.push("/unirse/"+encodeURIComponent(card.native.businesses.slug));return;}cancel();setTransitionFrom(element.getBoundingClientRect());update(items.findIndex(c=>c.id===card.id));setOpenId(card.id);}
 function transitionTarget(id:string){return Array.from(stage.current?.querySelectorAll<HTMLButtonElement>("[data-wallet-card]")||[]).find(el=>el.dataset.walletCard===id)||null;}
 const orderKey=items.map(c=>c.id).join(",");
 useLayoutEffect(()=>{cancel();if(count>0){const index=items.findIndex(c=>c.id===openId);update(index>=0?index:0);}else update(0);},[orderKey]);
 useEffect(()=>{if(externalSelected){const i=items.findIndex(c=>c.id===externalSelected);if(i>=0){cancel();setTransitionFrom(undefined);update(i);setOpenId(externalSelected);onExternalOpened?.()}}},[externalSelected,orderKey]);
 // The first visible set is revealed as a single composition, not one background at a time.
 useLayoutEffect(()=>{
  if(initialArtworkReady)return;
  const node=stage.current;if(!node)return;
  const check=()=>{if(!node.querySelector('[data-artwork-critical="true"][data-artwork-pending="true"]'))setInitialArtworkReady(true);};
  const observer=new MutationObserver(check);
  observer.observe(node,{subtree:true,childList:true,attributes:true,attributeFilter:["data-artwork-pending"]});
  check();return()=>observer.disconnect();
 },[desktop,orderKey,initialArtworkReady]);
 const selected=cards.find(c=>c.id===openId),selectedExternal=external.find(c=>c.id===openId);
 useEffect(()=>{if(selected&&showcaseById.has(selected.business_id)){setOpenId(null);router.push("/unirse/"+encodeURIComponent(selected.businesses.slug));}},[selected,router]);
 return <section className={"customer-wallet-deck"+(!initialArtworkReady?" is-preparing-artwork":"")} aria-busy={!initialArtworkReady} aria-label={desktop?"Mis tarjetas":"Mis tarjetas: rueda vertical"}>
  <div className="customer-wallet-controls"><span aria-live={dragging?"off":"polite"}>{current+1} de {count}</span><div><button type="button" aria-label="Tarjeta anterior" onClick={()=>move(-1)} disabled={count<2}><ChevronUp size={21}/></button><button type="button" aria-label="Siguiente tarjeta" onClick={()=>move(1)} disabled={count<2}><ChevronDown size={21}/></button></div></div>
  <div ref={stage} className={"customer-wallet-stack"+(desktop?" is-desktop-grid":"")+(dragging?" is-dragging":"")+(count===1?" is-single":"")} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={e=>pointerEnd(e)} onPointerCancel={e=>pointerEnd(e,true)} onLostPointerCapture={e=>{if(drag.current?.capture===e.target)pointerEnd(e,true);}} onDragStart={e=>e.preventDefault()} onClickCapture={e=>{if(e.detail!==0&&Date.now()<suppress.current){e.preventDefault();e.stopPropagation();}}} onKeyDown={e=>{if(!desktop&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();move(e.key==="ArrowDown"?1:-1);}}}>
   {(desktop?items.map((_,index)=>({index,offset:0})):wheelSlots(position,count)).map(({index,offset})=>{
    const item=items[index],g=wheelTransform(offset,radius);
    if(item.personal){const c=item.personal;return <button type="button" key={c.id} className={"customer-wallet-tab customer-wallet-external"+(index===current?" is-front":"")+(offset>.55?" is-below":"")} style={{backgroundColor:c.color,color:readableCardText(c.color,"#fff"),transform:"translate3d(0,calc(-50% + "+g.y+"px),"+g.z+"px) rotateX("+g.rotate+"deg) scale("+g.scale+")",zIndex:g.layer,opacity:g.opacity,pointerEvents:!desktop&&g.opacity<.05?"none":undefined}} data-wallet-card={c.id} onClick={e=>open(item,e.currentTarget)} tabIndex={desktop||index===current?0:-1} aria-label={"Abrir tarjeta personal de "+c.name}><ExternalCardFace card={c} compact/></button>}
    const card=item.native!,b=card.businesses,p=program(card),color=b.accent_color||"#5e1a2b",original=b.card_background||undefined,showcase=b.card_photo_url||showcaseCardPhoto(b.slug,b.card_background),photo=showcase||original;
    const hasPhoto=!!photo&&!/^\/brand\/card-designs\//.test(photo),text=readableCardText(color,b.card_text_color||"#fff",hasPhoto),stamps=p?.type==="stamps";
    return <button type="button" key={card.id} className={"customer-wallet-tab"+(hasPhoto?" has-photo":"")+(index===current?" is-front":"")+(offset>.55?" is-below":"")} style={{backgroundColor:color,color:text,transform:"translate3d(0,calc(-50% + "+g.y+"px),"+g.z+"px) rotateX("+g.rotate+"deg) scale("+g.scale+")",zIndex:g.layer,opacity:g.opacity,pointerEvents:!desktop&&g.opacity<.05?"none":undefined}} data-wallet-card={card.id} onClick={e=>open(item,e.currentTarget)} tabIndex={desktop||index===current?0:-1} aria-label={"Abrir tarjeta de "+b.name}>
     {photo&&<CardArtwork key={photo} source={photo} fallback={showcase?original:undefined} shade={hasPhoto?"linear-gradient(90deg,#0005,transparent 80%)":/^\/brand\/card-designs\/gallery-(food|vivid)-/.test(photo)?"linear-gradient(0deg,transparent,transparent)":"linear-gradient(135deg,#0002,#0001)"} priority={!desktop||index<6} critical={!initialArtworkReady&&(!desktop||index<6)}/>}
     <span className="customer-wallet-card-head"><span className="customer-wallet-logo">{b.logo_url?<img src={logoImageUrl(b.logo_url,96)} alt="" draggable={false}/>:<Gift size={22}/>}</span><strong style={{fontFamily:cardTitleFont(b.card_title_font)}}>{b.name}</strong>{card.customer_favorite&&<Star size={17} fill="#f2ca7e" color="#f2ca7e" aria-label="Destacada"/>}<ArrowUpRight size={19}/></span>
     {stamps&&p.reward_cost>0&&<span className="customer-wallet-progress"><strong><LiveBalanceValue balance={card.balance} animate>{Math.min(Math.max(0,card.balance),p.reward_cost)+" de "+p.reward_cost+" sellos"}</LiveBalanceValue></strong><small>{card.balance>=p.reward_cost?"¡Premio disponible!":"Faltan "+Math.max(0,p.reward_cost-card.balance)}</small></span>}
     <div className="customer-wallet-card-body" style={{"--wallet-stamp-paper":readableCardText(b.stamp_color||"#5e1a2b","#FFFFFF")} as CSSProperties}>{stamps&&(p.reward_cost<=12||(p.reward_cost<=30&&details(card).rules.length>0))?<StampGrid className="wallet-fitted-stamps" total={p.reward_cost} earned={card.balance} kind={b.stamp_icon} imageUrl={b.stamp_image_url} color={b.stamp_color} milestones={details(card).rules} animateEarned/>:<strong className="customer-wallet-balance"><LiveBalanceValue balance={card.balance} animate>{stamps?Math.min(card.balance,p.reward_cost)+" / "+p.reward_cost+" sellos":units(card.balance,p?.type,b.currency)}</LiveBalanceValue></strong>}</div>
     <span className="customer-wallet-card-foot"><span><b className="wallet-program-label">{cardProgramLabel(p?.type||b.card_preview_type)}</b>{b.card_preview_type?"Condiciones por confirmar":p?.reward_label||"Tu próxima recompensa"}</span><img src="/brand/kreyv-pegada-vino-mostaza-claro.svg" alt="Kreyvi" draggable={false}/></span>
     <span className="customer-wallet-lower-label"><span className="customer-wallet-logo">{b.logo_url?<img src={logoImageUrl(b.logo_url,96)} alt="" draggable={false}/>:<Gift size={18}/>}</span><strong style={{fontFamily:cardTitleFont(b.card_title_font)}}>{b.name}</strong><ArrowUpRight size={16}/></span>
    </button>;
   })}
  </div>
  {!initialArtworkReady&&<div className="customer-wallet-artwork-loader"><KreyviLoading compact label="Preparando el diseño de tus tarjetas"/></div>}
  {selectedExternal&&<ExternalCardDetail key={selectedExternal.id} card={selectedExternal} user={user} onClose={()=>setOpenId(null)} onChanged={onExternalChanged} transitionFrom={transitionFrom} transitionTarget={()=>transitionTarget(selectedExternal.id)}/>}
  {selected&&!showcaseById.has(selected.business_id)&&<LoyaltyCard key={selected.id} membership={selected} business={selected.businesses} program={program(selected)} offersCount={offerCounts[selected.business_id]||0} milestones={details(selected)} modalOnly autoOpen transitionFrom={transitionFrom} transitionTarget={()=>transitionTarget(selected.id)} onClose={()=>setOpenId(null)}/>}
 </section>;
}
