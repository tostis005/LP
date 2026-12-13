import type {MetadataRoute} from "next";
import {SEO_ORIGIN} from "@/lib/seo-landings";
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:"*",allow:"/",disallow:["/api/","/admin/","/negocio/","/empleado/","/app/"]},sitemap:SEO_ORIGIN+"/sitemap.xml"};}
