import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { BarcodeFormat } from "@zxing/library";
const require=createRequire(import.meta.url);
const mod={exports:{}};
const source=readFileSync(new URL("../../lib/external-barcode-pixels.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
new Function("require","module","exports",outputText)(require,mod,mod.exports);
const {decodePixels,decodeQuickPixels}=mod.exports;
// Independent ITF fixture; no real user identifiers or images.
const patterns=["11331","31113","13113","33111","11313","31311","13311","11133","31131","13131"];
function fixture(value,top=21){
 const runs=[1,1,1,1];
 for(let i=0;i<value.length;i+=2){
  const a=patterns[Number(value[i])],b=patterns[Number(value[i+1])];
  for(let n=0;n<5;n++)runs.push(Number(a[n]),Number(b[n]));
 }
 runs.push(3,1,1);
 const width=runs.reduce((a,b)=>a+b,0)*3+100,height=180;
 const gray=new Uint8ClampedArray(width*height).fill(255);
 for(let y=top;y<top+53;y++){let x=50;for(let i=0;i<runs.length;i++){const w=runs[i]*3;if(i%2===0)gray.fill(0,y*width+x,y*width+x+w);x+=w}}
 return {gray,width,height};
}
for(const value of ["001234","0012345678","0012345678901234"]){
 const {gray,width,height}=fixture(value);
 const result=decodePixels(gray,width,height,BarcodeFormat.ITF);
 assert.equal(result.getText(),value);
 assert.equal(result.getBarcodeFormat(),BarcodeFormat.ITF);
}
// A sharp, centered live-frame fixture must succeed without exhaustive recovery.
for(const value of ["001234","0012345678","0012345678901234"]){
 const {gray,width,height}=fixture(value,64);
 const result=decodeQuickPixels(gray,width,height,BarcodeFormat.ITF);
 assert.equal(result.getText(),value);
 assert.equal(result.getBarcodeFormat(),BarcodeFormat.ITF);
}
const modal=readFileSync(new URL("../../components/ExternalCardModal.tsx",import.meta.url),"utf8");
assert.match(modal,/scanExternalQuick\(element,/);
assert.match(modal,/recoveryRegion\+\+/);
assert.match(modal,/setTimeout\(recover,80\)/);
const client=readFileSync(new URL("../../lib/client/external-barcode.ts",import.meta.url),"utf8");
assert.match(client,/interleaved2of5/);
assert.match(client,/rationalizedCodabar/);
console.log("External barcode regression: ITF preserves leading zeroes, variable lengths and off-centre rows.");
