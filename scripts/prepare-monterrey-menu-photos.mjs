import {readFile,mkdir,writeFile} from "node:fs/promises";
import {gunzipSync} from "node:zlib";
const names=Array.from({length:7},(_,i)=>"pack-"+String(i+1).padStart(2,"0")+".b64");
const encoded=(await Promise.all(names.map(name=>readFile(new URL("../assets/monterrey-menu/"+name,import.meta.url),"utf8")))).join("");
const assets=JSON.parse(gunzipSync(Buffer.from(encoded,"base64")).toString("utf8"));
if(Object.keys(assets).length!==196)throw Error("Incomplete Monterrey image pack");
const dir=new URL("../public/catalog/monterrey-menu/",import.meta.url);
await mkdir(dir,{recursive:true});
for(const [name,value] of Object.entries(assets)){
 if(!/^[a-z0-9-]+\.webp$/.test(name))throw Error("Unexpected image file "+name);
 const bytes=Buffer.from(value,"base64");
 if(bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP")throw Error("Invalid WebP "+name);
 await writeFile(new URL(name,dir),bytes);
}
console.log("196 Monterrey dish thumbnails ready");
