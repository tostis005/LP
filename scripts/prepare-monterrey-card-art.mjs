import {readFile,mkdir,writeFile} from "node:fs/promises";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import sharp from "sharp";
const root=new URL("../",import.meta.url);
const manifest=JSON.parse(await readFile(new URL("assets/monterrey-card-art/manifest.json",root),"utf8"));
const packs=Array.from({length:7},(_,i)=>"pack-"+String(i+1).padStart(2,"0")+".b64");
const encoded=(await Promise.all(packs.map(name=>readFile(new URL("assets/monterrey-card-art/"+name,root),"utf8")))).join("");
const assets=JSON.parse(gunzipSync(Buffer.from(encoded,"base64")).toString("utf8"));
const names=Object.values(manifest).map(url=>url.split("/").pop());
if(names.length!==20||Object.keys(assets).length!==20||new Set(names).size!==20||!names.every(name=>Object.hasOwn(assets,name)))throw Error("Incomplete Monterrey card artwork");
const dir=new URL("public/catalog/monterrey-card-art/",root);
await mkdir(dir,{recursive:true});
const hashes=new Set();
for(const name of names){
 if(!/^mty-demo-[a-z0-9-]+\.webp$/.test(name))throw Error("Unexpected card filename "+name);
 const bytes=Buffer.from(assets[name],"base64");
 const info=await sharp(bytes).metadata();
 if(info.format!=="webp"||info.width!==496||info.height!==310)throw Error("Invalid card artwork "+name);
 const hash=createHash("sha256").update(bytes).digest("hex");
 if(hashes.has(hash))throw Error("Repeated card artwork "+name);
 hashes.add(hash);
 await writeFile(new URL(name,dir),bytes);
}
console.log("20 distinct Monterrey card images validated and installed");
