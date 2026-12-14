import type {Metadata} from "next";
import {publicMetadata} from "@/lib/public-metadata";
import {LandingHome} from "@/components/LandingHome";
import "../landing.css";
import {LandingLanguageSync} from "@/components/LandingLanguageSync";
import type {LandingLanguage} from "@/lib/landing-copy";

// Business landing, independent from the customer home.
export const dynamic="force-dynamic";
type Props={searchParams:Promise<{lang?:string|string[]}>};
async function language(searchParams:Props["searchParams"]):Promise<LandingLanguage>{
 const {lang}=await searchParams;
 return lang==="en"?"en":"es";
}
export async function generateMetadata({searchParams}:Props):Promise<Metadata>{
 const lang=await language(searchParams);
 return publicMetadata("/para-negocios",lang,lang==="en"?"Kreyvi | Turn visits into regular customers":"Kreyvi | Convierte visitas en clientes frecuentes",lang==="en"?"Create a digital loyalty program for your business without connecting your POS.":"Crea un programa de lealtad digital para tu negocio sin conectar tu caja o POS.");
}
export default async function BusinessLanding({searchParams}:Props){
 const lang=await language(searchParams);
 return <><LandingLanguageSync lang={lang}/><LandingHome lang={lang}/></>;
}
