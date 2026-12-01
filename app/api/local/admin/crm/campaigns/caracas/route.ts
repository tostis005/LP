import {randomUUID,createHmac,timingSafeEqual} from "node:crypto";
import {resolveMx} from "node:dns/promises";
import {actorFromRequest,asActor,authPool,checkOrigin,responseError,ApiError,type Actor} from "@/lib/server/db";
import {callMailbox,mailboxFailureCode,unseal} from "@/lib/server/crm-mailbox";
import {caracasSubject,caracasText} from "@/lib/server/crm-caracas-template";
import type {PoolClient} from "pg";
import {reviewChacaoSources} from "@/lib/server/crm-chacao-source-review";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(data:unknown)=>Response.json(data,{headers:{"Cache-Control":"no-store"}});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Pair={id:string;email:string;manual?:true;area?:"baruta"|"metro"};
const nextArea=(cfg:{approved:Pair[]}|null|undefined)=>!!cfg?.approved?.length&&cfg.approved.every(p=>p.area==="baruta");
const metroArea=(cfg:{approved:Pair[]}|null|undefined)=>!!cfg?.approved?.length&&cfg.approved.every(p=>p.area==="metro");
const manualApproval=(cfg:{approved:Pair[]}|null|undefined)=>!!cfg?.approved?.length&&cfg.approved.every(p=>p.manual===true);
type Candidate=Pair&{name:string;category:string;source_url:string;instagram:string};
const senderAllowed=(email:unknown)=>{const d=String(email||"").toLowerCase().split("@")[1];return !!d&&d!=="kreyvi.com"&&!d.endsWith(".kreyvi.com");};
async function admin(request:Request){
 const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 await asActor(actor,async c=>{if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo administración.",403);});
 return actor;
}
// Exact municipality of Chacao, explicit source review, active status, no prior contact.
async function candidates(c:PoolClient,id:string|null=null,manual=false,baruta=false,metro=false):Promise<Candidate[]>{
 let q="SELECT p.id,p.name,lower(btrim(p.public_email)) AS email,p.category,p.public_email_source AS source_url,p.instagram FROM public.crm_prospects p WHERE p.country_code='VE' AND lower(regexp_replace(btrim(p.municipality),'[[:space:]]+',' ','g')) IN ('chacao','municipio chacao') AND lower(btrim(p.category)) IN ('restaurantes y cafeterías','restaurantes y cafeterias','heladerías','heladerias','restaurante','restaurantes','cafetería','cafeteria','cafeterías','cafeterias','heladería','heladeria','panaderías','panaderias','pastelerías','pastelerias') AND p.closed_at IS NULL AND p.status IN ('qualified','pending_review') AND p.contact_review='source_found' AND p.public_email_checked_at IS NOT NULL AND p.public_email_source ~ '^https?://' AND p.public_email IS NOT NULL AND lower(btrim(p.public_email)) ~ '^[^[:space:]@,;<>]+@[a-z0-9.-]+[.][a-z]{2,}$' AND NOT public.crm_email_blocked_for_first_contact(p.public_email) AND (nullif(btrim(p.email),'') IS NULL OR NOT public.crm_email_blocked_for_first_contact(p.email)) AND ($1::uuid IS NULL OR p.id=$1::uuid) ORDER BY lower(p.name),p.id LIMIT 200";
 if(metro){
  // Expand only within metropolitan Caracas, not other Venezuelan municipalities
  // of the same name. Existing CRM emails only; keep the exact sector/exclusions.
  const m="lower(regexp_replace(btrim(p.municipality),'[[:space:]]+',' ','g'))";
  const st="lower(btrim(p.state))";
  const city="lower(btrim(p.city))";
  const geo="("+m+" IN ('chacao','municipio chacao','baruta','municipio baruta','el hatillo','municipio el hatillo') AND ("+st+" IN ('miranda','estado miranda','distrito capital','caracas') OR "+city+"='caracas') OR "+m+" IN ('sucre','municipio sucre') AND ("+st+" IN ('miranda','estado miranda') OR "+city+"='caracas') OR "+m+" IN ('libertador','municipio libertador','bolivariano libertador','municipio bolivariano libertador') AND ("+st+" IN ('distrito capital','distrito federal','caracas') OR "+city+"='caracas'))";
  q=q.replace(m+" IN ('chacao','municipio chacao')",geo)
   .replace("ORDER BY lower(p.name),p.id","ORDER BY CASE WHEN lower(coalesce(p.neighborhood,'')||' '||coalesce(p.address,'')) ~ 'las mercedes|el hatillo|los palos grandes|altamira|la castellana|los dos caminos|los chorros|la florida|la candelaria|sabana grande|bello monte' THEN 0 ELSE 1 END,lower(p.name),p.id");
 }else if(baruta){
  // Only selected commercial/gastronomic neighbourhoods in Baruta. Match known
  // directory locality/neighbourhood labels; never select unrelated municipalities.
  const zone=(field:string)=>"lower(regexp_replace(regexp_replace(btrim(coalesce("+field+",'')),'[[:space:]]+',' ','g'),'^(urbanización|urbanizacion|urb[.])[[:space:]]+','','i'))";
  const zones=["las mercedes","lomas de las mercedes","colinas de bello monte","bello monte","chuao","valle arriba","colinas de valle arriba","el cafetal","santa paula","santa fe","santa fe norte","santa fe sur","prados del este","san román","san roman"];
  const list="("+zones.map(z=>"'"+z+"'").join(",")+")";
  const area=zone("p.neighborhood")+" IN "+list+" OR "+zone("p.city")+" IN "+list;
  const addr="lower(coalesce(p.address,''))";
  const addressMatch=addr+" ~ '(^|[^[:alnum:]])(las mercedes|colinas de bello monte|chuao|valle arriba|el cafetal|santa paula|santa fe norte|santa fe sur|prados del este|san román|san roman)([^[:alnum:]]|$)'";
  q=q.replace("IN ('chacao','municipio chacao')","IN ('baruta','municipio baruta') AND ("+area+" OR "+addressMatch+")")
   .replace("ORDER BY lower(p.name),p.id","ORDER BY CASE WHEN "+zone("p.neighborhood")+"='las mercedes' OR "+zone("p.city")+"='las mercedes' OR "+addr+" ~ '(^|[^[:alnum:]])las mercedes([^[:alnum:]]|$)' THEN 0 WHEN "+zone("p.neighborhood")+" IN ('bello monte','colinas de bello monte','chuao') OR "+zone("p.city")+" IN ('bello monte','colinas de bello monte','chuao') THEN 1 ELSE 2 END,lower(p.name),p.id");
 }
 if(manual){
  // Owner explicitly confirmed the stored addresses. Do not change evidence fields
  // or label this as automated validation. Keep all first-contact exclusions.
  const address="lower(btrim(COALESCE(NULLIF(btrim(p.public_email),''),NULLIF(btrim(p.email),''))))";
  q=q.replace("lower(btrim(p.public_email)) AS email",address+" AS email")
   .replace("p.public_email_source AS source_url","COALESCE(p.public_email_source,p.source_url) AS source_url")
   .replace(" AND p.contact_review='source_found' AND p.public_email_checked_at IS NOT NULL AND p.public_email_source ~ '^https?://' AND p.public_email IS NOT NULL","")
   .replace("AND lower(btrim(p.public_email)) ~","AND "+address+" ~")
   .replace("NOT public.crm_email_blocked_for_first_contact(p.public_email)","NOT public.crm_email_blocked_for_first_contact("+address+") AND (nullif(btrim(p.public_email),'') IS NULL OR NOT public.crm_email_blocked_for_first_contact(p.public_email))");
 }
 return (await c.query<Candidate>(q,[id])).rows;
}
async function audienceDiagnostics(c:PoolClient){
 const sql="WITH geo AS (SELECT p.* FROM public.crm_prospects p WHERE p.country_code='VE' AND lower(regexp_replace(btrim(p.municipality),'[[:space:]]+',' ','g')) IN ('chacao','municipio chacao')), sector AS (SELECT p.* FROM geo p WHERE lower(btrim(p.category)) IN ('restaurantes y cafeterías','restaurantes y cafeterias','heladerías','heladerias','restaurante','restaurantes','cafetería','cafeteria','cafeterías','cafeterias','heladería','heladeria','panaderías','panaderias','pastelerías','pastelerias')), active AS (SELECT p.* FROM sector p WHERE p.closed_at IS NULL AND p.status IN ('qualified','pending_review')), address AS (SELECT * FROM active WHERE nullif(btrim(public_email),'') IS NOT NULL OR nullif(btrim(email),'') IS NOT NULL), reviewed AS (SELECT p.* FROM address p WHERE p.contact_review='source_found' AND p.public_email_checked_at IS NOT NULL AND p.public_email_source ~ '^https?://' AND p.public_email IS NOT NULL AND lower(btrim(p.public_email)) ~ '^[^[:space:]@,;<>]+@[a-z0-9.-]+[.][a-z]{2,}$') SELECT (SELECT count(*)::int FROM geo) AS geo,(SELECT count(*)::int FROM sector) AS sector,(SELECT count(*)::int FROM active) AS active,(SELECT count(*)::int FROM address) AS address,(SELECT count(*)::int FROM reviewed) AS reviewed";
 const d=(await c.query(sql)).rows[0],rows=await candidates(c);
 return [d.geo,d.sector,d.active,d.address,d.reviewed,rows.length,new Set(rows.map(p=>p.email)).size].map(Number);
}
async function config(c:PoolClient){return (await c.query("SELECT authorized_by,fiscal_address,approved,enabled AND approved_at>now()-interval '48 hours' AS enabled FROM public.crm_caracas_campaign WHERE id=true")).rows[0];}
async function remaining(c:PoolClient){
 const n=Number((await c.query("SELECT count(*)::int AS n FROM public.crm_mail_attempts WHERE created_at>now()-interval '24 hours'")).rows[0].n);
 const limit=(await c.query("SELECT daily_limit FROM public.crm_github_channel WHERE id=true")).rows[0]?.daily_limit;
 return Math.max(0,Math.min(30,Number(limit??30))-n);
}
function fiscal(value:unknown){const s=typeof value==="string"?value.trim():"";if(s.length<10||s.length>500||/[{}]/.test(s)||/https?:\/\//i.test(s))throw new ApiError("Introduce la dirección fiscal real.");return s;}
function pairs(value:unknown):Pair[]{
 if(!Array.isArray(value)||!value.length||value.length>30)throw new ApiError("Selecciona entre 1 y 30 correos validados.");
 const ids=new Set<string>(),emails=new Set<string>();
 return value.map(v=>{if(!v||typeof v.id!=="string"||!uuid.test(v.id)||typeof v.email!=="string"||v.email.length>254||ids.has(v.id)||emails.has(v.email))throw new ApiError("Selección inválida o duplicada.");ids.add(v.id);emails.add(v.email);return {id:v.id,email:v.email};});
}
async function checkMx(email:string){
 try{const records=await resolveMx(email.split("@")[1]);if(!records.some(r=>!!r.exchange&&r.exchange!=="."))throw Error("MX");}
 catch{throw new ApiError("Dominio sin MX válido o comprobación DNS no disponible.",409);}
}
export async function GET(request:Request){try{
 const actor=await admin(request);
 return json(await asActor(actor,async c=>{
  const cfg=await config(c),mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  const shared=(await c.query("SELECT fiscal_address FROM public.crm_github_channel WHERE id=true AND authorized_by=$1::uuid",[actor.id])).rows[0];
  return {candidates:await candidates(c,null,manualApproval(cfg)&&cfg?.enabled===true,nextArea(cfg)&&cfg?.enabled===true,metroArea(cfg)&&cfg?.enabled===true),remaining:await remaining(c),sender:senderAllowed(mailbox?.email)?mailbox.email:null,enabled:cfg?.enabled===true&&cfg.authorized_by===actor.id,approved:cfg?.authorized_by===actor.id?cfg.approved:[],fiscalAddress:cfg?.authorized_by===actor.id?cfg.fiscal_address:shared?.fiscal_address??""};
 }));
}catch(e){return responseError(e);}}
async function sendOne(actor:Actor,pair:Pair){
 const reserved=await asActor(actor,async c=>{
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  const cfg=await config(c);
  if(!cfg?.enabled||cfg.authorized_by!==actor.id||!cfg.approved.some((p:Pair)=>p.id===pair.id&&p.email===pair.email))throw new ApiError("Autorización vencida o destinatario no autorizado.",403);
  const row=(await candidates(c,pair.id,manualApproval(cfg),nextArea(cfg),metroArea(cfg)))[0];if(!row||row.email!==pair.email)throw new ApiError("Contacto ya no elegible.",409);
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!senderAllowed(mailbox?.email)||!(await remaining(c)))throw new ApiError("Remitente no permitido o límite diario.",429);
  const attempt=randomUUID();
  await c.query("INSERT INTO public.crm_mail_attempts(id,recipient) VALUES($1::uuid,$2)",[attempt,row.email]);
  if(!manualApproval(cfg))await checkMx(row.email);
  return {row,address:fiscal(cfg.fiscal_address)};
 });
 const data=await callMailbox(actor,{command:"send_email",args:{to:reserved.row.email,to_name:reserved.row.name,subject:caracasSubject(reserved.row.name),text:caracasText(reserved.row.name,reserved.address),unsubscribe:true,track_opens:false,track_clicks:false}});
 if(data?.queued===true)await asActor(actor,async c=>{await c.query("SELECT public.crm_record_contacted_email($1)",[reserved.row.email]);});
 return data?.queued===true;
}
// Remote authorization uses the existing owner-approved commercial channel and
// validates real mailboxes without exposing recipients or secrets to GitHub.
async function validatorKey(actor:Actor):Promise<string|null>{
 // Only use the existing dashboard credential for this explicitly requested operation
 // if SendCoreX itself grants tools:validate; never expose key or validation history.
 const key=process.env.SENDCOREX_VALIDATION_API_KEY||await asActor(actor,async c=>{
  const stored=(await c.query("SELECT logs_secret FROM public.crm_mailbox WHERE id=true")).rows[0]?.logs_secret;
  return stored?unseal(stored).token:null;
 });
 if(!key)return null;
 const response=await fetch("https://g.sendcorex.com/v1/tool/validate",{method:"POST",headers:{"Authorization":key,"Content-Type":"application/json"},body:JSON.stringify({commands:[{command:"list_validations",args:{limit:1}}]}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
 const data=await response.json().catch(()=>null);
 return response.ok&&data?.results?.[0]?.type==="SUCCESS"?key:null;
}
async function verifyMailboxes(rows:Candidate[],key:string):Promise<Set<string>>{
 const response=await fetch("https://g.sendcorex.com/v1/tool/validate",{method:"POST",headers:{"Authorization":key,"Content-Type":"application/json"},body:JSON.stringify({commands:[{command:"validate_emails",args:{emails:rows.map(p=>p.email)}}]}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(120000)});
 const data=await response.json().catch(()=>null),r=data?.results?.[0];
 if(!response.ok||r?.type!=="SUCCESS"||!Array.isArray(r.data?.results))throw new ApiError("Verificación de buzones no disponible.",503);
 const results=r.data.results as {email:string;valid:boolean;checks?:{check:string;status:string}[]}[];
 if(results.length!==rows.length||new Set(results.map(x=>x.email)).size!==rows.length||rows.some(p=>!results.some(x=>x.email===p.email)))throw new ApiError("Respuesta incompleta del verificador.",503);
 return new Set(results.filter(x=>x.valid===true&&["Email Deliverability","Catch-all Mail Exchanger Check"].every(name=>x.checks?.some(c=>c.check===name&&c.status==="Passed"))).map(x=>x.email));
}
async function authorizeRemote(actor:Actor,count:number,orderId:string,sourceOnly=false,manual=false,baruta=false,metro=false){
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const shared=(await c.query("SELECT fiscal_address,enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!shared?.enabled||shared.authorized_by!==actor.id||!senderAllowed(mailbox?.email))return null;
  const cfg=await config(c);
  if(cfg?.enabled&&cfg.authorized_by===actor.id){
   const eligible=(await candidates(c,null,manualApproval(cfg),nextArea(cfg),metroArea(cfg))).filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email)).length;
   if(eligible>0||(!baruta&&!metro)||(baruta&&nextArea(cfg))||(metro&&metroArea(cfg)))return {already:true,rows:[],address:"",sender:"",eligible};
  }
  if((baruta||metro)&&(!cfg?.enabled||cfg.authorized_by!==actor.id||!manualApproval(cfg)||(baruta&&(nextArea(cfg)||metroArea(cfg)))||(metro&&!nextArea(cfg))))return null;
  const rows=await candidates(c,null,manual,baruta,metro);
  return {already:false,rows,address:fiscal(shared.fiscal_address),sender:String(mailbox.email).toLowerCase(),eligible:rows.length};
 });
 if(!plan)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_403"});
 if(plan.already)return json({state:"enabled",queued:0,eligible:plan.eligible});
 // Owner requested a count within Chacao, not an exact list. Deduplicate deterministically;
 // validate at most 50 candidates, then approve only the requested number.
 const shortlist=[...new Map(plan.rows.map(p=>[p.email,p])).values()].slice(0,50);
 if(baruta||metro)count=Math.min(count,await asActor(actor,remaining));
 const key=sourceOnly||manual?null:await validatorKey(actor);
 if(count<1||!shortlist.length||!manual&&shortlist.length<count)return json({state:"not_ready",queued:0,eligible:shortlist.length,reason:"AUDIENCE_MISMATCH",audience:await asActor(actor,audienceDiagnostics),validator:key?"configured":"missing"});
 if(!manual&&!sourceOnly&&!key)return json({state:"not_ready",queued:0,eligible:shortlist.length,reason:"VALIDATOR_UNCONFIGURED"});
 try{const identity=await callMailbox(actor,{command:"whoami"});if(String(identity?.mailbox?.email||"").toLowerCase()!==plan.sender)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_409"});}catch(e){return json({state:"not_ready",queued:0,reason:mailboxFailureCode(e)});}
 const inserted=await asActor(actor,async c=>(await c.query("INSERT INTO public.crm_github_orders(order_id,requested_count) VALUES($1,$2) ON CONFLICT DO NOTHING",[orderId,count])).rowCount);
 if(!inserted)return json({state:"already_processed",queued:0});
 let approved:Pair[]=[];
 try{
  const valid=sourceOnly||manual?new Set(shortlist.map(p=>p.email)):await verifyMailboxes(shortlist,key!);
  // Explicit source-only order: source review plus MX, not mailbox validation.
  for(const p of shortlist.filter(p=>valid.has(p.email))){
   try{if(!manual)await checkMx(p.email);approved.push(manual?{id:p.id,email:p.email,manual:true,...(metro?{area:"metro" as const}:baruta?{area:"baruta" as const}:{})}:{id:p.id,email:p.email});}catch{continue;}
   if(approved.length===count)break;
  }
  if(!approved.length||!manual&&approved.length<count){await asActor(actor,async c=>{await c.query("UPDATE public.crm_github_orders SET state='stopped' WHERE order_id=$1",[orderId]);});return json({state:"not_ready",queued:0,eligible:approved.length,reason:"VALIDATION_PARTIAL"});}
  await asActor(actor,async c=>{
   await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
   const shared=(await c.query("SELECT fiscal_address,enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
   const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0],cfg=await config(c);
   if(!shared?.enabled||shared.authorized_by!==actor.id||shared.fiscal_address!==plan.address||String(mailbox?.email||"").toLowerCase()!==plan.sender||cfg?.enabled&&!baruta&&!metro)throw new ApiError("Configuración modificada.",409);
   if((baruta||metro)&&(!cfg?.enabled||cfg.authorized_by!==actor.id||!manualApproval(cfg)||(baruta&&(nextArea(cfg)||metroArea(cfg)))||(metro&&!nextArea(cfg))||(await candidates(c,null,true,nextArea(cfg),metroArea(cfg))).some(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email))||approved.length>await remaining(c)))throw new ApiError("La campaña anterior sigue activa o cambió el límite.",409);
   const available=await candidates(c,null,manual,baruta,metro);
   if(approved.some(p=>!available.some(a=>a.id===p.id&&a.email===p.email)))throw new ApiError("La selección cambió.",409);
   await c.query("INSERT INTO public.crm_caracas_campaign(id,authorized_by,fiscal_address,approved,enabled,approved_at) VALUES(true,$1::uuid,$2,$3::jsonb,true,now()) ON CONFLICT(id) DO UPDATE SET authorized_by=EXCLUDED.authorized_by,fiscal_address=EXCLUDED.fiscal_address,approved=EXCLUDED.approved,enabled=true,approved_at=now()",[actor.id,plan.address,JSON.stringify(approved)]);
   await c.query("UPDATE public.crm_github_orders SET state='completed' WHERE order_id=$1",[orderId]);
  });
  return json({state:"enabled",queued:0,eligible:approved.length,reason:manual||approved.length===count?"NONE":"VALIDATION_PARTIAL"});
 }catch(e){
  await asActor(actor,async c=>{await c.query("UPDATE public.crm_github_orders SET state='stopped' WHERE order_id=$1",[orderId]);});
  return json({state:"not_ready",queued:0,eligible:0,reason:mailboxFailureCode(e)});
 }
}
async function githubCommand(request:Request,raw:string){
 const time=request.headers.get("x-crm-github-time")||"",sig=request.headers.get("x-crm-github-signature")||"",secret=process.env.AUTH_PGPASSWORD;
 if(!secret||!/^\d{13}$/.test(time)||Math.abs(Date.now()-Number(time))>60000||!/^[a-f0-9]{64}$/.test(sig))return json({state:"unauthorized",queued:0});
 const expected=createHmac("sha256",secret).update("crm-github-caracas-v1:"+time+":"+raw).digest();
 if(!timingSafeEqual(expected,Buffer.from(sig,"hex")))return json({state:"unauthorized",queued:0});
 const v=JSON.parse(raw);
 if(!v||!["preview","send","authorize","authorize_dns","authorize_manual","authorize_next","authorize_rest","review"].includes(v.command)||typeof v.orderId!=="string"||!/^[0-9]{1,20}$/.test(v.orderId)||Object.keys(v).length!==(["preview","review"].includes(v.command)?2:3)||v.command==="send"&&(!Number.isInteger(v.count)||v.count<1||v.count>30)||["authorize","authorize_dns","authorize_manual","authorize_next","authorize_rest"].includes(v.command)&&(!Number.isInteger(v.count)||v.count<1||v.count>30))return json({state:"invalid",queued:0});
 const user=(await authPool.query("SELECT id,email,raw_user_meta_data FROM auth.users WHERE id=CASE WHEN $1::text IN ('authorize','authorize_dns','authorize_manual','authorize_next','authorize_rest','review') THEN public.crm_github_actor() WHEN $1::text='preview' THEN COALESCE(public.crm_caracas_campaign_actor(),public.crm_github_actor()) ELSE public.crm_caracas_campaign_actor() END AND email_confirmed_at IS NOT NULL",[v.command])).rows[0];
 if(!user)return json({state:"disabled",queued:0,eligible:0});
 const actor:Actor={id:user.id,email:user.email,user_metadata:user.raw_user_meta_data||{}};
 if(v.command==="review"){
  const review=await reviewChacaoSources(actor);
  const audience=await asActor(actor,audienceDiagnostics);
  return json({state:"completed",queued:0,eligible:audience[6],audience,review:[review.examined,review.found,review.recorded]});
 }
 if(["authorize","authorize_dns","authorize_manual","authorize_next","authorize_rest"].includes(v.command))return authorizeRemote(actor,v.count,v.orderId,v.command==="authorize_dns",v.command==="authorize_manual"||v.command==="authorize_next"||v.command==="authorize_rest",v.command==="authorize_next",v.command==="authorize_rest");
 if(v.command==="preview"){
  const diagnostic=await asActor(actor,async c=>{
   if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
   const shared=(await c.query("SELECT enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0],cfg=await config(c),mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
   const enabled=cfg?.enabled===true&&cfg.authorized_by===actor.id;
   if(!enabled&&(!shared?.enabled||shared.authorized_by!==actor.id))return null;
   const audience=await audienceDiagnostics(c);
   const rows=await candidates(c,null,enabled&&manualApproval(cfg),enabled&&nextArea(cfg),metroArea(cfg)),eligible=enabled?Math.min((await remaining(c)),rows.filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email)).length):audience[6];
   return {state:enabled?"enabled":"disabled",queued:0,eligible,audience,sender:senderAllowed(mailbox?.email)?String(mailbox.email).toLowerCase():""};
  });
  if(!diagnostic)return json({state:"disabled",queued:0});
  const {sender,...info}=diagnostic;
  const result={...info,validator:await validatorKey(actor)?"configured":"missing"};
  if(!sender)return json({...result,state:"not_ready",reason:"CRM_REJECTED_409"});
  try{const identity=await callMailbox(actor,{command:"whoami"});if(String(identity?.mailbox?.email||"").toLowerCase()!==sender)return json({...result,state:"not_ready",reason:"CRM_REJECTED_409"});}catch(e){return json({...result,state:"not_ready",reason:mailboxFailureCode(e)});}
  return json(result);
 }
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const cfg=await config(c),mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!cfg?.enabled||cfg.authorized_by!==actor.id||!senderAllowed(mailbox?.email))return null;
  const available=await candidates(c,null,manualApproval(cfg),nextArea(cfg),metroArea(cfg)),rows=available.filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email));
  return {rows:rows.slice(0,await remaining(c)),sender:String(mailbox.email).toLowerCase()};
 });
 if(!plan)return json({state:"not_ready",queued:0});
 try{const identity=await callMailbox(actor,{command:"whoami"});if(String(identity?.mailbox?.email||"").toLowerCase()!==plan.sender)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_409"});}catch(e){return json({state:"not_ready",queued:0,reason:mailboxFailureCode(e)});}
 const inserted=await asActor(actor,async c=>(await c.query("INSERT INTO public.crm_github_orders(order_id,requested_count) VALUES($1,$2) ON CONFLICT DO NOTHING",[v.orderId,v.count])).rowCount);
 if(!inserted)return json({state:"already_processed",queued:0});
 let queued=0,state="completed",reason="NONE";
 for(const row of plan.rows.slice(0,v.count)){
  try{if(!await sendOne(actor,row)){state="stopped";reason="QUEUE_UNCONFIRMED";break;}queued++;await asActor(actor,async c=>{await c.query("UPDATE public.crm_github_orders SET queued=$2 WHERE order_id=$1",[v.orderId,queued]);});}
  catch(e){state="stopped";reason=mailboxFailureCode(e);break;}
 }
 await asActor(actor,async c=>{await c.query("UPDATE public.crm_github_orders SET state=$2,queued=$3 WHERE order_id=$1",[v.orderId,state,queued]);});
 return json({state,queued,eligible:plan.rows.length,reason});
}
export async function POST(request:Request){try{
 const raw=await request.text();if(raw.length>16000)throw new ApiError("Solicitud demasiado larga.",413);
 if(request.headers.has("x-crm-github-signature"))return await githubCommand(request,raw);
 checkOrigin(request);const actor=await admin(request),v=JSON.parse(raw);
 if(v.action==="disable"){await asActor(actor,async c=>{await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");await c.query("UPDATE public.crm_caracas_campaign SET enabled=false WHERE id=true");});return json({enabled:false});}
 if(v.action==="send_batch"){
  const plan=await asActor(actor,async c=>{
   const cfg=await config(c),mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
   if(!cfg?.enabled||cfg.authorized_by!==actor.id)throw new ApiError("Autoriza primero los contactos de Caracas.",403);
   if(!senderAllowed(mailbox?.email))throw new ApiError("Configura el remitente comercial independiente.",409);
   const rows=(await candidates(c,null,manualApproval(cfg),nextArea(cfg),metroArea(cfg))).filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email));
   return {rows:rows.slice(0,Math.min(5,await remaining(c))),sender:String(mailbox.email).toLowerCase()};
  });
  if(!plan.rows.length)return json({queued:0,state:"completed",reason:"NONE"});
  const identity=await callMailbox(actor,{command:"whoami"});
  if(String(identity?.mailbox?.email||"").toLowerCase()!==plan.sender)throw new ApiError("El remitente no coincide con el buzón conectado.",409);
  let queued=0,state="completed",reason="NONE";
  for(const row of plan.rows){try{if(!await sendOne(actor,row)){state="stopped";reason="QUEUE_UNCONFIRMED";break;}queued++;}catch(e){state="stopped";reason=mailboxFailureCode(e);break;}}
  return json({queued,state,reason});
 }
 if(v.action!=="authorize"||v.permitted!==true||v.mailboxesValidated!==true||v.previousCampaignReconciled!==true)throw new ApiError("Confirma permiso, validación real de buzones y registro de la campaña anterior.");
 const approved=pairs(v.selected),address=fiscal(v.fiscalAddress);
 for(const p of approved)await checkMx(p.email);
 await asActor(actor,async c=>{
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  const available=await candidates(c);
  if(approved.some(p=>!available.some(a=>a.id===p.id&&a.email===p.email)))throw new ApiError("La selección cambió.",409);
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];if(!senderAllowed(mailbox?.email))throw new ApiError("Configura el remitente comercial independiente.");
  await c.query("INSERT INTO public.crm_caracas_campaign(id,authorized_by,fiscal_address,approved,enabled,approved_at) VALUES(true,$1::uuid,$2,$3::jsonb,true,now()) ON CONFLICT(id) DO UPDATE SET authorized_by=EXCLUDED.authorized_by,fiscal_address=EXCLUDED.fiscal_address,approved=EXCLUDED.approved,enabled=true,approved_at=now()",[actor.id,address,JSON.stringify(approved)]);
 });
 return json({enabled:true,approved:approved.length});
}catch(e){if(request.headers.has("x-crm-github-signature"))return json({state:"error",queued:0,reason:mailboxFailureCode(e)});return responseError(e);}}
