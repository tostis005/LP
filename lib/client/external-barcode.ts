"use client";
import bwipjs from "@bwip-js/browser";
import {BrowserMultiFormatReader} from "@zxing/browser";
import {BarcodeFormat,type Result} from "@zxing/library";
import {readPlainCode128,plainCode128Runs} from "@/lib/external-code128";
import {decodePixels,decodeQuickPixels,grayscale,thoroughHints} from "@/lib/external-barcode-pixels";
import type {ExternalCode,ExternalFormat} from "@/lib/external-card-types";
const formats:Partial<Record<BarcodeFormat,ExternalFormat>>={
 [BarcodeFormat.QR_CODE]:"qrcode",[BarcodeFormat.EAN_13]:"ean13",[BarcodeFormat.EAN_8]:"ean8",[BarcodeFormat.UPC_A]:"upca",[BarcodeFormat.UPC_E]:"upce",[BarcodeFormat.CODE_128]:"code128",[BarcodeFormat.CODE_39]:"code39",[BarcodeFormat.CODE_93]:"code93",[BarcodeFormat.ITF]:"itf",[BarcodeFormat.CODABAR]:"codabar",[BarcodeFormat.DATA_MATRIX]:"datamatrix",[BarcodeFormat.AZTEC]:"azteccode",[BarcodeFormat.PDF_417]:"pdf417",[BarcodeFormat.RSS_14]:"databaromni",[BarcodeFormat.RSS_EXPANDED]:"databarexpanded"
};
export const incompatible="No hemos podido leer un código compatible con Kreyvi. Intenta otra vez con más luz o una imagen más clara.";
export function barcodeReader(){return new BrowserMultiFormatReader(thoroughHints())}
export function renderExternalCode(canvas:HTMLCanvasElement,code:ExternalCode){
 if(code.format==="code128"){const runs=plainCode128Runs(code.value),scale=3,margin=12*scale;canvas.width=runs.reduce((a,b)=>a+b,0)*scale+2*margin;canvas.height=150;const ctx=canvas.getContext("2d");if(!ctx)throw Error(regenerationFailed);ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#000";let x=margin;for(let i=0;i<runs.length;i++){const w=runs[i]*scale;if(i%2===0)ctx.fillRect(x,margin,w,canvas.height-2*margin);x+=w}return}
 const linear=["ean13","ean8","upca","upce","code128","code39","code93","itf","codabar","databaromni","databarexpanded"].includes(code.format);
 // The persisted symbology is not always the BWIPP encoder name.
 const bcid=code.format==="itf"?"interleaved2of5":code.format==="codabar"?"rationalizedCodabar":code.format==="code93"&&/[^0-9A-Z .$/+%\-]/.test(code.value)?"code93ext":code.format;
 const text=code.format==="databaromni"?"(01)"+code.value:code.value;
 bwipjs.toCanvas(canvas,{bcid,text,scale:3,paddingwidth:12,paddingheight:12,backgroundcolor:"FFFFFF",...(linear?{height:18}: {})});
}
function equivalent(a:ExternalCode,b:ExternalCode){return a.format===b.format&&a.value===b.value||(a.format==="upca"&&b.format==="ean13"&&b.value==="0"+a.value)||(b.format==="upca"&&a.format==="ean13"&&a.value==="0"+b.value)}
function validateCode(format:ExternalFormat|undefined,value:string):ExternalCode{
 if(!format||!value||value.includes("\u0000")||new TextEncoder().encode(value).length>2048)throw Error(incompatible);
 if(["code128","code39","code93","itf","codabar"].includes(format)&&(!/^[ -~]+$/.test(value)||value.length>100))throw Error(incompatible);
 if(format==="itf"&&(!/^\d{4,100}$/.test(value)||value.length%2!==0))throw Error(incompatible);
 if(format==="codabar"&&!/^[A-D][0-9\-$:/.+]+[A-D]$/.test(value))throw Error(incompatible);
 if(format==="databaromni"&&!/^\d{14}$/.test(value))throw Error(incompatible);
 if(format==="databarexpanded"&&!/^\(\d{2,4}\)[ -~]+$/.test(value))throw Error(incompatible);
 // Native Kreyvi membership and redemption codes belong to their original flow.
 if(/^kreyvi:/i.test(value)||/^https?:\/\/(?:www\.)?kreyvi(?:app)?\.com\/(?:t|p|unirse)\//i.test(value))throw Error("Esta es una tarjeta o código de Kreyvi. Añádela desde el comercio correspondiente.");
 return {format,value};
}
function extract(result:Result):ExternalCode{return validateCode(formats[result.getBarcodeFormat()],result.getText())}
export const regenerationFailed="Hemos leído el código, pero no hemos podido comprobar que se pueda reproducir correctamente. Esta tarjeta no se ha guardado.";
export function decodeCanvas(canvas:HTMLCanvasElement,prefer128=false,expected?:BarcodeFormat):ExternalCode{
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error(incompatible);
 const {width,height}=canvas;
 const gray=grayscale(ctx.getImageData(0,0,width,height).data,width,height);
 return decodeGray(gray,width,height,prefer128,expected);
}
function decodeGray(gray:Uint8ClampedArray,width:number,height:number,prefer128=false,expected?:BarcodeFormat):ExternalCode{
 if(prefer128){const value=readPlainCode128(gray,width,height);if(value)return validateCode("code128",value)}
 try{return extract(decodePixels(gray,width,height,expected))}catch(e){if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta"))throw e;if(expected===undefined||expected===BarcodeFormat.CODE_128){const value=readPlainCode128(gray,width,height);if(value)return validateCode("code128",value)}throw e}
}
// Both still photos and live video use the same independent Code128 fallback,
 // multi-format decoder and exact regeneration verification.
export function verifiedExternalPixels(gray:Uint8ClampedArray,width:number,height:number):ExternalCode{
 return verifyCode(decodeGray(gray,width,height,true));
}
export function verifiedDetectedCode(format:string,value:string):ExternalCode{
 const nativeFormats:Record<string,ExternalFormat>={qr_code:"qrcode",ean_13:"ean13",ean_8:"ean8",upc_a:"upca",upc_e:"upce",code_128:"code128",code_39:"code39",code_93:"code93",itf:"itf",codabar:"codabar",data_matrix:"datamatrix",aztec:"azteccode",pdf417:"pdf417",rss_14:"databaromni",rss_expanded:"databarexpanded",databar:"databaromni",databar_expanded:"databarexpanded"};
 return verifyCode(validateCode(nativeFormats[format],value));
}
export function verifiedExternalCode(result:Result):ExternalCode{
 return verifyCode(extract(result));
}
function verifyCode(code:ExternalCode):ExternalCode{
 const canvas=document.createElement("canvas");
 try{renderExternalCode(canvas,code);const expected=Object.entries(formats).find(([,format])=>format===code.format)?.[0];const decoded=decodeCanvas(canvas,code.format==="code128",expected===undefined?undefined:Number(expected) as BarcodeFormat);if(!equivalent(code,decoded))throw Error(regenerationFailed);return code}
 catch{throw Error(regenerationFailed)}
 finally{canvas.width=0;canvas.height=0}
}
// Direct live preview reading. A centered crop preserves detail while a second
// full-frame pass also finds codes outside the guide. Never run the exhaustive
// row/contrast search here: the next fresh camera frame is more valuable.
export function scanExternalQuick(source:CanvasImageSource,width:number,height:number,canvas:HTMLCanvasElement):ExternalCode|undefined{
 if(!width||!height)return;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return;
 const regions=[{w:Math.round(width*.94),h:Math.round(height*.60)},{w:width,h:height}];
 for(const r of regions){
  const w=Math.max(1,r.w),h=Math.max(1,r.h);
  const scale=Math.min(1,1100/Math.max(w,h));
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  ctx.drawImage(source,Math.floor((width-w)/2),Math.floor((height-h)/2),w,h,0,0,canvas.width,canvas.height);
  try{
   const gray=grayscale(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
   return verifiedExternalCode(decodeQuickPixels(gray,canvas.width,canvas.height));
  }catch(e){if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta"))throw e}
 }
}
// Imported photos retain the full recovery pipeline. Live video can request
// just one recovery region and then return to the newest camera frame.
export async function scanExternalImage(source:CanvasImageSource,width:number,height:number,active=()=>true,liveRegion?:number):Promise<ExternalCode>{
 if(!width||!height)throw Error(incompatible);
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
 if(!ctx)throw Error(incompatible);
 let failedVerification=false;
 type Region={x:number;y:number;w:number;h:number;rotate?:boolean;enhance?:boolean;limit?:number;upscale?:boolean};
 const full:Region={x:0,y:0,w:width,h:height};
 const region=(wr:number,hr:number,offset=0):Region=>{
  const w=Math.max(1,Math.round(width*wr)),h=Math.max(1,Math.round(height*hr));
  return {x:Math.floor((width-w)/2),y:Math.max(0,Math.min(height-h,Math.round((height-h)/2+height*offset))),w,h};
 };
 const band=Math.max(1,Math.ceil(height*.42));
 const regions:Region[]=[
  region(.90,.55),full,
  ...[0,.25,.5,.75,1].map(f=>({x:0,y:Math.round((height-band)*f),w:width,h:band})),
  {...full,rotate:true},
  {...region(.92,.58),enhance:true,limit:2600},
  {...full,enhance:true,limit:2600},
  {...region(.72,.72),enhance:true,limit:2600},
  {...region(.95,.55),rotate:true,enhance:true,limit:2600},
  {...full,rotate:true,enhance:true,limit:2600},
  ...[0,.25,.5,.75,1].map(f=>({x:Math.round((width-Math.ceil(width*.42))*f),y:0,w:Math.ceil(width*.42),h:height,rotate:true,enhance:true,limit:2400})),
  {...region(.9,.65),enhance:true,limit:2000,upscale:true},
  {...full,enhance:true,limit:2000,upscale:true}
 ];
 try{
  const selected=liveRegion===undefined?regions:[regions[liveRegion%regions.length]];
  for(const r of selected){
   if(!active())throw Error(incompatible);
   const limit=liveRegion===undefined?(r.limit||1800):Math.min(r.limit||1800,1800);
   const scale=Math.min(r.upscale?2:1,limit/Math.max(r.w,r.h));
   const cw=Math.max(1,Math.round(r.w*scale)),ch=Math.max(1,Math.round(r.h*scale));
   canvas.width=r.rotate?ch:cw;canvas.height=r.rotate?cw:ch;
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
   if(r.rotate){ctx.translate(ch,0);ctx.rotate(Math.PI/2)}
   ctx.drawImage(source,r.x,r.y,r.w,r.h,0,0,cw,ch);
   try{
    let decoded:ExternalCode;
    if(r.enhance){
     const gray=grayscale(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
     const histogram=new Uint32Array(256);for(const v of gray)histogram[v]++;
     const tail=Math.max(1,Math.floor(gray.length*.01));let lo=0,hi=255,total=0;
     while(lo<255&&(total+=histogram[lo])<tail)lo++;
     total=0;while(hi>0&&(total+=histogram[hi])<tail)hi--;
     if(hi-lo>=16)for(let i=0;i<gray.length;i++)gray[i]=Math.max(0,Math.min(255,Math.round((gray[i]-lo)*255/(hi-lo))));
     try{decoded=decodeGray(gray,canvas.width,canvas.height,liveRegion===undefined)}catch(e){
      if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta"))throw e;
      for(let i=0;i<gray.length;i++)gray[i]=255-gray[i];
      decoded=decodeGray(gray,canvas.width,canvas.height,liveRegion===undefined);
     }
    }else decoded=decodeCanvas(canvas,liveRegion===undefined);
    try{return verifyCode(decoded)}catch{failedVerification=true}
   }catch(e){if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta"))throw e}
   await new Promise<void>(resolve=>setTimeout(resolve,0));
  }
  throw Error(failedVerification?regenerationFailed:incompatible);
 }finally{canvas.width=0;canvas.height=0}
}
export async function scanExternalPhoto(file:File){
 if((file.type&&!file.type.startsWith("image/"))||file.size>25*1024*1024)throw Error("Elige una imagen de hasta 25 MB.");
 const url=URL.createObjectURL(file),image=new Image();
 try{
  await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(Error(incompatible));image.src=url});
  return await scanExternalImage(image,image.naturalWidth,image.naturalHeight);
 }finally{image.onload=null;image.onerror=null;image.removeAttribute("src");URL.revokeObjectURL(url)}
}
