import {lookup,resolveMx} from "node:dns/promises";
import {BlockList} from "node:net";
import {request} from "node:https";
import type {PoolClient} from "pg";
import {asActor,type Actor} from "@/lib/server/db";

const blocked=new BlockList();
for(const [ip,bits] of [["0.0.0.0",8],["10.0.0.0",8],["100.64.0.0",10],["127.0.0.0",8],["169.254.0.0",16],["172.16.0.0",12],["192.0.0.0",24],["192.0.2.0",24],["192.88.99.0",24],["192.168.0.0",16],["198.18.0.0",15],["198.51.100.0",24],["203.0.113.0",24],["224.0.0.0",3]] as const)blocked.addSubnet(ip,bits,"ipv4");
const clean=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const emailOk=(s:string)=>s.length<=254&&/^[a-z0-9.!#$%&'*+/=?^_~\x60{|}-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(s);
const generic=/^(info|contacto|contact|hola|hello|reservas|reservaciones|reservations|ventas|pedidos|atencion|administracion|comercial|eventos|restaurante|cafe)(?:[._-][a-z0-9]+)?@/i;
const common=/^(gmail\.com|hotmail\.com|outlook\.com|yahoo\.com|live\.com)$/i;
// Fetch only the public HTTPS website stored in the directory. Pin a public IPv4
// address for TLS connection, disallow redirects, nonstandard ports and credentials.
async function publicPage(raw:string):Promise<string>{
 const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.port&&u.port!=="443"||!/[a-z]/i.test(u.hostname)||!u.hostname.includes("."))return "";
 const addresses=await lookup(u.hostname,{family:4,all:true});
 if(!addresses.length||addresses.some(a=>blocked.check(a.address,"ipv4")))return "";
 const address=addresses[0].address;
 return new Promise<string>((resolve)=>{
  let done=false;const finish=(s:string)=>{if(!done){done=true;resolve(s);}};
  const r=request(u,{method:"GET",family:4,autoSelectFamily:false,lookup:(_host,_opts,cb)=>cb(null,address,4),signal:AbortSignal.timeout(6500),headers:{"User-Agent":"Kreyvi CRM public contact review/1.0","Accept":"text/html"}},res=>{
   if(res.statusCode!==200||!String(res.headers["content-type"]||"").toLowerCase().includes("text/html")){res.destroy();finish("");return;}
   const buffers:Buffer[]=[];let size=0;
   res.on("data",(b:Buffer)=>{size+=b.length;if(size>768000){res.destroy();finish("");}else buffers.push(b);});
   res.on("end",()=>finish(Buffer.concat(buffers).toString("utf8")));res.on("error",()=>finish(""));
  });r.on("error",()=>finish(""));r.end();
 });
}
type Row={id:string;name:string;email:string|null;website:string;source:string;source_id:string;source_url:string;source_data:Record<string,unknown>|null};
type Evidence={id:string;email:string;url:string};
const area="country_code='VE' AND lower(regexp_replace(btrim(municipality),'[[:space:]]+',' ','g')) IN ('chacao','municipio chacao') AND lower(btrim(category)) IN ('restaurantes y cafeterías','restaurantes y cafeterias','heladerías','heladerias','restaurante','restaurantes','cafetería','cafeteria','cafeterías','cafeterias','heladería','heladeria','panaderías','panaderias','pastelerías','pastelerias') AND closed_at IS NULL AND status IN ('qualified','pending_review')";
async function mx(address:string){try{return (await resolveMx(address.split("@")[1])).some(r=>r.exchange&&r.exchange!==".");}catch{return false;}}
function published(row:Row,body:string,url:string):string|null{
 if(!body||clean(row.name).length<4||!clean(body).includes(clean(row.name)))return null;
 const domain=new URL(url).hostname.replace(/^www\./,"").toLowerCase();
 const emails=[...new Set([...body.matchAll(/mailto:([a-z0-9.!#$%&'*+/=?^_~{|}-]+@[a-z0-9.-]+\.[a-z]{2,})/gi)].map(m=>m[1].toLowerCase()).filter(emailOk))];
 // Only a known directory email or a role mailbox on the official site.
 const known=row.email?.trim().toLowerCase();
 if(known&&emails.includes(known))return known;
 return emails.find(e=>generic.test(e)&&(e.split("@")[1]===domain||(!common.test(e.split("@")[1])&&domain.endsWith("."+e.split("@")[1]))))||null;
}
async function websiteEvidence(row:Row):Promise<Evidence|null>{
 try{
  const u=new URL(row.website.startsWith("http")?row.website:"https://"+row.website);
  if(u.protocol!=="https:")return null;
  if(/(^|\.)(facebook|instagram|tripadvisor|google|linktr|tiktok|youtube|wa)\.(com|ee|me)$/.test(u.hostname))return null;
  // Check the directory-linked site and one same-site contact link, not arbitrary links.
  const body=await publicPage(u.href);
  const email=published(row,body,u.href);if(email&&await mx(email))return {id:row.id,email,url:u.href};
  const href=[...body.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]).find(v=>/\/(?:contacto|contact|reservas)(?:\/|$|\?)/i.test(v)&&!v.startsWith("//"));
  if(!href)return null;
  const contact=new URL(href,u);if(contact.origin!==u.origin)return null;
  const page=await publicPage(contact.href);
  const second=published(row,page,contact.href);return second&&await mx(second)?{id:row.id,email:second,url:contact.href}:null;
 }catch{return null;}
}
// Review the original public OSM record, not a guessed address. Use fixed OSM
// endpoint and batch by entity type. No names, addresses or tokens leave via logs.
async function osmEvidence(rows:Row[]):Promise<Evidence[]>{
 const out:Evidence[]=[];
 for(const kind of ["node","way","relation"]){
  const selected=rows.filter(r=>r.source==="OSM"&&new RegExp("^"+kind+"/[0-9]{1,20}$").test(r.source_id)&&r.email&&emailOk(r.email)&&String(r.source_data?.email||"").trim().toLowerCase()===r.email.trim().toLowerCase());
  for(let i=0;i<selected.length;i+=20){
   const batch=selected.slice(i,i+20);try{
    const ids=batch.map(r=>r.source_id.split("/")[1]).join(",");
    const response=await fetch("https://api.openstreetmap.org/api/0.6/"+kind+"s.json?"+kind+"s="+ids,{headers:{"User-Agent":"Kreyvi CRM source review/1.0"},redirect:"error",signal:AbortSignal.timeout(15000),cache:"no-store"});
    if(!response.ok)continue;const data=await response.json();
    for(const row of batch){
     const element=data.elements?.find((x:{id:number;type:string})=>x.type===kind&&String(x.id)===row.source_id.split("/")[1]);const tags=element?.tags;
     const email=row.email!.trim().toLowerCase();
     if(tags&&clean(String(tags.name||""))===clean(row.name)&&[tags.email,tags["contact:email"]].some(v=>typeof v==="string"&&v.trim().toLowerCase()===email)&&await mx(email))out.push({id:row.id,email,url:"https://www.openstreetmap.org/"+row.source_id});
    }
   }catch{/* Source unavailable: do not mark reviewed. */}
  }
 }
 return out;
}
export async function reviewChacaoSources(actor:Actor){
 const rows=await asActor(actor,async c=>{
  const allowed=(await c.query("SELECT public.is_platform_admin() AS allowed")).rows[0]?.allowed;
  const channel=(await c.query("SELECT enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
  if(!allowed||!channel?.enabled||channel.authorized_by!==actor.id)return [];
  return (await c.query<Row>("SELECT id,name,email,website,source,source_id,source_url,source_data FROM public.crm_prospects WHERE "+area+" AND public_email IS NULL AND contact_review='pending' AND (nullif(btrim(email),'') IS NULL OR NOT public.crm_email_blocked_for_first_contact(email)) AND (nullif(btrim(email),'') IS NOT NULL OR nullif(btrim(website),'') IS NOT NULL) ORDER BY (email IS NOT NULL) DESC,lower(name),id LIMIT 300")).rows;
 });
 const evidence=await osmEvidence(rows);
 const done=new Set(evidence.map(e=>e.id));
 const websites=rows.filter(r=>!done.has(r.id)&&r.website);
 for(let i=0;i<websites.length;i+=4){
  for(const e of await Promise.all(websites.slice(i,i+4).map(websiteEvidence)))if(e)evidence.push(e);
 }
 let recorded=0;
 await asActor(actor,async c=>{
  await c.query("SELECT pg_advisory_xact_lock(hashtext('crm-sendcorex-send'))");
  const channel=(await c.query("SELECT enabled,authorized_by FROM public.crm_github_channel WHERE id=true")).rows[0];
  if(!channel?.enabled||channel.authorized_by!==actor.id)return;
  const seen=new Set<string>();
  for(const e of evidence){
   if(seen.has(e.email))continue;seen.add(e.email);
   const old=rows.find(r=>r.id===e.id);if(!old)continue;
   const result=await c.query("UPDATE public.crm_prospects SET public_email=$2,public_email_source=$3,public_email_checked_at=now(),contact_review='source_found',contact_review_url=$3,contact_reviewed_at=now(),updated_at=now() WHERE id=$1 AND "+area+" AND public_email IS NULL AND contact_review='pending' AND email IS NOT DISTINCT FROM $4 AND website IS NOT DISTINCT FROM $5 AND NOT public.crm_email_blocked_for_first_contact($2) AND (nullif(btrim(email),'') IS NULL OR NOT public.crm_email_blocked_for_first_contact(email)) RETURNING id",[e.id,e.email,e.url,old.email,old.website]);
   recorded+=result.rowCount||0;
  }
 });
 return {examined:rows.length,found:evidence.length,recorded};
}
