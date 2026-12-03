"use client";
import bwipjs from "@bwip-js/browser";
import {BrowserMultiFormatReader} from "@zxing/browser";
import {BarcodeFormat,type Result} from "@zxing/library";
import {readPlainCode128,plainCode128Runs} from "@/lib/external-code128";
import {decodePixels,grayscale,thoroughHints} from "@/lib/external-barcode-pixels";
import type {ExternalCode,ExternalFormat} from "@/lib/external-card-types";
const formats:Partial<Record<BarcodeFormat,ExternalFormat>>={
 [BarcodeFormat.QR_CODE]:"qrcode",[BarcodeFormat.EAN_13]:"ean13",[BarcodeFormat.EAN_8]:"ean8",[BarcodeFormat.UPC_A]:"upca",[BarcodeFormat.UPC_E]:"upce",[BarcodeFormat.CODE_128]:"code128",[BarcodeFormat.CODE_39]:"code39",[BarcodeFormat.CODE_93]:"code93",[BarcodeFormat.ITF]:"itf",[BarcodeFormat.CODABAR]:"codabar",[BarcodeFormat.DATA_MATRIX]:"datamatrix",[BarcodeFormat.AZTEC]:"azteccode",[BarcodeFormat.PDF_417]:"pdf417"
};
export const incompatible="No hemos podido leer un código compatible con Kreyvi. Intenta otra vez con más luz o una imagen más clara.";
export function barcodeReader(){return new BrowserMultiFormatReader(thoroughHints())}
export function renderExternalCode(canvas:HTMLCanvasElement,code:ExternalCode){
 if(code.format==="code128"){const runs=plainCode128Runs(code.value),scale=3,margin=12*scale;canvas.width=runs.reduce((a,b)=>a+b,0)*scale+2*margin;canvas.height=150;const ctx=canvas.getContext("2d");if(!ctx)throw Error(regenerationFailed);ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#000";let x=margin;for(let i=0;i<runs.length;i++){const w=runs[i]*scale;if(i%2===0)ctx.fillRect(x,margin,w,canvas.height-2*margin);x+=w}return}
 const linear=["ean13","ean8","upca","upce","code128","code39","code93","itf","codabar"].includes(code.format);
 bwipjs.toCanvas(canvas,{bcid:code.format,text:code.value,scale:3,paddingwidth:12,paddingheight:12,backgroundcolor:"FFFFFF",...(linear?{height:18}: {})});
}
function equivalent(a:ExternalCode,b:ExternalCode){return a.format===b.format&&a.value===b.value||(a.format==="upca"&&b.format==="ean13"&&b.value==="0"+a.value)||(b.format==="upca"&&a.format==="ean13"&&a.value==="0"+b.value)}
function validateCode(format:ExternalFormat|undefined,value:string):ExternalCode{
 if(!format||!value||value.includes("\u0000")||new TextEncoder().encode(value).length>2048)throw Error(incompatible);
 if(["code128","code39","code93","itf","codabar"].includes(format)&&(!/^[ -~]+$/.test(value)||value.length>100))throw Error(incompatible);
 // Native Kreyvi membership and redemption codes belong to their original flow.
 if(/^kreyvi:/i.test(value)||/^https?:\/\/(?:www\.)?kreyvi(?:app)?\.com\/(?:t|p|unirse)\//i.test(value))throw Error("Esta es una tarjeta o código de Kreyvi. Añádela desde el comercio correspondiente.");
 return {format,value};
}
function extract(result:Result):ExternalCode{return validateCode(formats[result.getBarcodeFormat()],result.getText())}
export const regenerationFailed="Hemos leído el código, pero no hemos podido comprobar que se pueda reproducir correctamente. Esta tarjeta no se ha guardado.";
export function decodeCanvas(canvas:HTMLCanvasElement,prefer128=false):ExternalCode{
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error(incompatible);
 const {width,height}=canvas;
 const gray=grayscale(ctx.getImageData(0,0,width,height).data,width,height);
 return decodeGray(gray,width,height,prefer128);
}
function decodeGray(gray:Uint8ClampedArray,width:number,height:number,prefer128=false):ExternalCode{
 if(prefer128){const value=readPlainCode128(gray,width,height);if(value)return validateCode("code128",value)}
 try{return extract(decodePixels(gray,width,height))}catch(e){if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta"))throw e;const value=readPlainCode128(gray,width,height);if(value)return validateCode("code128",value);throw e}
}
// Both still photos and live video use the same independent Code128 fallback,
 // multi-format decoder and exact regeneration verification.
export function verifiedExternalPixels(gray:Uint8ClampedArray,width:number,height:number):ExternalCode{
 return verifyCode(decodeGray(gray,width,height,true));
}
export function verifiedDetectedCode(format:string,value:string):ExternalCode{
 const nativeFormats:Record<string,ExternalFormat>={qr_code:"qrcode",ean_13:"ean13",ean_8:"ean8",upc_a:"upca",upc_e:"upce",code_128:"code128",code_39:"code39",code_93:"code93",itf:"itf",codabar:"codabar",data_matrix:"datamatrix",aztec:"azteccode",pdf417:"pdf417"};
 return verifyCode(validateCode(nativeFormats[format],value));
}
export function verifiedExternalCode(result:Result):ExternalCode{
 return verifyCode(extract(result));
}
function verifyCode(code:ExternalCode):ExternalCode{
 const canvas=document.createElement("canvas");
 try{renderExternalCode(canvas,code);const decoded=decodeCanvas(canvas,code.format==="code128");if(!equivalent(code,decoded))throw Error(regenerationFailed);return code}
 catch{throw Error(regenerationFailed)}
 finally{canvas.width=0;canvas.height=0}
}
export async function scanExternalPhoto(file:File){
 if((file.type&&!file.type.startsWith("image/"))||file.size>25*1024*1024)throw Error("Elige una imagen de hasta 25 MB.");
 const url=URL.createObjectURL(file),image=new Image(),canvas=document.createElement("canvas");
 try{
  await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(Error(incompatible));image.src=url});
  const width=image.naturalWidth,height=image.naturalHeight;if(!width||!height)throw Error(incompatible);
  const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error(incompatible);
  let result:ExternalCode|undefined,failedVerification=false;
  // Full screenshot first, then overlapping horizontal strips and rotated images.
  // Keep resolution for thin bars, limit memory for very large camera photos.
  const attempt=(x:number,y:number,w:number,h:number,rotate=false)=>{
   const scale=Math.min(1,1800/Math.max(w,h));
   const cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
   canvas.width=rotate?ch:cw;canvas.height=rotate?cw:ch;
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
   if(rotate){ctx.translate(ch,0);ctx.rotate(Math.PI/2)}
   ctx.drawImage(image,x,y,w,h,0,0,cw,ch);
   try{const decoded=decodeCanvas(canvas,true);try{return verifyCode(decoded)}catch{failedVerification=true;return undefined}}catch(e){if(e instanceof Error&&e.message.startsWith("Esta es una tarjeta"))throw e;return undefined}
  };
  result=attempt(0,0,width,height);
  const band=Math.min(height,Math.ceil(height*.42));
  for(const y of [...new Set([0,Math.round((height-band)*.25),Math.round((height-band)*.5),Math.round((height-band)*.75),height-band])]){
   if(result)break;result=attempt(0,y,width,band);
  }
  if(!result)result=attempt(0,0,width,height,true);
  if(!result)throw Error(failedVerification?regenerationFailed:incompatible);
  return result;
 }finally{image.onload=null;image.onerror=null;image.removeAttribute("src");canvas.width=0;canvas.height=0;URL.revokeObjectURL(url)}
}
