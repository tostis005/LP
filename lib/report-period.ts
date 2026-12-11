export type ReportRange={from:string;to:string};
export function rangeDays(range:ReportRange):number{
 const valid=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+"T00:00:00Z"))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
 if(!valid(range.from)||!valid(range.to))return 0;
 const n=(Date.parse(range.to+"T00:00:00Z")-Date.parse(range.from+"T00:00:00Z"))/86400000+1;
 return n>=1&&n<=365&&range.to<=new Date().toISOString().slice(0,10)?n:0;
}
export function rangeQuery(range?:ReportRange|null){return range?"&"+new URLSearchParams({from:range.from,to:range.to}).toString():""}
export function reportPeriodLabel(days:number,range?:ReportRange|null){return range?range.from.split("-").reverse().join("/")+" – "+range.to.split("-").reverse().join("/"):"Últimos "+days+" días"}
