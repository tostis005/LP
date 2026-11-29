export type WheelPrize={label:string;chance:number};
export type WheelResult={won:boolean;prize_index?:number|null;prize_label?:string|null;token?:string};
type WheelSegment=WheelPrize&{index:number};

// Display only: equal sectors, original prize indexes retained for server results.
export function wheelSegments(options:readonly WheelPrize[],chance:number,forceLoss=false,fallbackLabel="Premio"):WheelSegment[]{
 const prizes=(options.length?options.map((p,index)=>({...p,index})):[{label:fallbackLabel,chance,index:0}]).filter(p=>p.chance>0);
 const loss:WheelSegment={label:"Sin premio",chance:Math.max(0,100-chance),index:-1};
 const n=prizes.length;
 if(!n)return Array.from({length:8},()=>loss);
 const hasLoss=chance<100||forceLoss;
 const repeats=hasLoss?(n===1?4:n<=3?2:1):(n<=2?8/n:n<=4?2:n===5?2:1);
 const winners=Array.from({length:n*repeats},(_,i)=>prizes[i%n]);
 if(!hasLoss)return winners;
 const losses=n<=2?4:n===3?2:n===4?4:Math.min(n,Math.max(1,12-n));
 const total=winners.length+losses;
 let next=0;
 return Array.from({length:total},(_,i)=>Math.floor((i+1)*losses/total)>Math.floor(i*losses/total)?loss:winners[next++]);
}
export function wheelResultSegment(segments:readonly {index:number}[],entry:WheelResult){
 const result=entry.won?(entry.prize_index??0):-1;
 const matches=segments.flatMap((s,i)=>s.index===result?[i]:[]);
 if(!matches.length)throw new Error("Resultado de ruleta no reconocido.");
 // Same entry always lands on the same copy, including after reload.
 let hash=0;
 for(const char of entry.token||"")hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
 return matches[hash%matches.length];
}
export function wheelStopAngle(segment:number,count:number,turns=6){
 if(!Number.isInteger(segment)||segment<0||segment>=count||count<2)throw new Error("Segmento no válido.");
 const center=(segment+.5)*360/count;
 return turns*360+(360-center);
}
