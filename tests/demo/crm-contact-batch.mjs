import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
const route=read("app/api/local/admin/crm/contact-batch/route.ts"),logic=read("lib/server/crm-contact-batch.ts"),ui=read("components/AdminCrmContactBatch.tsx");
assert.match(route,/checkOrigin\(request\)/);
assert.match(route,/actorFromRequest\(request\)/);
assert.match(route,/is_platform_admin\(\)/);
assert.match(route,/v\.mode==="apply"\?v\.selected:undefined/);
assert.match(logic,/if\(!apply\)return \{decisions,plan\}/);
assert.match(logic,/pg_advisory_xact_lock/);
assert.match(logic,/email IS NULL AND public_email IS NULL/);
assert.match(logic,/excluded\.has\(v\.email\)/);
assert.match(logic,/matches\.length>1/);
assert.match(logic,/d\.action!==a\.action\|\|d\.id!==a\.id/);
assert.match(logic,/if\(!v\.address\)return skip/);
assert.match(ui,/Confirmar importación/);
assert.match(ui,/d\.action==="update"/);
assert.doesNotMatch(read("components/AdminCrm.tsx"),/<AdminCrmContactBatch/); // advanced batch UI removed from main screen
console.log("CRM batch import source-level regression checks passed.");

assert.doesNotMatch(logic,/out\.length>=2000/);
assert.doesNotMatch(logic,/selected\.length>2000/);
assert.match(ui,/sin límite fijo de filas/);
assert.match(route,/Buffer\.byteLength\(v\.csv,"utf8"\)>4\*1024\*1024/);

const library=read("app/api/local/admin/crm/csv-library/route.ts"),libraryUi=read("components/AdminCrmCsvLibrary.tsx"),files=read("lib/server/crm-csv-library.ts");
assert.match(library,/checkOrigin\(request\)/);
assert.match(library,/is_platform_admin\(\)/);
assert.match(library,/v\.confirm!==true/);
assert.match(library,/file\.sha256!==v\.sha256/);
assert.match(logic,/plan!==library!\.plan/);
assert.match(logic,/report->>'sha256'=\$2/);
assert.match(logic,/geoKeys\.size!==1/);
assert.match(files,/isSymbolicLink\(\)/);
assert.match(files,/20\*1024\*1024/);
assert.match(libraryUi,/Confirmar importación/);
assert.match(read("Dockerfile"),/\/app\/crm-imports \.\/crm-imports/);
assert.match(read("components/AdminCrm.tsx"),/<AdminCrmCsvLibrary/);

const ts=(await import("typescript")).default;
const requireModule=(await import("node:module")).createRequire(import.meta.url);
const {runInNewContext}=await import("node:vm");
function load(src,deps={},globals={}){
 const exports={};
 const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 runInNewContext(js,{exports,URL,...globals,require:(id)=>id in deps?deps[id]:requireModule(id)});
 return exports;
}
const denue=load(read("lib/server/denue.ts"));
const {parseContactCsv,decideContacts}=load(logic,{"./denue":denue,"./db":{ApiError:class extends Error{}}});
const head="negocio,sector,estado,municipio,localidad,correo_publicado,url_fuente,direccion,id_denue\n";
const row=(i,city="León",municipality="León")=>"Café ficticio "+i+",Cafetería,Guanajuato,"+municipality+","+city+",contacto"+i+"@example.com,https://example.com/"+i+",Calle de prueba "+i+",\n";
const candidates=parseContactCsv(head+Array.from({length:2501},(_,i)=>row(i)).join(""));
assert.equal(candidates.length,2501);
assert.throws(()=>parseContactCsv(head+row(1)+row(2,"Irapuato","Irapuato")),/un municipio/);
const existing=[{id:"test-0",source:"DENUE",source_id:"1",name:"Café ficticio 0",city:"León",locality_code:"0001",state:"Guanajuato",municipality:"León",status:"pending_review",email:null,public_email:null}];
const decisions=decideContacts(candidates,existing,new Map(),new Set(["contacto2@example.com"]));
assert.equal(decisions[0].action,"update");
assert.equal(decisions[1].action,"create");
assert.equal(decisions[2].action,"skip");
assert.equal(decisions.filter(x=>x.action==="create").length,2499);
console.log("CSV library: parsed and classified 2,501 synthetic contacts; mixed municipalities rejected.");

