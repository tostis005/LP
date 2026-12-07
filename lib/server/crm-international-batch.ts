import {createHash} from "node:crypto";
import type {PoolClient} from "pg";
import {rows} from "./denue";
import {ApiError} from "./db";

export const internationalBatch = "crm-internacional-20261207.csv";
const digest = "9c0e2d268aff664b545b247eff1d3116352c82f6b0aa03e8e3caf13b7fdf4622";
const countryCodes: Record<string,string> = {
  Alemania:"DE", Argentina:"AR", Australia:"AU", Brasil:"BR", Chile:"CL",
  Ecuador:"EC", "Emiratos Árabes Unidos":"AE", España:"ES", "Estados Unidos":"US",
  Francia:"FR", Irlanda:"IE", Polonia:"PL", Portugal:"PT", "Reino Unido":"GB"
};

export async function importInternationalBatch(c:PoolClient, data:Uint8Array, mode:"preview"|"apply", expectedPlan?:string) {
  if (createHash("sha256").update(data).digest("hex") !== digest) throw new ApiError("La versión del lote no coincide.",409);
  const table:string[][] = [];
  rows(new TextDecoder("utf-8",{fatal:true}).decode(data), row => table.push(row));
  const [header,...contacts] = table;
  if (contacts.length !== 248) throw new ApiError("Número de contactos inesperado.");
  if (mode === "apply") {
    for (const lock of ["kreyvi-crm-web-business","kreyvi-crm-osm-import","crm-sendcorex-send"])
      await c.query("SELECT pg_advisory_xact_lock(hashtext($1))",[lock]);
    const previous = await c.query("SELECT 1 FROM public.crm_import_runs WHERE filename=$1 AND report->>'sha256'=$2",[internationalBatch,digest]);
    if (previous.rowCount) throw new ApiError("Este lote ya se ha importado.",409);
  }
  const entries = contacts.map((cells,i) => {
    const values = Object.fromEntries(header.map((k,j) => [k,cells[j].trim()]));
    const [name,handle,instagram,category,,city,country,address,email,phone,whatsapp,website] = cells.map(x=>x.trim());
    const id = "ig:"+handle.replace(/^@/,"").toLowerCase();
    return {row:i+2,id,name,instagram,category,city,country:countryCodes[country]||"ZZ",address,
      email:email.toLowerCase(),phone,whatsapp,website,source:values["Fuente correo"],values};
  });
  const emails = entries.map(v=>v.email), ids=entries.map(v=>v.id);
  const handles=ids.map(id=>id.slice(3));
  const existing=await c.query(`SELECT source,source_id,email,public_email,instagram FROM public.crm_prospects
    WHERE lower(trim(email))=ANY($1) OR lower(trim(public_email))=ANY($1) OR (source='WEB' AND source_id=ANY($2))
    OR regexp_replace(lower(trim(both '/' from trim(instagram))), '^(https?://(www[.])?instagram[.]com/|@)', '')=ANY($3)`,[emails,ids,handles]);
  const usedEmails=new Set<string>(), usedIds=new Set<string>();
  for (const p of existing.rows) {
    for (const e of [p.email,p.public_email]) if(e) usedEmails.add(e.trim().toLowerCase());
    if(p.source==="WEB") usedIds.add(p.source_id);
    if(p.instagram) usedIds.add("ig:"+p.instagram.trim().toLowerCase().replace(/\/+$/,"").replace(/^(?:https?:\/\/(?:www\.)?instagram\.com\/|@)/,""));
  }
  const excluded=new Set((await c.query("SELECT email FROM public.crm_email_exclusions WHERE email=ANY($1)",[emails])).rows.map(p=>p.email));
  const seen=new Set<string>();
  const decisions=entries.map(v=>{
    const reason=excluded.has(v.email)?"Correo excluido":usedEmails.has(v.email)||usedIds.has(v.id)?"Ya existe en el CRM":seen.has(v.email)?"Correo repetido en este lote":"";
    seen.add(v.email);
    return {row:v.row,name:v.name,city:v.city,email:v.email,source:v.source,address:v.address,action:reason?"skip":"create",reason:reason||"Nueva ficha comercial"};
  });
  const plan=createHash("sha256").update(digest+JSON.stringify(decisions)).digest("hex");
  const create=decisions.filter(d=>d.action==="create").length;
  const counts={create,update:0,skip:decisions.length-create}, reasons:Record<string,number>={};
  for(const d of decisions) if(d.action==="skip") reasons[d.reason]=(reasons[d.reason]||0)+1;
  const preview={plan,counts,reasons,total:entries.length,decisions:decisions.slice(0,50)};
  if(mode==="preview") return preview;
  if(expectedPlan!==plan) throw new ApiError("El CRM cambió. Revisa la vista previa.",409);
  for(const d of decisions){
    if(d.action==="skip") continue;
    const v=entries[d.row-2];
    const cityCode=v.city?v.country.toLowerCase()+"-"+v.city.toLowerCase():"";
    await c.query(`INSERT INTO public.crm_prospects
      (source,source_id,origin,name,country_code,state_code,state,municipality_code,municipality,
      locality_code,city,activity_code,activity,category,email,public_email,public_email_source,
      public_email_checked_at,contact_review,contact_review_url,contact_reviewed_at,website,
      instagram,phone,whatsapp,address,source_url,source_data)
      VALUES ('WEB',$1,'Web pública',$2,$3,'','','','',$4,$5,'',$6,$6,NULL,$7,$8,now(),
      'source_found',$8,now(),$9,$10,$11,$12,$13,$8,$14::jsonb)`,
      [v.id,v.name,v.country,cityCode,v.city,v.category,v.email,v.source,v.website,v.instagram,
       v.phone,v.whatsapp,v.address,JSON.stringify(v.values)]);
  }
  const report={sha256:digest,total:entries.length,created:create,updated:0,skipped:counts.skip};
  await c.query("INSERT INTO public.crm_import_runs(source,filename,report) VALUES('WEB',$1,$2::jsonb)",[internationalBatch,JSON.stringify(report)]);
  return {...preview,...report};
}
