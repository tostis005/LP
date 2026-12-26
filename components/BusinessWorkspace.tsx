"use client";
import {ArturosSample} from "@/components/ArturosSample";
import {BranchPicker} from "@/components/BranchPicker";
import {AwardIntervalInput,MAX_AWARD_INTERVAL} from "@/components/AwardIntervalInput";
import {KreyviLoading} from "@/components/KreyviLoading";
import {BusinessSectionHeading} from "@/components/BusinessSectionHeading";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {AddressPicker} from "@/components/AddressPicker";
import {usePathname,useRouter} from "next/navigation";
import {House,ArrowUpRight,BarChart3,Brush,Check,ChevronDown,CircleHelp,Clock3,CreditCard,FileText,Gift,ImagePlus,MapPin,Mail,BellRing,Menu,Plus,Settings2,ShieldCheck,Store,Ticket,ToggleLeft,Trash2,Users,Wallet} from "lucide-react";
import type {Account} from "@/components/AppFrame";
import type {Business,Program,Location} from "@/lib/types";
import {dateShort,initials,units} from "@/lib/format";
import {displayCurrency} from "@/lib/currency";
import {db} from "@/lib/supabase";
import {showActionToast} from "@/lib/action-toast";
import {STAMP_OPTIONS,StampMark} from "@/components/StampMarks";
import {MerchantCard} from "@/components/StampCard";
import {CARD_BACKGROUNDS,CARD_BACKGROUND_GROUPS} from "@/lib/card-backgrounds";
import {CARD_FONTS,cardTitleFont,normalizeCardTitleFont} from "@/lib/card-fonts";
import {cardBackgroundUrl} from "@/lib/card-images";
import "@/app/card-designer.css";
import type {MilestoneRule} from "@/lib/milestones";
import {CounterPoster} from "@/components/CounterPoster";
import {adminBusinessHref,adminBusinessSections,managedBusinessHref,type AdminBusinessSection} from "@/lib/admin-sections";
import {logoImageUrl,stampImageUrl} from "@/lib/asset-images";
import {BUSINESS_CATEGORIES} from "@/lib/business-categories";
import {BusinessProfileEditor} from "@/components/BusinessProfileEditor";
import {BranchWifiEditor} from "@/components/BranchWifi";
import {FranchiseReports,ReportLocationFilter,useFranchiseDashboard} from "@/components/FranchiseReports";
import {BusinessProfileReports} from "@/components/BusinessProfileReports";
import {BusinessHoursEditor} from "@/components/BusinessHoursEditor";
import {BusinessActivityHeatmap} from "@/components/BusinessActivityHeatmap";
import {BusinessAnalytics,type MetricRow,type RankingRow,type GrowthRow} from "@/components/BusinessAnalytics";
import {EmployeeChart,CustomerPanel,TransactionsPanel,type EmployeeActivity} from "@/components/OwnerDataPanels";
import {rangeDays,type ReportRange} from "@/lib/report-period";
import {GrowthOwner,GrowthReports} from "@/components/GrowthCampaigns";
import {BusinessAutomationPanel} from "@/components/BusinessAutomationPanel";
import {StampMilestoneSettings} from "@/components/StampMilestoneSettings";
import {RewardCatalog,type RewardOption} from "@/components/RewardCatalog";
import {MembershipLevelSettings} from "@/components/MembershipLevelSettings";
import {activeMembershipLevels,membershipLevelsError,EMPTY_MEMBERSHIP_LEVELS} from "@/lib/membership-levels";
import {RichMessageEditor} from "@/components/RichMessageEditor";
import {InstallPromotionSetting} from "@/components/InstallPromotionSetting";
import {KreyviSwitch} from "@/components/KreyviSwitch";
import {BusinessMenuEditor} from "@/components/BusinessMenuEditor";
import {BusinessOffersPanel} from "@/components/BusinessOffersPanel";
type Tab="poster"|"overview"|"card"|"settings"|"designer"|"program"|"team"|"customers"|"locations"|"reports"|"marketing";
type CardArea="design"|"rules"|"rewards";
type InfoArea="datos-comerciales"|"fotos"|"ubicacion"|"menu"|"horarios"|"enlaces"|"promocion-instalacion";
const tabs:{id:Tab;label:string;icon:React.ReactNode}[]=[
 {id:"overview",label:"Mi negocio",icon:<House size={17}/>},
 {id:"poster",label:"Material para el local",icon:<FileText size={17}/>},
 {id:"card",label:"Tu tarjeta",icon:<CreditCard size={17}/>},
 {id:"settings",label:"Negocio",icon:<Store size={17}/>},
 {id:"designer",label:"Diseñar mi tarjeta",icon:<Brush size={17}/>},
 {id:"program",label:"Premios y sellos",icon:<Gift size={17}/>},
 {id:"team",label:"Empleados",icon:<Users size={17}/>},
 {id:"customers",label:"Clientes",icon:<CreditCard size={17}/>},
 {id:"locations",label:"Ubicaciones",icon:<MapPin size={17}/>},
 {id:"reports",label:"Reportes",icon:<BarChart3 size={17}/>},
 {id:"marketing",label:"Campañas",icon:<Mail size={17}/>}
];
type Customer={user_id:string;full_name:string;email:string;balance:number;total_earned:number;visits:number;marketing_ok:boolean;joined_at:string};
/** Simulación visual exclusivamente de la muestra; no se registra consentimiento. */
function isDemoCustomer(c:Customer,slug:string){
 return slug==="interno-cafe-noma"&&c.full_name?.includes("· Demo");
}
function demoMarketingAccepted(userId:string){
 const n=parseInt(userId.replace(/-/g,"").slice(-2),16);
 return Number.isFinite(n)&&n%10<8;
}

type Employee={user_id:string;full_name:string;email:string;role:string;active:boolean;location_id?:string|null};
type Draft={id:string;subject:string;body_text:string;channel:"email"|"whatsapp"|"push";template_name?:string|null;template_language?:string|null;created_at:string;status:string;recipient_count?:number;sent_count?:number;failed_count?:number};
type MailQuote={contacts:number;price_cents:number|null;total_cents:number|null;currency:string};
type Usage={channel:"email"|"whatsapp";messages:number;amount_cents:number;currency:string};
type MarketingStatus={email:boolean;whatsapp:boolean;push:boolean;template_name:string;template_language:string};
function privateEmail(value:string){
 if(!value||!value.includes("@"))return "Oculto";
 const [left,right]=value.split("@");
 if(left.includes("*")||right.includes("*")||left.includes("X")&&left.length<4)return value.replace(/\*/g,"X");
 return (left.slice(0,Math.min(2,left.length))+"X".repeat(Math.max(3,left.length-2))+"@"+right.slice(0,1)+"X".repeat(Math.max(3,right.length-1)));
}