const census=denue.compatibleDenueImport("id,nom_estab,codigo_act,nombre_act,cve_ent,entidad,cve_mun,municipio,cve_loc,localidad,correoelec,www,telefono,nom_vial,numero_ext,latitud,longitud\n1,Café prueba,722515,Café,22,Querétaro,014,Querétaro,0001,Santiago de Querétaro,,example.com,4421234567,Reforma,12,20.5,-100.4\n2,Barbería prueba,812110,Barbería,22,Querétaro,014,Querétaro,0001,Santiago de Querétaro,,,,,,,\n3,Fábrica,333111,Industria,22,Querétaro,014,Querétaro,0001,Santiago de Querétaro,,,,,,,\n4,Otro café,722515,Café,21,Puebla,114,Puebla,0001,Heroica Puebla de Zaragoza,,,,,,,","22014");
assert.equal(census.prospects.length,2);
assert.equal(census.prospects[0].email,null);
assert.equal(census.prospects[0].phone,"4421234567");
assert.equal(census.prospects[0].address,"Reforma 12");
assert.equal(census.prospects[0].latitude,"20.5");
assert.match(library,/compatibleDenueImport/);
assert.match(library,/ON CONFLICT\(source,source_id\)/);
assert.match(library,/email=COALESCE\(EXCLUDED.email,crm_prospects.email\)/);
assert.match(libraryUi,/f.status!=="imported"/);
console.log("CRM census: geographic isolation, all compatible sectors, contact fields and hidden imported CSVs.");

const crmUi=read("components/AdminCrm.tsx"),crmRoute=read("app/api/local/admin/crm/route.ts");
assert.doesNotMatch(crmUi,/Importar y analizar DENUE/);
assert.match(libraryUi,/!archivedCity\(f\.filename\)/);
assert.match(libraryUi,/Preparar fichero de Venezuela/); // The upload control remains visible when the pending list is empty.
assert.match(crmUi,/aria-busy=\{loading\}/);
assert.match(crmUi,/controller\.abort\(\)/);
assert.match(crmUi,/aria-sort=/);
assert.match(crmUi,/Resultados por página/);
assert.match(crmUi,/Última página/);
assert.match(crmUi,/Filtrar municipio/);
assert.match(crmRoute,/Object\.prototype\.hasOwnProperty\.call\(sortColumns,requestedSort\)/);

const queries=[];
const fakeClient={query:async(sql,params=[])=>{
 queries.push({sql,params:Array.from(params)});
 if(sql.includes("is_platform_admin"))return {rows:[{allowed:true,admin:true,marketing:false}]};
 if(sql.startsWith("WITH raw AS MATERIALIZED"))return {rows:[{points:[],total:0,missing_total:2,missing_points:[{id:"1",name:"Test",country_code:"CL",city:"Santiago"},{id:"2",name:"Test 2",country_code:"CL",city:""}]}]};
 if(sql.startsWith("WITH filtered AS"))return {rows:[{total:521,with_email:100,unique_emails:95,missing_email:421,reviewed:0}]};
 return {rows:[]};
}};
const crm=load(crmRoute,{
 "@/lib/server/db":{actorFromRequest:async()=>({id:"admin"}),asActor:async(_actor,fn)=>fn(fakeClient),responseError:e=>{throw e;},ApiError:class extends Error{}},
 "@/lib/server/denue":denue,
 "@/lib/server/crm-city-location":{cityLocations:(country,city)=>country==="CL"&&city==="Santiago"?{lat:-33.45,lng:-70.67}:null},
 "@/lib/server/crm-directory-metrics":load(read("lib/server/crm-directory-metrics.ts")),
 "@/lib/server/crm-batch-preview":load(read("lib/server/crm-batch-preview.ts")),
 "@/lib/server/denue-download":{downloadOfficialCsv:async()=>"",officialCities:{}}
},{Response});
const result=await crm.GET({url:"https://example.com/api/local/admin/crm?country_code=MX&filter_name=cafe&filter_email=example.com&has_phone=yes&sort=email&direction=desc&page=999&page_size=100"});
const body=await result.json();
assert.equal(body.page,5);
assert.equal(body.pageSize,100);
assert.equal(body.totalPages,6);
const select=queries.find(q=>q.sql.startsWith("SELECT * FROM public.crm_prospects"));
assert.ok(select.sql.includes("name ILIKE $2"));
assert.ok(select.sql.includes("COALESCE(NULLIF(public_email,''),email) ILIKE $3"));
assert.ok(select.sql.includes("NULLIF(trim(phone),'') IS NOT NULL"));
assert.ok(select.sql.includes("ORDER BY lower(COALESCE(NULLIF(public_email,''),NULLIF(email,''))) DESC NULLS LAST,id ASC LIMIT $4 OFFSET $5"));
assert.deepEqual(select.params,["MX","%cafe%","%example.com%",100,500]);
queries.length=0;
const invalid=await (await crm.GET({url:"https://example.com/api/local/admin/crm?sort=__proto__&direction=DROP&page_size=9999&page=-2"})).json();
assert.equal(invalid.page,0);
assert.equal(invalid.pageSize,50);
const safeSelect=queries.find(q=>q.sql.startsWith("SELECT * FROM public.crm_prospects"));
assert.ok(safeSelect.sql.includes("ORDER BY lower(name) ASC NULLS LAST,id ASC LIMIT $1 OFFSET $2"));
assert.deepEqual(safeSelect.params,[50,0]);
queries.length=0;
const fast=await (await crm.GET({url:"https://example.com/api/local/admin/crm?view=rows&country_code=MX&page_size=50"})).json();
assert.equal(fast.page,0);
assert.equal(fast.hasMore,false);
assert.equal(fast.count,undefined);
assert.ok(!queries.some(q=>q.sql.startsWith("WITH filtered AS")));
assert.deepEqual(queries.find(q=>q.sql.startsWith("SELECT * FROM public.crm_prospects")).params,["MX",51,0]);
queries.length=0;
const metrics=await (await crm.GET({url:"https://example.com/api/local/admin/crm?view=metrics&country_code=CL"})).json();
assert.equal(metrics.count.total,521);
assert.ok(!queries.some(q=>q.sql.startsWith("SELECT * FROM public.crm_prospects")));
console.log("CRM list: separate indexed page and aggregate queries; legacy pagination and sorting remain compatible.");

