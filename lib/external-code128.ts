// Independent decoder for plain static Code 128. Validate start, stop and modulo-103 checksum.
// Do not reconstruct FNC/GS1 or control characters from printed digits.
const patterns="212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ").map(p=>Array.from(p,Number));
function error(runs:number[],i:number,p:number[]){if(i+p.length>runs.length)return Infinity;let total=0,modules=0;for(let j=0;j<p.length;j++){total+=runs[i+j];modules+=p[j]}const unit=total/modules;if(unit<.8)return Infinity;let sum=0;for(let j=0;j<p.length;j++){const e=Math.abs(runs[i+j]/unit-p[j]);if(e>.8)return Infinity;sum+=e}return sum/modules}
function decode(runs:number[]):string|undefined{for(let i=1;i+18<runs.length;i+=2){let start=-1,best=.18;for(let k=103;k<=105;k++){const e=error(runs,i,patterns[k]);if(e<best){start=k;best=e}}if(start<0)continue;const unit=runs.slice(i,i+6).reduce((a,b)=>a+b,0)/11;if(runs[i-1]<unit*5)continue;const words:number[]=[];for(let j=i+6;j+6<runs.length&&words.length<110;j+=6){if(error(runs,j,patterns[106])<.18&&runs[j+7]>=unit*5){if(words.length<2)break;const check=words.pop();if((start+words.reduce((s,v,n)=>s+v*(n+1),0))%103!==check)break;let set=start-103,out="",shift=false,valid=true;for(const v of words){const current=shift?1-set:set;shift=false;if(current===2&&v<100){out+=String(v).padStart(2,"0");continue}if(current!==2&&v<96){out+=String.fromCharCode(current===0&&v>=64?v-64:v+32);continue}if(v===99&&current!==2){set=2;continue}if(v===100&&current!==1){set=1;continue}if(v===101&&current!==0){set=0;continue}if(v===98&&current!==2){shift=true;continue}valid=false;break}if(valid&&!shift&&out&&/^[ -~]+$/.test(out))return out;break}let word=-1;best=.18;for(let k=0;k<103;k++){const e=error(runs,j,patterns[k]);if(e<best){word=k;best=e}}if(word<0)break;words.push(word)}}}
export function readPlainCode128(gray:Uint8ClampedArray,w:number,h:number):string|undefined{
 const seen=new Map<string,number>(),step=Math.max(1,Math.floor(h/180));
 for(let y=Math.floor(step/2);y<h;y+=step){for(const threshold of [128,96,160,192]){const runs=[20];let black=false;for(let x=0;x<w;x++){const next=gray[y*w+x]<threshold;if(next===black)runs[runs.length-1]++;else{runs.push(1);black=next}}if(black)runs.push(20);else runs[runs.length-1]+=20;const value=decode(runs)||decode(runs.slice().reverse());if(value){const prev=seen.get(value);if(prev!==undefined&&prev!==y)return value;seen.set(value,y);break}}}
}
// Numeric strings retain every digit, including leading zeros. Printable ASCII uses Code B.
export function plainCode128Runs(value:string):number[]{
 if(!/^[ -~]{1,100}$/.test(value))throw Error("Code 128 no compatible");
 const words:number[]=[];let start=104;
 if(/^\d+$/.test(value)&&value.length>=2){
  let from=0;if(value.length%2){words.push(value.charCodeAt(0)-32,99);from=1}else start=105;
  for(let i=from;i<value.length;i+=2)words.push(Number(value.slice(i,i+2)));
 }else for(const c of value)words.push(c.charCodeAt(0)-32);
 const check=(start+words.reduce((s,v,n)=>s+v*(n+1),0))%103;
 return [start,...words,check,106].flatMap(n=>patterns[n]);
}
