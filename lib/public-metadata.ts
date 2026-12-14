import type {Metadata} from "next";
import {PUBLIC_SITE_URL} from "@/lib/public-url";
export function publicMetadata(path:string,lang:"es"|"en",title:string,description:string):Metadata{
 const es=PUBLIC_SITE_URL+path,en=PUBLIC_SITE_URL+"/en"+(path==="/"?"":path),url=lang==="en"?en:es;
 return {title,description,alternates:{canonical:url,languages:{"es-MX":es,en,"x-default":es}},openGraph:{type:"website",siteName:"Kreyvi",locale:lang==="en"?"en_US":"es_MX",title,description,url}};
}