assert.match(crmUi,/\[category,setCategory\]=useState\(""\)/);
assert.match(crmUi,/countryName\(code\)/);
assert.match(crmUi,/Intl\.DisplayNames\(\["es"\]/);
assert.doesNotMatch(crmUi,/if\(e\.target\.value==="VE"\)setCategory/);
assert.match(crmUi,/\["neighborhood","Colonia o barrio"\]/);
assert.match(crmUi,/crm-table-top-scroll/);
assert.match(crmUi,/with_phone/);assert.match(crmUi,/with_website/);
assert.match(crmRoute,/neighborhood ILIKE/);


// The open directory is stable until an explicit action changes the query.
assert.doesNotMatch(crmUi,/setInterval|activityRevision|addEventListener\("focus"/);
assert.match(crmUi,/useCrmMailSync\(\(\)=>\{\},!marketingOnly&&tab==="mail"\)/);
// Only the active contact's mailbox refreshes; the directory remains stable.
const historyUi=read("components/CrmContactHistory.tsx");
const [settingsUi,contactHistoryUi]=historyUi.split("export function CrmContactHistory(");
assert.doesNotMatch(settingsUi,/setInterval/);
assert.match(contactHistoryUi,/setInterval\(refresh,15000\)/);
assert.match(contactHistoryUi,/setInterval\(\(\)=>\{if\(!document\.hidden\)void refreshRemote\(\);\},60000\)/);
assert.match(contactHistoryUi,/action:"sync_contact",contact:id/);
assert.match(contactHistoryUi,/clearInterval\(timer\)/);
assert.match(contactHistoryUi,/\["all","Todos"\],\["outbound","Enviados"\],\["inbound","Recibidos"\]/);
assert.match(crmUi,/setFocus\(saved\);setData\(old=>/);
const historyRoute=read("app/api/local/admin/crm/history/route.ts");
assert.match(historyRoute,/source==="sent"\?"Sent":"Archive"/);
assert.match(historyRoute,/sent_unconfirmed/);
assert.match(historyRoute,/sent_matches=1 AND log_matches=1/);
assert.match(historyRoute,/if\(v\.action==="sync_contact"\)return json\(await syncContact\(actor,v\.contact\)\)/);
// Inbox polling does not reload the directory, and replies use the actual received message.
const inboxUi=read("components/CrmInbox.tsx"),inboxRoute=read("app/api/local/admin/crm/inbox/route.ts");
assert.match(crmUi,/useCrmUnread\(!marketingOnly&&\(initialReady\|\|tab!=="directory"\)\)/);
assert.match(crmUi,/Bandeja de entrada/);
assert.match(inboxUi,/setInterval\(refresh,15000\)/);
assert.match(inboxUi,/action:"reply",\.\.\.fields\(message\)/);
assert.match(contactHistoryUi,/<CrmMessageActions message=\{m\} contact=\{id\}/);
assert.match(inboxRoute,/r\.user_id=auth\.uid\(\)/);
assert.match(inboxRoute,/original\.direction!=="inbound"/);
assert.match(inboxRoute,/crm_email_exclusions/);
assert.match(inboxRoute,/INSERT INTO public\.crm_reply_attempts/);
assert.match(inboxRoute,/command:"reply",args:\{id:m\.id,text,reply_all:false/);
assert.match(inboxRoute,/result\?\.queued!==true/);
assert.match(crmUi,/crm-map-toggle/);
assert.match(crmUi,/Ver mapa de negocios/);
const mapUi=read("components/CrmMap.tsx");
assert.match(mapUi,/radius=\{4\}/);
assert.match(mapUi,/color:"#ffffff",weight:1\.5/);
assert.match(mapUi,/fillColor:"#a9213d"/);
assert.match(crmUi,/Datos de contacto/);
assert.match(crmUi,/Seguimiento comercial/);
assert.match(crmUi,/Llamar/);
assert.match(crmUi,/Enviar correo/);
assert.match(crmUi,/Guardar cambios/);
assert.match(crmUi,/JSON\.stringify\(\{id:focus\.id,status:focus\.status,notes:focus\.notes\|\|""\}\)/);
assert.doesNotMatch(crmUi,/URL de la fuente pública|Fuente revisada \(URL\)|Coordenadas:/);
assert.match(crmUi,/historyOpen&&<CrmContactHistory/);


// Branded initial load waits for both directory and filter options; refreshes stay inline.
assert.match(crmUi,/if\(data&&!loading\)setInitialReady\(true\)/);
assert.match(crmUi,/if\(!initialReady&&tab!=="imports"\)return/);
assert.match(crmUi,/view:"rows"/);
assert.match(crmUi,/view:"metrics"/);
assert.match(crmUi,/if\(tab==="directory"&&!initialReady\)/);
assert.match(crmUi,/CrmLoading title="Preparando tu CRM"/);
assert.match(crmUi,/CrmLoadError title="No se pudo preparar el CRM"/);
assert.match(crmUi,/crm-results-status/);
assert.match(crmUi,/loading:\(\)=> <CrmMapLoading\/>/);
assert.match(mapUi,/view=contact&id=/);
for(const label of ["Teléfono","Correo","Web","Instagram","Dirección","Llamar","Enviar correo"])assert.ok(mapUi.includes(label),label);
assert.match(mapUi,/contact\?\.status==="do_not_contact"/);
assert.match(crmRoute,/WHERE id=\$1::uuid",\[id\]/);
assert.match(crmRoute,/p\.get\("view"\)==="contact"/);
const contactId="12345678-1234-1234-1234-123456789abc";
queries.length=0;
await assert.rejects(()=>crm.GET({url:"https://example.com/api/local/admin/crm?view=contact&id="+contactId}),/Negocio no disponible/);
const contactQuery=queries.find(q=>q.sql.includes("WHERE id=$1::uuid"));
assert.deepEqual(contactQuery.params,[contactId]);
assert.match(contactQuery.sql,/phone,email,public_email,website,instagram,status,notes/);
await assert.rejects(()=>crm.GET({url:"https://example.com/api/local/admin/crm?view=contact&id=invalid"}),/Negocio no válido/);
console.log("CRM map: scoped contact lookup, validated UUID and branded loading states.");

assert.match(mapUi,/navigator\.clipboard\.writeText\(value\)/);
assert.match(mapUi,/<CopyContact value=\{f.value\} label=\{f.label\}/);
assert.match(mapUi,/channels\.instagram>0/);
assert.match(mapUi,/map_channels=/);
assert.match(crmRoute,/const chosen=channels\.filter/);
assert.match(crmRoute,/chosen\.map\(key=>"has_"\+key\)\.join\(" OR "\)/);
queries.length=0;
const mapResult=await (await crm.GET({url:"https://example.com/api/local/admin/crm?view=map&country_code=MX&map_channels=email,phone,malicious"})).json();
assert.equal(mapResult.points.length,1);
assert.equal(mapResult.points[0].approximate,true);
assert.equal(mapResult.missingTotal,1);
assert.equal(mapResult.total,2);
assert.match(mapUi,/Ubicación aproximada/);
assert.match(mapUi,/alternatives:group/);
const mapQuery=queries.find(q=>q.sql.startsWith("WITH raw AS MATERIALIZED"));
assert.match(mapQuery.sql,/FROM available WHERE has_email OR has_phone\)/);
assert.doesNotMatch(mapQuery.sql,/malicious/);
assert.deepEqual(mapQuery.params,["MX"]);
assert.match(mapQuery.sql,/FROM selected ORDER BY name,id LIMIT 5000/);
assert.match(mapQuery.sql,/count\(\*\) FILTER \(WHERE has_instagram\)/);

const osm=load(read("lib/server/crm-osm.ts"),{"./denue":denue,"./db":{ApiError:class extends Error{}}},{TextDecoder});
const osmHeader="nombre,categoria,pais,estado,municipio,ciudad,direccion,barrio,telefono,whatsapp,email,web,instagram,facebook,latitud,longitud,osm_tipo,osm_id,url_osm,etiqueta_osm,codigo_postal,horario,fuente\n";
const osmRow=(id,state="Miranda",kind="node")=>["Café ficticio","Cafetería","Venezuela",state,"Chacao","","","", "+58 412 1234567","+58 412 1234567","","https://example.com","@example","example","10.5","-66.85",kind,String(id),"https://www.openstreetmap.org/"+kind+"/"+id,"amenity=cafe","1060","Mo-Su 08:00-18:00","OpenStreetMap"].join(",")+"\n";
const bytes=Buffer.from("\uFEFF"+osmHeader+osmRow(1)+osmRow(1)+osmRow(1,"Miranda","way")+osmRow(2,""));
const parsedOsm=osm.parseOsmCsv(bytes);
assert.equal(parsedOsm.prospects.length,2);assert.equal(parsedOsm.skipped,2);
const op=parsedOsm.prospects[0];assert.equal(op.email,null);assert.equal(op.country_code,"VE");assert.equal(op.category,"Restaurantes y cafeterías");assert.equal(op.latitude,"10.5");assert.equal(op.instagram,"@example");assert.equal(op.facebook,"example");assert.equal(op.whatsapp,"+58 412 1234567");assert.equal(op.postal_code,"1060");assert.equal(op.source_data.horario,"Mo-Su 08:00-18:00");
assert.notEqual(parsedOsm.prospects[0].source_id,parsedOsm.prospects[1].source_id);
const qOsm=[];const clientOsm={query:async(sql,args=[])=>{qOsm.push({sql,args});return {rows:[],rowCount:0};}};
const fOsm={filename:"osm-venezuela-20261126.csv",sha256:"a".repeat(64),data:bytes};
const prevOsm=await osm.importOsm(clientOsm,fOsm,"preview");assert.equal(prevOsm.counts.create,2);assert.ok(qOsm.every(q=>q.sql.startsWith("SELECT")));
qOsm.length=0;await assert.rejects(()=>osm.importOsm(clientOsm,fOsm,"apply","bad"),/Vuelve a analizar/);
assert.ok(qOsm.every(q=>q.sql.startsWith("SELECT")));
qOsm.length=0;const resultOsm=await osm.importOsm(clientOsm,fOsm,"apply",prevOsm.plan);assert.equal(resultOsm.created,2);assert.ok(qOsm.some(q=>q.sql.includes("ON CONFLICT(source,source_id)")));assert.ok(qOsm.some(q=>q.sql.includes("crm_email_exclusions")));
assert.match(library,/crm_staged_csv/);assert.match(library,/parseOsmCsv/);
assert.match(mapUi,/Con Facebook/);assert.match(mapUi,/Con WhatsApp/);
console.log("CRM Venezuela: source identity, no email required, social data, missing geography, preview and non-destructive apply.");

// The map reuses the individual template endpoint and cannot offer it to marketing staff.
assert.match(crmUi,/allowSendMessage=\{!marketingOnly\}/);
assert.match(mapUi,/allowSendMessage=false/);
assert.match(mapUi,/onSendMessage=\{allowSendMessage\?sendMessage:undefined\}/);
assert.match(mapUi,/onSendMessage&&email&&emailLink\(email\)/);
assert.match(mapUi,/\/api\/local\/admin\/crm\/send-message/);
assert.match(mapUi,/j\.queued!==true/);
assert.match(mapUi,/sending\.current\.has\(id\)\|\|queued\.current\.has\(id\)/);
console.log("CRM map: admin-only individual template action, queue feedback and repeat-click guard.");

const caracas=load(read("lib/server/crm-caracas-import.ts"),{"./denue":denue,"./db":{ApiError:class extends Error{}}},{TextDecoder});
const caracasHeader="negocio,sector,pais,estado,municipio,localidad,barrio,direccion,correo_publicado,web,instagram,telefono,whatsapp,facebook,url_fuente\n";
const ccRow=(name,email,mun="Chacao",ig="")=>[name,"Restaurantes y cafeterías","Venezuela",mun?"Miranda":"",mun,"Caracas","Altamira","Calle de prueba",email,"",ig,"","","","https://example.com/contacto"].join(",")+"\n";
const cc=caracas.parseCaracasCsv(Buffer.from(caracasHeader+ccRow("Café existente","HELLO@example.com")+ccRow("Café nuevo","new@example.com")+ccRow("Duplicado","hello@example.com")+ccRow("Sin municipio","", "")+ccRow("Excluido","blocked@example.com")+ccRow("Otra identidad","other@example.com","Chacao","https://www.instagram.com/cafeexistente/")));
const ccExisting=[{id:"old",name:"Café existente",municipality:"Chacao",status:"qualified",email:null,public_email:null,instagram:"@cafeexistente",website:"",phone:"",whatsapp:"",address:"",neighborhood:"",facebook:"",source_url:""}];
const ccDecisions=caracas.decideCaracas(cc,ccExisting,new Map(),new Set(["blocked@example.com"]));
assert.equal(cc[0].email,"hello@example.com");
assert.deepEqual(Array.from(ccDecisions,d=>d.action),["update","create","skip","skip","skip","skip"]);
assert.equal(ccDecisions[0].id,"old");
assert.match(library,/caracasFilename\(filename\)/);
assert.match(library,/importCaracas\(c,staged,v.mode,v.plan\)/);
assert.match(libraryUi,/crm-caracas-/);
console.log("CRM Caracas: normalization, existing identity, unique email, excluded addresses, ambiguous channel and missing geography.");

const ccGeoHeader=caracasHeader.trimEnd()+",latitud,longitud,url_ubicacion\n";
const ccGeoRow=ccRow("Café existente","","Chacao").trimEnd()+",10.49529,-66.85230,https://example.com/map\n";
const ccGeo=caracas.parseCaracasCsv(Buffer.from(ccGeoHeader+ccGeoRow));
assert.equal(ccGeo[0].latitude,"10.49529");
assert.equal(ccGeo[0].longitude,"-66.85230");
assert.throws(()=>caracas.parseCaracasCsv(Buffer.from(ccGeoHeader+ccGeoRow.replace("10.49529","1.0"))),/Coordenadas inválidas/);
assert.throws(()=>caracas.parseCaracasCsv(Buffer.from(ccGeoHeader+ccGeoRow.replace("https://example.com/map",""))),/Coordenadas inválidas/);
const mapOld={...ccExisting[0],address:"Calle de prueba",neighborhood:"Altamira",source_url:"https://example.com/contacto",latitude:"",longitude:""};
assert.equal(caracas.decideCaracas(ccGeo,[mapOld],new Map(),new Set())[0].action,"update");
assert.equal(caracas.decideCaracas(ccGeo,[{...mapOld,latitude:"10.49",longitude:"-66.85"}],new Map(),new Set())[0].action,"skip");
assert.equal(caracas.decideCaracas(ccGeo,[{...mapOld,address:"Otra sucursal"}],new Map(),new Set())[0].action,"skip");
console.log("CRM Caracas: optional coordinates, source and region validation, no pin movement across branches.");

// Manual administrator messages must not be blocked by campaign daily quotas.
for(const manualPath of ["app/api/local/admin/crm/send-message/route.ts","app/api/local/admin/crm/mailbox/route.ts"]){
 const manual=read(manualPath);
 assert.doesNotMatch(manual,/count\(\*\)::int AS n FROM public\.crm_mail_attempts/);
 assert.doesNotMatch(manual,/daily_limit/);
 assert.match(manual,/crm_email_blocked_for_first_contact/);
 assert.match(manual,/pg_advisory_xact_lock\(hashtext\('crm-sendcorex-send'\)\)/);
 assert.match(manual,/INSERT INTO public\.crm_mail_attempts/);
 assert.match(manual,/unsubscribe:true/);
}
console.log("CRM manual sends: no internal daily quota; exclusion, reservation and duplicate controls retained.");

 // International individual messages retain the branded design, but never a local offer.
const {generalHtml,generalSubject,pueblaHtml}=load(read("lib/server/crm-puebla-template.ts"));
const internationalHtml=generalHtml("Café <Prueba> & Co","Dirección <fiscal>");
assert.match(internationalHtml,/Café &lt;Prueba&gt; &amp; Co/);
assert.match(internationalHtml,/Dirección &lt;fiscal&gt;/);
assert.match(internationalHtml,/Mucho más que un programa de recompensas/);
assert.match(internationalHtml,/sellos, puntos, cashback y recompensas/);
assert.match(internationalHtml,/sin necesidad de integraciones con tu sistema de caja/);
assert.match(internationalHtml,/>Dasha<\/p>/);
assert.doesNotMatch(internationalHtml,/Daksha|Jose|José/i);
assert.match(internationalHtml,/baja/);
assert.match(internationalHtml,/¿Tienes 15 minutos para que te lo mostremos\?/);
assert.doesNotMatch(internationalHtml,/Puebla|Venezuela|MXN|primeros 50|3 meses gratis|62\.5%|\{\{/i);
assert.doesNotMatch(generalSubject,/Puebla|Venezuela/i);
assert.match(pueblaHtml("Café","Dirección fiscal"),/Promoción de llegada a Puebla/);
const individualRoute=read("app/api/local/admin/crm/send-message/route.ts");
assert.doesNotMatch(individualRoute,/country_code|municipality|pueblaHtml|caracasText/);
assert.match(individualRoute,/subject:generalSubject,html:generalHtml\(name,address\)/);
assert.match(individualRoute,/v\.permitted!==true/);
assert.match(individualRoute,/authorized_by=\$1::uuid/);
console.log("CRM individual message: universal HTML, local campaigns unchanged, permission and opt-out retained.");

const geo=load(read("lib/server/crm-city-location.ts"),{"cities.json":[{country:"CL",name:"Chaitén",lat:"-42.9",lng:"-72.7"},{country:"CL",name:"Santiago",lat:"-33.45",lng:"-70.67"},{country:"ES",name:"Santiago",lat:"42.8",lng:"-8.5"},{country:"GB",name:"Test",lat:"52",lng:"0"},{country:"GB",name:"Test",lat:"55",lng:"0"}]});
assert.equal(geo.cityLocations("CL","Chaiten").lat,-42.9);
assert.equal(geo.cityLocations("CL","Santiago").lng,-70.67);
assert.equal(geo.cityLocations("ES","Santiago").lat,42.8);
assert.equal(geo.cityLocations("GB","Test"),null);
assert.equal(geo.cityLocations("ZZ","Santiago"),null);
assert.equal(geo.cityLocations("CL",""),null);
console.log("CRM international geography: translated countries, no initial category restriction, city fallback and ambiguous locations remain unplaced.");


// Country-neutral campaign CSV: preview, explicit membership and recipient isolation.
const campaign=load(read("lib/server/crm-campaign-csv.ts"),{"./denue":denue,"./db":{ApiError:class extends Error{}}});
const campHeader="Empresa,Correo,Fuente_correo,Lote_importacion,ID_externo,Instagram,Sector,Zona\n";
const campRow=(name,ig,email="",batch="Campaign-A")=>[name,email,email?"https://example.com/contact":"",batch,"ig:"+ig,"https://www.instagram.com/"+ig+"/","Cafetería",""].join(",")+"\n";
const campText=campHeader+campRow("Cafe A","cafetest","test@example.com")+campRow("Cafe B","cafetestb")+campRow("Cafe C","cafetestc","blocked@example.com")+campRow("Cafe D","cafetestd","test@example.com");
const campEntries=campaign.parseCampaignCsv(campText);
assert.equal(campEntries.length,4);
assert.equal(campEntries[1].email,"");
assert.throws(()=>campaign.parseCampaignCsv(campHeader+campRow("Cafe A","cafetest")+campRow("Cafe B","cafetestb","","Campaign-B")),/único Lote/);
const oldCamp={id:"11111111-1111-4111-8111-111111111111",name:"Cafe A",source:"WEB",source_id:"ig:cafetest",instagram:"@cafetest",status:"pending_review",closed_at:null,email:null,public_email:null};
const campDecisions=campaign.decideCampaign(campEntries,[oldCamp],new Set(["blocked@example.com"]));
assert.deepEqual(Array.from(campDecisions,d=>d.action),["update","create","skip","skip"]);
assert.equal(campDecisions[0].id,oldCamp.id);
const campaignCalls=[];
const memberId="22222222-2222-4222-8222-222222222222",runId="33333333-3333-4333-8333-333333333333";
const campClient={query:async(sql,params=[])=>{
 campaignCalls.push({sql,params:Array.from(params)});
 if(sql.startsWith("SELECT id,name,source,source_id"))return {rows:[oldCamp]};
 if(sql.startsWith("SELECT email FROM public.crm_email_exclusions"))return {rows:[{email:"blocked@example.com"}]};
 if(sql.startsWith("INSERT INTO public.crm_prospects"))return {rows:[{id:memberId}]};
 if(sql.startsWith("INSERT INTO public.crm_import_runs"))return {rows:[{id:runId}]};
 return {rows:[]};
}};
const campPreview=await campaign.campaignCsv(campClient,campText,"preview",undefined,undefined);
assert.ok(!campaignCalls.some(q=>q.sql.startsWith("INSERT")));
const campSelection=Array.from(campPreview.decisions.filter(d=>d.action!=="skip"),({row,action,id})=>({row,action,id}));
await assert.rejects(()=>campaign.campaignCsv(campClient,campText,"apply",campSelection,"bad-plan"),/Vuelve a analizar/);
const importedCampaign=await campaign.campaignCsv(campClient,campText,"apply",campSelection,campPreview.plan);
assert.equal(importedCampaign.batchId,runId);
assert.equal(importedCampaign.created,1);
assert.equal(importedCampaign.updated,1);
assert.equal(importedCampaign.skipped,2);
assert.deepEqual(Array.from(importedCampaign.prospect_ids),[oldCamp.id,memberId]);
const insertedCampaign=campaignCalls.find(q=>q.sql.startsWith("INSERT INTO public.crm_prospects"));
assert.match(insertedCampaign.sql,/'ZZ'/);
assert.equal(insertedCampaign.params[5],null);
for(const view of ["rows","metrics","batch_preview"]){
 queries.length=0;
 await crm.GET({url:"https://example.com/api/local/admin/crm?view="+view+"&campaign_batch="+runId+"&limit=100"});
 const scoped=queries.find(q=>q.sql.includes("jsonb_array_elements_text"));
 assert.ok(scoped,"missing exact campaign predicate for "+view);
 assert.equal(scoped.params[0],runId);
 assert.match(scoped.sql,/r\.id=\$1::uuid/);
}
assert.match(crmUi,/Importación CSV/);
assert.match(crmUi,/setColumnFilters\(\{campaign_batch:id\}\)/);
console.log("CRM campaign CSV: optional country/email, duplicate and exclusion handling, exact persisted membership shared by rows, metrics and batch preview.");

assert.doesNotMatch(crmUi,/previewBatch\(|batchPermitted|Preparar envío/);
assert.match(crmUi,/onClick=\{\(\)=>void sendBatch\(\)\}/);
assert.match(crmUi,/sendFilteredBatch\(batchParams\.toString\(\),setBatchNotice/);
assert.match(crmRoute,/statement_timeout='20s'/);
assert.match(individualRoute,/skipped:true/);
const {sendFilteredBatch}=load(read("lib/crm-direct-send.ts"),{},{AbortController,setTimeout,clearTimeout,fetch});
const selected=[{id:"1",name:"Uno",email:"one@example.test"},{id:"2",name:"Dos",email:"two@example.test"},{id:"3",name:"Tres",email:"three@example.test"}];
const batchCalls=[],progress=[];
const fakeFetch=async(url,init)=>{
 batchCalls.push({url,init});
 if(url.includes("?"))return Response.json({recipients:selected});
 const message=JSON.parse(init.body);
 assert.equal(message.permitted,true);
 if(message.id==="2")return Response.json({error:"Excluido",skipped:true},{status:409});
 return Response.json({queued:true});
};
const batchResult=await sendFilteredBatch("view=batch_preview&country_code=MX&limit=3",x=>progress.push(x),()=>false,fakeFetch);
assert.equal(batchResult.total,3);assert.equal(batchResult.accepted,2);assert.equal(batchResult.skipped,1);assert.equal(batchResult.stopped,"");
assert.equal(batchCalls.length,4);assert.match(batchCalls[0].url,/country_code=MX&limit=3/);
assert.ok(progress.some(message=>message.includes("Enviando a Tres")));
let sendCalls=0;
const providerError=await sendFilteredBatch("view=batch_preview",()=>{},()=>false,async(url)=>{
 if(url.includes("?"))return Response.json({recipients:selected});
 sendCalls++;return Response.json({error:"Límite temporal"},{status:429});
});
assert.equal(sendCalls,1);assert.match(providerError.stopped,/Límite temporal/);
const stopped=await sendFilteredBatch("view=batch_preview",()=>{},()=>true,fakeFetch);
assert.equal(stopped.accepted,0);assert.equal(stopped.cancelled,true);
const empty=await sendFilteredBatch("view=batch_preview",()=>{},()=>false,async()=>Response.json({recipients:[]}));
assert.equal(empty.total,0);assert.equal(empty.selected,true);
const selectionFailed=await sendFilteredBatch("view=batch_preview",()=>{},()=>false,async()=>Response.json({error:"Tiempo de espera"},{status:503}));
assert.equal(selectionFailed.selected,false);assert.equal(selectionFailed.accepted,0);
console.log("CRM direct batch: one action, exact filters, skipped recipients, progress, cancellation and provider failures.");
