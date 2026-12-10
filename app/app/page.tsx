"use client";
import {useInstallStamp} from "@/lib/client/install-stamp";
import {CustomerProfileReminder} from "@/components/CustomerProfileReminder";
import {RewardsShortcut,useRewards} from "@/components/RewardsWallet";
import {KreyviLoading} from "@/components/KreyviLoading";
import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Compass,Plus,Eye,EyeOff,X,CreditCard} from "lucide-react";
import {AppFrame, type Account} from "@/components/AppFrame";
import {ExternalCardAdd} from "@/components/ExternalCardModal";
import {externalCards,cachedExternalCards} from "@/lib/client/external-cards";
import type {ExternalCard} from "@/lib/external-card-types";
import {CustomerCardDeck} from "@/components/CustomerCardDeck";
import {ShowcaseCardDetail} from "@/components/ShowcaseCardDetail";
import {isShowcaseCustomer,getShowcaseCards,changeShowcaseCard,showcasePrograms} from "@/lib/showcase-directory";
import {MerchantCard} from "@/components/StampCard";
import {LoyaltyCard} from "@/components/LoyaltyCard";
import {visibleWalletCards} from "@/lib/customer-card-order";
import {cardStateChanged,useLiveCardBalances} from "@/lib/client/live-card-balances";
import {db} from "@/lib/supabase";
import type {MilestoneDetails} from "@/lib/milestones";
import {offlineCards,saveCards} from "@/lib/client/offline";
import {CachedCustomerSpace} from "@/components/CachedCustomerSpace";
import type {Membership,Business,Program} from "@/lib/types";
import {units} from "@/lib/format";
type CardRow=Membership&{businesses:Business|null};
type CompleteCard=Membership&{businesses:Business};
function completeCard(card:CardRow):card is CompleteCard {
 return !!card.businesses&&typeof card.businesses.name==="string"&&card.businesses.name.trim().length>0
  &&typeof card.card_token==="string"&&card.card_token.length>0;
}
function CustomerHome({account}:{account:Account}){
 const [cards,setCards]=useState<CompleteCard[]>([]),[programs,setPrograms]=useState<Program[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 const [cached,setCached]=useState(false);
 const rewardState=useRewards(account.user.id,30000);
 const [personal,setPersonal]=useState<ExternalCard[]>([]),[personalReady,setPersonalReady]=useState(false),[addingExternal,setAddingExternal]=useState(false),[externalSelected,setExternalSelected]=useState<string|null>(null);
 useEffect(()=>{let live=true;setPersonal(cachedExternalCards(account.user.id));const refresh=()=>{void externalCards(account.user.id,"list").then(r=>{if(live)setPersonal(r.cards)}).catch(()=>{}).finally(()=>{if(live)setPersonalReady(true)})};refresh();window.addEventListener("online",refresh);return()=>{live=false;window.removeEventListener("online",refresh)}},[account.user.id]);
 const [restoring,setRestoring]=useState<string|null>(null),[hiddenOpen,setHiddenOpen]=useState<string|null>(null),[notice,setNotice]=useState("");
 const [milestones,setMilestones]=useState<Record<string,MilestoneDetails>>({});
 const [offerCounts,setOfferCounts]=useState<Record<string,number>>({}),[unreadOffers,setUnreadOffers]=useState(0);
 useEffect(()=>{
  let live=true;
  fetch("/api/local/offers",{credentials:"same-origin",cache:"no-store"})
   .then(async r=>{if(!r.ok)throw Error("Novedades");return r.json()})
   .then((value:{items?:{business_id:string;seen_at:string|null}[]})=>{
    if(!live)return;
    const counts:Record<string,number>={};
    for(const item of value.items||[])counts[item.business_id]=(counts[item.business_id]||0)+1;
    setOfferCounts(counts);setUnreadOffers((value.items||[]).filter(item=>!item.seen_at).length);
   }).catch(()=>{});
  return()=>{live=false};
 },[account.user.id]);
 const loadingRef=useRef(false);
 const load=useCallback(async(quiet=false)=>{
  if(loadingRef.current)return;
  loadingRef.current=true;
  const saved=offlineCards();
  if(!quiet&&saved?.id===account.user.id&&!navigator.onLine){setCards(saved.cards);setPrograms(saved.programs);setMilestones(saved.milestones||{});setCached(true);setLoading(false);loadingRef.current=false;return;}
  // Online: do not paint a stale snapshot before the current business artwork arrives.
  if(!quiet){setLoading(true);setError("");}
  try{
   const res=await db().from("loyalty_memberships").select("*,businesses(*)")
    .eq("customer_id",account.user.id).order("created_at",{ascending:false}).limit(500);
   if(res.error)throw res.error;
   let rows=(res.data||[]) as CardRow[];
   if(rows.some(card=>!card.businesses)){
    const missingIds=[...new Set(rows.filter(card=>!card.businesses).map(card=>card.business_id))];
    const fallback=await db().from("businesses").select("*").in("id",missingIds);
    if(!fallback.error){
     const byId=new Map(((fallback.data||[]) as Business[]).map(business=>[business.id,business]));
     rows=rows.map(card=>({...card,businesses:card.businesses||byId.get(card.business_id)||null}));
    }
   }
   const complete=rows.filter(completeCard);
   if(complete.length!==rows.length&&saved?.id===account.user.id)throw Error("Tarjetas incompletas");
   setCards(complete);
   if(complete.length!==rows.length){
    setError("No hemos podido mostrar algunas tarjetas. Vuelve a intentarlo.");
   }
   if(complete.length){
    const [p,ms]=await Promise.all([
     db().from("loyalty_programs").select("*").in("business_id",complete.map(c=>c.business_id)),
     db().rpc("customer_stamp_milestones")
    ]);
    if((p.error||ms.error)&&saved?.id===account.user.id)throw Error("Tarjetas no actualizadas");
    setPrograms((p.data||[]) as Program[]);
    const md:Record<string,MilestoneDetails>=Object.fromEntries(((ms.data||[]) as {membership_id:string;details:MilestoneDetails}[]).map(x=>[x.membership_id,x.details]));setMilestones(md);
    if(!p.error&&!ms.error&&complete.length===rows.length)saveCards({id:account.user.id,at:Date.now(),cards:complete,programs:(p.data||[]) as Program[],milestones:md});
    if(p.error||ms.error)setError("Algunas operaciones no están disponibles. Puedes actualizar para intentarlo de nuevo.");
   }else{
    setPrograms([]);setMilestones({});if(!rows.length)saveCards({id:account.user.id,at:Date.now(),cards:[],programs:[]});
   }
   setCached(false);
  }catch{
   if(quiet)return;
   if(saved?.id===account.user.id){setCards(saved.cards);setPrograms(saved.programs);setMilestones(saved.milestones||{});setCached(true);return;}
   setError("No hemos podido cargar tus tarjetas. Comprueba la conexión e inténtalo de nuevo.");
   setCards([]);setPrograms([]);
  }finally{loadingRef.current=false;setLoading(false);}
 },[account.user.id]);
 const installNotice=useInstallStamp(account.user.id,account.user.email_verified,!loading&&!cached&&cards.length>0,load);
 useEffect(()=>{load();const refresh=()=>{void load()};window.addEventListener("online",refresh);window.addEventListener("offline",refresh);return()=>{window.removeEventListener("online",refresh);window.removeEventListener("offline",refresh)}},[load]);
 useEffect(()=>{if(!cached)return;const timer=window.setInterval(()=>{if(navigator.onLine&&document.visibilityState!=="hidden")void load()},15000);return()=>window.clearInterval(timer)},[cached,load]);
 useLiveCardBalances(account.user.id,!loading&&!cached,async rows=>{if(cardStateChanged(cards,rows))await load(true);});
 const updateDisplay=useCallback((id:string,patch:Partial<Pick<Membership,"customer_favorite"|"customer_hidden">>)=>{
  setCards(prev=>prev.map(c=>c.id===id?{...c,...patch}:c));
  const saved=offlineCards();if(saved?.id===account.user.id)saveCards({...saved,cards:saved.cards.map(c=>c.id===id?{...c,...patch}:c)});
  if(patch.customer_hidden!==undefined)setNotice(patch.customer_hidden?"Tarjeta retirada. Tu saldo y premios se conservan.":"Tarjeta recuperada. Tu saldo y premios siguen intactos.");
 },[account.user.id]);
 useEffect(()=>{const listener=(event:Event)=>{const {id,...patch}=(event as CustomEvent<{id:string;customer_favorite?:boolean;customer_hidden?:boolean}>).detail;updateDisplay(id,patch);};window.addEventListener("kreyvi:card-display-changed",listener);return()=>window.removeEventListener("kreyvi:card-display-changed",listener);},[updateDisplay]);
 useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(""),3500);return()=>clearTimeout(timer);},[notice]);
 const visibleCards=visibleWalletCards(cards),hiddenCards=cards.filter(c=>c.customer_hidden);
 const hiddenMembership=hiddenCards.find(c=>c.id===hiddenOpen);
 useEffect(()=>{const id=new URLSearchParams(window.location.search).get("card");if(id&&cards.some(c=>c.id===id&&c.customer_hidden))setHiddenOpen(id);},[cards]);
 async function restore(id:string){
  if(restoring)return;setRestoring(id);setError("");setNotice("");
  try{const r=await db().rpc("customer_set_card_display",{p_membership:id,p_favorite:null,p_hidden:false});if(r.error)throw r.error;updateDisplay(id,{customer_hidden:false});}
  catch(e){setError((e as Error).message);}finally{setRestoring(null);}
 }
 const prog=(id:string)=>programs.find(x=>x.business_id===id);
 const firstName=String(account.user.user_metadata?.full_name||"").trim().split(/\s+/)[0];
 if(cached)return <CachedCustomerSpace embedded/>;
 // Commit the initial wallet as one layout, after all three independent
 // requests have settled. Empty/failed rewards still use the normal shortcut rule.
 if(loading||rewardState.loading||!personalReady)return <KreyviLoading compact label="Cargando tus tarjetas"/>;
 return <div className="customer-first-layout">
  <div className="customer-home-top">
  <div className="customer-home-greeting customer-list-heading customer-home-compact">
   <div className="customer-wallet-title">{firstName&&<p>Hola, {firstName}</p>}<h2>Mis tarjetas</h2></div>
   <details className="customer-add-menu" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))e.currentTarget.open=false}} onKeyDown={e=>{if(e.key==="Escape"){e.currentTarget.open=false;e.currentTarget.querySelector("summary")?.focus()}}}>
    <summary aria-label="Añadir tarjeta"><Plus size={24}/></summary>
    <div className="customer-add-options">
     <Link href="/app/descubrir" onClick={e=>e.currentTarget.closest("details")?.removeAttribute("open")}><Compass size={19}/><span>Descubrir negocios</span></Link>
     <button type="button" className="external-add-link" aria-label="Añadir tarjeta de fidelidad externa" disabled={!personalReady} onClick={e=>{e.currentTarget.closest("details")?.removeAttribute("open");setAddingExternal(true)}}><CreditCard size={19}/><span>Añadir tarjeta externa</span></button>
    </div>
   </details>
  </div>
  <div className="customer-home-shortcuts"><RewardsShortcut {...rewardState}/>{hiddenCards.length>0&&<button className="customer-hidden-compact" type="button" aria-label={"Tarjetas retiradas ("+hiddenCards.length+")"} onClick={()=>setHiddenOpen("list")}><EyeOff size={16}/><span>{hiddenCards.length}</span></button>}<CustomerProfileReminder account={account}/></div>
  </div>
  {error&&<div className="alert error" role="alert">{error} <button type="button" className="inline-action" onClick={()=>void load()}>Reintentar</button> · <a href="/offline">Ver tarjetas guardadas</a></div>}
  {notice&&<p className="customer-display-notice" role="status">{notice}</p>}
  {installNotice&&<p className="customer-display-notice" role="status">{installNotice}</p>}
  {visibleCards.length===0&&personal.length===0?<div className="empty-state"><div className="empty-symbol"><Compass size={28}/></div><h3>{hiddenCards.length?"No tienes tarjetas visibles":"Aún no tienes tarjetas"}</h3><p>{hiddenCards.length?"Puedes recuperar tus tarjetas desde Tarjetas retiradas, sin perder tu saldo.":"Busca un negocio y añade su tarjeta para empezar a acumular recompensas."}</p><Link className="button button-dark" href="/app/descubrir">Buscar negocios <ArrowUpRight size={17}/></Link></div>:<CustomerCardDeck cards={visibleCards} programs={programs} milestones={milestones} offerCounts={offerCounts} external={personal} user={account.user.id} externalSelected={externalSelected} onExternalOpened={()=>setExternalSelected(null)} onExternalChanged={setPersonal}/>}


  {hiddenOpen==="list"&&<div className="modal-backdrop customer-hidden-dialog" onMouseDown={()=>setHiddenOpen(null)}><section className="modal-card" role="dialog" aria-modal="true" aria-label="Tarjetas retiradas" onMouseDown={e=>e.stopPropagation()}><button type="button" className="modal-close" onClick={()=>setHiddenOpen(null)} aria-label="Cerrar"><X size={20}/></button><h2>Tarjetas retiradas</h2><p>Tu saldo, premios e historial se conservan.</p>{!hiddenCards.length&&<p>No tienes tarjetas retiradas.</p>}{hiddenCards.map(c=><div className="customer-hidden-row" key={c.id}><div><strong>{c.businesses.name}</strong><small>{units(c.balance,prog(c.business_id)?.type,c.businesses.currency)}</small></div><button type="button" className="button button-outline button-sm" disabled={restoring!==null} onClick={()=>void restore(c.id)}><Eye size={16}/> Recuperar</button></div>)}</section></div>}
  {addingExternal&&<ExternalCardAdd user={account.user.id} onClose={()=>setAddingExternal(false)} onSaved={(rows,id)=>{setPersonal(rows);setExternalSelected(id)}}/>}
  {hiddenMembership&&<LoyaltyCard key={hiddenMembership.id} membership={hiddenMembership} business={hiddenMembership.businesses} program={prog(hiddenMembership.business_id)} milestones={milestones[hiddenMembership.id]} autoOpen modalOnly onClose={()=>setHiddenOpen(null)}/>}
 </div>;
}
function ShowcaseWallet({account}:{account:Account}){
 const [cards,setCards]=useState<CompleteCard[]>([]),[selected,setSelected]=useState<Business|null>(null);
 useEffect(()=>{const refresh=()=>setCards(getShowcaseCards(account.user.id));refresh();window.addEventListener("kreyvi:showcase-wallet",refresh);return()=>window.removeEventListener("kreyvi:showcase-wallet",refresh)},[account.user.id]);
 return <div className="customer-first-layout"><div className="customer-home-top"><div className="customer-home-greeting customer-list-heading customer-home-compact"><div className="customer-wallet-title"><h2>Mis tarjetas</h2></div><Link className="button button-outline button-sm" href="/app/descubrir"><Plus size={18}/> Añadir tarjeta</Link></div></div>{cards.length?<div className="directory-results-grid">{cards.map(c=><article className="directory-card directory-card-rich directory-card-premium" key={c.id}><button className="showcase-wallet-card" type="button" aria-label={"Ver tarjeta de "+c.businesses.name} onClick={()=>setSelected(c.businesses)}><MerchantCard business={c.businesses} program={showcasePrograms.find(p=>p.business_id===c.business_id)} balance={c.balance}/></button><button type="button" className="button button-outline button-sm" onClick={()=>setSelected(c.businesses)}>Ver tarjeta <ArrowUpRight size={15}/></button></article>)}</div>:<div className="empty-state"><div className="empty-symbol"><Compass size={28}/></div><h3>Aún no tienes tarjetas</h3><p>Busca tus lugares favoritos y añade sus tarjetas.</p><Link className="button button-dark" href="/app/descubrir">Descubrir negocios <ArrowUpRight size={17}/></Link></div>}{selected&&<ShowcaseCardDetail key={selected.id} business={selected} saved={cards.some(c=>c.business_id===selected.id)} onToggle={()=>changeShowcaseCard(account.user.id,selected.id,!cards.some(c=>c.business_id===selected.id))} onClose={()=>setSelected(null)}/>}</div>
}
export default function CustomerPage(){return <AppFrame area="customer" title="Mis tarjetas" subtitle="">{a=>isShowcaseCustomer(a.user.email)?<ShowcaseWallet account={a}/>:<CustomerHome account={a}/>}</AppFrame>}
