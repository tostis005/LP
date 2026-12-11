import {rangeDays,type ReportRange} from "@/lib/report-period";
import {ApiError} from "@/lib/server/db";
export function parseReportRange(from:unknown,to:unknown,days:number):ReportRange|null{
 if(from==null&&to==null)return null;
 if(typeof from!=="string"||typeof to!=="string"||rangeDays({from,to})!==days||days<1)throw new ApiError("Intervalo de fechas inválido.");
 return {from,to};
}
