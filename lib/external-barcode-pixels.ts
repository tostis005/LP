import {BitArray,Code128Reader,DecodeHintType,BarcodeFormat,MultiFormatReader,RGBLuminanceSource,BinaryBitmap,HybridBinarizer,type Result} from "@zxing/library";
export function grayscale(data:Uint8ClampedArray,width:number,height:number){
 const gray=new Uint8ClampedArray(width*height);
 for(let i=0,j=0;i<gray.length;i++,j+=4){const a=data[j+3]/255;gray[i]=Math.round((data[j]*.299+data[j+1]*.587+data[j+2]*.114)*a+255*(1-a))}
 return gray;
}
export const thoroughHints=()=>new Map<DecodeHintType,unknown>([[DecodeHintType.TRY_HARDER,true]]);
export function decodePixels(gray:Uint8ClampedArray,width:number,height:number):Result{
 const hints=thoroughHints();
 // First use the normal multi-format reader with exhaustive row selection.
 try{return new MultiFormatReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(gray,width,height))),hints)}catch{}
 // Long phone screenshots often place narrow linear codes far away from the middle.
 // Sample all bands, ignore rows without enough contrast/transitions and decode real bar patterns.
 const reader=new Code128Reader(),step=Math.max(1,Math.floor(height/120));
 for(let y=Math.floor(step/2);y<height;y+=step){
  const start=y*width;let lo=255,hi=0;
  for(let x=0;x<width;x++){const v=gray[start+x];if(v<lo)lo=v;if(v>hi)hi=v}
  if(hi-lo<70)continue;
  for(const ratio of [.5,.35,.65]){
   const threshold=lo+(hi-lo)*ratio;
   // Add white quiet space only outside the existing image; never invent bars.
   const margin=20,row=new BitArray(width+margin*2);let changes=0,last=false;
   for(let x=0;x<width;x++){const black=gray[start+x]<threshold;if(black)row.set(x+margin);if(black!==last){changes++;last=black}}
   if(changes<28||changes>400)continue;
   try{return reader.decodeRow(y,row,hints)}catch{}
   row.reverse();try{return reader.decodeRow(y,row,hints)}catch{}
  }
 }
 throw Error("No se encontró un código legible.");
}
