export type WheelPrize={label:string;chance:number};
export type WheelResult={won:boolean;prize_index?:number|null;prize_label?:string|null};
export function wheelSegments(options:readonly WheelPrize[],chance:number){
 const prizes=options.length?options.map((p,index)=>({...p,index})): [{label:"Premio",chance,index:0}];
 return [...prizes,{label:"Sin premio",chance:Math.max(0,100-chance),index:-1}];
}
export function wheelResultSegment(segments:readonly {index:number}[],entry:WheelResult){
 const result=entry.won?(entry.prize_index??0):-1;
 const i=segments.findIndex(s=>s.index===result);
 if(i<0)throw new Error("Resultado de ruleta no reconocido.");
 return i;
}
export function wheelStopAngle(segment:number,count:number,turns=6){
 if(!Number.isInteger(segment)||segment<0||segment>=count||count<2)throw new Error("Segmento no válido.");
 const center=(segment+.5)*360/count;
 return turns*360+(360-center);
}
