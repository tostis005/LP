"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@/lib/supabase";
import { BarChart3, Compass, CreditCard, LayoutDashboard, LogOut, ScanLine, Settings2, Shield, UserRound, BellRing, Mail, Users, ChevronRight, Brush, Gift, MapPin, Store } from "lucide-react";
import {KreyviLoading} from "@/components/KreyviLoading";
import { Brand } from "@/components/Brand";
import {adminNavigation,adminActiveHref} from "@/lib/admin-sections";
import {KreyvIcon} from "@/components/KreyvIcon";
import {CustomerInboxBell} from "@/components/CustomerInboxBell";
import {CustomerNativeHeader} from "@/components/CustomerNativeHeader";
import { configured, db } from "@/lib/supabase";
import {CachedCustomerSpace} from "@/components/CachedCustomerSpace";
import {saveAccount,offlineAccount,clearOfflineAccount,awards,syncAwards} from "@/lib/client/offline";
import type {Program} from "@/lib/types";
import {syncExistingPushSubscription} from "@/lib/client/push-sync";
export type BusinessRole = { business_id:string; role:"owner"|"manager"|"employee"; active:boolean; location_id?:string|null; businesses:{id:string;name:string;slug:string;currency?:string} | null };
export type Account = { user: User; businesses: BusinessRole[]; admin: boolean; refresh: () => void };
type Area = "customer" | "business" | "staff" | "admin";
const menus: Record<Area,{href:string;label:string;icon:ReactNode}[]> = {
 customer:[{href:"/app",label:"Mis tarjetas",icon:<KreyvIcon name="mis-tarjetas" size={18}/>},{href:"/app/descubrir",label:"Descubrir",icon:<KreyvIcon name="buscar" size={18}/>},{href:"/app/novedades",label:"Avisos",icon:<KreyvIcon name="campanas" size={18}/>},{href:"/app/ajustes",label:"Ajustes",icon:<KreyvIcon name="ajustes" size={18}/>},{href:"/app/perfil",label:"Mi perfil",icon:<KreyvIcon name="perfil" size={18}/>}],
 business:[
  {href:"/negocio/tarjeta",label:"Tarjeta",icon:<KreyvIcon name="mi-tarjeta" size={18}/>},
  {href:"/negocio/settings",label:"Negocio",icon:<Store size={18}/>},
  {href:"/negocio/marketing",label:"Campañas",icon:<KreyvIcon name="campanas" size={18}/>},
  {href:"/negocio/team",label:"Equipo",icon:<Users size={18}/>},
  {href:"/negocio/reports",label:"Reportes",icon:<BarChart3 size={18}/>}
 ],
 staff:[{href:"/empleado",label:"Escanear tarjetas",icon:<KreyvIcon name="qr" size={18}/>}],
 admin:adminNavigation.map(item=>({href:item.href,label:item.label,icon:<KreyvIcon name={item.icon} size={18}/>}))
};
export function AppFrame({ area, title, subtitle, children }: {area:Area;title:string;subtitle:string;children:(a:Account)=>ReactNode}) {
 const router=useRouter(), pathname=usePathname();
 const walletHome=area==="customer"&&pathname==="/app";
 useEffect(()=>{
  if(!walletHome)return;
  const body=document.body,viewport=window.visualViewport;
  body.classList.add("kreyvi-wallet-home");
  let frame=0;
  const update=()=>{
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    const height=viewport&&Math.abs(viewport.scale-1)<.01?viewport.height:window.innerHeight;
    if(height>0)body.style.setProperty("--kreyvi-home-viewport",Math.floor(height)+"px");
   });
  };
  update();window.addEventListener("resize",update);window.addEventListener("pageshow",update);
  viewport?.addEventListener("resize",update);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",update);window.removeEventListener("pageshow",update);viewport?.removeEventListener("resize",update);body.classList.remove("kreyvi-wallet-home");body.style.removeProperty("--kreyvi-home-viewport");};
 },[walletHome]);
 const activePath=area==="customer"&&pathname==="/app/premios"?"/app":area==="customer"&&pathname.startsWith("/app/novedades/")?"/app/novedades":area==="admin"?adminActiveHref(pathname):area==="business"&&["/negocio/customers","/negocio/transactions"].includes(pathname)?"/negocio/reports":area==="business"&&["/negocio","/negocio/overview","/negocio/designer","/negocio/program","/negocio/poster","/negocio/vista-previa"].includes(pathname)?"/negocio/tarjeta":area==="business"&&pathname==="/negocio/locations"?"/negocio/settings":pathname;
 const [user,setUser]=useState<User|null>(null),[roles,setRoles]=useState<BusinessRole[]>([]),[admin,setAdmin]=useState(false);
 const [loading,setLoading]=useState(true),[error,setError]=useState(""),[version,setVersion]=useState(0),[cached,setCached]=useState(false),[staffCached,setStaffCached]=useState(false);
 useEffect(()=>{let live=true;
  async function load(){
   let saved=offlineAccount();const canUseCache=area==="customer"&&saved?.area==="customer";
   const useStaffCache=()=>{if(!live||area!=="staff"||saved?.area!=="staff"||!saved.businesses.some(b=>b.revision&&b.program))return false;
    setUser({id:saved.id,user_metadata:{full_name:saved.name}});setRoles(saved.businesses.filter(b=>b.program&&b.revision).map(b=>({business_id:b.id,role:"employee",active:true,location_id:b.locationId,businesses:{id:b.id,name:b.name,slug:""}})));setAdmin(false);setError("");setStaffCached(true);setLoading(false);return true;};
   if(!navigator.onLine&&useStaffCache())return;
   if(canUseCache&&!navigator.onLine){if(live){setCached(true);setLoading(false);}return;}
   if(!configured()){if(live){setError("No podemos abrir tu cuenta ahora mismo. Inténtalo de nuevo.");setLoading(false)}return}
   try{
    const auth=await db().auth.getUser(); if(auth.error) throw auth.error;
    if(!auth.data.user){clearOfflineAccount();setStaffCached(false);if(live){setCached(false);setUser(null);setLoading(true);router.replace("/acceder?next="+encodeURIComponent(pathname==="/app/premios"&&/^\?premio=[a-f0-9-]{36}$/i.test(window.location.search)?pathname+window.location.search:pathname))}return}
    if(saved&&saved.id!==auth.data.user.id){clearOfflineAccount();saved=null;if(live){setCached(false);setUser(null);setLoading(true);}}
    const roleCheck=await fetch("/api/local/admin/marketing-users?self=1",{cache:"no-store",signal:AbortSignal.timeout(8000)}).catch(()=>{throw Error("No se pudo conectar con el servidor.")});
    if(roleCheck.status>=500)throw Error("No se pudo conectar con el servidor.");
    if(!roleCheck.ok){clearOfflineAccount();saved=null;throw Error("No se pudieron comprobar los permisos.");}
    if((await roleCheck.json()).marketing){clearOfflineAccount();if(live){setCached(false);setUser(null);setLoading(true);router.replace("/marketing");}return;}
    if(area==="customer")void syncExistingPushSubscription(auth.data.user.id);
    if(auth.data.user.email_verified!==false&&(area!=="staff"||saved?.area!=="staff"))try { await db().rpc("claim_invitations"); } catch { /* invitaciones opcionales */ }
    const [members,admins]=await Promise.all([
      db().from("business_members").select("business_id,role,active,location_id,businesses(id,name,slug,currency)").eq("user_id",auth.data.user.id).eq("active",true),
      db().from("platform_admins").select("user_id").eq("user_id",auth.data.user.id).maybeSingle()
    ]);
    if(members.error) throw members.error;
    if(admins.error) throw admins.error;
    if(live){
     const u=auth.data.user,rs=(members.data||[]) as unknown as BusinessRole[];
     // La baja bloquea nuevas compras, pero no impide confirmar las anteriores.
     if(awards(u.id).some(a=>!a.error))await syncAwards(u.id);
     if(area==="customer"&&!admins.data&&rs.length===0)saveAccount({id:u.id,area:"customer",at:Date.now(),businesses:[],name:u.user_metadata?.full_name});
     else if(area==="staff"&&rs.some(r=>r.role==="employee")){
      if(typeof navigator.storage?.persist==="function")void navigator.storage.persist().catch(()=>false);
      const staff=rs.filter(r=>r.role==="employee"),[p,access,stores]=await Promise.all([db().from("loyalty_programs").select("*").in("business_id",staff.map(r=>r.business_id)),db().rpc("staff_offline_access"),db().from("business_locations").select("id,business_id,name,city").in("business_id",staff.map(r=>r.business_id)).eq("visible",true).limit(500)]);
      if(!p.error&&!access.error&&!stores.error&&live)saveAccount({id:u.id,area:"staff",at:Date.now(),name:u.user_metadata?.full_name,businesses:staff.map(r=>({id:r.business_id,name:r.businesses?.name||"Negocio",currency:r.businesses?.currency,locationId:r.location_id,locations:((stores.data||[]) as {id:string;business_id:string;name:string;city:string}[]).filter(l=>l.business_id===r.business_id),program:(p.data as Program[]||[]).find(x=>x.business_id===r.business_id),revision:((access.data||[]) as {business_id:string;revision:string}[]).find(x=>x.business_id===r.business_id)?.revision}))});
      // StaffMain synchronizes the queue and refreshes its visible status.
     }else clearOfflineAccount();
     if(live){setUser(u);setRoles(rs);setAdmin(!!admins.data);setError("");setCached(false);setStaffCached(false);setLoading(false)}
    }
   }catch(e){if(live){if((e as Error).message==="No se pudo conectar con el servidor."&&useStaffCache())return;if(area==="customer"&&offlineAccount()?.area==="customer"){setCached(true);setError("");}else setError((e as Error).message);setLoading(false)}}
  }
  load();return()=>{live=false}
 },[router,version,pathname,area]);
 useEffect(()=>{if(area!=="customer"||user?.email_verified!==false)return;let live=true;
  const refresh=()=>{if(document.visibilityState!=="visible"||!navigator.onLine)return;void db().auth.getUser().then(r=>{if(live&&!r.error&&(!r.data?.user||r.data.user.email_verified===true))setVersion(v=>v+1)}).catch(()=>{})};
  window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
  const timer=window.setInterval(refresh,30000);
  return()=>{live=false;clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh)}
 },[area,user?.id,user?.email_verified]);
 useEffect(()=>{if(!cached&&!staffCached)return;const retry=()=>{if(navigator.onLine&&document.visibilityState!=="hidden")setVersion(v=>v+1);};window.addEventListener("online",retry);window.addEventListener("focus",retry);const timer=window.setInterval(retry,15000);return()=>{window.removeEventListener("online",retry);window.removeEventListener("focus",retry);window.clearInterval(timer)}},[cached,staffCached]);
 async function logout(){if(!window.confirm("¿Quieres cerrar tu sesión en KREYVI?"))return;if(user&&awards(user.id).length&&!window.confirm("Hay compras pendientes que solo podrás sincronizar al volver a iniciar sesión. ¿Continuar?"))return;const result=await db().auth.signOut();if(result.error){setError(result.error.message);return}clearOfflineAccount();router.replace("/acceder")}
 const hasBusiness=roles.some(x=>x.role==="owner"||x.role==="manager");
 const allowed=area==="customer"?!admin&&roles.length===0:area==="admin"?admin:area==="business"?hasBusiness:roles.some(x=>x.role==="employee");
 const sidebar=<aside className="sidebar"><div className="sidebar-brand"><Brand href="/entrar"/></div><nav className="side-links" aria-label="Menú principal">
   {menus[area].map(i=><Link key={i.href} href={i.href} aria-current={activePath===i.href?"page":undefined} className={"side-link"+(activePath===i.href?" active":"")}>{i.icon}{i.label}</Link>)}
  </nav><div className="sidebar-spacer"/><button type="button" className="side-logout" disabled={loading||!user} onClick={logout}><LogOut size={17}/> Cerrar sesión</button>
  </aside>;
 if(area==="customer"&&cached)return <CachedCustomerSpace/>;
 if(loading&&area==="customer")return <div className="workspace workspace-customer customer-loading-shell">{sidebar}<div className="workspace-main"><CustomerNativeHeader/><header className="workspace-header"><div className="workspace-header-label">Mi cuenta</div><div className="customer-loading-account" aria-hidden="true"/></header><div className="workspace-content"><div className="workspace-title"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div></div><KreyviLoading compact/></div></div></div>;
 if(loading)return <KreyviLoading/>;
 if(error)return <div className="empty-page"><h2>No hemos podido abrir tu espacio</h2><p>{error}</p><Link className="button button-dark" href="/acceder">Volver al acceso</Link></div>;
 if(!user)return <KreyviLoading label="Abriendo el acceso"/>;
 if(!allowed)return <div className="empty-page"><h2>Esta zona es privada</h2><p>No tienes permisos para acceder a esta sección.</p>{awards(user.id).length>0&&<p>Compras pendientes o rechazadas: {awards(user.id).length}. Las operaciones anteriores a la baja se sincronizan al recuperar la conexión.</p>}<Link className="button button-dark" href={admin?"/admin":roles.some(x=>x.role!=="employee")?"/negocio":roles.length?"/empleado":"/app"}>Volver a mi espacio</Link></div>;
 const account:Account={user,businesses:roles,admin,refresh:()=>setVersion(v=>v+1)};
 const merchantRoles=roles.filter(r=>r.role==="owner"||r.role==="manager");
 const merchantName=merchantRoles.length===1?merchantRoles[0].businesses?.name||"Mi negocio":"Mi cuenta";
 return <div className={"workspace workspace-"+area+(walletHome?" customer-wallet-home":"")}>
  {sidebar}
  <div className="workspace-main">{area==="customer"&&<CustomerNativeHeader/>}<header className="workspace-header"><div className="mobile-brand"><Brand href="/entrar"/></div>{area!=="staff"&&<div className="workspace-header-label">{area==="admin"?"Administración":area==="business"?"Negocios":"Mi cuenta"}</div>}<div className="workspace-user">{area==="customer"&&<CustomerInboxBell/>}{area==="business"?<details className="business-account-menu"><summary aria-label="Mi cuenta"><span className="merchant-account-name">{merchantName}</span><span className="merchant-account-avatar" aria-hidden="true">{merchantName.trim().split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join("")}</span><ChevronRight size={15}/></summary><div className="business-account-dropdown">
  <Link href="/negocio/settings"><Store size={17}/> Datos del negocio</Link>
  
  {roles.some(r=>r.role==="owner")&&<Link href="/negocio/facturacion"><CreditCard size={17}/> Facturación y pagos</Link>}
 </div></details>:<><span>{user.user_metadata?.full_name||({business:"Mi negocio",staff:"Personal",admin:"Administración",customer:"Mi cuenta"}[area])}</span><div className="user-avatar">{(user.user_metadata?.full_name||"L").slice(0,1).toUpperCase()}</div></>}
 <button type="button" className="mobile-logout" onClick={logout} aria-label="Cerrar sesión"><LogOut size={20}/></button></div></header>
   <div className="workspace-content">{area==="business"&&pathname.startsWith("/negocio/")&&<nav className="workspace-breadcrumbs" aria-label="Ruta de navegación">
     <Link href="/negocio">Mi negocio</Link><ChevronRight size={14}/>
     <span aria-current="page">{pathname==="/negocio/settings"?"Información":pathname==="/negocio/locations"?"Información":pathname==="/negocio/poster"?"Material para el local":pathname==="/negocio/customers"?"Reportes · Clientes":pathname==="/negocio/transactions"?"Reportes · Transacciones":menus.business.find(i=>i.href===activePath)?.label|| (pathname==="/negocio/vista-previa"?"Vista previa":"Mi negocio")}</span>
    </nav>}
<div className="workspace-title"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div></div>{children(account)}</div>

  </div>
 </div>;
}
