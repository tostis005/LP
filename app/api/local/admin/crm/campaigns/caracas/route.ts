import {randomUUID,createHmac,timingSafeEqual} from "node:crypto";
import {resolveMx} from "node:dns/promises";
import {actorFromRequest,asActor,authPool,checkOrigin,responseError,ApiError,type Actor} from "@/lib/server/db";
import {callMailbox,mailboxFailureCode} from "@/lib/server/crm-mailbox";
import {caracasSubject,caracasText} from "@/lib/server/crm-caracas-template";
import type {PoolClient} from "pg";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(data:unknown)=>Response.json(data,{headers:{"Cache-Control":"no-store"}});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Pair={id:string;email:string};
type Candidate=Pair&{name:string;category:string;source_url:string;instagram:string};
const senderAllowed=(email:unknown)=>{const d=String(email||"").toLowerCase().split("@")[1];return !!d&&d!=="kreyvi.com"&&!d.endsWith(".kreyvi.com");};
async function admin(request:Request){
 const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 await asActor(actor,async c=>{if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo administración.",403);});
 return actor;
}
// Exact barrio, explicit source review, active status, no prior contact.
async function candidates(c:PoolClient,id:string|null=null):Promise<Candidate[]>{
 const q="SELECT p.id,p.name,lower(btrim(p.public_email)) AS email,p.category,p.public_email_source AS source_url,p.instagram FROM public.crm_prospects p WHERE p.country_code='VE' AND lower(regexp_replace(btrim(p.municipality),'[[:space:]]+',' ','g')) IN ('chacao','municipio chacao') AND lower(regexp_replace(btrim(p.neighborhood),'[[:space:]]+',' ','g')) IN ('los palos grandes','urbanización los palos grandes','urbanizacion los palos grandes','urb. los palos grandes') AND lower(btrim(p.category)) IN ('restaurantes y cafeterías','restaurantes y cafeterias','heladerías','heladerias','restaurante','restaurantes','cafetería','cafeteria','cafeterías','cafeterias','heladería','heladeria') AND p.closed_at IS NULL AND p.status IN ('qualified','pending_review') AND p.contact_review='source_found' AND p.public_email_checked_at IS NOT NULL AND p.public_email_source ~ '^https?://' AND p.public_email IS NOT NULL AND lower(btrim(p.public_email)) ~ '^[^[:space:]@,;<>]+@[a-z0-9.-]+[.][a-z]{2,}$' AND NOT public.crm_email_blocked_for_first_contact(p.public_email) AND (nullif(btrim(p.email),'') IS NULL OR NOT public.crm_email_blocked_for_first_contact(p.email)) AND ($1::uuid IS NULL OR p.id=$1::uuid) ORDER BY lower(p.name),p.id LIMIT 200";
 return (await c.query<Candidate>(q,[id])).rows;
}
async function audienceDiagnostics(c:PoolClient){
 const sql="WITH geo AS (SELECT p.* FROM public.crm_prospects p WHERE p.country_code='VE' AND lower(regexp_replace(btrim(p.municipality),'[[:space:]]+',' ','g')) IN ('chacao','municipio chacao') AND lower(regexp_replace(btrim(p.neighborhood),'[[:space:]]+',' ','g')) IN ('los palos grandes','urbanización los palos grandes','urbanizacion los palos grandes','urb. los palos grandes')), sector AS (SELECT * FROM geo WHERE lower(btrim(category)) IN ('restaurantes y cafeterías','restaurantes y cafeterias','heladerías','heladerias','restaurante','restaurantes','cafetería','cafeteria','cafeterías','cafeterias','heladería','heladeria')), active AS (SELECT * FROM sector WHERE closed_at IS NULL AND status IN ('qualified','pending_review')), address AS (SELECT * FROM active WHERE nullif(btrim(public_email),'') IS NOT NULL OR nullif(btrim(email),'') IS NOT NULL), reviewed AS (SELECT * FROM address WHERE contact_review='source_found' AND public_email_checked_at IS NOT NULL AND public_email_source ~ '^https?://' AND public_email IS NOT NULL AND lower(btrim(public_email)) ~ '^[^[:space:]@,;<>]+@[a-z0-9.-]+[.][a-z]{2,}{return (await c.query("SELECT authorized_by,fiscal_address,approved,enabled AND approved_at>now()-interval '48 hours' AS enabled FROM public.crm_caracas_campaign WHERE id=true")).rows[0];}
async function remaining(c:PoolClient){
 const n=Number((await c.query("SELECT count(*)::int AS n FROM public.crm_mail_attempts WHERE created_at>now()-interval '24 hours'")).rows[0].n);
 const limit=(await c.query("SELECT daily_limit FROM public.crm_github_channel WHERE id=true")).rows[0]?.daily_limit;
 return Math.max(0,Math.min(30,Number(limit??30))-n);
}
function fiscal(value:unknown){const s=typeof value==="string"?value.trim():"";if(s.length<10||s.length>500||/[{}]/.test(s)||/https?:\/\//i.test(s))throw new ApiError("Introduce la dirección fiscal real.");return s;}
function pairs(value:unknown):Pair[]{
 if(!Array.isArray(value)||!value.length||value.length>19)throw new ApiError("Selecciona entre 1 y 19 correos validados.");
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
  return {candidates:await candidates(c),remaining:await remaining(c),sender:senderAllowed(mailbox?.email)?mailbox.email:null,enabled:cfg?.enabled===true&&cfg.authorized_by===actor.id,approved:cfg?.authorized_by===actor.id?cfg.approved:[],fiscalAddress:cfg?.authorized_by===actor.id?cfg.fiscal_address:shared?.fiscal_address??""};
 }));
}catch(e){return responseError(e);}}
async function sendOne(actor:Actor,pair:Pair){
 await checkMx(pair.email);
 const reserved=await asActor(actor,async c=>{
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  const cfg=await config(c);
  if(!cfg?.enabled||cfg.authorized_by!==actor.id||!cfg.approved.some((p:Pair)=>p.id===pair.id&&p.email===pair.email))throw new ApiError("Autorización vencida o destinatario no autorizado.",403);
  const row=(await candidates(c,pair.id))[0];if(!row||row.email!==pair.email)throw new ApiError("Contacto ya no elegible.",409);
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!senderAllowed(mailbox?.email)||!(await remaining(c)))throw new ApiError("Remitente no permitido o límite diario.",429);
  const attempt=randomUUID();
  await c.query("INSERT INTO public.crm_mail_attempts(id,recipient) VALUES($1::uuid,$2)",[attempt,row.email]);
  return {row,address:fiscal(cfg.fiscal_address)};
 });
 const data=await callMailbox(actor,{command:"send_email",args:{to:reserved.row.email,to_name:reserved.row.name,subject:caracasSubject(reserved.row.name),text:caracasText(reserved.row.name,reserved.address),unsubscribe:true,track_opens:false,track_clicks:false}});
 if(data?.queued===true)await asActor(actor,async c=>{await c.query("SELECT public.crm_record_contacted_email($1)",[reserved.row.email]);});
 return data?.queued===true;
}
// Remote authorization uses the existing owner-approved commercial channel and
// validates real mailboxes without exposing recipients or secrets to GitHub.
async function verifyMailboxes(rows:Candidate[]):Promise<Set<string>>{
 const key=process.env.SENDCOREX_VALIDATION_API_KEY;
 if(!key)throw new ApiError("Falta la clave del verificador de buzones.",503);
 const response=await fetch("https://g.sendcorex.com/v1/tool/validate",{method:"POST",headers:{"Authorization":key,"Content-Type":"application/json"},body:JSON.stringify({commands:[{command:"validate_emails",args:{emails:rows.map(p=>p.email)}}]}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(120000)});
 const data=await response.json().catch(()=>null),r=data?.results?.[0];
 if(!response.ok||r?.type!=="SUCCESS"||!Array.isArray(r.data?.results))throw new ApiError("Verificación de buzones no disponible.",503);
 const results=r.data.results as {email:string;valid:boolean;checks?:{check:string;status:string}[]}[];
 if(results.length!==rows.length||new Set(results.map(x=>x.email)).size!==rows.length||rows.some(p=>!results.some(x=>x.email===p.email)))throw new ApiError("Respuesta incompleta del verificador.",503);
 return new Set(results.filter(x=>x.valid===true&&["Email Deliverability","Catch-all Mail Exchanger Check"].every(name=>x.checks?.some(c=>c.check===name&&c.status==="Passed"))).map(x=>x.email));
}
async function authorizeRemote(actor:Actor,count:number,orderId:string){
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const shared=(await c.query("SELECT fiscal_address,enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!shared?.enabled||shared.authorized_by!==actor.id||!senderAllowed(mailbox?.email))return null;
  const cfg=await config(c);
  if(cfg?.enabled&&cfg.authorized_by===actor.id)return {already:true,rows:[],address:"",sender:"",eligible:(await candidates(c)).filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email)).length};
  const rows=await candidates(c);
  return {already:false,rows,address:fiscal(shared.fiscal_address),sender:String(mailbox.email).toLowerCase(),eligible:rows.length};
 });
 if(!plan)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_403"});
 if(plan.already)return json({state:"enabled",queued:0,eligible:plan.eligible});
 // Never silently choose a different subset or a larger audience than requested.
 if(plan.rows.length!==count||new Set(plan.rows.map(p=>p.email)).size!==count)return json({state:"not_ready",queued:0,eligible:plan.eligible,reason:"AUDIENCE_MISMATCH",audience:await asActor(actor,audienceDiagnostics),validator:process.env.SENDCOREX_VALIDATION_API_KEY?"configured":"missing"});
 if(!process.env.SENDCOREX_VALIDATION_API_KEY)return json({state:"not_ready",queued:0,eligible:plan.eligible,reason:"VALIDATOR_UNCONFIGURED"});
 try{const identity=await callMailbox(actor,{command:"whoami"});if(String(identity?.mailbox?.email||"").toLowerCase()!==plan.sender)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_409"});}catch(e){return json({state:"not_ready",queued:0,reason:mailboxFailureCode(e)});}
 const inserted=await asActor(actor,async c=>(await c.query("INSERT INTO public.crm_github_orders(order_id,requested_count) VALUES($1,$2) ON CONFLICT DO NOTHING",[orderId,count])).rowCount);
 if(!inserted)return json({state:"already_processed",queued:0});
 let approved:Pair[]=[];
 try{
  const valid=await verifyMailboxes(plan.rows);
  approved=plan.rows.filter(p=>valid.has(p.email)).map(({id,email})=>({id,email}));
  // DNS check supplements rather than replaces the mailbox-level verification.
  for(const p of approved)await checkMx(p.email);
  if(!approved.length)throw new ApiError("Ningún buzón validado.",409);
  await asActor(actor,async c=>{
   await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
   const shared=(await c.query("SELECT fiscal_address,enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
   const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0],cfg=await config(c);
   if(!shared?.enabled||shared.authorized_by!==actor.id||shared.fiscal_address!==plan.address||String(mailbox?.email||"").toLowerCase()!==plan.sender||cfg?.enabled)throw new ApiError("Configuración modificada.",409);
   const available=await candidates(c);
   if(available.length!==plan.rows.length||plan.rows.some(p=>!available.some(a=>a.id===p.id&&a.email===p.email)))throw new ApiError("La selección cambió.",409);
   await c.query("INSERT INTO public.crm_caracas_campaign(id,authorized_by,fiscal_address,approved,enabled,approved_at) VALUES(true,$1::uuid,$2,$3::jsonb,true,now()) ON CONFLICT(id) DO UPDATE SET authorized_by=EXCLUDED.authorized_by,fiscal_address=EXCLUDED.fiscal_address,approved=EXCLUDED.approved,enabled=true,approved_at=now()",[actor.id,plan.address,JSON.stringify(approved)]);
   await c.query("UPDATE public.crm_github_orders SET state='completed' WHERE order_id=$1",[orderId]);
  });
  return json({state:"enabled",queued:0,eligible:approved.length,reason:approved.length===count?"NONE":"VALIDATION_PARTIAL"});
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
 if(!v||!["preview","send","authorize"].includes(v.command)||typeof v.orderId!=="string"||!/^[0-9]{1,20}$/.test(v.orderId)||Object.keys(v).length!==(v.command==="preview"?2:3)||v.command==="send"&&(!Number.isInteger(v.count)||v.count<1||v.count>5)||v.command==="authorize"&&(!Number.isInteger(v.count)||v.count<1||v.count>19))return json({state:"invalid",queued:0});
 const user=(await authPool.query("SELECT id,email,raw_user_meta_data FROM auth.users WHERE id=CASE WHEN $1::text='authorize' THEN public.crm_github_actor() WHEN $1::text='preview' THEN COALESCE(public.crm_caracas_campaign_actor(),public.crm_github_actor()) ELSE public.crm_caracas_campaign_actor() END AND email_confirmed_at IS NOT NULL",[v.command])).rows[0];
 if(!user)return json({state:"disabled",queued:0,eligible:0});
 const actor:Actor={id:user.id,email:user.email,user_metadata:user.raw_user_meta_data||{}};
 if(v.command==="authorize")return authorizeRemote(actor,v.count,v.orderId);
 if(v.command==="preview")return asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return json({state:"unauthorized",queued:0});
  const shared=(await c.query("SELECT enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0],cfg=await config(c);
  const enabled=cfg?.enabled===true&&cfg.authorized_by===actor.id;
  if(!enabled&&(!shared?.enabled||shared.authorized_by!==actor.id))return json({state:"disabled",queued:0});
  const audience=await audienceDiagnostics(c),validator=process.env.SENDCOREX_VALIDATION_API_KEY?"configured":"missing";
  const rows=await candidates(c),eligible=enabled?Math.min((await remaining(c)),rows.filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email)).length):audience[6];
  return json({state:enabled?"enabled":"disabled",queued:0,eligible,audience,validator});
 });
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const cfg=await config(c),mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!cfg?.enabled||cfg.authorized_by!==actor.id||!senderAllowed(mailbox?.email))return null;
  const available=await candidates(c),rows=available.filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email));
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
   const rows=(await candidates(c)).filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email));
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
) SELECT (SELECT count(*)::int FROM geo) AS geo,(SELECT count(*)::int FROM sector) AS sector,(SELECT count(*)::int FROM active) AS active,(SELECT count(*)::int FROM address) AS address,(SELECT count(*)::int FROM reviewed) AS reviewed";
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
 if(!Array.isArray(value)||!value.length||value.length>19)throw new ApiError("Selecciona entre 1 y 19 correos validados.");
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
  return {candidates:await candidates(c),remaining:await remaining(c),sender:senderAllowed(mailbox?.email)?mailbox.email:null,enabled:cfg?.enabled===true&&cfg.authorized_by===actor.id,approved:cfg?.authorized_by===actor.id?cfg.approved:[],fiscalAddress:cfg?.authorized_by===actor.id?cfg.fiscal_address:shared?.fiscal_address??""};
 }));
}catch(e){return responseError(e);}}
async function sendOne(actor:Actor,pair:Pair){
 await checkMx(pair.email);
 const reserved=await asActor(actor,async c=>{
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  const cfg=await config(c);
  if(!cfg?.enabled||cfg.authorized_by!==actor.id||!cfg.approved.some((p:Pair)=>p.id===pair.id&&p.email===pair.email))throw new ApiError("Autorización vencida o destinatario no autorizado.",403);
  const row=(await candidates(c,pair.id))[0];if(!row||row.email!==pair.email)throw new ApiError("Contacto ya no elegible.",409);
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!senderAllowed(mailbox?.email)||!(await remaining(c)))throw new ApiError("Remitente no permitido o límite diario.",429);
  const attempt=randomUUID();
  await c.query("INSERT INTO public.crm_mail_attempts(id,recipient) VALUES($1::uuid,$2)",[attempt,row.email]);
  return {row,address:fiscal(cfg.fiscal_address)};
 });
 const data=await callMailbox(actor,{command:"send_email",args:{to:reserved.row.email,to_name:reserved.row.name,subject:caracasSubject(reserved.row.name),text:caracasText(reserved.row.name,reserved.address),unsubscribe:true,track_opens:false,track_clicks:false}});
 if(data?.queued===true)await asActor(actor,async c=>{await c.query("SELECT public.crm_record_contacted_email($1)",[reserved.row.email]);});
 return data?.queued===true;
}
// Remote authorization uses the existing owner-approved commercial channel and
// validates real mailboxes without exposing recipients or secrets to GitHub.
async function verifyMailboxes(rows:Candidate[]):Promise<Set<string>>{
 const key=process.env.SENDCOREX_VALIDATION_API_KEY;
 if(!key)throw new ApiError("Falta la clave del verificador de buzones.",503);
 const response=await fetch("https://g.sendcorex.com/v1/tool/validate",{method:"POST",headers:{"Authorization":key,"Content-Type":"application/json"},body:JSON.stringify({commands:[{command:"validate_emails",args:{emails:rows.map(p=>p.email)}}]}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(120000)});
 const data=await response.json().catch(()=>null),r=data?.results?.[0];
 if(!response.ok||r?.type!=="SUCCESS"||!Array.isArray(r.data?.results))throw new ApiError("Verificación de buzones no disponible.",503);
 const results=r.data.results as {email:string;valid:boolean;checks?:{check:string;status:string}[]}[];
 if(results.length!==rows.length||new Set(results.map(x=>x.email)).size!==rows.length||rows.some(p=>!results.some(x=>x.email===p.email)))throw new ApiError("Respuesta incompleta del verificador.",503);
 return new Set(results.filter(x=>x.valid===true&&["Email Deliverability","Catch-all Mail Exchanger Check"].every(name=>x.checks?.some(c=>c.check===name&&c.status==="Passed"))).map(x=>x.email));
}
async function authorizeRemote(actor:Actor,count:number,orderId:string){
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const shared=(await c.query("SELECT fiscal_address,enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
  const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!shared?.enabled||shared.authorized_by!==actor.id||!senderAllowed(mailbox?.email))return null;
  const cfg=await config(c);
  if(cfg?.enabled&&cfg.authorized_by===actor.id)return {already:true,rows:[],address:"",sender:"",eligible:(await candidates(c)).filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email)).length};
  const rows=await candidates(c);
  return {already:false,rows,address:fiscal(shared.fiscal_address),sender:String(mailbox.email).toLowerCase(),eligible:rows.length};
 });
 if(!plan)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_403"});
 if(plan.already)return json({state:"enabled",queued:0,eligible:plan.eligible});
 // Never silently choose a different subset or a larger audience than requested.
 if(plan.rows.length!==count||new Set(plan.rows.map(p=>p.email)).size!==count)return json({state:"not_ready",queued:0,eligible:plan.eligible,reason:"AUDIENCE_MISMATCH"});
 if(!process.env.SENDCOREX_VALIDATION_API_KEY)return json({state:"not_ready",queued:0,eligible:plan.eligible,reason:"VALIDATOR_UNCONFIGURED"});
 try{const identity=await callMailbox(actor,{command:"whoami"});if(String(identity?.mailbox?.email||"").toLowerCase()!==plan.sender)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_409"});}catch(e){return json({state:"not_ready",queued:0,reason:mailboxFailureCode(e)});}
 const inserted=await asActor(actor,async c=>(await c.query("INSERT INTO public.crm_github_orders(order_id,requested_count) VALUES($1,$2) ON CONFLICT DO NOTHING",[orderId,count])).rowCount);
 if(!inserted)return json({state:"already_processed",queued:0});
 let approved:Pair[]=[];
 try{
  const valid=await verifyMailboxes(plan.rows);
  approved=plan.rows.filter(p=>valid.has(p.email)).map(({id,email})=>({id,email}));
  // DNS check supplements rather than replaces the mailbox-level verification.
  for(const p of approved)await checkMx(p.email);
  if(!approved.length)throw new ApiError("Ningún buzón validado.",409);
  await asActor(actor,async c=>{
   await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
   const shared=(await c.query("SELECT fiscal_address,enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
   const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0],cfg=await config(c);
   if(!shared?.enabled||shared.authorized_by!==actor.id||shared.fiscal_address!==plan.address||String(mailbox?.email||"").toLowerCase()!==plan.sender||cfg?.enabled)throw new ApiError("Configuración modificada.",409);
   const available=await candidates(c);
   if(available.length!==plan.rows.length||plan.rows.some(p=>!available.some(a=>a.id===p.id&&a.email===p.email)))throw new ApiError("La selección cambió.",409);
   await c.query("INSERT INTO public.crm_caracas_campaign(id,authorized_by,fiscal_address,approved,enabled,approved_at) VALUES(true,$1::uuid,$2,$3::jsonb,true,now()) ON CONFLICT(id) DO UPDATE SET authorized_by=EXCLUDED.authorized_by,fiscal_address=EXCLUDED.fiscal_address,approved=EXCLUDED.approved,enabled=true,approved_at=now()",[actor.id,plan.address,JSON.stringify(approved)]);
   await c.query("UPDATE public.crm_github_orders SET state='completed' WHERE order_id=$1",[orderId]);
  });
  return json({state:"enabled",queued:0,eligible:approved.length,reason:approved.length===count?"NONE":"VALIDATION_PARTIAL"});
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
 if(!v||!["preview","send","authorize"].includes(v.command)||typeof v.orderId!=="string"||!/^[0-9]{1,20}$/.test(v.orderId)||Object.keys(v).length!==(v.command==="preview"?2:3)||v.command==="send"&&(!Number.isInteger(v.count)||v.count<1||v.count>5)||v.command==="authorize"&&(!Number.isInteger(v.count)||v.count<1||v.count>19))return json({state:"invalid",queued:0});
 const user=(await authPool.query("SELECT id,email,raw_user_meta_data FROM auth.users WHERE id=CASE WHEN $1::text='authorize' THEN public.crm_github_actor() ELSE public.crm_caracas_campaign_actor() END AND email_confirmed_at IS NOT NULL",[v.command])).rows[0];
 if(!user)return json({state:"disabled",queued:0,eligible:0});
 const actor:Actor={id:user.id,email:user.email,user_metadata:user.raw_user_meta_data||{}};
 if(v.command==="authorize")return authorizeRemote(actor,v.count,v.orderId);
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const cfg=await config(c),mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
  if(!cfg?.enabled||cfg.authorized_by!==actor.id||!senderAllowed(mailbox?.email))return null;
  const available=await candidates(c),rows=available.filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email));
  return {rows:rows.slice(0,await remaining(c)),sender:String(mailbox.email).toLowerCase()};
 });
 if(!plan)return json({state:"not_ready",queued:0});
 try{const identity=await callMailbox(actor,{command:"whoami"});if(String(identity?.mailbox?.email||"").toLowerCase()!==plan.sender)return json({state:"not_ready",queued:0,reason:"CRM_REJECTED_409"});}catch(e){return json({state:"not_ready",queued:0,reason:mailboxFailureCode(e)});}
 if(v.command==="preview")return json({state:"enabled",queued:0,eligible:plan.rows.length});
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
   const rows=(await candidates(c)).filter(p=>cfg.approved.some((a:Pair)=>a.id===p.id&&a.email===p.email));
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
