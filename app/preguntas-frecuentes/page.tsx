import {LaunchShell,launchLang,type LaunchProps} from "@/components/LaunchShell";
import {LaunchFaq} from "@/components/LaunchFaq";
import {publicMetadata} from "@/lib/public-metadata";
export async function generateMetadata({searchParams}:LaunchProps){const l=await launchLang(searchParams);return publicMetadata("/preguntas-frecuentes",l,l==="en"?"Frequently asked questions | Kreyvi":"Preguntas frecuentes | Kreyvi",l==="en"?"Answers about digital loyalty programs.":"Resuelve tus dudas sobre los programas de lealtad digital.");}
export default async function Page({searchParams}:LaunchProps){const lang=await launchLang(searchParams);return <LaunchShell lang={lang} title={lang==="en"?"Frequently asked questions":"Preguntas frecuentes"}><LaunchFaq lang={lang}/></LaunchShell>;}
