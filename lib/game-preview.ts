import type {WheelPrize} from "./campaign-wheel";
export type GameKind="wheel"|"scratch"|"surprise";
export function isGameKind(kind:string):kind is GameKind{return kind==="wheel"||kind==="scratch"||kind==="surprise"}
export type GamePrize=WheelPrize&{stock?:number;bonus_kind?:"coupon"|"stamps"|"points"|"cashback";bonus_units?:number};
export type GameResult={token:string;won:boolean;prize_kind?:string;bonus_kind?:GamePrize["bonus_kind"];bonus_units?:number;bonus_transaction_id?:string|null;prize_label?:string|null;prize_index?:number|null;expires_at:string;redeemed_at:string|null};
export function previewOptions(options:readonly GamePrize[],currency?:string):GamePrize[]{
 return options.length?options.map((o,i)=>({...o,label:o.label.trim()||(o.bonus_units&&o.bonus_kind&&o.bonus_kind!=="coupon"?(o.bonus_kind==="cashback"?(o.bonus_units/100).toFixed(2)+(currency?" "+currency:"")+" de cashback":o.bonus_units+(o.bonus_kind==="stamps"?" sellos extra":" puntos extra")):"Premio "+(i+1)),chance:Math.max(0,Number(o.chance)||0)})):[{label:"Premio de ejemplo",chance:50,stock:1}];
}
export function simulatedGameResult(options:readonly GamePrize[],won:boolean,index:number,validityDays:number):GameResult{
 const p=options[index];
 if(won&&(!p||p.chance<=0))throw new Error("Selecciona un premio con probabilidad mayor que cero.");
 return {token:"preview-"+index,won,prize_index:won?index:null,prize_label:won?p.label:null,bonus_kind:won?p.bonus_kind:undefined,bonus_units:won?p.bonus_units:undefined,bonus_transaction_id:won&&p.bonus_kind&&p.bonus_kind!=="coupon"?"preview":null,expires_at:new Date(Date.now()+Math.max(1,validityDays||7)*86400000).toISOString(),redeemed_at:null};
}
// Sample an actual scratch path, including intermediate points when a finger moves quickly.
export function markScratch(cells:Set<number>,from:{x:number;y:number},to:{x:number;y:number},radius:number,width=640,height=340,cols=32,rows=17){
 const dx=to.x-from.x,dy=to.y-from.y,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(radius/2)));
 for(let i=0;i<=steps;i++){const x=from.x+dx*i/steps,y=from.y+dy*i/steps;for(let row=Math.max(0,Math.floor((y-radius)/height*rows));row<Math.min(rows,Math.ceil((y+radius)/height*rows));row++)for(let col=Math.max(0,Math.floor((x-radius)/width*cols));col<Math.min(cols,Math.ceil((x+radius)/width*cols));col++){if(Math.hypot((col+.5)*width/cols-x,(row+.5)*height/rows-y)<=radius)cells.add(row*cols+col)}}
 return Math.min(1,cells.size/(cols*rows));
}
