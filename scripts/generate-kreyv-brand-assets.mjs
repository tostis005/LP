import sharp from "sharp";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import path from "node:path";
const dir=path.join(process.cwd(),"public");
await mkdir(dir,{recursive:true});
const app=await readFile(path.join(dir,"kreyv-mark-v3.svg"));
const favicon=await readFile(path.join(dir,"kreyv-favicon-v3.svg"));
const badge=await readFile(path.join(dir,"kreyvi-notification-badge.svg"));
// Icono grande a color: K blanca con pata mostaza sobre vino; el badge de Android usa solo alfa.
await sharp(favicon,{density:384}).resize(192,192,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).png({compressionLevel:9}).toFile(path.join(dir,"kreyv-notification-icon-v2-192.png"));
await sharp(badge,{density:384}).resize(96,96,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).png({compressionLevel:9}).toFile(path.join(dir,"kreyv-notification-badge-v2-96.png"));
// Fondo opaco y símbolo dentro de la zona segura de la máscara adaptativa.
for(const [name,size] of [["kreyvi-install-k6-192.png",192],["kreyvi-install-k6-512.png",512],["kreyvi-apple-touch-k6.png",180],["kreyv-mark-v3-192.png",192],["kreyv-mark-v3-512.png",512],["kreyv-apple-touch-v3.png",180],["icon-192.png",192],["icon-512.png",512],["apple-touch-icon.png",180]]){
 await sharp(app,{density:512}).resize(size,size,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).png({compressionLevel:9}).toFile(path.join(dir,name));
}
// Give adaptive icon masks extra breathing room, without shrinking desktop artwork.
const maskable=app.toString("utf8").replace('transform="translate(10.2 10.2) scale(.94)"','transform="translate(27.2 27.2) scale(.84)"');
if(maskable===app.toString("utf8"))throw Error("Unexpected Kreyvi icon geometry");
await sharp(Buffer.from(maskable),{density:512}).resize(512,512).png({compressionLevel:9}).toFile(path.join(dir,"kreyvi-install-k6-maskable-512.png"));
for(const size of [16,32,48]){
 const image=await sharp(favicon,{density:384}).resize(size,size,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).png({compressionLevel:9}).toBuffer();
 for(const name of [`kreyv-favicon-v3-${size}.png`,`kreyvi-favicon-k6-${size}.png`])
  await writeFile(path.join(dir,name),image);
}
console.log("Kreyvi: favicon, iconos PWA y notificaciones generados desde la K oficial.");
