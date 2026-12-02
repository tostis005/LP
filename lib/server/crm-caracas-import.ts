import {rows} from "./denue";
import {ApiError} from "./db";
import {createHash} from "node:crypto";
import type {PoolClient} from "pg";

export const caracasFilename=(name:string)=>/^crm-caracas-\d{8}\.csv$/.test(name);
const norm=(v:unknown)=>String(v||"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const emailNorm=(v:unknown)=>String(v||"").trim().toLowerCase();
const validEmail=(v:string)=>/^[^\s@,;<>]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(v)&&v.length<=254;
const slug=(v:string)=>norm(v).replace(/ /g,"-");
const cityMunicipalities:Record<string,string>={chacao:"Chacao",baruta:"Baruta",sucre:"Sucre","el hatillo":"El Hatillo",libertador:"Libertador"};
const municipality=(v:unknown)=>norm(v).replace(/^(municipio |bolivariano )+/,"");
const nameKey=(v:unknown)=>norm(v).replace(/^(restaurant|restaurante)\s+/,"").trim();
const url=(v:string)=>{try{const u=new URL(v);return ["http:","https:"].includes(u.protocol)&&!u.username&&!u.password?u.href:"";}catch{return "";}};
const social=(v:unknown)=>String(v||"").toLowerCase().trim().replace(/^https?:\/\/(?:www\.)?instagram\.com\//,"").replace(/^@/,"").replace(/\/$/,"");
const phone=(v:unknown)=>String(v||"").replace(/\D/g,"").replace(/^58(?=\d{10}$)/,"").replace(/^0(?=\d{10}$)/,"");
type Candidate={row:number;name:string;category:string;state:string;municipality:string;city:string;neighborhood:string;address:string;email:string;website:string;instagram:string;facebook:string;phone:string;whatsapp:string;source:string;latitude:string;longitude:string;locationSource:string};
type Existing={id:string;name:string;country_code:string;municipality:string;state:string;city:string;status:string;closed_at:unknown;email:string|null;public_email:string|null;website:string;instagram:string;phone:string;whatsapp:string;address:string;neighborhood:string;facebook:string;state_code:string;municipality_code:string;locality_code:string;source_url:string;latitude:string|null;longitude:string|null};
type Decision={row:number;name:string;city:string;email:string;source:string;address:string;action:"update"|"create"|"skip";id:string;reason:string};
export function parseCaracasCsv(data:Uint8Array):Candidate[]{
 let header:string[]|null=null;const out:Candidate[]=[];
 rows(new TextDecoder("utf-8",{fatal:true}).decode(data).replace(/^\uFEFF/,""),cells=>{
  if(!header){header=cells.map(v=>v.trim().toLowerCase());if(new Set(header).size!==header.length||["negocio","sector","pais","municipio","localidad","direccion","correo_publicado","web","instagram","telefono","whatsapp","facebook","url_fuente"].some(k=>!header!.includes(k)))throw new ApiError("CSV Caracas: faltan columnas requeridas.");return;}
  if(cells.length!==header.length)throw new ApiError("CSV Caracas: número de columnas incorrecto.");
  const get=(k:string)=>(cells[header!.indexOf(k)]||"").trim();
  const name=get("negocio"),category=get("sector"),email=emailNorm(get("correo_publicado")),source=url(get("url_fuente")),m=municipality(get("municipio")),city=Object.prototype.hasOwnProperty.call(cityMunicipalities,m)?cityMunicipalities[m]:"",state=city==="Libertador"?"Distrito Capital":city?"Miranda":"";
  if(get("pais")!=="Venezuela"||norm(get("localidad"))!=="caracas"||!name||name.length>240||!category||category.length>120||!source||source.length>2048||email&&!validEmail(email)||m&&!city||get("estado")&&norm(get("estado"))!==norm(state))throw new ApiError("Datos inválidos en fila "+(out.length+2)+".");
  const address=get("direccion"),neighborhood=get("barrio"),website=get("web"),instagram=get("instagram"),facebook=get("facebook"),tel=get("telefono"),wa=get("whatsapp");
  if(address.length>500||neighborhood.length>150||[website,instagram,facebook].some(x=>x.length>2048||x&&!url(x))||[tel,wa].some(x=>x.length>40))throw new ApiError("Datos de contacto inválidos en fila "+(out.length+2)+".");
  const latitude=get("latitud"),longitude=get("longitud"),locationSource=get("url_ubicacion");
  const decimal=/^-?\d+(?:\.\d+)?$/;
  if((latitude||longitude)&&(!decimal.test(latitude)||!decimal.test(longitude)||Number(latitude)<10.30||Number(latitude)>10.65||Number(longitude)<-67.15||Number(longitude)>-66.65||!city||!address||!url(locationSource)))throw new ApiError("Coordenadas inválidas o sin fuente en fila "+(out.length+2)+".");
  if(locationSource&&(!url(locationSource)||locationSource.length>2048))throw new ApiError("Fuente de ubicación inválida.");
  out.push({row:out.length+2,name,category,state,municipality:city,city:"Caracas",neighborhood,address,email,website,instagram,facebook,phone:tel,whatsapp:wa,source,latitude,longitude,locationSource});
 });
 if(!out.length||out.length>10000)throw new ApiError("El archivo debe contener entre 1 y 10.000 contactos.");
 return out;
}
// Never move an existing pin or attach coordinates to a different branch.
const canFillCoordinates=(v:Candidate,p:Existing)=>!!v.latitude&&!!v.longitude&&!String(p.latitude||"").trim()&&!String(p.longitude||"").trim()&&(!p.address||norm(p.address)===norm(v.address));
export function decideCaracas(candidates:Candidate[],existing:Existing[],owners:Map<string,string[]>,excluded:Set<string>):Decision[]{
 const seenEmail=new Set<string>(),seenIdentity=new Set<string>(),used=new Set<string>();
 return candidates.map(v=>{
  const base={row:v.row,name:v.name,city:v.city,email:v.email,source:v.source,address:v.address};
  const skip=(reason:string):Decision=>({...base,action:"skip",id:"",reason});
  const nk=nameKey(v.name),mk=municipality(v.municipality),key=mk+":"+nk;
  if(seenIdentity.has(key)||v.email&&seenEmail.has(v.email))return skip("Duplicado dentro del archivo");
  seenIdentity.add(key);if(v.email)seenEmail.add(v.email);
  if(v.email&&excluded.has(v.email))return skip("Correo excluido");
  const owned=[...new Set(owners.get(v.email)||[])];
  if(owned.length>1)return skip("Correo duplicado en el CRM: revisión manual");
  const sameName=existing.filter(p=>nameKey(p.name)===nk);
  const local=sameName.filter(p=>!mk||municipality(p.municipality)===mk);
  const sameChannel=existing.filter(p=>(!!social(v.instagram)&&social(v.instagram)===social(p.instagram))||[v.phone,v.whatsapp].filter(x=>phone(x).length>=7).some(x=>[p.phone,p.whatsapp].some(y=>phone(x)===phone(y))));
  const strong=existing.filter(p=>{
   if(mk&&municipality(p.municipality)!==mk)return false;
   return nameKey(p.name)===nk&&(!!v.instagram&&social(v.instagram)===social(p.instagram)||!!v.phone&&[p.phone,p.whatsapp].some(x=>phone(x)===phone(v.phone))||!!v.address&&norm(v.address)===norm(p.address));
  });
  let p:Existing|undefined;
  if(owned.length){
   p=existing.find(x=>x.id===owned[0]);
   if(!p||nameKey(p.name)!==nk||mk&&municipality(p.municipality)!==mk)return skip("Correo asociado a otra identidad o sucursal");
  }else if(strong.length===1)p=strong[0];
  else if(strong.length>1||local.length>1)return skip("Coincidencia ambigua: revisar fichas");
  else if(local.length===1&&mk)p=local[0];
  else if(local.length||sameName.length)return skip("Nombre encontrado: falta confirmar municipio o sucursal");
  else if(sameChannel.length)return skip("Teléfono o Instagram asociado a otra ficha: revisar identidad");
  if(p){
   if(used.has(p.id))return skip("Otra fila ya corresponde a esta ficha");
   if(p.closed_at||["do_not_contact","discarded","converted"].includes(p.status))return skip("Ficha protegida por su estado");
   const oldEmails=[p.email,p.public_email].map(emailNorm).filter(Boolean);
   if(v.email&&oldEmails.length&&!oldEmails.includes(v.email))return skip("Correo diferente del existente: revisar antes de sustituir");
   if(oldEmails.some(e=>excluded.has(e)))return skip("Ficha excluida");
   if(!v.email&&!v.website&&!v.instagram&&!v.phone&&!v.whatsapp&&!v.facebook&&!v.address&&!canFillCoordinates(v,p))return skip("Sin datos nuevos");
   const updates=[["website",v.website],["instagram",v.instagram],["phone",v.phone],["whatsapp",v.whatsapp],["facebook",v.facebook],["address",v.address],["neighborhood",v.neighborhood],["source_url",v.source]] as const;
   if(!(v.email&&!p.public_email)&&!updates.some(([k,x])=>x&&!p![k])&&!canFillCoordinates(v,p))return skip("La ficha ya tiene los campos aportados");
   used.add(p.id);
   return {...base,action:"update",id:p.id,reason:"Coincidencia de identidad; completar campos vacíos"};
  }
  if(!mk||!v.address)return skip("Alta nueva: falta municipio o dirección comprobada");
  if(!v.email&&!v.website&&!v.instagram&&!v.phone&&!v.whatsapp&&!v.facebook)return skip("Sin contacto publicado");
  return {...base,action:"create",id:createHash("sha256").update("VE:caracas:"+key).digest("hex"),reason:"Negocio sin coincidencia; dirección y fuente publicadas"};
 });
}
export async function importCaracas(c:PoolClient,file:{filename:string;sha256:string;data:Uint8Array},mode:"preview"|"apply",expectedPlan?:string){
 const candidates=parseCaracasCsv(file.data);
 if(mode==="apply"){
  await c.query("SELECT pg_advisory_xact_lock(hashtext('kreyvi-crm-web-business'))");
  await c.query("SELECT pg_advisory_xact_lock(hashtext('kreyvi-crm-osm-import'))");
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  if((await c.query("SELECT 1 FROM public.crm_import_runs WHERE source='WEB' AND filename=$1 AND report->>'sha256'=$2",[file.filename,file.sha256])).rowCount)throw new ApiError("Esta versión ya se ha importado.",409);
 }
 const existing=(await c.query<Existing>("SELECT id,name,country_code,municipality,state,city,status,closed_at,email,public_email,website,instagram,phone,whatsapp,address,neighborhood,facebook,state_code,municipality_code,locality_code,source_url,latitude,longitude FROM public.crm_prospects WHERE country_code='VE' AND (lower(state) IN ('miranda','distrito capital','estado miranda') OR lower(city)='caracas')"+(mode==="apply"?" FOR UPDATE":""))).rows;
 const emails=[...new Set([...candidates.map(v=>v.email),...existing.flatMap(p=>[emailNorm(p.email),emailNorm(p.public_email)])].filter(Boolean))];
 const candidateEmails=[...new Set(candidates.map(v=>v.email).filter(Boolean))];
 const owners=new Map<string,string[]>();
 for(const p of (await c.query("SELECT id,lower(btrim(email)) AS email,lower(btrim(public_email)) AS public_email FROM public.crm_prospects WHERE lower(btrim(email))=ANY($1::text[]) OR lower(btrim(public_email))=ANY($1::text[])",[candidateEmails])).rows){
  for(const e of new Set<string>([p.email,p.public_email].filter(Boolean)))if(candidateEmails.includes(e))owners.set(e,[...(owners.get(e)||[]),p.id]);
 }
 const excluded=new Set<string>((await c.query("SELECT email FROM public.crm_email_exclusions WHERE email=ANY($1::text[])",[emails])).rows.map(r=>r.email));
 const decisions=decideCaracas(candidates,existing,owners,excluded);
 const plan=createHash("sha256").update(file.sha256+JSON.stringify(decisions)).digest("hex");
 const counts={create:0,update:0,skip:0},reasons:Record<string,number>={};
 for(const d of decisions){counts[d.action]++;if(d.action==="skip")reasons[d.reason]=(reasons[d.reason]||0)+1;}
 const report={plan,total:decisions.length,counts,reasons,decisions:decisions.slice(0,50)};
 if(mode==="preview")return report;
 if(plan!==expectedPlan)throw new ApiError("La base cambió. Vuelve a analizar el archivo.",409);
 for(const d of decisions){
  if(d.action==="skip")continue;
  const v=candidates[d.row-2];
  if(d.action==="update"){
   const old=existing.find(p=>p.id===d.id)!;
   const geocode=canFillCoordinates(v,old);
   const r=await c.query("UPDATE public.crm_prospects SET website=COALESCE(NULLIF(website,''),$2),instagram=COALESCE(NULLIF(instagram,''),$3),phone=COALESCE(NULLIF(phone,''),$4),whatsapp=COALESCE(NULLIF(whatsapp,''),$5),facebook=COALESCE(NULLIF(facebook,''),$6),address=COALESCE(NULLIF(address,''),$7),neighborhood=COALESCE(NULLIF(neighborhood,''),$8),source_url=COALESCE(NULLIF(source_url,''),$9),public_email=COALESCE(public_email,NULLIF($10,'')),public_email_source=CASE WHEN public_email IS NULL AND $10<>'' THEN $9 ELSE public_email_source END,public_email_checked_at=CASE WHEN public_email IS NULL AND $10<>'' THEN now() ELSE public_email_checked_at END,contact_review=CASE WHEN public_email IS NULL AND $10<>'' THEN 'source_found' ELSE contact_review END,contact_review_url=CASE WHEN public_email IS NULL AND $10<>'' THEN $9 ELSE contact_review_url END,contact_reviewed_at=CASE WHEN public_email IS NULL AND $10<>'' THEN now() ELSE contact_reviewed_at END,latitude=CASE WHEN $11<>'' AND NULLIF(btrim(latitude),'') IS NULL AND NULLIF(btrim(longitude),'') IS NULL THEN $11 ELSE latitude END,longitude=CASE WHEN $11<>'' AND NULLIF(btrim(latitude),'') IS NULL AND NULLIF(btrim(longitude),'') IS NULL THEN $12 ELSE longitude END,source_data=CASE WHEN $11<>'' THEN COALESCE(source_data,'{}'::jsonb)||jsonb_build_object('caracas_location_source',$13::text) ELSE source_data END,updated_at=now() WHERE id=$1::uuid AND closed_at IS NULL AND status NOT IN ('do_not_contact','discarded','converted') RETURNING id",[d.id,v.website,v.instagram,v.phone,v.whatsapp,v.facebook,v.address,v.neighborhood,v.source,v.email,geocode?v.latitude:"",geocode?v.longitude:"",geocode?v.locationSource:""]);
   if(!r.rowCount)throw new ApiError("La ficha cambió. Vuelve a analizar.",409);
  }else{
   const region=existing.find(p=>municipality(p.municipality)===municipality(v.municipality)&&norm(p.city)==="caracas");
   const stateCode=region?.state_code||"ve-"+slug(v.state),municipalityCode=region?.municipality_code||stateCode+"-"+slug(v.municipality),localityCode=region?.locality_code||municipalityCode+"-caracas";
   const r=await c.query("INSERT INTO public.crm_prospects(source,source_id,origin,name,country_code,state_code,state,municipality_code,municipality,locality_code,city,activity_code,activity,category,email,website,instagram,phone,whatsapp,facebook,address,neighborhood,source_url,public_email,public_email_source,public_email_checked_at,contact_review,contact_review_url,contact_reviewed_at,latitude,longitude,source_data) VALUES('WEB',$1,'Web pública',$2,'VE',$3,$4,$5,$6,$7,'Caracas','',$8,$8,NULL,$9,$10,$11,$12,$13,$14,$15,$16,NULLIF($17,''),CASE WHEN $17<>'' THEN $16 END,CASE WHEN $17<>'' THEN now() END,CASE WHEN $17<>'' THEN 'source_found' ELSE 'pending' END,CASE WHEN $17<>'' THEN $16 END,CASE WHEN $17<>'' THEN now() END,$18,$19,CASE WHEN $20<>'' THEN jsonb_build_object('caracas_location_source',$20::text) ELSE '{}'::jsonb END) ON CONFLICT(source,source_id) DO NOTHING RETURNING id",[d.id,v.name,stateCode,v.state,municipalityCode,v.municipality,localityCode,v.category,v.website,v.instagram,v.phone,v.whatsapp,v.facebook,v.address,v.neighborhood,v.source,v.email,v.latitude,v.longitude,v.locationSource]);
   if(!r.rowCount)throw new ApiError("La ficha ya existe. Vuelve a analizar.",409);
  }
 }
 await c.query("INSERT INTO public.crm_import_runs(source,filename,report) VALUES('WEB',$1,$2::jsonb)",[file.filename,JSON.stringify({sha256:file.sha256,total:decisions.length,created:counts.create,updated:counts.update,skipped:counts.skip})]);
 return {...report,created:counts.create,updated:counts.update,skipped:counts.skip};
}
