// Device-only preferences; no location coordinates or history are sent to Kreyvi.
const preferenceKey=(user:string)=>"kreyvi:nearby:v1:"+user;
export const nativeApp=()=>typeof navigator!=="undefined"&&/\bKreyviNative\/1\.0\b/.test(navigator.userAgent);
export function nearbyEnabled(user:string){try{return nativeApp()&&localStorage.getItem(preferenceKey(user))==="yes";}catch{return false;}}
export function setNearbyEnabled(user:string,enabled:boolean){try{if(enabled)localStorage.setItem(preferenceKey(user),"yes");else localStorage.removeItem(preferenceKey(user));}catch{}}
export function metresBetween(a:number,b:number,c:number,d:number){
 if(![a,b,c,d].every(Number.isFinite)||Math.abs(a)>90||Math.abs(c)>90||Math.abs(b)>180||Math.abs(d)>180)return Infinity;
 const rad=Math.PI/180,deltaLat=(c-a)*rad,deltaLng=(d-b)*rad;
 const h=Math.sin(deltaLat/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin(deltaLng/2)**2;
 return 6371000*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
export function nearbyDistance(coords:Pick<GeolocationCoordinates,"latitude"|"longitude"|"accuracy">,lat:number,lng:number){
 const d=metresBetween(coords.latitude,coords.longitude,lat,lng);
 return Number.isFinite(coords.accuracy)&&coords.accuracy>=0&&coords.accuracy<=100&&d+coords.accuracy<=250?d:Infinity;
}
export function dismissedNearby(user:string,business:string){try{const t=Number(sessionStorage.getItem("kreyvi:nearby:dismiss:"+user+":"+business)||0);return Date.now()-t<7*86400000;}catch{return false;}}
export function dismissNearby(user:string,business:string){try{sessionStorage.setItem("kreyvi:nearby:dismiss:"+user+":"+business,String(Date.now()));}catch{}}
