"use client";
import bwipjs from "@bwip-js/browser";
import {BrowserMultiFormatReader} from "@zxing/browser";
import {BarcodeFormat,type Result} from "@zxing/library";
import {decodePixels,grayscale,thoroughHints} from "@/lib/external-barcode-pixels";
import type {ExternalCode,ExternalFormat} from "@/lib/external-card-types";
const formats:Partial<Record<BarcodeFormat,ExternalFormat>>={
 [BarcodeFormat.QR_CODE]:"qrcode",[BarcodeFormat.EAN_13]:"ean13",[BarcodeFormat.EAN_8]:"ean8",[BarcodeFormat.UPC_A]:"upca",[BarcodeFormat.UPC_E]:"upce",[BarcodeFormat.CODE_128]:"code128",[BarcodeFormat.CODE_39]:"code39",[BarcodeFormat.CODE_93]:"code93",[BarcodeFormat.ITF]:"itf",[BarcodeFormat.CODABAR]:"codabar",[BarcodeFormat.DATA_MATRIX]:"datamatrix",[BarcodeFormat.AZTEC]:"azteccode",[BarcodeFormat.PDF_417]:"pdf417"
};
export const incompatible="No hemos podido leer un código compatible con Kreyvi. Intenta otra vez con más luz o una imagen más clara.";
export function barcodeReader(){return new BrowserMultiFormatReader(thoroughHints())}
export function renderExternalCode(canvas:HTMLCanvasElement,code:ExternalCode){
 const linear=["ean13","ean8","upca","upce","code128","code39","code93","itf","codabar"].includes(code.format);
 bwipjs.toCanvas(canvas,{bcid:code.format,text:code.value,scale:3,paddingwidth:12,paddingheight:12,backgroundcolor:"FFFFFF",...(linear?{height:18}: {})});
}
function equivalent(a:ExternalCode,b:ExternalCode){return a.format===b.format&&a.value===b.value||(a.format==="upca"&&b.format==="ean13"&&b.value==="0"+a.value)||(b.format==="upca"&&a.format==="ean13"&&a.value==="0"+b.value)}
function extract(result:Result):ExternalCode{
 const format=formats[result.getBarcodeFormat()],value=result.getText();
 if(!format||!value||value.includes("\u0000")||new TextEncoder().encode(value).length>2048)throw Error(incompatible);
 if(["code128","code39","code93","itf","codabar"].includes(format)&&(!/^[ -~]+$/.test(value)||value.length>100))throw Error(incompatible);
 // Native Kreyvi membership and redemption codes belong to their original flow.
 if(/^kreyvi:/i.test(value)||/^https?:\/\/(?:www\.)?kreyvi(?:app)?\.com\/(?:t|p|unirse)\//i.test(value))throw Error("Esta es una tarjeta o código de Kreyvi. Añádela desde el comercio correspondiente.");
 return {format,value};
}
export const regenerationFailed="Hemos leído el código, pero no hemos podido comprobar que se pueda reproducir correctamente. Esta tarjeta no se ha guardado.";
export function decodeCanvas(canvas:HTMLCanvasElement):Result{
 const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error(incompatible);
 const {width,height}=canvas;
 return decodePixels(grayscale(ctx.getImageData(0,0,width,height).data,width,height),width,height);
}
export function verifiedExternalCode(result:Result):ExternalCode{
 const code=extract(result),canvas=document.createElement("canvas");
 try{renderExternalCode(canvas,code);const decoded=extract(decodeCanvas(canvas));if(!equivalent(code,decoded))throw Error(regenerationFailed);return code}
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
  let result:Result|undefined;
  // Full screenshot first, then overlapping horizontal strips and rotated images.
  // Keep resolution for thin bars, limit memory for very large camera photos.
  const attempt=(x:number,y:number,w:number,h:number,rotate=false)=>{
   const scale=Math.min(1,1800/Math.max(w,h));
   const cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
   canvas.width=rotate?ch:cw;canvas.height=rotate?cw:ch;
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
   if(rotate){ctx.translate(ch,0);ctx.rotate(Math.PI/2)}
   ctx.drawImage(image,x,y,w,h,0,0,cw,ch);
   try{return decodeCanvas(canvas)}catch{return undefined}
  };
  result=attempt(0,0,width,height);
  const band=Math.min(height,Math.ceil(height*.42));
  for(const y of [...new Set([0,Math.round((height-band)*.25),Math.round((height-band)*.5),Math.round((height-band)*.75),height-band])]){
   if(result)break;result=attempt(0,y,width,band);
  }
  if(!result)result=attempt(0,0,width,height,true);
  if(!result)throw Error(incompatible);
  return verifiedExternalCode(result);
 }finally{image.onload=null;image.onerror=null;image.removeAttribute("src");canvas.width=0;canvas.height=0;URL.revokeObjectURL(url)}
}
