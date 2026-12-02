import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read=path=>readFileSync(path,"utf8");
const form=read("components/BusinessOffersPanel.tsx");
const route=read("app/api/local/offers/route.ts");
const sw=read("public/sw.js");
const sender=read("lib/server/web-push.ts");
const login=read("app/acceder/page.tsx");
const frame=read("components/AppFrame.tsx");
const migration=read("db/migrations/320_offer_start_is_validity_not_send_time.sql");

assert.match(form,/\["notice","Aviso o novedad"\]/);
assert.match(form,/\["offer","Oferta o promoción"\]/);
assert.doesNotMatch(form,/<option value="news">/);
assert.doesNotMatch(form,/Guardar borrador/);
assert.doesNotMatch(form,/Quedará pendiente de facturar/);
assert.match(form,/Precio total de la campaña/);
assert.match(form,/PRECIO TOTAL DE LA CAMPAÑA/);
assert.match(form,/action:detailId\?"edit":saveOnly\?"create":"create_send"/);
assert.match(form,/await deliver\(created.id,created.campaigns\)/);
assert.match(route,/input.action==="create_send"/);
assert.match(route,/public.confirm_offer_campaign/);
assert.match(route,/return \{id,channels:prepared,campaigns:/);
assert.match(migration,/v_until<CURRENT_DATE/);
assert.doesNotMatch(migration,/v_from>CURRENT_DATE/);
assert.match(login,/setLoginTarget\(candidate\)/);
assert.match(frame,/acceder\?next=/);
assert.match(sender,/item.offer_id\?"\/app\/novedades\/"/);assert.match(sender,/item.reward_token\?"\/app\/premios\?premio="/);

const listeners={};
const events=[];
let focused=0;
const appOrigin="https://example.kreyv.test";
const id="123e4567-e89b-42d3-a456-426614174000";
const page="/app/novedades/"+id;
const registration={
 showNotification:async(title,opts)=>{events.push({title,opts});}
};
const worker={
 location:{origin:appOrigin},
 registration,
 addEventListener(name,fn){listeners[name]=fn;},
 clients:{
  matchAll:async()=>[],
  openWindow:async url=>{
   events.push({opened:url});
   return {focus:async()=>{focused++}};
  }
 }
};
vm.runInNewContext(sw,{self:worker,URL,console,caches:{}},{filename:"sw.js"});
assert.equal(typeof listeners.push,"function");
assert.equal(typeof listeners.notificationclick,"function");
let display;
listeners.push({
 data:{json:()=>({title:"Oferta KREYVI",body:"Consulta el detalle",url:page})},
 waitUntil(task){display=task}
});
await display;
assert.equal(events[0].opts.data.url,page);
assert.match(events[0].opts.icon,/kreyv-notification-icon-v2-192\.png/);
assert.match(events[0].opts.badge,/kreyv-notification-badge-v2-96\.png/);
let navigation,closed=false;
listeners.notificationclick({
 notification:{data:{url:page},close(){closed=true}},
 waitUntil(task){navigation=task}
});
await navigation;
assert.equal(closed,true);
assert.equal(events[1].opened,appOrigin+page,"La notificación debe abrir el detalle y no la portada");
assert.equal(focused,1);

console.log("OK: dos tipos, envío en una confirmación, precio limpio, logo Android y apertura directa del aviso.");

const invalidations=[];worker.clients.matchAll=async()=>[{postMessage:data=>invalidations.push(data)}];
listeners.push({data:{json:()=>({title:"Sellos",body:"Nuevo saldo",url:"/app?card="+id})},waitUntil(task){display=task}});
await display;assert.equal(invalidations.length,1);assert.equal(invalidations[0].type,"KREYVI_CARD_CHANGED");assert.deepEqual(Object.keys(invalidations[0]),["type"],"Push only invalidates, never supplies trusted customer data.");

assert.match(form,/<CampaignAudienceBuilder/);assert.match(form,/Guardar para más adelante/);assert.match(form,/audience_hash/);assert.match(route,/public.save_offer_audience/);

invalidations.length=0;
listeners.push({data:{json:()=>({title:"Promoción",url:page})},waitUntil(task){display=task}});
await display;assert.equal(invalidations[0].type,"KREYVI_INBOX_CHANGED");assert.deepEqual(Object.keys(invalidations[0]),["type"]);
assert.match(sender,/urgency:item.delivery_id.startsWith\("test-"\)\?"high":item.membership_id\|\|item.offer_id\?"high":"normal"/);

 // Confirmation must initiate real push after the authorised database transaction.
 const confirmRoute=read("app/api/local/offers/send/route.ts");
 assert.match(route,/const created=await asActor[\s\S]*?\n  \}\);[\s\S]*?await dispatchCampaignPush\(push.id,created.id,1\)/);
 assert.match(confirmRoute,/confirm_offer_campaign[\s\S]*?const after=await snapshot\(actor,id\)[\s\S]*?await dispatchCampaignPush\(push.id,id,1\)/);
 const dispatch=read("lib/server/campaign-push.ts");
 const testRoute=read("app/api/local/push/test/route.ts");
 assert.match(dispatch,/await sendWebPush\(/);
 assert.match(testRoute,/await sendWebPush\(/);
 assert.match(form,/const sent=final.campaigns.reduce/);
 assert.match(form,/const failed=final.campaigns.reduce/);
