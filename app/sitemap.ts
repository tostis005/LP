import type {MetadataRoute} from "next";
import {SEO_ORIGIN,seoLandings,seoPath} from "@/lib/seo-landings";
export default function sitemap():MetadataRoute.Sitemap{
 return ["/","/para-negocios","/contacto","/recursos",...seoLandings.map(entry=>seoPath(entry.slug))].map(path=>({url:SEO_ORIGIN+path}));
}
