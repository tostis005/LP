export async function growth<T>(input:Record<string,unknown>):Promise<T>{
 const r=await fetch("/api/local/growth",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(input),signal:AbortSignal.timeout(12000)});
 const x=await r.json();if(!r.ok)throw Error(x.error||"No se pudo completar la operación.");return x.value as T;
}
