import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {PublicHeader} from "@/components/PublicHeader";
import {PublicFooter} from "@/components/PublicFooter";
import {LandingLanguageSync} from "@/components/LandingLanguageSync";
import {publicBusinessContactHref,publicHref} from "@/lib/public-navigation";
import type {LandingLanguage} from "@/lib/landing-copy";
export const metadata:Metadata={title:"Kreyvi — Información para negocios",robots:{index:false,follow:true}};
/** Preserve old public URLs without publishing commercial rates. */
export default async function BusinessInformation({searchParams}:{searchParams:Promise<{lang?:string}>}){
 const lang:LandingLanguage=(await searchParams).lang==="en"?"en":"es",en=lang==="en";
 return <><LandingLanguageSync lang={lang}/><PublicHeader lang={lang} page="business"/><main className="pricing-page container"><div className="eyebrow">{en?"KREYVI FOR BUSINESSES":"KREYVI PARA NEGOCIOS"}</div><h1>{en?"Let's grow together.":"Crezcamos juntos."}</h1><p>{en?"Tell us about your business and we'll help you find the right loyalty program.":"Cuéntanos cómo es tu negocio y te ayudaremos a encontrar el programa de fidelización adecuado."}</p><div className="contact-actions"><Link href={publicBusinessContactHref(lang)} className="button button-dark">{en?"Request information":"Solicitar información"} <ArrowUpRight size={17}/></Link><Link href={publicHref("business",lang)} className="button button-outline">{en?"Explore Kreyvi":"Descubre Kreyvi"}</Link></div></main><PublicFooter lang={lang} page="business"/></>;
}
