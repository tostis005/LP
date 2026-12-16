import {createHash} from "node:crypto";
import type {PoolClient} from "pg";
import {rows} from "./denue";
import {ApiError} from "./db";

const emailPattern=/^[^\s@,;<>?#&]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const normalize=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
function url(value:string){
 if(!value)return "";
 try{const u=new URL(value);if(!["http:","https:"].includes(u.protocol)||u.username||u.password||value.length>2048)throw Error();return u.href;}
 catch{throw new ApiError("URL inválida en el CSV.");}
}
function handle(value:string){return value.trim().toLowerCase().replace(/^https?:\/\/(?:www\.)?instagram\.com\//,"").replace(/^@/,"").split(/[/?#]/)[0];}
export function parseCampaignCsv(text:string){
 const table:string[][]=[];rows(text.replace(/^\uFEFF/,""),r=>table.push(r));
 const [header,...data]=table;
 if(!header||!data.length||data.length>5000)throw new ApiError("El CSV debe contener entre 1 y 5000 contactos.");
 const keys=header.map(normalize);
 if(!keys.includes("empresa")||!keys.includes("correo")||!keys.includes("lote importacion"))throw new ApiError("Faltan las columnas Empresa, Correo o Lote_importacion.");
 if(new Set(keys).size!==keys.length)throw new ApiError("El CSV contiene columnas repetidas.");
 const entries=data.map((cells,i)=>{
  if(cells.length!==keys.length)throw new ApiError("Número de columnas incorrecto en fila "+(i+2)+".");
  const get=(k:string)=>(cells[keys.indexOf(k)]||"").trim();
  const name=get("empresa"),email=get("correo").toLowerCase(),batch=get("lote importacion"),source=url(get("fuente correo")),instagram=url(get("instagram")),website=url(get("enlace comercial"));
  const ig=handle(instagram||get("usuario")),external=get("id externo"),category=get("sector")||"Otros negocios",city=get("zona"),phone=get("telefono"),address=get("direccion");
  if(!name||name.length>240||!batch||batch.length>120||category.length>240||city.length>120||phone.length>80||address.length>500||email.length>254||email&&(!emailPattern.test(email)||!source)||ig&&!/^[a-z0-9._]{1,30}$/.test(ig)||external&&(!ig||external.toLowerCase()!=="ig:"+ig)||!ig&&!email)throw new ApiError("Datos inválidos o falta identidad/fuente en fila "+(i+2)+".");
  const id=ig?"ig:"+ig:"csv:"+createHash("sha256").update(email).digest("hex");
  const notes=[get("propuesta"),get("prioridad")&&"Prioridad: "+get("prioridad"),get("origen")&&"Origen: "+get("origen"),get("permiso mailing")&&"Permiso mailing: "+get("permiso mailing"),get("estado correo")&&"Estado correo: "+get("estado correo")].filter(Boolean).join("\n").slice(0,2000);
  return {row:i+2,name,email,batch,source,instagram:ig?"https://www.instagram.com/"+ig+"/":"",website,ig,id,category,city,phone,address,notes};
 });
 if(entries.some(v=>v.batch!==entries[0].batch))throw new ApiError("Usa un único Lote_importacion por archivo.");
 return entries;
}
type Entry=ReturnType<typeof parseCampaignCsv>[number];
type Existing={id:string;name:string;source:string;source_id:string;instagram:string|null;email:string|null;public_email:string|null;status:string;closed_at:unknown};
type Decision={row:number;name:string;city:string;email:string;source:string;address:string;action:"create"|"update"|"skip";id:string;reason:string};
export function decideCampaign(entries:Entry[],existing:Existing[],excluded:Set<string>):Decision[]{
 const seenIds=new Set<string>(),seenEmails=new Set<string>();
 return entries.map(v=>{
  const base={row:v.row,name:v.name,city:v.city,email:v.email,source:v.source,address:v.address};
  const skip=(reason:string):Decision=>({...base,action:"skip",id:"",reason});
  if(seenIds.has(v.id)||v.email&&seenEmails.has(v.email))return skip("Identidad o correo repetido en el archivo");
  seenIds.add(v.id);if(v.email)seenEmails.add(v.email);
  const identity=existing.filter(p=>p.source==="WEB"&&p.source_id===v.id||!!v.ig&&handle(p.instagram||"")===v.ig);
  const owners=v.email?existing.filter(p=>[p.email,p.public_email].some(e=>e?.trim().toLowerCase()===v.email)):[];
  if(identity.length>1||owners.length>1||identity.length&&owners.some(p=>p.id!==identity[0].id))return skip("Coincidencia ambigua: revisar ficha");
  const p=identity[0]||owners[0];
  if(p){
   if(!identity.length&&(normalize(p.name)!==normalize(v.name)||!!v.ig&&!!p.instagram&&handle(p.instagram)!==v.ig))return skip("Correo asociado a otra identidad");
   if(p.closed_at||["do_not_contact","discarded","converted"].includes(p.status))return skip("Ficha protegida por su estado");
   const saved=(p.public_email||p.email||"").trim().toLowerCase();
   if(saved&&v.email&&saved!==v.email)return skip("La ficha tiene otro correo; revisar antes de asociar");
   return {...base,action:"update",id:p.id,email:saved||(excluded.has(v.email)?"":v.email),reason:saved?"Asociar ficha existente al lote; conservar sus datos":v.email&&excluded.has(v.email)?"Asociar ficha sin añadir correo excluido":"Asociar ficha existente al lote"};
  }
  if(v.email&&excluded.has(v.email))return skip("Correo excluido");
  return {...base,action:"create",id:v.id,reason:v.email?"Nueva ficha con correo publicado":"Nueva ficha sin correo; no se enviará"};
 });
}

export async function campaignCsv(c:PoolClient,text:string,mode:"preview"|"apply",selected:unknown,expectedPlan:unknown,libraryFilename?:string){
 const entries=parseCampaignCsv(text),apply=mode==="apply";
 if(apply)for(const lock of ["kreyvi-crm-web-business","kreyvi-crm-osm-import","kreyvi-denue-import","crm-sendcorex-send"])await c.query("SELECT pg_advisory_xact_lock(hashtext($1))",[lock]);
 if(apply&&libraryFilename&&(await c.query("SELECT 1 FROM public.crm_import_runs WHERE filename=$1 AND report->>'sha256'=$2",[libraryFilename,createHash("sha256").update(text).digest("hex")])).rowCount)throw new ApiError("Esta versión ya se ha importado.",409);
 const ids=entries.map(v=>v.id),handles=entries.map(v=>v.ig).filter(Boolean),emails=entries.map(v=>v.email).filter(Boolean);
 const existing=(await c.query<Existing>(String.raw`SELECT id,name,source,source_id,instagram,email,public_email,status,closed_at FROM public.crm_prospects
 WHERE (source='WEB' AND source_id=ANY($1::text[])) OR lower(trim(email))=ANY($2::text[]) OR lower(trim(public_email))=ANY($2::text[])
 OR regexp_replace(regexp_replace(lower(trim(coalesce(instagram,''))), '^(https?://(www[.])?instagram[.]com/|@)', ''), '[/?#].*$', '')=ANY($3::text[])`+(apply?" FOR UPDATE":""),[ids,emails,handles])).rows;
 const excluded=new Set<string>((await c.query("SELECT email FROM public.crm_email_exclusions WHERE email=ANY($1::text[])",[emails])).rows.map(p=>p.email));
 const decisions=decideCampaign(entries,existing,excluded);
 const plan=createHash("sha256").update(JSON.stringify([entries,decisions])).digest("hex");
 const batch=entries[0].batch;
 if(!apply)return {decisions,plan,batch};
 if(expectedPlan!==plan)throw new ApiError("El CRM cambió. Vuelve a analizar el CSV.",409);
 if(selected==="all"&&libraryFilename)selected=decisions.filter(d=>d.action!=="skip").map(({row,action,id})=>({row,action,id}));
 if(!Array.isArray(selected)||!selected.length||selected.length>entries.length)throw new ApiError("Selecciona los contactos a importar.");
 const chosen=new Set<number>();
 for(const s of selected){
  const d=decisions.find(x=>x.row===s?.row);
  if(!d||d.action==="skip"||s.action!==d.action||s.id!==d.id||chosen.has(d.row))throw new ApiError("Selección inválida.");
  chosen.add(d.row);
 }
 const members:string[]=[];let created=0,updated=0;
 for(const d of decisions){
  if(!chosen.has(d.row))continue;
  const v=entries[d.row-2];
  if(d.action==="update"){
   if(v.email&&!excluded.has(v.email)){
    await c.query("UPDATE public.crm_prospects SET public_email=$2,public_email_source=$3,public_email_checked_at=now(),contact_review='source_found',contact_review_url=$3,contact_reviewed_at=now(),updated_at=now() WHERE id=$1::uuid AND NULLIF(trim(email),'') IS NULL AND NULLIF(trim(public_email),'') IS NULL",[d.id,v.email,v.source]);
   }
   members.push(d.id);updated++;
  }else{
   const r=await c.query(String.raw`INSERT INTO public.crm_prospects
   (source,source_id,origin,name,country_code,state_code,state,municipality_code,municipality,locality_code,city,activity_code,activity,category,email,public_email,public_email_source,public_email_checked_at,contact_review,contact_review_url,contact_reviewed_at,website,instagram,phone,address,notes)
   VALUES ('WEB',$1,$2,$3,'ZZ','','','','','',$4,'',$5,$5,NULL,$6,$7,CASE WHEN $6::text IS NULL THEN NULL ELSE now() END,CASE WHEN $6::text IS NULL THEN 'pending' ELSE 'source_found' END,$7,CASE WHEN $6::text IS NULL THEN NULL ELSE now() END,$8,$9,$10,$11,$12) RETURNING id`,[v.id,"CSV: "+batch,v.name,v.city,v.category,v.email||null,v.source||null,v.website,v.instagram,v.phone,v.address,v.notes]);
   members.push(r.rows[0].id);created++;
  }
 }
 const report={kind:"csv_campaign",sha256:createHash("sha256").update(text).digest("hex"),prospect_ids:members,total:entries.length,created,updated,skipped:entries.length-members.length};
 const result=await c.query("INSERT INTO public.crm_import_runs(source,filename,report) VALUES('WEB',$1,$2::jsonb) RETURNING id",[libraryFilename||batch,JSON.stringify(report)]);
 return {...report,batch,batchId:result.rows[0].id};
}
