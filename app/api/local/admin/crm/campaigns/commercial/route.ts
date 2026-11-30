import {randomUUID,createHmac,timingSafeEqual} from "node:crypto";
import {resolveMx} from "node:dns/promises";
import {actorFromRequest,asActor,authPool,checkOrigin,responseError,ApiError,type Actor} from "@/lib/server/db";
import {callMailbox,mailboxFailureCode} from "@/lib/server/crm-mailbox";
import type {PoolClient} from "pg";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(data:unknown)=>Response.json(data,{headers:{"Cache-Control":"no-store"}});
const slugRe=/^[a-z0-9][a-z0-9-]{0,63}$/;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Pair={id:string;email:string};
type Candidate=Pair&{name:string;country_code:string;municipality:string;city:string;neighborhood:string;category:string;source_url:string};
type Draft={slug:string;selected:Pair[];subject:string;body:string};
const allowedSender=(email:unknown)=>{const d=String(email||"").trim().toLowerCase().split("@")[1];return !!d&&d!=="kreyvi.com"&&!d.endsWith(".kreyvi.com");};
async function admin(request:Request){
 const actor=await actorFromRequest(request);if(!actor)throw new ApiError("Inicia sesión.",401);
 await asActor(actor,async c=>{if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)throw new ApiError("Solo administración.",403);});
 return actor;
}
async function settings(c:PoolClient,actor:Actor){
 const cfg=(await c.query("SELECT enabled,authorized_by,fiscal_address,daily_limit FROM public.crm_github_channel WHERE id=true")).rows[0];
 const mailbox=(await c.query("SELECT email FROM public.crm_mailbox WHERE id=true")).rows[0];
 const count=Number((await c.query("SELECT count(*)::int AS n FROM public.crm_mail_attempts WHERE created_at>now()-interval '24 hours'")).rows[0].n);
 return {enabled:cfg?.enabled===true&&cfg.authorized_by===actor.id,address:String(cfg?.fiscal_address||""),sender:allowedSender(mailbox?.email)?String(mailbox.email).toLowerCase():null,remaining:cfg?.daily_limit===null?null:Math.max(0,Number(cfg?.daily_limit??30)-count)};
}
const base="SELECT p.id,p.name,p.country_code,p.municipality,p.city,p.neighborhood,p.category,lower(btrim(p.public_email)) AS email,p.public_email_source AS source_url FROM public.crm_prospects p WHERE p.closed_at IS NULL AND p.status IN ('qualified','pending_review') AND p.contact_review='source_found' AND p.public_email_checked_at IS NOT NULL AND p.public_email_source ~ '^https?://' AND lower(btrim(p.public_email)) ~ '^[^[:space:]@,;<>]+@[a-z0-9.-]+[.][a-z]{2,}$' AND NOT public.crm_email_blocked_for_first_contact(p.public_email) AND (nullif(btrim(p.email),'') IS NULL OR NOT public.crm_email_blocked_for_first_contact(p.email))";
async function search(c:PoolClient,p:URLSearchParams){
 const country=(p.get("country")||"").trim().toUpperCase(),municipality=(p.get("municipality")||"").trim(),city=(p.get("city")||"").trim(),neighborhood=(p.get("neighborhood")||"").trim(),category=(p.get("category")||"").trim(),after=p.get("after")||null;
 if(!/^[A-Z]{2}$/.test(country)||[municipality,city,neighborhood,category].some(s=>s.length>200)||after&&!uuid.test(after))throw new ApiError("Indica país y filtros válidos.");
 return (await c.query<Candidate>(base+" AND p.country_code=$1 AND ($2='' OR lower(btrim(p.municipality))=lower($2)) AND ($3='' OR lower(btrim(p.city))=lower($3)) AND ($4='' OR lower(btrim(p.neighborhood))=lower($4)) AND ($5='' OR lower(btrim(p.category))=lower($5)) AND ($6::uuid IS NULL OR p.id>$6::uuid) ORDER BY p.id LIMIT 250",[country,municipality,city,neighborhood,category,after])).rows;
}
async function current(c:PoolClient,selected:Pair[]){
 if(!selected.length)return [];
 const rows=(await c.query<Candidate>(base+" AND p.id=ANY($1::uuid[])",[selected.map(p=>p.id)])).rows;
 const byId=new Map(rows.map(r=>[r.id,r]));
 return selected.flatMap(p=>{const r=byId.get(p.id);return r&&r.email===p.email?[r]:[];});
}
async function draft(c:PoolClient,slug:string){return (await c.query<Draft>("SELECT slug,selected,subject,body FROM public.crm_commercial_drafts WHERE slug=$1",[slug])).rows[0];}
function validSlug(v:unknown){if(typeof v!=="string"||!slugRe.test(v))throw new ApiError("Identificador de campaña inválido.");return v;}
function pairs(value:unknown):Pair[]{
 if(!Array.isArray(value)||!value.length)throw new ApiError("Selecciona contactos.");
 const ids=new Set<string>(),emails=new Set<string>();
 return value.map(v=>{if(!v||typeof v.id!=="string"||!uuid.test(v.id)||typeof v.email!=="string"||v.email.length>254||ids.has(v.id)||emails.has(v.email))throw new ApiError("Selección inválida o duplicada.");ids.add(v.id);emails.add(v.email);return {id:v.id,email:v.email};});
}
async function mx(email:string){try{if(!(await resolveMx(email.split("@")[1])).some(r=>r.exchange&&r.exchange!=="."))throw Error("MX");}catch{throw new ApiError("Dominio sin MX válido o comprobación DNS no disponible.",409);}}
async function identity(actor:Actor,sender:string){const i=await callMailbox(actor,{command:"whoami"});if(String(i?.mailbox?.email||"").toLowerCase()!==sender)throw new ApiError("El remitente conectado cambió.",409);}
async function sendOne(actor:Actor,slug:string,pair:Pair){
 await mx(pair.email);
 const reserved=await asActor(actor,async c=>{
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  const cfg=await settings(c,actor),d=await draft(c,slug);
  if(!cfg.enabled||!cfg.sender||cfg.remaining===0||!d||!d.selected.some(p=>p.id===pair.id&&p.email===pair.email))throw new ApiError("Canal desactivado, límite alcanzado o selección modificada.",409);
  const row=(await current(c,[pair]))[0];if(!row)throw new ApiError("Contacto ya no elegible.",409);
  await c.query("INSERT INTO public.crm_mail_attempts(id,recipient) VALUES($1::uuid,$2)",[randomUUID(),row.email]);
  return {row,d,address:cfg.address};
 });
 const {row,d,address}=reserved;
 const render=(s:string)=>s.replaceAll("{{negocio}}",row.name);
 const result=await callMailbox(actor,{command:"send_email",args:{to:row.email,to_name:row.name,subject:render(d.subject).slice(0,240),text:render(d.body)+"\n\n"+address+"\nSi prefieres no recibir más correos, responde baja.",unsubscribe:true,track_opens:false,track_clicks:false}});
 if(result?.queued===true)await asActor(actor,async c=>{await c.query("SELECT public.crm_record_contacted_email($1)",[row.email]);});
 return result?.queued===true;
}
async function github(request:Request,raw:string){
 const time=request.headers.get("x-crm-github-time")||"",sig=request.headers.get("x-crm-github-signature")||"",secret=process.env.AUTH_PGPASSWORD;
 if(!secret||!/^\d{13}$/.test(time)||Math.abs(Date.now()-Number(time))>60000||!/^[a-f0-9]{64}$/.test(sig))return json({state:"unauthorized",queued:0});
 if(!timingSafeEqual(createHmac("sha256",secret).update("crm-github-commercial-v1:"+time+":"+raw).digest(),Buffer.from(sig,"hex")))return json({state:"unauthorized",queued:0});
 const v=JSON.parse(raw);
 if(!v||!["preview","send"].includes(v.command)||typeof v.orderId!=="string"||!/^[0-9]{1,20}$/.test(v.orderId)||Object.keys(v).length!==(v.command==="send"?4:3)||v.command==="send"&&(!Number.isInteger(v.count)||v.count<1||v.count>2147483647))return json({state:"invalid",queued:0});
 const slug=validSlug(v.slug);
 const user=(await authPool.query("SELECT id,email,raw_user_meta_data FROM auth.users WHERE id=public.crm_github_actor() AND email_confirmed_at IS NOT NULL")).rows[0];
 if(!user)return json({state:"disabled",queued:0,eligible:0});
 const actor:Actor={id:user.id,email:user.email,user_metadata:user.raw_user_meta_data||{}};
 const plan=await asActor(actor,async c=>{
  if(!(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed)return null;
  const cfg=await settings(c,actor),d=await draft(c,slug);
  if(!cfg.enabled||!cfg.sender||!d)return null;
  const rows=await current(c,d.selected);
  return {sender:cfg.sender,rows:cfg.remaining===null?rows:rows.slice(0,cfg.remaining)};
 });
 if(!plan)return json({state:"not_ready",queued:0,eligible:0});
 try{await identity(actor,plan.sender);}catch(e){return json({state:"not_ready",queued:0,reason:mailboxFailureCode(e)});}
 if(v.command==="preview")return json({state:"enabled",queued:0,eligible:plan.rows.length});
 const inserted=await asActor(actor,async c=>(await c.query("INSERT INTO public.crm_github_orders(order_id,requested_count) VALUES($1,$2) ON CONFLICT DO NOTHING",[v.orderId,v.count])).rowCount);
 if(!inserted)return json({state:"already_processed",queued:0});
 let queued=0,state="completed",reason="NONE";const deadline=Date.now()+45*60*1000;
 for(const row of plan.rows.slice(0,v.count)){
  if(Date.now()>=deadline){state="stopped";reason="DEADLINE";break;}
  try{if(!await sendOne(actor,slug,row)){state="stopped";reason="QUEUE_UNCONFIRMED";break;}queued++;await asActor(actor,async c=>{await c.query("UPDATE public.crm_github_orders SET queued=$2 WHERE order_id=$1",[v.orderId,queued]);});}
  catch(e){state="stopped";reason=mailboxFailureCode(e);break;}
 }
 await asActor(actor,async c=>{await c.query("UPDATE public.crm_github_orders SET state=$2,queued=$3 WHERE order_id=$1",[v.orderId,state,queued]);});
 return json({state,queued,eligible:plan.rows.length,reason});
}
export async function GET(request:Request){try{
 const actor=await admin(request),p=new URL(request.url).searchParams;
 return json(await asActor(actor,async c=>{
  const cfg=await settings(c,actor);if(!cfg.enabled)throw new ApiError("Autoriza el canal global existente desde el CRM.",403);
  const drafts=(await c.query("SELECT slug,subject,jsonb_array_length(selected) AS count FROM public.crm_commercial_drafts ORDER BY updated_at DESC")).rows;
  const d=p.has("slug")?await draft(c,validSlug(p.get("slug"))):null;
  const pending=d?{...d,selected:(await current(c,d.selected)).map(r=>({id:r.id,email:r.email}))}:null;
  return {enabled:cfg.enabled,sender:cfg.sender,remaining:cfg.remaining,drafts,draft:pending,candidates:p.has("country")?await search(c,p):[]};
 }));
}catch(e){return responseError(e);}}
export async function POST(request:Request){try{
 const raw=await request.text();if(raw.length>2000000)throw new ApiError("Solicitud demasiado grande.",413);
 if(request.headers.has("x-crm-github-signature"))return await github(request,raw);
 checkOrigin(request);const actor=await admin(request),v=JSON.parse(raw),slug=validSlug(v.slug);
 if(v.action==="save"){
  const selected=pairs(v.selected);
  if(v.mailboxesValidated!==true||v.permitted!==true||typeof v.subject!=="string"||!v.subject.trim()||v.subject.length>240||typeof v.body!=="string"||!v.body.trim()||v.body.length>15000)throw new ApiError("Indica mensaje y confirma que los buzones están validados y la comunicación es lícita.");
  await asActor(actor,async c=>{
   await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
   if(!(await settings(c,actor)).enabled)throw new ApiError("Canal global desactivado.",403);
   if((await current(c,selected)).length!==selected.length)throw new ApiError("La selección cambió.",409);
   await c.query("INSERT INTO public.crm_commercial_drafts(slug,owner_id,selected,subject,body) VALUES($1,$2::uuid,$3::jsonb,$4,$5) ON CONFLICT(slug) DO UPDATE SET selected=EXCLUDED.selected,subject=EXCLUDED.subject,body=EXCLUDED.body,updated_at=now() WHERE crm_commercial_drafts.owner_id=EXCLUDED.owner_id",[slug,actor.id,JSON.stringify(selected),v.subject.trim(),v.body.trim()]);
  });
  return json({saved:true});
 }
 if(v.action==="delete"){await asActor(actor,async c=>{if(!(await settings(c,actor)).enabled)throw new ApiError("Canal global desactivado.",403);await c.query("DELETE FROM public.crm_commercial_drafts WHERE slug=$1",[slug]);});return json({deleted:true});}
 if(v.action==="send_one"){
  const pair=pairs([v.recipient])[0],cfg=await asActor(actor,c=>settings(c,actor));
  if(!cfg.enabled||!cfg.sender)throw new ApiError("Canal global no disponible.",403);
  await identity(actor,cfg.sender);return json({queued:await sendOne(actor,slug,pair)});
 }
 throw new ApiError("Acción inválida.");
}catch(e){if(request.headers.has("x-crm-github-signature"))return json({state:"error",queued:0,reason:mailboxFailureCode(e)});return responseError(e);}}