const COLOR_PRESETS=["#571c32","#351623","#8b3c58","#a7637c","#7760a5","#c9784f","#273550","#a14460","#1d1d1d","#367666","#a35f75","#2c73ac","#dfac5c","#b33c3c","#134e4a","#6d28d9","#f97316","#0f172a","#edf4e9","#f4e8db","#f9cadf","#ffffff","#000000"];
const STAMP_COLOR_PRESETS=["#571c32","#8b3c58","#0f172a","#2563eb","#b91c1c","#c2410c","#7c3aed","#0f766e","#a16207","#db2777","#ffffff"];
export default function BusinessWorkspace({account,adminBusinessId}:{account:Account;adminBusinessId?:string}){
 const router=useRouter(),pathname=usePathname();
 const adminMode=account.admin&&!!adminBusinessId;
 const workspaceHref=(href:string)=>managedBusinessHref(adminMode?adminBusinessId:undefined,href);
 const manageable=account.businesses.filter(b=>b.active===true&&(b.role==="owner"||b.role==="manager"));
 const [selected,setSelected]=useState(adminMode?adminBusinessId!:manageable[0]?.business_id||"");
 const section=pathname.split("/")[adminMode?4:2];
 // La ruta pública se llama /negocio/tarjeta, pero el identificador interno es card.
 // Antes caía en Inicio y mostraba sus accesos directos en lugar del editor de tarjeta.
 const tab:Tab=!section||section==="overview"||section==="tarjeta"||section==="designer"||section==="program"?"card":tabs.find(t=>t.id===(section==="customers"||section==="transactions"?"reports":section))?.id||"overview";
 const informationTab=tab==="settings"||tab==="locations";
 const canEditMenu=adminMode||account.businesses.some(m=>m.business_id===selected&&m.active&&m.role==="owner");
 const infoTabs:{id:InfoArea;label:string;icon:React.ReactNode}[]=[{id:"datos-comerciales",label:"Datos comerciales",icon:<Store size={18}/>},{id:"fotos",label:"Fotos del local",icon:<ImagePlus size={18}/>},{id:"ubicacion",label:"Ubicación",icon:<MapPin size={18}/>},...(canEditMenu?[{id:"menu" as const,label:"Carta y menú",icon:<Menu size={18}/>}]:[]),{id:"horarios",label:"Horario",icon:<Clock3 size={18}/>},{id:"enlaces",label:"Enlaces y WiFi",icon:<ArrowUpRight size={18}/>},...(adminMode?[{id:"promocion-instalacion" as const,label:"Promoción",icon:<Gift size={18}/>}]:[])];
 const [infoArea,setInfoArea]=useState<InfoArea>("datos-comerciales");
 const [visitedInfo,setVisitedInfo]=useState<InfoArea[]>(["datos-comerciales"]);
 function chooseInfo(id:InfoArea){setInfoArea(id);setVisitedInfo(old=>old.includes(id)?old:[...old,id]);if(typeof window!=="undefined")window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search+(id==="datos-comerciales"?"":"#"+id));}
 useEffect(()=>{
  if(!informationTab)return;
  const sync=()=>{const hash=window.location.hash.slice(1);const target=infoTabs.find(t=>t.id===hash)?.id||(tab==="locations"?"ubicacion":"datos-comerciales");setInfoArea(target);setVisitedInfo(old=>old.includes(target)?old:[...old,target])};
  sync();window.addEventListener("hashchange",sync);window.addEventListener("popstate",sync);return()=>{window.removeEventListener("hashchange",sync);window.removeEventListener("popstate",sync)};
 },[informationTab,tab,selected,canEditMenu,adminMode]);
 const dataArea=section==="customers"?"customers":section==="transactions"?"transactions":"summary";
 const [cardArea,setCardArea]=useState<CardArea>(section==="program"?"rules":"design");
 useEffect(()=>{if(tab!=="card")return;const hash=window.location.hash.slice(1);if(hash==="design"||hash==="rules"||hash==="rewards")setCardArea(hash)},[pathname,tab]);
 function chooseCardArea(next:CardArea){setCardArea(next);if(tab==="poster"){router.push(workspaceHref("/negocio/tarjeta")+"#"+next);return}window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search+"#"+next)}
 function openSection(next:Tab){
  if(next==="designer"||next==="program"||next==="card"){
   setCardArea(next==="program"?"rules":"design");router.push(workspaceHref("/negocio/tarjeta"));
  }else router.push(workspaceHref(next==="overview"?"/negocio":"/negocio/"+next));
  setError("");setNotice("");
 }
 useEffect(()=>{if(adminMode)return;try{const stored=window.sessionStorage.getItem("loyally_selected_business");if(stored&&manageable.some(b=>b.business_id===stored))setSelected(stored);}catch{}},[account.user.id,adminMode]);
 const [biz,setBiz]=useState<Business|null>(null),[prog,setProg]=useState<Program|null>(null),[customers,setCustomers]=useState<Customer[]>([]),[staff,setStaff]=useState<Employee[]>([]),[invites,setInvites]=useState<{id:string;email:string;role:string;created_at:string}[]>([]),[locations,setLocations]=useState<Location[]>([]),[drafts,setDrafts]=useState<Draft[]>([]);
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
  const [defaultRewardCost,setDefaultRewardCost]=useState("");
  const [realArturos,setRealArturos]=useState(false);
  const sampleAvailable=biz?.id===selected&&biz.slug==="showcase-arturos";
  const [reportLocations,setReportLocations]=useState<string[]|null>(null);
  const [periodDays,setPeriodDays]=useState(30),[metrics,setMetrics]=useState<MetricRow[]>([]),[growthSummary,setGrowthSummary]=useState<MetricRow[]>([]),[growth,setGrowth]=useState<GrowthRow[]>([]),[ranking,setRanking]=useState<RankingRow[]>([]),[rewardOptions,setRewardOptions]=useState<RewardOption[]>([]);
 const [activity,setActivity]=useState<EmployeeActivity[]>([]);
 const [reportRange,setReportRange]=useState<ReportRange|null>(null);
 const effectiveDays=reportRange?rangeDays(reportRange):periodDays;
 const useScopedReport=reportLocations!==null||reportRange!==null;
 const franchiseReport=useFranchiseDashboard(selected,effectiveDays,reportLocations,tab==="reports"&&dataArea==="summary"&&biz?.id===selected&&(locations.length>1||reportRange!==null),reportRange);
 const [inviteRole,setInviteRole]=useState("employee"),[teamView,setTeamView]=useState<"list"|"invite"|"reset"|"location">("list");
 const [staffLocation,setStaffLocation]=useState("");
 const staffBranches=locations.filter(l=>l.visible);
 const [staffName,setStaffName]=useState(""),[staffAlias,setStaffAlias]=useState(""),[staffPassword,setStaffPassword]=useState(""),[showStaffPassword,setShowStaffPassword]=useState(false),[pendingInvitation,setPendingInvitation]=useState<string|null>(null),[resetStaff,setResetStaff]=useState<Employee|null>(null);
 const canCreateManager=adminMode||account.businesses.some(x=>x.business_id===selected&&x.active&&x.role==="owner");
 const internalStaff=(x:Employee)=>x.email.endsWith("@equipo.kreyvi.invalid");
 const staffLogin=(x:Employee)=>internalStaff(x)?x.email:privateEmail(x.email);
 function aliasFrom(s:string){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,".").replace(/^\.+|\.+$/g,"").slice(0,40)}
 function openStaffForm(inv?:{id:string;email:string;role:string}){setError("");setNotice("");setStaffName("");setStaffLocation(staffBranches.length===1?staffBranches[0].id:"");setStaffAlias(inv?aliasFrom(inv.email.split("@")[0]):"");setStaffPassword("");setShowStaffPassword(false);setPendingInvitation(inv?.id??null);setInviteRole(inv?.role==="manager"&&canCreateManager?"manager":"employee");setTeamView("invite")}
 function openStaffReset(x:Employee){setError("");setNotice("");setResetStaff(x);setStaffPassword("");setShowStaffPassword(false);setTeamView("reset")}
 function openStaffLocation(x:Employee){setError("");setNotice("");setResetStaff(x);setStaffLocation(x.location_id||"");setTeamView("location")}
 function closeStaffForm(){setTeamView("list");setStaffPassword("");setShowStaffPassword(false);setPendingInvitation(null);setResetStaff(null);setError("")}
 async function staffRequest(payload:Record<string,unknown>){const r=await fetch("/api/local/staff-accounts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({business:selected,...payload})});const result=await r.json();if(!r.ok)throw Error(result.error||"No se pudo guardar la cuenta.");return result}

 const locationRef=useRef("");
 const [creatingLocation,setCreatingLocation]=useState(false);
 const [locationId,setLocationId]=useState(""),[locationHours,setLocationHours]=useState(""),[locationVisible,setLocationVisible]=useState(true);
 const [locationName,setLocationName]=useState(""),[address,setAddress]=useState(""),[city,setCity]=useState("Tijuana"),[country,setCountry]=useState("México"),[lat,setLat]=useState(""),[lng,setLng]=useState("");
 const [mailSubject,setMailSubject]=useState(""),[mailBody,setMailBody]=useState(""),[quote,setQuote]=useState<MailQuote|null>(null);
 const [marketingChannel,setMarketingChannel]=useState<"email"|"whatsapp"|"push">("email"),[editingDraft,setEditingDraft]=useState<string|null>(null),[campaignView,setCampaignView]=useState<"list"|"editor">("list"),[campaignMode,setCampaignMode]=useState<"once"|"automatic">("once");
 const [offerEditor,setOfferEditor]=useState(false);
 useEffect(()=>{setOfferEditor(false)},[selected,tab]);
 const [groupedCampaignIds,setGroupedCampaignIds]=useState<string[]>([]),[groupedOfferCount,setGroupedOfferCount]=useState(0);
 const onGroupedCampaigns=useCallback((ids:string[],count:number)=>{
  setGroupedCampaignIds(old=>old.length===ids.length&&old.every((v,i)=>v===ids[i])?old:ids);
  setGroupedOfferCount(count);
 },[]);
 const [usage,setUsage]=useState<Usage[]>([]),[marketingStatus,setMarketingStatus]=useState<MarketingStatus>({email:false,whatsapp:false,push:false,template_name:"",template_language:""});
 useEffect(()=>{fetch("/api/local/marketing/status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{if(v)setMarketingStatus(v as MarketingStatus)}).catch(()=>{});},[]);
 const [backgroundGroup,setBackgroundGroup]=useState("Ondas");
 const [previewEarned,setPreviewEarned]=useState(3),[previewMilestones,setPreviewMilestones]=useState<MilestoneRule[]>([]);
 const reload=useCallback(async()=>{
  if(!selected)return;setLoading(true);setError("");
  // Una pantalla solo consulta lo que necesita; evita saturar las conexiones
  // cuando se abre Reportes y separa los errores de marketing de los informes.
  const empty=Promise.resolve({data:[],error:null});
  const forReport=tab==="reports"&&dataArea==="summary",forTeam=tab==="team",forCard=tab==="card";
  const forCampaign=tab==="marketing",forCustomers=tab==="reports"&&dataArea==="customers",forLocations=informationTab||forReport||forTeam;
  const [b,p,c,s,i,l,t,d,a,m,r,o,g,gs,rc,mr]=await Promise.all([
   db().from("businesses").select("*").eq("id",selected).maybeSingle(),
   db().from("loyalty_programs").select("*").eq("business_id",selected).maybeSingle(),
   forReport||forCustomers||forCard?db().rpc("business_customer_directory",{p_business:selected}):empty,
   forTeam?db().rpc("business_staff_directory_with_location",{p_business:selected}):forReport||tab==="reports"&&dataArea==="transactions"?db().rpc("business_staff_directory",{p_business:selected}):empty,
   forTeam?db().from("business_invitations").select("id,email,role,created_at").eq("business_id",selected).is("claimed_at",null):empty,
   forLocations?db().from("business_locations").select("*").eq("business_id",selected):empty,
   empty,
   forCampaign?db().from("marketing_campaigns").select("id,subject,body_text,channel,template_name,template_language,status,recipient_count,sent_count,failed_count,created_at").eq("business_id",selected).order("created_at",{ascending:false}):empty,
   forReport?db().rpc("business_owner_activity",{p_business:selected,p_days:periodDays}):empty,
    forReport?db().rpc("business_dashboard_metrics",{p_business:selected,p_days:periodDays}):empty,
    forReport?db().rpc("business_reward_ranking",{p_business:selected,p_days:periodDays}):empty,
    forCard?db().from("reward_options").select("*").eq("business_id",selected).order("position",{ascending:true}):empty,
     forReport?db().rpc("business_growth_series",{p_business:selected,p_days:periodDays}):empty,
     forReport?db().rpc("business_growth_summary",{p_business:selected,p_days:periodDays}):empty,
     forCard?db().rpc("business_default_reward_cost",{p_business:selected}):empty,
     forCard?db().rpc("manager_stamp_milestones",{p_business:selected}):empty
  ]);
  setPreviewMilestones(((mr.data||[]) as (MilestoneRule&{active:boolean;communication?:boolean})[]).filter(rule=>rule.active&&!rule.communication));
  setDefaultRewardCost(rc.data?.[0]?.cost_cents==null?"":String(Number(rc.data[0].cost_cents)/100));
   setBiz(b.data as Business|null);setProg(p.data as Program|null);setCustomers((c.data||[]) as Customer[]);
  setStaff((s.data||[]) as Employee[]);setInvites(i.data||[]);setLocations((l.data||[]) as Location[]);
  const firstLocation=((l.data||[]) as Location[]).find(x=>x.id===locationRef.current)||(l.data||[])[0] as Location|undefined;
  if(firstLocation){chooseLocation(firstLocation)}
  else {locationRef.current="";setLocationId("");setLocationHours("");setLocationVisible(true);setLocationName(b.data?.name||"");setAddress("");setCity("");setCountry("");setLat("");setLng("")}
  setActivity((a.data||[]) as EmployeeActivity[]);
   setMetrics((m.data||[]) as MetricRow[]);setGrowth((g.data||[]) as GrowthRow[]);setGrowthSummary((gs.data||[]) as MetricRow[]);setRanking((r.data||[]) as RankingRow[]);setRewardOptions((o.data||[]) as RewardOption[]);
  if(adminMode&&!b.data&&!b.error)setError("No se encontró este establecimiento.");
  const failure=b.error||p.error||c.error||s.error||i.error||l.error||t.error||d.error||a.error||m.error||r.error||o.error||g.error||gs.error||rc.error||mr.error;
  if(failure)setError(failure.message);
  if(forCampaign){
  const [pricing,used,pushItems]=await Promise.all([
   db().rpc(marketingChannel==="email"?"business_mail_quote":marketingChannel==="whatsapp"?"business_whatsapp_quote":"business_push_pricing",{p_business:selected}),
   db().rpc("business_marketing_usage",{p_business:selected}),
   db().rpc("business_push_campaigns_unified",{p_business:selected})
  ]);
  const priceInfo=(pricing.data||[])[0] as (MailQuote&{devices?:number})|undefined;
  setQuote(pricing.error||!priceInfo?null:{contacts:marketingChannel==="push"?Number(priceInfo.devices||0):Number(priceInfo.contacts||0),
   price_cents:priceInfo.price_cents,total_cents:priceInfo.total_cents,currency:priceInfo.currency});
  setUsage((used.data||[]) as Usage[]);
  setDrafts([...(d.data||[]) as Draft[],...(pushItems.data||[]) as Draft[]]
   .sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)));
  if(pushItems.error)setError(pushItems.error.message);
  }
  setLoading(false);
 },[selected,periodDays,marketingChannel,tab,dataArea,adminMode]);
 useEffect(()=>{reload()},[reload]);
 useEffect(()=>{setReportLocations(null);setReportRange(null);setRealArturos(false)},[selected]);

 function success(s:string){setNotice(s);setError("");showActionToast(s)}
 async function saveBusiness(fields:Partial<Business>){
  if(!selected)return;
  setBusy(true);setError("");setNotice("");
  try{
   const {error,count}=await db().from("businesses").update(fields).eq("id",selected);
   if(error||count!==1){setError(error?.message||"No se ha guardado: comprueba tus permisos o inténtalo de nuevo.");return}
   success("Cambios guardados correctamente.");await reload();
  }finally{setBusy(false)}
 }
 async function saveProgram(e:React.FormEvent){
  e.preventDefault();if(!prog)return;
  if(prog.reward_cost<1||prog.max_stamps_per_action<1||prog.max_stamps_per_action>100||
   (!Number.isSafeInteger(prog.min_seconds_between_awards)||prog.min_seconds_between_awards<0||prog.min_seconds_between_awards>MAX_AWARD_INTERVAL)){
   setError("Revisa el coste del premio y los límites de la tarjeta.");return;
  }
  const membershipConfig=prog.membership_levels??EMPTY_MEMBERSHIP_LEVELS;
  const config=prog.type==="points"?membershipConfig:{...membershipConfig,enabled:false};
  const validation=membershipLevelsError(config);
  if(validation){setError(validation);return;}
  setBusy(true);setError("");setNotice("");
  try{
   const {error,count}=await db().from("loyalty_programs").update({
    type:prog.type,reward_label:prog.reward_label,reward_cost:Number(prog.reward_cost),cashback_bps:Number(prog.cashback_bps),
    points_per_euro:Number(activeMembershipLevels(config)[0]?.rate??prog.points_per_euro),membership_levels:config,max_stamps_per_action:Number(prog.max_stamps_per_action),
    min_seconds_between_awards:Number(prog.min_seconds_between_awards),
    max_daily_awards_per_employee:Number(prog.max_daily_awards_per_employee),require_ticket_reference:prog.require_ticket_reference,require_purchase_amount:prog.type!=="stamps"||!!prog.require_purchase_amount,updated_at:new Date().toISOString()
   }).eq("id",prog.id);
   if(error||count!==1){setError(error?.message||"No se ha guardado el programa. Revisa tus permisos.");return}
   const cost=await db().rpc("business_save_default_reward_cost",{p_business:selected,p_cost:defaultRewardCost.trim()===""?null:Math.round(Number(defaultRewardCost)*100)});
   if(cost.error){setError("Reglas guardadas, pero no se pudo guardar el coste: "+cost.error.message);return}
   success("Reglas guardadas. Los saldos y sellos existentes se mantienen.");await reload();
  }finally{setBusy(false)}
 }
 async function saveDesigner(){
  if(!biz||!prog)return;
  setBusy(true);setError("");setNotice("");
  try{
   const {error,count}=await db().from("businesses").update({
    logo_url:biz.logo_url||null,card_background:biz.card_background||null,card_photo_url:biz.card_photo_url||null,accent_color:biz.accent_color,card_text:biz.card_text,card_logo_scale:biz.card_logo_scale??100,card_logo_x:biz.card_logo_x??0,card_logo_y:biz.card_logo_y??0,
    card_text_color:biz.card_text_color||"#ffffff",card_title_font:normalizeCardTitleFont(biz.card_title_font),stamp_color:biz.stamp_color||"#571c32",
    stamp_icon:biz.stamp_icon||"coffee",stamp_image_url:biz.stamp_image_url||null
   }).eq("id",selected);
   if(error||count!==1){setError(error?.message||"No se ha guardado el diseño. Revisa tus permisos.");return}
   success("Diseño guardado. Los clientes verán la nueva tarjeta.");await reload();
  }finally{setBusy(false)}
 }
 async function upload(file:File|null,field:"logo_url"|"card_background"|"stamp_image_url"){
  if(!file||!selected)return;
  if(file.size>5*1024*1024 || !["image/png","image/jpeg","image/webp"].includes(file.type)){
   setError("Solo imágenes JPG, PNG o WEBP de hasta 5 MB.");return
  }
  setBusy(true);setError("");setNotice("");
  try{
   const safe=file.name.toLowerCase().replace(/[^a-z0-9._-]/g,"-");
   const key=selected+"/"+(field==="card_background"?"cardbg-":field==="logo_url"?"logo-":"sello-")+Date.now()+"-"+safe;
   const {data:uploaded,error}=await db().storage.from("business-assets").upload(key,file,{contentType:file.type,upsert:false});
   if(error){setError(error.message);return}
   const {data}=db().storage.from("business-assets").getPublicUrl(uploaded?.path||key);
   setBiz(old=>old&&old.id===selected?{...old,[field]:data.publicUrl,...(field==="card_background"?{card_photo_url:undefined}:{})}:old);
   setNotice("Imagen preparada. Pulsa Guardar diseño para aplicar los cambios.");
  }finally{setBusy(false)}
 }
 async function invite(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setNotice("");
  try{const result=await staffRequest({action:"create",name:staffName,alias:staffAlias,password:staffPassword,role:inviteRole,invitation:pendingInvitation,location:inviteRole==="employee"?staffLocation||null:null});
   closeStaffForm();success("Cuenta activa. Usuario: "+result.saved.email);await reload();
  }catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 async function saveStaffLocation(e:React.FormEvent){e.preventDefault();if(!resetStaff)return;setBusy(true);setError("");try{await staffRequest({action:"location",user:resetStaff.user_id,location:staffLocation||null});closeStaffForm();success("Sucursal actualizada.");await reload()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function resetTeamPassword(e:React.FormEvent){e.preventDefault();if(!resetStaff)return;setBusy(true);setError("");
  try{await staffRequest({action:"reset",user:resetStaff.user_id,password:staffPassword});closeStaffForm();success("Contraseña actualizada. Las sesiones anteriores se han cerrado.");await reload()}catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 async function cancelInvitation(id:string){if(!window.confirm("¿Cancelar esta invitación anterior?"))return;setBusy(true);setError("");try{await staffRequest({action:"cancel",invitation:id});success("Invitación cancelada.");await reload()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 async function toggleStaff(user_id:string,active:boolean){setBusy(true);setError("");
  const {error}=await db().rpc("set_staff_active",{p_business:selected,p_user:user_id,p_active:active});
  setBusy(false);if(error){setError(error.message);return}success("Acceso actualizado.");await reload()
 }
 function chooseLocation(location:Location){setCreatingLocation(false);locationRef.current=location.id;setLocationId(location.id);setLocationName(location.name);setAddress(location.address);setCity(location.city);setCountry(location.country);setLat(location.lat==null?"":String(location.lat));setLng(location.lng==null?"":String(location.lng));setLocationHours(location.published_hours||"");setLocationVisible(location.visible!==false);}
 function beginLocation(){setCreatingLocation(true);locationRef.current="";setLocationId("");setLocationName(biz?.name||"");setAddress("");setCity(locations[0]?.city||"");setCountry(locations[0]?.country||"");setLat("");setLng("");setLocationHours("");setLocationVisible(true);}
 async function saveLocation(e:React.FormEvent){
  e.preventDefault();setError("");setNotice("");
  const location=creatingLocation?undefined:locations.find(x=>x.id===locationId)||locations[0];
  if((!lat||!lng)&&(!adminMode||!location||creatingLocation)){setError("Marca la posición de tu local en el mapa.");return}
  if(!location&&!adminMode){setError("KREYVI tiene que activar primero la dirección de este establecimiento.");return;}
  setBusy(true);
  const fields={name:locationName,address,city,country,lat:lat?Number(lat):null,lng:lng?Number(lng):null,published_hours:locationHours.trim()||null,visible:locationVisible};
  try{
   if(adminMode&&creatingLocation){
    if(!biz?.shared_locations){const enabled=await db().from("businesses").update({shared_locations:true}).eq("id",selected);if(enabled.error){setError(enabled.error.message);return}}
    const {error}=await db().from("business_locations").insert({business_id:selected,...fields});if(error){setError(error.message);return}
    setCreatingLocation(false);
   }else if(adminMode&&!location){
    const {error}=await db().from("business_locations").insert({business_id:selected,...fields});if(error){setError(error.message);return}
   }else if(location){
    const {error,count}=await db().from("business_locations").update(fields).eq("id",location.id).eq("business_id",selected);
    if(error||count!==1){setError(error?.message||"No se ha guardado la dirección. Revisa tus permisos.");return}
   }
  }finally{setBusy(false)}
  success("Dirección actualizada.");await reload();
 }
 function editDraft(d:Draft){setEditingDraft(d.id);setMarketingChannel(d.channel||"email");setMailSubject(d.subject);setMailBody(d.body_text);setCampaignView("editor");setError("");setNotice("");}
 function clearComposer(){setEditingDraft(null);setMailSubject("");setMailBody("");setCampaignView("list");}
 async function saveDraft(e:React.FormEvent){
  e.preventDefault();setError("");setNotice("");
  const max=marketingChannel==="push"?120:marketingChannel==="whatsapp"?900:12000;
  if(mailBody.trim().length<3||mailBody.length>max){setError("Revisa la longitud del mensaje.");return;}
  if(marketingChannel==="push"&&mailSubject.length>50){setError("El título debe tener hasta 50 caracteres.");return;}
  setBusy(true);
  let error:Error|null=null;
  if(marketingChannel==="push"){
   const r=await db().rpc("business_save_push_campaign",{p_business:selected,p_title:mailSubject.trim(),
    p_body:mailBody.trim(),p_campaign:editingDraft||null});
   error=r.error;
  }else{
   const fields={subject:mailSubject.trim(),body_text:mailBody,channel:marketingChannel,
    template_name:marketingChannel==="whatsapp"?(marketingStatus.template_name||null):null,
    template_language:marketingChannel==="whatsapp"?(marketingStatus.template_language||null):null};
   const r=editingDraft?await db().from("marketing_campaigns").update(fields).eq("id",editingDraft).eq("business_id",selected).eq("status","draft"):
    await db().from("marketing_campaigns").insert({...fields,business_id:selected,created_by:account.user.id,status:"draft"});
   error=r.error;
  }
  setBusy(false);
  if(error){setError(error.message);return;}
  clearComposer();success("Campaña guardada.");await reload();
 }
 async function sendCampaign(draft:Draft){
  const channel=draft.channel||"email";
  if(channel==="push"){
   if(!marketingStatus.push){setError("Las notificaciones no están activadas.");return;}
   const pricing=await db().rpc("business_push_pricing",{p_business:selected});
   const p=(pricing.data||[])[0] as {devices:number;price_cents:number;total_cents:number;currency:string}|undefined;
   if(pricing.error||!p){setError(pricing.error?.message||"No se pudo calcular el presupuesto.");return;}
   if(draft.status==="draft"&&Number(p.devices)<1){setError("Todavía no hay destinatarios que hayan aceptado notificaciones.");return;}
   if(draft.status==="draft"){
    const amount=new Intl.NumberFormat("es-MX",{style:"currency",currency:p.currency}).format(Number(p.total_cents)/100);
    if(!window.confirm("Enviar a "+p.devices+" clientes por un máximo de "+amount+"?"))return;
   }
   setBusy(true);setError("");setNotice("");
   try{
    if(draft.status==="draft"){
     const queued=await db().rpc("business_queue_push_campaign",{p_campaign:draft.id,p_expected_total_cents:p.total_cents});
     if(queued.error)throw queued.error;
    }
    const resp=await fetch("/api/local/push/send",{method:"POST",credentials:"same-origin",
     headers:{"Content-Type":"application/json"},body:JSON.stringify({campaign_id:draft.id})});
    const result=await resp.json() as {error?:string;sent?:number;failed?:number};
    if(!resp.ok||result.error)throw new Error(result.error||"No se pudo enviar la campaña.");
    success((result.sent||0)+" notificaciones enviadas. Puedes continuar el envío desde el listado.");await reload();
   }catch(e){setError((e as Error).message)}finally{setBusy(false)}
   return;
  }
  if(!marketingStatus[channel]){setError(channel==="email"?"El envío de correos aún no está activado.":"WhatsApp todavía no está disponible.");return;}
  if(draft.status==="draft"&&channel==="whatsapp"&&!draft.template_name){setError("Antes de enviar WhatsApp hay que asociar una plantilla aprobada.");return;}
  const result=await db().rpc(channel==="email"?"business_mail_quote":"business_whatsapp_quote",{p_business:selected});
  const current=(result.data||[])[0] as MailQuote|undefined;
  if(result.error||!current||current.price_cents==null||current.total_cents==null){setError("No está definida la tarifa para este canal.");return;}
  if(draft.status==="draft"&&Number(current.contacts)<1){setError("No hay destinatarios con consentimiento para este canal.");return;}
  const estimate=new Intl.NumberFormat("es-MX",{style:"currency",currency:current.currency}).format(Number(current.total_cents)/100);
  const question=draft.status==="draft"?
   "¿Confirmas el envío por "+(channel==="email"?"correo":"WhatsApp")+" a "+current.contacts+" destinatarios? Coste máximo estimado: "+estimate+". El importe final corresponde a los mensajes enviados.":
   "¿Reanudar la cola de mensajes pendientes?";
  if(!window.confirm(question))return;
  setBusy(true);setError("");setNotice("");
  try{
   const resp=await fetch("/api/local/marketing/send",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({campaign_id:draft.id,expected_total_cents:current.total_cents})});
   const value=await resp.json() as {error?:string;sent?:number;failed?:number;remaining?:number};
   if(!resp.ok||value.error)throw Error(value.error||"No se pudo enviar la campaña.");
   success("Envío procesado: "+(value.sent||0)+" aceptados, "+(value.failed||0)+" fallidos y "+(value.remaining||0)+" pendientes. La actividad queda registrada en KREYVI.");
   await reload();
  }catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 const standaloneDrafts=drafts.filter(d=>!groupedCampaignIds.includes(d.id));
 const repeatCount=useScopedReport&&franchiseReport.data?franchiseReport.data.repeatCustomers:customers.filter(c=>Number(c.visits)>=2).length,canvassed=customers.filter(c=>c.marketing_ok).length;
 const programType=prog?.type;
 const currency=displayCurrency(biz?.currency);
 const formatBalance=(n:number)=>units(n,programType,currency);
 const navigationReady=!!biz&&biz.id===selected&&!!prog;
 const cardNavigation=navigationReady&&biz?<>{(tab==="card"||!adminMode&&tab==="poster")&&<div className="merchant-subnavigation merchant-card-navigation"><div className="merchant-subnav-caption"><span><CreditCard size={15}/> Tu tarjeta <span aria-hidden="true">/</span> <strong>{tab==="poster"?"Material":cardArea==="design"?"Diseño":cardArea==="rules"?"Funcionamiento":"Recompensas"}</strong></span><Link className="merchant-subnav-link" href={adminMode?"/unirse/"+encodeURIComponent(biz.slug):workspaceHref("/negocio/vista-previa?business="+encodeURIComponent(selected))}>Vista previa <ArrowUpRight size={15}/></Link></div>
    <nav className="business-card-tabs" aria-label="Secciones de tu tarjeta">
    <button type="button" className={tab==="card"&&cardArea==="design"?"active":""} aria-pressed={tab==="card"&&cardArea==="design"} onClick={()=>chooseCardArea("design")}><Brush size={16}/> Diseño</button>
    <button type="button" className={tab==="card"&&cardArea==="rules"?"active":""} aria-pressed={tab==="card"&&cardArea==="rules"} onClick={()=>chooseCardArea("rules")}><Ticket size={16}/> {adminMode?"Funcionamiento":"Reglas"}</button>
    <button type="button" className={tab==="card"&&cardArea==="rewards"?"active":""} aria-pressed={tab==="card"&&cardArea==="rewards"} onClick={()=>chooseCardArea("rewards")}><Gift size={16}/> {adminMode?"Recompensas":"Premios"}</button>
    {!adminMode&&<Link className={"merchant-material-tab"+(tab==="poster"?" active":"")} aria-current={tab==="poster"?"page":undefined} href={workspaceHref("/negocio/poster")}>Material</Link>}
   </nav></div>}</>:null;
 const informationNavigation=navigationReady&&biz&&informationTab?<div className="merchant-subnavigation merchant-info-navigation"><div className="merchant-subnav-caption"><span><Settings2 size={15}/> {adminMode?"Información":"Tu negocio"} <span aria-hidden="true">/</span> <strong>{infoTabs.find(item=>item.id===infoArea)?.label}</strong></span><a className="merchant-subnav-link" href={"/unirse/"+encodeURIComponent(biz.slug)} target="_blank" rel="noreferrer">Ver ficha pública <ArrowUpRight size={15}/></a></div>
    <nav className="business-info-tabs" aria-label="Información del establecimiento" role="tablist">{infoTabs.map((item,index)=><button key={item.id} id={"info-tab-"+item.id} role="tab" type="button" aria-selected={infoArea===item.id} aria-controls={"info-panel-"+item.id} tabIndex={infoArea===item.id?0:-1} onClick={()=>chooseInfo(item.id)} onKeyDown={e=>{if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;e.preventDefault();const next=infoTabs[e.key==="Home"?0:e.key==="End"?infoTabs.length-1:(index+(e.key==="ArrowRight"?1:-1)+infoTabs.length)%infoTabs.length].id;chooseInfo(next);document.getElementById("info-tab-"+next)?.focus()}}>{item.icon}<span>{adminMode?item.label:item.id==="datos-comerciales"?"Datos":item.id==="fotos"?"Fotos":item.id==="menu"?"Menú":item.label}</span></button>)}</nav></div>:null;
 return <div className="business-workspace">
  {adminMode&&<section className="admin-merchant-context"><Link className="inline-table-button" href="/admin/negocios">← Todos los negocios</Link><div className="admin-merchant-heading"><div><span className="eyebrow">GESTIÓN ADMINISTRATIVA DEL ESTABLECIMIENTO</span><h2>{biz?.name||(loading?"Cargando negocio…":"Establecimiento")}</h2></div><span className="table-pill">Actúas como administrador</span></div><nav className="admin-merchant-tabs" aria-label="Gestión del establecimiento">{(Object.entries(adminBusinessSections) as [AdminBusinessSection,string][]).filter(([key])=>key!=="overview"&&key!=="customers"&&key!=="transactions"&&key!=="locations").map(([key,label])=><Link key={key} href={adminBusinessHref(selected,key)} aria-current={key===tab||key==="settings"&&informationTab||key==="tarjeta"&&tab==="card"?"page":undefined} className={key===tab||key==="settings"&&informationTab||key==="tarjeta"&&tab==="card"?"active":""}>{label}</Link>)}</nav>{cardNavigation}{informationNavigation}</section>}
  {!adminMode&&manageable.length>1&&<div className="business-selector"><span>Estás gestionando</span><select value={selected} onChange={e=>{setSelected(e.target.value);window.sessionStorage.setItem("loyally_selected_business",e.target.value);openSection("overview");setNotice("")}}>{manageable.map(b=><option key={b.business_id} value={b.business_id}>{b.businesses?.name||b.business_id}</option>)}</select><ChevronDown size={16}/></div>}
  {!selected?<div className="empty-state"><Store size={33}/><h3>Todavía no gestionas ningún negocio</h3><p>Solicita acceso a tu establecimiento para comenzar.</p></div>:<>
   <div className="workspace-section-layout">
    {!adminMode&&!informationTab&&tab!=="card"&&<header className="business-section-heading">
     <div><h2>{tab==="team"?"Equipo":tabs.find(t=>t.id===tab)?.label||"Resumen"}</h2></div>
    </header>}
    
    <div className="workspace-section-body">
   {error&&<div className="alert error">{error}</div>}{notice&&<div className="alert success"><Check size={17}/>{notice}</div>}
   {loading&&(!biz||biz.id!==selected)?<KreyviLoading compact label="Cargando negocio"/>:biz&&biz.id===selected&&prog&&<>
   {!adminMode&&cardNavigation}
   {tab==="poster"&&<CounterPoster key={biz.id} business={biz} program={prog}/>}
   {informationTab&&<div className="business-information-hub">
    {!adminMode&&informationNavigation}
    <div className="info-tab-panel" role="tabpanel" id="info-panel-datos-comerciales" aria-labelledby="info-tab-datos-comerciales" hidden={infoArea!=="datos-comerciales"}>
    <div className="settings-grid owner-business-settings"><form id="datos-comerciales" className="panel-card owner-business-info" onSubmit={e=>{e.preventDefault();saveBusiness({name:biz.name,description:biz.description,category:biz.category,public_listing:biz.public_listing})}}><BusinessSectionHeading icon={<Settings2 size={22}/>} title="Datos comerciales" description="Así te descubrirán tus clientes."/><div className="info-currency"><span>Moneda del establecimiento</span><strong>{currency}</strong><small>Se aplica a precios, importes y recompensas.</small></div><div className="form-stack"><label>Nombre comercial<input required value={biz.name} onChange={e=>setBiz({...biz,name:e.target.value})}/></label><label>¿Qué tipo de negocio tienes?<select value={biz.category||""} onChange={e=>setBiz({...biz,category:e.target.value})}><option value="">Seleccionar</option>{BUSINESS_CATEGORIES.map(v=><option key={v.name}>{v.name}</option>)}</select></label><label><span className="merchant-field-heading">Descripción <small>{(biz.description||"").length}/500</small></span><textarea rows={5} maxLength={500} value={biz.description||""} onChange={e=>setBiz({...biz,description:e.target.value})} placeholder="Cuéntales a tus clientes qué hace especial a tu negocio..."/></label><div className="check-control kreyvi-setting-row"><label htmlFor="public-listing"><strong>Aparecer en el directorio público</strong><small>Tu negocio podrá descubrirse en el mapa cuando tenga una ubicación.</small></label><KreyviSwitch id="public-listing" checked={biz.public_listing} onChange={e=>setBiz({...biz,public_listing:e.target.checked})}/></div><button className="button button-dark" disabled={busy}>Guardar cambios</button></div></form></div></div>

    <div className="info-tab-panel" role="tabpanel" id="info-panel-ubicacion" aria-labelledby="info-tab-ubicacion" hidden={infoArea!=="ubicacion"}>
    {visitedInfo.includes("ubicacion")&&<div id="ubicacion" className="business-location-layout integrated-location-layout">
    {(locations.length>0||adminMode)?<form className="panel-card integrated-address-card" onSubmit={saveLocation}>
     <BusinessSectionHeading icon={<MapPin size={22}/>} title="Ubicación del establecimiento" description="Ajusta la dirección y el punto del mapa de tu local."/>
     <div className="form-stack">
      {locations.length>0&&<div className="location-editor-controls"><label>Establecimiento ({locations.length})<select value={creatingLocation?"new":locationId} onChange={e=>{if(e.target.value==="new"){beginLocation();return}const next=locations.find(x=>x.id===e.target.value);if(next)chooseLocation(next)}}>{creatingLocation&&<option value="new">Nueva ubicación</option>}{locations.map(l=><option key={l.id} value={l.id}>{l.name} · {l.city}</option>)}</select></label>{adminMode&&<button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>creatingLocation?chooseLocation(locations[0]):beginLocation()}>{creatingLocation?"Cancelar nueva ubicación":<><Plus size={16}/> Nueva ubicación</>}</button>}</div>}
      <AddressPicker mapFirst address={address} city={city} country={country} lat={lat} lng={lng} onAddressChange={setAddress} onCityChange={setCity} onCountryChange={setCountry} onCoordinatesChange={(lat,lng)=>{setLat(lat);setLng(lng)}}/>
      <label>Nombre del establecimiento<input required minLength={2} value={locationName} placeholder={biz.name} onChange={e=>setLocationName(e.target.value)}/></label>
      {<label>Horario de este local<input value={locationHours} maxLength={500} placeholder="Ej. Diario 10:00–22:00" onChange={e=>setLocationHours(e.target.value)}/></label>}
      {(locationId||creatingLocation)&&<label className="check-control"><input type="checkbox" checked={locationVisible} onChange={e=>setLocationVisible(e.target.checked)}/> Mostrar este establecimiento en el mapa</label>}
      <button type="submit" className="button button-dark" disabled={busy}>{busy?"Guardando...":creatingLocation?"Crear ubicación":"Guardar dirección"}</button>
      {locationId&&!creatingLocation&&<BranchWifiEditor key={locationId} location={locationId}/> }
     </div>
    </form>:<section className="panel-card integrated-address-card"><BusinessSectionHeading icon={<MapPin size={22}/>} title="Ubicación del establecimiento"/><div className="info-callout">Este establecimiento todavía no tiene dirección asignada. Nuestro equipo puede activarla.</div></section>}
    {!adminMode&&<section className="panel-card business-location-intro"><div className="business-location-request"><strong>¿Necesitas otro establecimiento?</strong><p>Cada nuevo local se registra por separado en KREYVI. Podemos vincular varios al mismo propietario y valorar condiciones especiales para cadenas.</p><Link href="/solicitar-acceso" className="button button-outline">Solicitar otro local <ArrowUpRight size={16}/></Link></div></section>}
   </div>}</div>
    {canEditMenu&&<div className="info-tab-panel" role="tabpanel" id="info-panel-menu" aria-labelledby="info-tab-menu" hidden={infoArea!=="menu"}>{visitedInfo.includes("menu")&&<BusinessMenuEditor key={selected} business={selected} slug={biz.slug} adminMode={adminMode} businessName={biz.name}/>}</div>}
    <div className="info-tab-panel" role="tabpanel" id="info-panel-horarios" aria-labelledby="info-tab-horarios" hidden={infoArea!=="horarios"}>{visitedInfo.includes("horarios")&&<BusinessHoursEditor key={selected} business={selected}/>}</div>
    <div className="info-tab-panel" role="tabpanel" id={infoArea==="fotos"?"info-panel-fotos":"info-panel-enlaces"} aria-labelledby={infoArea==="fotos"?"info-tab-fotos":"info-tab-enlaces"} hidden={infoArea!=="enlaces"&&infoArea!=="fotos"}>{(visitedInfo.includes("enlaces")||visitedInfo.includes("fotos"))&&<BusinessProfileEditor key={selected} business={selected} section={infoArea==="fotos"?"fotos":"enlaces"}/>}</div>
    {adminMode&&<div className="info-tab-panel" role="tabpanel" id="info-panel-promocion-instalacion" aria-labelledby="info-tab-promocion-instalacion" hidden={infoArea!=="promocion-instalacion"}>{visitedInfo.includes("promocion-instalacion")&&<InstallPromotionSetting key={selected} business={selected}/>}</div>}
   </div>}
   {tab==="card"&&cardArea==="design"&&<div className="designer-grid lp-new-designer">
    <section className="panel-card"><BusinessSectionHeading icon={<Brush size={22}/>} title="Personalización visual"/>
     <div className="form-stack">
      <div className="card-editor-block"><h3>1. Logotipo y mensaje</h3><div className="owner-card-brand-upload"><div className="owner-card-brand-preview">{biz.logo_url?<img src={logoImageUrl(biz.logo_url,256)} alt="Logotipo actual del negocio" decoding="async"/>:<span style={{background:biz.accent_color}}>{initials(biz.name)}</span>}</div>
       <div><strong>Logotipo de la tarjeta</strong><small>También se utiliza en la ficha del negocio.</small>
        <label className="file-input"><ImagePlus size={18}/> Subir o cambiar logotipo <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>upload(e.target.files?.[0]||null,"logo_url")}/></label>
        <small>JPG, PNG o WEBP hasta 5 MB. Se aplica al pulsar Guardar diseño.</small>
       </div>
      </div>
      {biz.logo_url&&<div className="logo-adjust-controls"><strong>Ajustar logotipo</strong><div className="logo-adjust-preview"><img src={logoImageUrl(biz.logo_url,256)} alt="Vista previa del logotipo ajustado" draggable={false} style={{transform:`translate(${biz.card_logo_x??0}%, ${biz.card_logo_y??0}%) scale(${(biz.card_logo_scale??100)/100})`}}/></div>{([{key:"card_logo_scale",label:"Tamaño",min:50,max:220,initial:100},{key:"card_logo_x",label:"Posición horizontal",min:-50,max:50,initial:0},{key:"card_logo_y",label:"Posición vertical",min:-50,max:50,initial:0}] as const).map(control=><label key={control.key}>{control.label} · {biz[control.key]??control.initial}%<input type="range" min={control.min} max={control.max} step={1} value={biz[control.key]??control.initial} onInput={e=>{const value=Number(e.currentTarget.value);setBiz(old=>old?{...old,[control.key]:value}:old)}} onChange={e=>{const value=Number(e.currentTarget.value);setBiz(old=>old?{...old,[control.key]:value}:old)}}/></label>)}<button type="button" className="button button-outline button-sm" onClick={()=>setBiz(old=>old?{...old,card_logo_scale:100,card_logo_x:0,card_logo_y:0}:old)}>Restablecer ajuste</button><small>El ajuste se refleja aquí y en la tarjeta. Guarda el diseño para aplicarlo.</small></div>}
      <label>Tipografía del nombre del negocio<select aria-label="Tipografía del nombre del negocio" value={normalizeCardTitleFont(biz.card_title_font)} disabled={busy} onChange={e=>setBiz(old=>old?{...old,card_title_font:e.target.value}:old)}>{CARD_FONTS.map(font=><option key={font.id} value={font.id} style={{fontFamily:font.family}}>{font.label}</option>)}</select></label><div className="card-font-sample" style={{fontFamily:cardTitleFont(biz.card_title_font)}}>{biz.name}</div>
      <label>Mensaje en la tarjeta<input value={biz.card_text||""} maxLength={60} placeholder="GRACIAS POR VOLVER" onChange={e=>setBiz({...biz,card_text:e.target.value})}/></label>

      </div>
      <section className="card-editor-block" aria-label="Fondo de la tarjeta">
       <h3>2. Fondo de la tarjeta</h3><p className="muted">Elige un color liso o una imagen de fondo. Puedes utilizar nuestros diseños o subir tu propia imagen.</p>
       <div className="card-editor-modes" role="group" aria-label="Tipo de fondo">
        <button type="button" aria-pressed={!biz.card_background} disabled={busy} onClick={()=>setBiz(old=>old?{...old,card_background:null,card_photo_url:undefined}:old)}><span className="card-mode-color" style={{background:biz.accent_color}}/> <strong>Color liso</strong><small>Un solo color</small></button>
        <button type="button" aria-pressed={!!biz.card_background} disabled={busy} onClick={()=>{if(!biz.card_background){const design=CARD_BACKGROUNDS[0];setBiz(old=>old?{...old,card_background:design.url,card_photo_url:undefined,accent_color:design.color,card_text_color:design.textColor}:old);setBackgroundGroup("Ondas");}}}><ImagePlus size={21}/><strong>Imagen de fondo</strong><small>Galería o imagen propia</small></button>
       </div>
       {!biz.card_background?<div className="card-color-picker">
        <strong>Colores sugeridos</strong><div className="card-color-swatches" role="group" aria-label="Colores sugeridos del fondo">{COLOR_PRESETS.map(color=><button type="button" key={color} disabled={busy} title={color} aria-label={"Elegir color de fondo "+color} aria-pressed={biz.accent_color.toLowerCase()===color} onClick={()=>setBiz(old=>old?{...old,accent_color:color}:old)} style={{background:color}}>{biz.accent_color.toLowerCase()===color&&<Check size={15}/>}</button>)}</div>
        <label className="card-custom-color"><input aria-label="Elegir color de fondo" type="color" value={biz.accent_color} disabled={busy} onChange={e=>setBiz(old=>old?{...old,accent_color:e.target.value}:old)}/><span><strong>Elegir color personalizado</strong><small>Abre la paleta y selecciona cualquier color</small></span><code>{biz.accent_color}</code></label>
       </div>:<div className="card-background-library">
        <div className="card-gallery-heading"><strong>Galería de fondos</strong><small>{CARD_BACKGROUNDS.filter(d=>backgroundGroup==="Todos"||d.group===backgroundGroup).length} diseños</small></div>
        <div className="card-gallery-filters" role="group" aria-label="Estilos de fondo">{CARD_BACKGROUND_GROUPS.map(group=><button key={group} type="button" aria-pressed={group===backgroundGroup} onClick={()=>setBackgroundGroup(group)}>{group}</button>)}</div>
        <div className="card-gallery-grid">{CARD_BACKGROUNDS.filter(d=>backgroundGroup==="Todos"||d.group===backgroundGroup).map(design=><button type="button" key={design.id} disabled={busy} aria-pressed={biz.card_background===design.url} onClick={()=>setBiz(old=>old?{...old,accent_color:design.color,card_background:design.url,card_text_color:design.textColor,card_photo_url:undefined}:old)}><span className="card-gallery-art"><img src={design.url} alt="" loading="lazy" draggable={false}/>{biz.card_background===design.url&&<span className="card-gallery-check"><Check size={15}/></span>}</span><span className="card-gallery-label">{design.label}</span></button>)}</div>
        <div className="card-upload-choice">
         <div className="card-upload-thumb"><img src={cardBackgroundUrl(biz.card_background)} alt="Fondo seleccionado" loading="lazy"/></div><div><strong>{CARD_BACKGROUNDS.find(d=>d.url===biz.card_background)?.label||"Imagen personalizada"}</strong><small>Fondo seleccionado</small></div>
        </div>
        <label className={"card-upload-button"+(busy?" is-disabled":"")}><ImagePlus size={21}/><span><strong>Subir fondo personalizado</strong><small>JPG, PNG o WEBP · hasta 5 MB</small></span><input type="file" disabled={busy} accept="image/png,image/jpeg,image/webp" onChange={e=>{upload(e.target.files?.[0]||null,"card_background");e.currentTarget.value="";}}/></label>
       </div>}
       <label className="card-custom-color"><input aria-label="Elegir color de las letras" type="color" value={biz.card_text_color||"#ffffff"} disabled={busy} onChange={e=>setBiz(old=>old?{...old,card_text_color:e.target.value}:old)}/><span><strong>Color de las letras</strong><small>Elige un color que se lea bien sobre el fondo</small></span><code>{biz.card_text_color||"#ffffff"}</code></label>
      </section>
      {prog.type==="stamps"&&<section className="card-editor-block" aria-label="Diseño de los sellos">
       <h3>3. Sellos</h3><p className="muted">Elige un icono de la galería y personaliza su color, o sube un sello propio.</p>
       <div className="card-editor-modes" role="group" aria-label="Tipo de sello">
        <button type="button" aria-pressed={!biz.stamp_image_url} disabled={busy} onClick={()=>setBiz(old=>old?{...old,stamp_image_url:null}:old)}><StampMark kind={biz.stamp_icon||"coffee"} size={34} color={biz.stamp_color||"#571c32"}/><strong>Icono de galería</strong><small>Personaliza su color</small></button>
        <label className={"card-mode-upload"+(biz.stamp_image_url?" selected":"")+(busy?" is-disabled":"")}><ImagePlus size={21}/><strong>{biz.stamp_image_url?"Sello personalizado":"Subir sello propio"}</strong><small>{biz.stamp_image_url?"Cambiar imagen":"JPG, PNG o WEBP"}</small><input type="file" disabled={busy} aria-label="Subir sello propio" accept="image/png,image/jpeg,image/webp" onChange={e=>{upload(e.target.files?.[0]||null,"stamp_image_url");e.currentTarget.value="";}}/></label>
       </div>
       {biz.stamp_image_url?<div className="card-upload-choice"><div className="card-stamp-thumb"><img src={stampImageUrl(biz.stamp_image_url,96)} alt="Sello personalizado"/></div><div><strong>Tu sello personalizado</strong><small>Conserva sus colores originales. Para cambiarlo, sube otra imagen o vuelve a la galería.</small></div></div>:<>
        <strong>Galería de iconos</strong>
        <div className="role-demo-icon-grid lp-real-icon-grid card-stamp-gallery">{STAMP_OPTIONS.map(option=><button type="button" key={option.id} disabled={busy} className={(biz.stamp_icon||"coffee")===option.id?"selected":""} aria-label={"Sello de "+option.label} aria-pressed={(biz.stamp_icon||"coffee")===option.id} onClick={()=>setBiz(old=>old?{...old,stamp_icon:option.id,stamp_image_url:null}:old)}><StampMark kind={option.id} size={36} color={biz.stamp_color||"#571c32"}/><span>{option.label}</span></button>)}</div>
        <div className="card-color-picker"><strong>Color del sello · colores sugeridos</strong><div className="card-color-swatches" role="group" aria-label="Colores sugeridos para el sello">{STAMP_COLOR_PRESETS.map(color=><button type="button" key={color} disabled={busy} style={{backgroundColor:color}} title={color} aria-label={"Elegir color de sello "+color} aria-pressed={(biz.stamp_color||"#571c32").toLowerCase()===color} onClick={()=>setBiz(old=>old?{...old,stamp_color:color}:old)}>{(biz.stamp_color||"#571c32").toLowerCase()===color&&<Check size={15}/>}</button>)}</div>
         <label className="card-custom-color"><input aria-label="Cambiar color del sello" type="color" value={biz.stamp_color||"#571c32"} disabled={busy} onChange={e=>setBiz(old=>old?{...old,stamp_color:e.target.value}:old)}/><span><strong>Elegir color personalizado</strong><small>Selecciona cualquier color para el icono</small></span><code>{biz.stamp_color||"#571c32"}</code></label>
        </div>
       </>}
      </section>}
      <p className="muted">Los cambios se aplican a tus clientes únicamente cuando pulses Guardar diseño.</p>
      <button className="button button-dark button-full" disabled={busy} type="button" onClick={saveDesigner}>{busy?"Guardando...":"Guardar diseño"} <Check size={17}/></button>
     </div>
    </section>
    <section className="panel-card designer-preview-wrap lp-designer-live owner-start-card">
     <span className="eyebrow merchant-preview-caption">Vista previa</span><span className="merchant-program-kind">{prog.type==="stamps"?"Sellos":prog.type==="points"?"Puntos":"Saldo a favor"}</span>
     <div className="owner-start-card-preview">
     <MerchantCard business={biz} program={prog} milestones={previewMilestones} balance={prog.type==="stamps"?Math.min(previewEarned,prog.reward_cost):prog.type==="points"?120:15000}/></div>
     {prog.type==="stamps"&&<label className="lp-preview-range">Sellos en la vista previa: <strong>{Math.min(previewEarned,prog.reward_cost)} de {prog.reward_cost}</strong><input type="range" min={0} max={prog.reward_cost} value={Math.min(previewEarned,prog.reward_cost)} onChange={e=>setPreviewEarned(Number(e.target.value))}/></label>}
     <p className="tiny-note">Comparte el enlace de inscripción. Cada cliente tendrá su propio QR para registrar visitas.</p>
     <a className="button button-outline button-full" href={adminMode?"/unirse/"+encodeURIComponent(biz.slug):workspaceHref("/negocio/vista-previa?business="+encodeURIComponent(selected))}>Previsualizar mi tarjeta <ArrowUpRight size={17}/></a>
    </section>
   </div>}
   {tab==="card"&&cardArea==="rules"&&<form className="panel-card program-form" onSubmit={saveProgram}><BusinessSectionHeading icon={<Gift size={22}/>} title="Funcionamiento y límites" description="La modalidad no se puede cambiar si ya hay tarjetas inscritas."/><div className="program-type-grid">{([{id:"stamps",label:"Sellos",desc:"Cada compra suma sellos",icon:<Ticket/>},{id:"points",label:"Puntos",desc:"Puntos por importe gastado",icon:<StarIcon/>},{id:"cashback",label:"Saldo a favor",desc:"Recupera parte de tus compras",icon:<Wallet/>}] as const).map(x=><button type="button" key={x.id} className={"program-type"+(prog.type===x.id?" selected":"")} disabled={customers.length>0&&prog.type!==x.id} onClick={()=>setProg({...prog,type:x.id})}><span>{x.icon}</span><strong>{x.label}</strong><small>{x.desc}</small></button>)}</div><div className="form-stack program-rule-fields">
   <label>Nombre de la recompensa<input value={prog.reward_label} required onChange={e=>setProg({...prog,reward_label:e.target.value})} placeholder="Café gratis"/></label>
   {prog.type==="stamps"&&<div className="form-two program-rule-pair"><label>Sellos necesarios para canjear<input type="number" min={1} value={prog.reward_cost} onChange={e=>setProg({...prog,reward_cost:Number(e.target.value)})}/></label><label>Máx. sellos por operación<input type="number" min={1} max={100} value={prog.max_stamps_per_action} onChange={e=>setProg({...prog,max_stamps_per_action:Number(e.target.value)})}/></label></div>}
   {prog.type==="points"&&<><div className="form-two program-rule-pair program-rule-points"><label>Puntos por cada unidad monetaria ({currency})<input type="number" min={0.01} max={100} step=".01" readOnly={!!prog.membership_levels?.enabled} aria-describedby={prog.membership_levels?.enabled?"program-initial-rate-note":undefined} value={prog.membership_levels?.enabled?(Number.isFinite(prog.membership_levels.levels[0]?.rate)?prog.membership_levels.levels[0].rate:""):prog.points_per_euro} onChange={e=>setProg({...prog,points_per_euro:Number(e.target.value)})}/>{prog.membership_levels?.enabled&&<small id="program-initial-rate-note" className="muted">Se configura en el nivel inicial, más abajo.</small>}</label><label>Puntos para canjear<input type="number" min={1} value={prog.reward_cost} onChange={e=>setProg({...prog,reward_cost:Number(e.target.value)})}/></label></div><MembershipLevelSettings value={prog.membership_levels} baseRate={Number(prog.points_per_euro)} currency={currency} onChange={membership_levels=>setProg({...prog,membership_levels,points_per_euro:membership_levels.enabled&&Number.isFinite(membership_levels.levels[0]?.rate)?membership_levels.levels[0].rate:prog.points_per_euro})}/></>}
   {prog.type==="cashback"&&<label>Porcentaje que vuelve como saldo<input type="number" min={0.01} max={100} step=".01" value={prog.cashback_bps/100} onChange={e=>setProg({...prog,cashback_bps:Math.round(Number(e.target.value)*100)})}/><small>El saldo que gana el cliente se calcula automáticamente en cada compra.</small></label>}
   <fieldset className="scan-settings-group"><legend>Datos obligatorios al escanear</legend><p className="muted">Configura qué debe registrar el personal al asignar sellos, puntos o saldo. Los cambios se aplican al guardar el programa.</p><div className="check-control kreyvi-setting-row"><label htmlFor="require-ticket"><strong>Exigir número del ticket</strong><small>El personal debe introducir el número del ticket antes de asignar recompensas. Evita duplicar ventas.</small></label><KreyviSwitch id="require-ticket" checked={prog.require_ticket_reference} onChange={e=>setProg({...prog,require_ticket_reference:e.target.checked})}/></div><div className="check-control kreyvi-setting-row"><label htmlFor="require-purchase-amount"><strong>Exigir importe del ticket</strong><small>{prog.type==="stamps"?"Al activarlo, el personal debe introducir el importe de la compra; habilita los informes económicos.":"Obligatorio para calcular puntos o saldo."}</small></label><KreyviSwitch id="require-purchase-amount" checked={prog.type!=="stamps"||!!prog.require_purchase_amount} disabled={prog.type!=="stamps"} onChange={e=>setProg({...prog,require_purchase_amount:e.target.checked})}/></div></fieldset>
    {prog.type!=="cashback"&&<label>Coste interno de la recompensa principal ({currency}, opcional)<input type="number" min="0" max="1000000" step=".01" value={defaultRewardCost} onChange={e=>setDefaultRewardCost(e.target.value)} placeholder="Sin coste registrado"/><small>Lo que te cuesta entregar el premio. El catálogo permite definir un coste diferente por regalo. Solo visible para responsables.</small></label>}
    <div className="form-two program-rule-pair program-rule-limits"><div className="award-limit-row"><AwardIntervalInput key={selected} seconds={prog.min_seconds_between_awards} onChange={seconds=>setProg({...prog,min_seconds_between_awards:seconds})}/></div>
   <label>Máx. compras por empleado al día<input type="number" min={1} max={250} value={prog.max_daily_awards_per_employee} onChange={e=>setProg({...prog,max_daily_awards_per_employee:Number(e.target.value)})}/></label>
   </div>
   <div className="info-callout"><ShieldCheck size={18}/> Cada visita queda registrada con la fecha y el empleado que la atendió, para que puedas consultar el historial y corregir errores.</div>
   <button disabled={busy} className="button button-dark">Guardar programa <Check size={17}/></button></div></form>}
    {tab==="card"&&cardArea==="rewards"&&<><RewardCatalog key={selected} businessId={selected} currency={currency} options={rewardOptions} onSaved={reload} points={prog.type==="points"} pointsRate={Number(prog.points_per_euro)} defaultPoints={Number(prog.reward_cost)} membershipLevels={activeMembershipLevels(prog.membership_levels)}/>{prog.type==="stamps"&&<StampMilestoneSettings key={selected} businessId={selected} total={prog.reward_cost} currency={currency} onChanged={setPreviewMilestones}/>}</>}
   {tab==="team"&&<div className="team-section">
    {teamView==="list"?<>
     <div className="team-page-header team-modern-heading"><div><h2>Empleados y accesos</h2><p>Gestiona las personas y los permisos del negocio.</p></div>
      <button type="button" className="button button-dark" onClick={()=>openStaffForm()}><Plus size={18}/> Añadir persona</button>
     </div>
     <section className="team-overview-grid" aria-label="Resumen del equipo">
      <article className="panel-card team-overview-card"><span>Personas en el equipo</span><strong>{staff.length}</strong><small>{staff.filter(x=>x.active).length} con acceso activo</small></article>
      <article className="panel-card team-overview-card"><span>Responsables</span><strong>{staff.filter(x=>x.active&&x.role==="manager").length}</strong><small>{locations.length>1?"Todas las sucursales":"Gestión del negocio"}</small></article>
      <article className="panel-card team-overview-card"><span>Empleados</span><strong>{staff.filter(x=>x.active&&x.role==="employee").length}</strong><small>Registro de compras y canjes</small></article>
     </section>
     <section className="panel-card team-list-panel">
      <div className="content-heading"><div><h3>Equipo</h3><p className="muted">Permisos y estado de cada cuenta.</p></div></div>
      {staff.length?staff.map(x=><div className="activity-row team-row managed-team-row" key={x.user_id}>
       <div className="person-initial">{initials(x.full_name||staffLogin(x))}</div>
       <div className="team-person-detail"><strong>{x.full_name||staffLogin(x)}</strong><span>{staffLogin(x)}</span><small>{x.role==="owner"?"Propietario":x.role==="manager"?"Responsable · acceso global":"Empleado · "+(locations.find(l=>l.id===x.location_id)?.name||(x.location_id?"Sucursal no disponible":"Todas las sucursales"))}</small></div>
       <div className="team-row-actions">{internalStaff(x)&&<button type="button" className="inline-table-button" onClick={()=>{void navigator.clipboard.writeText(x.email).then(()=>success("Usuario copiado.")).catch(()=>setError("No se pudo copiar. Selecciona el usuario."))}}>Copiar usuario</button>}
       {x.role==="employee"&&staffBranches.length>0&&<button type="button" className="inline-table-button" onClick={()=>openStaffLocation(x)}>Sucursal</button>}
       {internalStaff(x)&&x.user_id!==account.user.id&&(x.role==="employee"||x.role==="manager"&&canCreateManager)&&<button type="button" className="inline-table-button" onClick={()=>openStaffReset(x)}>Contraseña</button>}
       {(x.role==="employee"||x.role==="manager"&&canCreateManager)&&<button type="button" disabled={busy} onClick={()=>toggleStaff(x.user_id,!x.active)} className={"table-pill "+(x.active?"":"inactive")} title={x.active?"Desactivar acceso":"Activar acceso"}>{x.active?"Activo":"Inactivo"}</button>}</div>
      </div>):<div className="campaign-empty-state"><Users size={26}/><h3>Aún no has añadido empleados</h3><p>Crea una cuenta para tu primer colaborador.</p><button type="button" className="button button-dark" onClick={()=>openStaffForm()}>Añadir persona</button></div>}
     </section>
     {invites.length>0&&<section className="panel-card team-list-panel"><h3>Invitaciones anteriores</h3><p className="muted">Puedes sustituir una invitación sin aceptar por una cuenta interna activa.</p>{invites.map(x=><div className="activity-row managed-team-row" key={x.id}><div className="person-initial"><Mail size={17}/></div><div className="team-person-detail"><strong>{privateEmail(x.email)}</strong><span>{x.role==="manager"?"Responsable":"Empleado"}</span></div>{(x.role==="employee"||x.role==="manager"&&canCreateManager)&&<div className="team-row-actions"><button type="button" className="inline-table-button" onClick={()=>openStaffForm(x)}>Crear acceso</button><button type="button" disabled={busy} className="inline-table-button" onClick={()=>cancelInvitation(x.id)}>Cancelar</button></div>}</div>)}</section>}
    </>:<>
     <div className="team-modern-heading"><div><button type="button" className="campaign-editor-back" onClick={closeStaffForm}>← Volver al equipo</button><h2>{teamView==="location"?"Asignar sucursal":teamView==="reset"?"Cambiar contraseña":"Crear acceso"}</h2><p>{teamView!=="invite"?resetStaff?.full_name||resetStaff?.email:"La cuenta queda activa al guardarla. No necesita invitación ni correo real."}</p></div></div>
     <form className="panel-card team-invite-form managed-staff-form" onSubmit={teamView==="location"?saveStaffLocation:teamView==="reset"?resetTeamPassword:invite}>
      <div className="form-stack">
       {teamView==="invite"&&<>
       <label>Nombre y apellidos<input value={staffName} onChange={e=>{setStaffName(e.target.value);if(!staffAlias||staffAlias===aliasFrom(staffName))setStaffAlias(aliasFrom(e.target.value))}} placeholder="Ej. Mariana Castillo" required minLength={2} maxLength={120}/></label>
       <label>Usuario de acceso<div className="managed-login-field"><input autoComplete="off" autoCapitalize="none" spellCheck={false} value={staffAlias} onChange={e=>setStaffAlias(e.target.value.toLowerCase())} placeholder="mariana.castillo" pattern="[a-z0-9][a-z0-9._\-]{2,63}" required minLength={3} maxLength={64}/><span>@equipo.kreyvi.invalid</span></div><small className="muted">Utilizará el usuario completo para iniciar sesión. No es un buzón de correo.</small></label>
       <fieldset className="managed-role-picker"><legend>Tipo de acceso</legend>
        <label className={inviteRole==="employee"?"selected":""}><input type="radio" name="staff-role" value="employee" checked={inviteRole==="employee"} disabled={!!pendingInvitation&&inviteRole!=="employee"} onChange={()=>setInviteRole("employee")}/><span><strong>Empleado</strong><small>Escanear tarjetas, registrar compras y canjear recompensas.</small></span></label>
        {canCreateManager&&<label className={inviteRole==="manager"?"selected":""}><input type="radio" name="staff-role" value="manager" checked={inviteRole==="manager"} disabled={!!pendingInvitation&&inviteRole!=="manager"} onChange={()=>setInviteRole("manager")}/><span><strong>Responsable</strong><small>Gestionar el negocio, consultar reportes, campañas y equipo.</small></span></label>}
       </fieldset>
       {inviteRole==="manager"&&<div className="managed-scope-note"><ShieldCheck size={19}/><span><strong>Acceso global al negocio</strong><small>{locations.length>1?"Puede consultar los reportes de todas las sucursales y filtrarlos por establecimiento.":"Puede consultar todos los reportes y gestionar el establecimiento."}</small></span></div>}
       </>}
       {(teamView==="location"||teamView==="invite"&&inviteRole==="employee")&&staffBranches.length>0&&<BranchPicker locations={staffBranches} value={staffLocation} onChange={setStaffLocation} label="Sucursal asignada" placeholder="Todas las sucursales" help="Con una sucursal asignada, las compras y los canjes se registran automáticamente en ese local."/>}
       {teamView!=="location"&&<label>{teamView==="reset"?"Nueva contraseña":"Contraseña inicial"}<div className="managed-password-field"><input type={showStaffPassword?"text":"password"} autoComplete="new-password" value={staffPassword} onChange={e=>setStaffPassword(e.target.value)} minLength={10} maxLength={128} required placeholder="Mínimo 10 caracteres"/><button type="button" onClick={()=>setShowStaffPassword(x=>!x)}>{showStaffPassword?"Ocultar":"Mostrar"}</button></div><small className="muted">Comparte las credenciales de forma privada con la persona. Puedes cambiar la contraseña desde Equipo.</small></label>}
       <div className="managed-form-actions"><button type="button" className="button button-outline" onClick={closeStaffForm}>Cancelar</button><button type="submit" className="button button-dark" disabled={busy}>{busy?"Guardando…":teamView==="location"?"Guardar sucursal":teamView==="reset"?"Guardar contraseña":"Crear cuenta activa"}</button></div>
      </div>
     </form>
    </>}
   </div>}
    {tab==="reports"&&<div className="owner-reports-stack">
     <nav className="business-card-tabs owner-data-tabs" aria-label="Reportes del negocio">
      <Link href={workspaceHref("/negocio/reports")} className={dataArea==="summary"?"active":""} aria-current={dataArea==="summary"?"page":undefined}><BarChart3 size={16}/> Resumen</Link>
      <Link href={workspaceHref("/negocio/transactions")} className={dataArea==="transactions"?"active":""} aria-current={dataArea==="transactions"?"page":undefined}><FileText size={16}/> Transacciones</Link>
      <Link href={workspaceHref("/negocio/customers")} className={dataArea==="customers"?"active":""} aria-current={dataArea==="customers"?"page":undefined}><Users size={16}/> Clientes</Link>
     </nav>
     {dataArea==="summary"&&<>
      <ReportLocationFilter locations={locations} days={periodDays} onDays={n=>{setReportRange(null);setPeriodDays(n)}} range={reportRange} onRange={setReportRange} chosen={reportLocations} onChosen={setReportLocations}/>
      {sampleAvailable&&<div className="info-callout" style={{flexWrap:"wrap",alignItems:"center"}}><strong>{realArturos?"Datos reales":"Demostración de Arturo’s · Datos simulados"}</strong><button type="button" className="button button-outline button-sm" onClick={()=>setRealArturos(v=>!v)}>{realArturos?"Ver demostración":"Ver datos reales"}</button></div>}
      {sampleAvailable&&!realArturos?<ArturosSample locations={locations.filter(l=>l.business_id===selected)} chosen={reportLocations} days={effectiveDays} range={reportRange} program={prog}/>:<>
      {!useScopedReport||franchiseReport.data?<BusinessAnalytics businessId={selected} currency={currency} showMoney={prog.type!=="stamps"||!!prog.require_purchase_amount} metrics={useScopedReport&&franchiseReport.data?franchiseReport.data.metrics:metrics} growth={useScopedReport&&franchiseReport.data?franchiseReport.data.growth:growth} summary={useScopedReport&&franchiseReport.data?franchiseReport.data.summary:growthSummary} ranking={useScopedReport&&franchiseReport.data?franchiseReport.data.ranking:ranking} days={effectiveDays} range={reportRange} onDays={setPeriodDays} repeatCustomers={repeatCount} totalCustomers={useScopedReport&&franchiseReport.data?franchiseReport.data.totalCustomers:customers.length} programType={programType} maxStampsPerAction={prog.max_stamps_per_action} hideHeading branchScoped={reportLocations!==null}/>:<section className="panel-card">{franchiseReport.error?<p role="alert">{franchiseReport.error} <button type="button" className="button button-outline button-sm" onClick={franchiseReport.retry}>Reintentar</button></p>:<p role="status">Cargando informes de las sucursales seleccionadas…</p>}</section>}
      {locations.length>1&&<FranchiseReports report={franchiseReport.data?.branch??null} error={franchiseReport.error} retry={franchiseReport.retry} currency={currency} showMoney={prog.type!=="stamps"||!!prog.require_purchase_amount} programType={programType}/>}
      <BusinessActivityHeatmap key={selected+":"+effectiveDays+":"+JSON.stringify(reportLocations)+":"+JSON.stringify(reportRange)} business={selected} days={effectiveDays} range={reportRange} currency={currency} programType={prog.type} showMoney={prog.type!=="stamps"||!!prog.require_purchase_amount} locations={reportLocations}/>
      {(!useScopedReport||franchiseReport.data)&&<EmployeeChart showMoney={prog.type!=="stamps"||!!prog.require_purchase_amount} rows={useScopedReport&&franchiseReport.data?franchiseReport.data.activity:activity} days={effectiveDays} range={reportRange} programType={programType} currency={currency} maxStampsPerAction={prog.max_stamps_per_action}/>}
      {reportLocations!==null&&<div className="report-global-heading"><h3>Informes generales de la franquicia</h3><p>Estos datos pertenecen al programa compartido y no están vinculados a una sucursal concreta.</p></div>}
      <BusinessProfileReports key={selected} business={selected} days={effectiveDays} range={reportRange}/>
      <GrowthReports business={selected} days={effectiveDays} range={reportRange}/>
      </>}
     </>}
     {dataArea==="transactions"&&<TransactionsPanel showMoney={prog.type!=="stamps"||!!prog.require_purchase_amount} key={selected} businessId={selected} staff={staff} formatBalance={formatBalance} currency={currency}/>}
     {dataArea==="customers"&&<CustomerPanel showMoney={prog.type!=="stamps"||!!prog.require_purchase_amount} currency={currency} key={selected} businessId={selected} customers={customers} formatBalance={formatBalance} privateEmail={privateEmail}
      demoStatus={x=>isDemoCustomer(x,biz.slug)?demoMarketingAccepted(x.user_id):null}/>}
    </div>}
   {tab==="marketing"&&<div className="campaign-page campaign-page-final">
    {!offerEditor&&<div className="owner-campaign-switch" role="group" aria-label="Tipo de campaña">
     <button type="button" className={campaignMode==="once"?"active":""} onClick={()=>setCampaignMode("once")}>Puntuales</button>
     <button type="button" className={campaignMode==="automatic"?"active":""} onClick={()=>setCampaignMode("automatic")}>Automáticas</button>
    </div>}
    {campaignMode==="automatic"?<><GrowthOwner key={selected+"auto"} business={selected} programType={prog.type} automatic/><BusinessAutomationPanel key={selected+"rules"} businessId={selected} programType={prog.type} currency={currency}/>{prog.type==="stamps"&&<StampMilestoneSettings key={selected+"communications"} businessId={selected} total={prog.reward_cost} currency={currency} communication/>}</>:campaignView==="list"?<>
      {!offerEditor&&<div className="campaign-overview-grid">
      <div className="panel-card campaign-overview-stat"><span>Campañas creadas</span><strong>{groupedOfferCount+standaloneDrafts.length}</strong><small>Campañas del establecimiento</small></div>
      <div className="panel-card campaign-overview-stat"><span>Enviados</span><strong>{drafts.reduce((sum,d)=>sum+(Number(d.sent_count)||0),0)}</strong><small>Mensajes aceptados</small></div>
      <div className="panel-card campaign-overview-stat"><span>Consumo de campañas</span><strong>{usage.length?usage.map(u=>new Intl.NumberFormat("es-MX",{style:"currency",currency:u.currency}).format(Number(u.amount_cents)/100)).join(" · "):"—"}</strong><small>Importes registrados por canal</small></div>
     </div>}
      {!!selected&&<BusinessOffersPanel key={selected} businessId={selected} programType={prog.type} onCreated={()=>void reload()} onCampaignsLoaded={onGroupedCampaigns} showEditor={offerEditor} onEditorChange={setOfferEditor}/>}
      {!offerEditor&&<><details className="panel-card"><summary>Promociones de saldo y experiencias anteriores</summary><GrowthOwner key={selected+"manual"} business={selected} programType={prog.type} automatic={false}/></details>


     {standaloneDrafts.length>0&&<details className="panel-card campaign-list-panel"><summary>Historial de campañas anteriores ({standaloneDrafts.length})</summary>
      <div className="campaign-management-list">{standaloneDrafts.map(d=><article key={d.id} className="campaign-management-row">
       <div className="campaign-management-icon">{d.channel==="push"?<BellRing size={21}/>:d.channel==="whatsapp"?<Users size={21}/>:<Mail size={21}/>}</div>
       <div className="campaign-management-main"><strong>{d.subject}</strong><p>{d.channel==="push"?"Notificación push":d.channel==="whatsapp"?"WhatsApp":"Correo"} · {dateShort(d.created_at)}</p>
        <span className={"campaign-status campaign-status-"+d.status}>{d.status==="draft"?"Borrador":d.status==="sent"?"Enviada":d.status==="partial"?"Parcial":d.status==="failed"?"Fallida":"En proceso"}</span>
        {d.status!=="draft"&&<small>{d.sent_count||0} mensajes aceptados</small>}
       </div>
       <div className="campaign-management-actions">
        {d.status==="draft"&&<button type="button" className="button button-outline button-sm" disabled={busy} onClick={()=>editDraft(d)}>Editar <Brush size={16}/></button>}
        {["draft","queued","sending"].includes(d.status)&&<button type="button" className="button button-dark button-sm" disabled={busy||!marketingStatus[d.channel||"email"]} onClick={()=>sendCampaign(d)}>{d.status==="draft"?"Enviar":"Continuar"} <ArrowUpRight size={16}/></button>}
       </div>
      </article>)}</div>
     </details>}</>}
    </>:<>
     <div className="campaign-page-header">
      <div><button type="button" className="campaign-editor-back" onClick={clearComposer}><ArrowUpRight size={16}/> Todas las campañas</button>
       <h2>{editingDraft?"Editar campaña":"Nueva campaña"}</h2><p>Da forma al mensaje y guárdalo para revisarlo antes del envío.</p></div>
      <button type="button" className="button button-outline" onClick={clearComposer}>Cancelar</button>
     </div>
     <form className="panel-card campaign-editor-full" onSubmit={saveDraft}>
      <div className="campaign-channel-switch" role="group" aria-label="Canal de campaña">
       <button type="button" className={marketingChannel==="email"?"active":""} disabled={!!editingDraft} onClick={()=>setMarketingChannel("email")}><Mail size={17}/> Correo electrónico</button>
       <button type="button" className={marketingChannel==="whatsapp"?"active":""} disabled={!!editingDraft} onClick={()=>setMarketingChannel("whatsapp")}><Users size={17}/> WhatsApp</button>
       <button type="button" className={marketingChannel==="push"?"active":""} disabled={!!editingDraft} onClick={()=>setMarketingChannel("push")}><BellRing size={17}/> Notificación push</button>
      </div>
      {!marketingStatus[marketingChannel]&&<div className="info-callout"><ShieldCheck size={18}/>{marketingChannel==="push"?"Las notificaciones aún no están disponibles.":marketingChannel==="whatsapp"?"WhatsApp aún no está disponible.":"El correo aún no está disponible."}</div>}
      <div className="form-stack">
       <label>{marketingChannel==="push"?"Título de la notificación":marketingChannel==="email"?"Asunto":"Nombre de campaña"}<input required maxLength={marketingChannel==="push"?50:180} value={mailSubject} onChange={e=>setMailSubject(e.target.value)} placeholder="¡Tenemos una sorpresa para ti!"/></label>
       <div><label className="campaign-editor-label">Mensaje</label>
        {marketingChannel==="push"?<textarea className="campaign-push-textarea" minLength={3} maxLength={120} value={mailBody} onChange={e=>setMailBody(e.target.value)} placeholder="Vuelve esta semana y disfruta de una promoción exclusiva." rows={6}/>:
         <RichMessageEditor value={mailBody} onChange={setMailBody} channel={marketingChannel}/>}
       </div>
       <div className="campaign-editor-budget"><strong>Previsión del envío</strong>
        <span>{quote?.contacts??"—"} destinatarios · {quote?.price_cents!=null?new Intl.NumberFormat("es-MX",{style:"currency",currency:quote.currency}).format(Number(quote.price_cents)/100)+" por mensaje":"Tarifa pendiente"} · {quote?.total_cents!=null?new Intl.NumberFormat("es-MX",{style:"currency",currency:quote.currency}).format(Number(quote.total_cents)/100)+" estimados":"Sin presupuesto"}</span></div>
       <div className="campaign-compose-actions"><button type="submit" disabled={busy||mailBody.trim().length<3} className="button button-dark">{busy?"Guardando...":editingDraft?"Guardar cambios":"Guardar campaña"} <Check size={17}/></button>
        <button type="button" className="button button-outline" onClick={clearComposer}>Volver al listado</button></div>
      </div>
      
     </form>
    </>}
   </div>}
   </>}
  </div></div></>}
 </div>;
}
function KPI({icon,theme,title,value,helper}:{icon:React.ReactNode;theme:string;title:string;value:string|number;helper:string}){return <div className="kpi-card"><div className={"kpi-symbol "+theme}>{icon}</div><span>{title}</span><strong>{value}</strong><small>{helper}</small></div>}
function StarIcon(){return <span style={{fontSize:24,lineHeight:1}}>✦</span>}
