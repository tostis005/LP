"use client";
import bwipjs from "@bwip-js/browser";
import {BrowserMultiFormatReader} from "@zxing/browser";
import {BarcodeFormat,type Result} from "@zxing/library";
import type {ExternalCode,ExternalFormat} from "@/lib/external-card-types";
const formats:Partial<Record<BarcodeFormat,ExternalFormat>>={
 [BarcodeFormat.QR_CODE]:"qrcode",[BarcodeFormat.EAN_13]:"ean13",[BarcodeFormat.EAN_8]:"ean8",[BarcodeFormat.UPC_A]:"upca",[BarcodeFormat.UPC_E]:"upce",[BarcodeFormat.CODE_128]:"code128",[BarcodeFormat.CODE_39]:"code39",[BarcodeFormat.CODE_93]:"code93",[BarcodeFormat.ITF]:"itf",[BarcodeFormat.CODABAR]:"codabar",[BarcodeFormat.DATA_MATRIX]:"datamatrix",[BarcodeFormat.AZTEC]:"azteccode",[BarcodeFormat.PDF_417]:"pdf417"
};
export const incompatible="No hemos podido leer un código compatible con Kreyvi. Intenta otra vez con más luz o una imagen más clara.";
export function barcodeReader(){return new BrowserMultiFormatReader()}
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
export function verifiedExternalCode(result:Result):ExternalCode{
 const code=extract(result),canvas=document.createElement("canvas");
 try{renderExternalCode(canvas,code);const decoded=extract(barcodeReader().decodeFromCanvas(canvas));if(!equivalent(code,decoded))throw Error(incompatible);return code}
 finally{canvas.width=0;canvas.height=0}
}
export async function scanExternalPhoto(file:File){
 if(!file.type.startsWith("image/")||file.size>25*1024*1024)throw Error("Elige una imagen de hasta 25 MB.");
 const url=URL.createObjectURL(file);
 try{return verifiedExternalCode(await barcodeReader().decodeFromImageUrl(url))}
 finally{URL.revokeObjectURL(url)}
}
