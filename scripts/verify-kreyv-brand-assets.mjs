import assert from "node:assert/strict";
import sharp from "sharp";
import {readFileSync,statSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url));
const pngs={"kreyvi-install-k6-192.png":[192,192],"kreyvi-install-k6-512.png":[512,512],"kreyvi-install-k6-maskable-512.png":[512,512],"kreyvi-apple-touch-k6.png":[180,180],"kreyvi-favicon-k6-16.png":[16,16],"kreyvi-favicon-k6-32.png":[32,32],"kreyvi-favicon-k6-48.png":[48,48],"kreyv-favicon-v3-16.png":[16,16],"kreyv-favicon-v3-32.png":[32,32],"kreyv-mark-v3-192.png":[192,192],"kreyv-mark-v3-512.png":[512,512],"kreyv-apple-touch-v3.png":[180,180],"kreyv-favicon-v3-48.png":[48,48],"icon-192.png":[192,192],"icon-512.png":[512,512],"apple-touch-icon.png":[180,180],"kreyv-notification-icon-v2-192.png":[192,192],"kreyv-notification-badge-v2-96.png":[96,96]};
for(const [name,[w,h]] of Object.entries(pngs)){
 const buf=read("public/"+name);
 assert.equal(buf.subarray(0,8).toString("hex"),"89504e470d0a1a0a","PNG corrupto: "+name);
 assert.equal(buf.readUInt32BE(16),w,"Ancho incorrecto: "+name);
 assert.equal(buf.readUInt32BE(20),h,"Alto incorrecto: "+name);
 assert.ok(buf.length>(w<=32?100:300),"PNG vacío: "+name);
}
for(const name of ["public/kreyv-mark-v3.svg","public/kreyv-favicon-v3.svg","public/icon.svg"]){
 const svg=read(name).toString("utf8");
 assert.match(svg,/fill="#5E1A2B"/);
 assert.match(svg,/id="kreyvi-symbol"/);
 assert.match(svg,/viewBox="0 0 340 340"/);
 assert.match(svg,/preserveAspectRatio="xMidYMid meet"/);
 assert.match(svg,/fill="#FFFFFF"/);
 assert.doesNotMatch(svg,/<circle\b/);
 assert.match(svg,/fill="#D9A23A"/);
}
const layout=read("app/layout.tsx").toString("utf8"),manifest=read("app/manifest.ts").toString("utf8"),sw=read("public/sw.js").toString("utf8");
assert.match(layout,/kreyv-favicon-v3.svg/);
assert.match(layout,/kreyvi-apple-touch-k6\.png/);
assert.match(layout,/manifest\.webmanifest\?v=kreyvi-k6/);
assert.match(manifest,/id:"\/app"/);
for(const [name,sizes,purpose] of [["kreyvi-install-k6-192.png","192x192","any"],["kreyvi-install-k6-512.png","512x512","any"],["kreyvi-install-k6-maskable-512.png","512x512","maskable"]]){
 assert.ok(manifest.includes(`{src:"/${name}",sizes:"${sizes}",type:"image/png",purpose:"${purpose}"}`),"Missing manifest icon: "+name);
}
for(const [current,legacy] of [["kreyvi-install-k6-192.png","kreyv-mark-v3-192.png"],["kreyvi-install-k6-512.png","kreyv-mark-v3-512.png"],["kreyvi-apple-touch-k6.png","kreyv-apple-touch-v3.png"]])
 assert.deepEqual(read("public/"+current),read("public/"+legacy),"PWA icon must match the official K: "+current);
const sender=read("lib/server/web-push.ts").toString("utf8");
for(const code of [sw,sender]){
 assert.match(code,/kreyv-notification-icon-v2-192\.png/,"La notificación debe usar la K a color.");
 assert.match(code,/kreyv-notification-badge-v2-96\.png/,"Android necesita un badge pequeño monocromo y transparente.");
}
const badge=await sharp(read("public/kreyv-notification-badge-v2-96.png")).ensureAlpha().raw().toBuffer({resolveWithObject:true});
assert.equal(badge.info.channels,4);
let visible=0,transparent=0;
for(let i=0;i<badge.data.length;i+=4){
 const alpha=badge.data[i+3];
 if(alpha===0)transparent++;
 if(alpha>128){
  visible++;
  assert.ok(badge.data[i]>=250&&badge.data[i+1]>=250&&badge.data[i+2]>=250,"El badge debe ser blanco, no una imagen a color.");
 }
}
assert.ok(transparent>1000&&visible>100,"El badge debe tener fondo transparente y la silueta visible.");
const notificationIcon=await sharp(read("public/kreyv-notification-icon-v2-192.png")).metadata();
assert.equal(notificationIcon.hasAlpha,true,"El icono a color debe conservar esquinas transparentes.");
console.log("OK: K de Kreyvi, icono a color y badge blanco con canal alfa válidos.");

// Validate the actual rasterized symbol, not just the PNG canvas. All variants must
// preserve the same geometry and be optically centered at small display sizes.
const sources=["kreyv-mark-v3.svg","kreyv-favicon-v3.svg","kreyvi-notification-badge.svg"];
const geometry=s=>[...s.matchAll(/<path fill="[^"]+" d="([^"]+)"/g)].map(m=>m[1]);
const reference=geometry(read("public/"+sources[0]).toString("utf8"));
assert.equal(reference.length,2);
for(const name of sources)assert.deepEqual(geometry(read("public/"+name).toString("utf8")),reference,"Mismatched K paths: "+name);
for(const name of ["kreyv-favicon-v3-16.png","kreyv-favicon-v3-32.png","kreyv-favicon-v3-48.png","kreyv-notification-icon-v2-192.png","kreyv-notification-badge-v2-96.png","kreyv-mark-v3-512.png","kreyvi-install-k6-192.png","kreyvi-install-k6-512.png","kreyvi-install-k6-maskable-512.png"]){
 const {data,info}=await sharp(read("public/"+name)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let x0=info.width,y0=info.height,x1=-1,y1=-1,white=0,gold=0;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  const p=(y*info.width+x)*4,[r,g,b,a]=data.subarray(p,p+4);
  const w=r>220&&g>220&&b>220, z=r>160&&g>100&&g<210&&b<110;
  if(a>160&&(w||z)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(w)white++;if(z)gold++;
   if(name.includes("maskable"))assert.ok(Math.hypot(x-(info.width-1)/2,y-(info.height-1)/2)<=info.width*.4,"Maskable K outside safe zone");}
 }
 assert.ok(white>0,"White K missing: "+name);
 if(!name.includes("badge"))assert.ok(gold>0,"Gold foot missing: "+name);
 const ratio=(x1-x0+1)/(y1-y0+1);
 assert.ok(ratio>.70&&ratio<1.10,"Squashed K: "+name+" "+ratio);
 assert.ok(Math.abs((x0+x1)/2-(info.width-1)/2)<info.width*.10,"Horizontal center: "+name);
 assert.ok(Math.abs((y0+y1)/2-(info.height-1)/2)<info.height*.10,"Vertical center: "+name);
 assert.ok(x0>=1&&y0>=1&&x1<info.width-1&&y1<info.height-1,"Clipped K: "+name);
}
console.log("OK: same centered K geometry at 16, 32, 48, 96, 192 and 512 px.");
