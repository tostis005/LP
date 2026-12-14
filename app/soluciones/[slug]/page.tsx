import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {SeoLandingPage} from "@/components/SeoLandingPage";
import {SEO_ORIGIN,getSeoLanding,seoLandings,seoPath} from "@/lib/seo-landings";
import "../../landing.css";
import "../../seo-landings.css";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return seoLandings.filter(entry=>entry.category!=="guide").map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const entry=getSeoLanding((await params).slug);
 if(!entry||entry.category==="guide")return {title:"Página no encontrada",robots:{index:false,follow:true}};
 const url=SEO_ORIGIN+seoPath(entry.slug);
 return {title:entry.title+" | Kreyvi",description:entry.description,alternates:{canonical:url},robots:{index:true,follow:true},openGraph:{type:"website",locale:"es_MX",siteName:"Kreyvi",title:entry.title,description:entry.description,url}};
}
export default async function Page({params}:Props){const entry=getSeoLanding((await params).slug);if(!entry||entry.category==="guide")notFound();return <SeoLandingPage entry={entry}/>;}
