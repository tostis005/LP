import type {MetadataRoute} from "next";
import {SEO_ORIGIN,seoLandings,seoPath} from "@/lib/seo-landings";
export default function sitemap():MetadataRoute.Sitemap{
 return ["/","/para-negocios","/contacto","/recursos","/mi-loyally","/demo","/nosotros","/preguntas-frecuentes","/kreyvi-vs-tarjeta-de-carton","/kreyvi-vs-tarjeta-en-wallet","/en","/en/para-negocios","/en/contacto","/en/mi-loyally","/en/demo","/en/nosotros","/en/preguntas-frecuentes","/en/kreyvi-vs-tarjeta-de-carton","/en/kreyvi-vs-tarjeta-en-wallet",...seoLandings.map(entry=>seoPath(entry.slug))].map(path=>({url:SEO_ORIGIN+path}));
}
