import {BitArray,MultiFormatOneDReader,DecodeHintType,BarcodeFormat,MultiFormatReader,RGBLuminanceSource,BinaryBitmap,HybridBinarizer,type Result} from "@zxing/library";
export function grayscale(data:Uint8ClampedArray,width:number,height:number){
 const gray=new Uint8ClampedArray(width*height);
 for(let i=0,j=0;i<gray.length;i++,j+=4){const a=data[j+3]/255;gray[i]=Math.round((data[j]*.299+data[j+1]*.587+data[j+2]*.114)*a+255*(1-a))}
 return gray;
}
const supportedFormats=[BarcodeFormat.QR_CODE,BarcodeFormat.EAN_13,BarcodeFormat.EAN_8,BarcodeFormat.UPC_A,BarcodeFormat.UPC_E,BarcodeFormat.CODE_128,BarcodeFormat.CODE_39,BarcodeFormat.CODE_93,BarcodeFormat.ITF,BarcodeFormat.CODABAR,BarcodeFormat.DATA_MATRIX,BarcodeFormat.AZTEC,BarcodeFormat.PDF_417,BarcodeFormat.RSS_14,BarcodeFormat.RSS_EXPANDED];
const linearFormats=[BarcodeFormat.EAN_13,BarcodeFormat.EAN_8,BarcodeFormat.UPC_A,BarcodeFormat.UPC_E,BarcodeFormat.CODE_128,BarcodeFormat.CODE_39,BarcodeFormat.CODE_93,BarcodeFormat.ITF,BarcodeFormat.CODABAR,BarcodeFormat.RSS_14,BarcodeFormat.RSS_EXPANDED];
export const thoroughHints=(expected?:BarcodeFormat)=>new Map<DecodeHintType,unknown>([[DecodeHintType.TRY_HARDER,true],[DecodeHintType.POSSIBLE_FORMATS,expected===undefined?supportedFormats:[expected]],[DecodeHintType.ALLOWED_LENGTHS,Array.from({length:49},(_,i)=>4+i*2)],[DecodeHintType.RETURN_CODABAR_START_END,true]]);
// Fast path for a focused live frame: no exhaustive row recovery or TRY_HARDER.
export function decodeQuickPixels(gray:Uint8ClampedArray,width:number,height:number,expected?:BarcodeFormat):Result{
 const hints=thoroughHints(expected);hints.delete(DecodeHintType.TRY_HARDER);
 return new MultiFormatReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(gray,width,height))),hints);
}
export function decodePixels(gray:Uint8ClampedArray,width:number,height:number,expected?:BarcodeFormat):Result{
 const hints=thoroughHints(expected);
 // First use the normal multi-format reader with exhaustive row selection.
 try{return new MultiFormatReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(gray,width,height))),hints)}catch{}
 // Long phone screenshots often place narrow linear codes far away from the middle.
 // Sample all bands, ignore rows without enough contrast/transitions and decode real bar patterns.
 if(expected!==undefined&&!linearFormats.includes(expected))throw Error("No se encontró un código legible.");
 const rowHints=thoroughHints(expected);rowHints.set(DecodeHintType.POSSIBLE_FORMATS,expected===undefined?linearFormats:[expected]);
 // Keep independent state for each threshold and orientation (DataBar needs several rows).
 const readers=Array.from({length:6},()=>new MultiFormatOneDReader(rowHints));
 const matches=new Map<string,number>(),step=Math.max(1,Math.floor(height/80));
 function confirm(result:Result,y:number){const key=String(result.getBarcodeFormat())+":"+result.getText();const previous=matches.get(key);if(previous!==undefined&&previous!==y)return result;matches.set(key,y);return undefined;}
 for(let y=Math.floor(step/2);y<height;y+=step){
  const start=y*width;let lo=255,hi=0;
  for(let x=0;x<width;x++){const v=gray[start+x];if(v<lo)lo=v;if(v>hi)hi=v}
  if(hi-lo<70)continue;
  for(const [index,ratio] of [.5,.35,.65].entries()){
   const threshold=lo+(hi-lo)*ratio;
   // Add white quiet space only outside the existing image; never invent bars.
   const margin=Math.max(20,Math.ceil(width*.025)),row=new BitArray(width+margin*2);let changes=0,last=false;
   for(let x=0;x<width;x++){const black=gray[start+x]<threshold;if(black)row.set(x+margin);if(black!==last){changes++;last=black}}
   if(changes<14||changes>800)continue;
   try{const result=confirm(readers[index*2].decodeRow(y,row,rowHints),y);if(result)return result}catch{}
   row.reverse();try{const result=confirm(readers[index*2+1].decodeRow(y,row,rowHints),y);if(result)return result}catch{}
  }
 }
 throw Error("No se encontró un código legible.");
}
