// City-centre reference data: GeoNames (CC BY 4.0), via cities.json.
// Never persist these as business coordinates. Ambiguous city names are not guessed.
type City={country:string;name:string;lat:string|number;lng:string|number};
type Location={lat:number;lng:number};
const normalize=(v:string)=>v.normalize("NFD").replace(/\p{M}/gu,"").trim().toLowerCase().replace(/\s+/g," ");
const aliases:Record<string,string>={"PL:warsaw":"warszawa","PL:krakow":"krakow","ES:vinaroz":"vinaros","US:washington, dc":"washington","GB:bishop's stortford":"bishops stortford","ES:pola de laviana":"pola de laviana"};
let index:Map<string,Location[]>|undefined;
export function cityLocations(country:string,city:string):Location|null {
 if(!/^[A-Z]{2}$/.test(country)||country==="ZZ"||!city?.trim())return null;
 if(!index){
  const imported=require("cities.json") as City[]|{default:City[]};
  const cities=Array.isArray(imported)?imported:imported.default;
  index=new Map();
  for(const item of cities){
   const lat=Number(item.lat),lng=Number(item.lng);
   if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)continue;
   const key=item.country+":"+normalize(item.name),entry={lat,lng};
   const previous=index.get(key);
   if(previous)previous.push(entry);else index.set(key,[entry]);
  }
 }
 const key=country+":"+normalize(city);
 const matches=index.get(key)||index.get(country+":"+ (aliases[key]||""));
 if(!matches?.length)return null;
 const first=matches[0];
 // Nearby duplicate settlements can share a city-level point; distant homonyms cannot.
 if(matches.some(p=>Math.abs(p.lat-first.lat)>0.2||Math.abs(p.lng-first.lng)>0.2))return null;
 return first;
}
