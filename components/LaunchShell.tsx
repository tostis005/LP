import {PublicHeader} from "@/components/PublicHeader";
import {PublicFooter} from "@/components/PublicFooter";
import {LandingLanguageSync} from "@/components/LandingLanguageSync";
export type LaunchProps={searchParams:Promise<{lang?:string|string[]}>};
export async function launchLang(searchParams:LaunchProps["searchParams"]):Promise<"es"|"en">{return (await searchParams).lang==="en"?"en":"es";}
export function LaunchShell({lang,title,children,path}:{lang:"es"|"en";title:string;children:React.ReactNode;path?:string}){return <div lang={lang==="en"?"en":"es-MX"}><LandingLanguageSync lang={lang}/><PublicHeader lang={lang} path={path}/><main className="public-launch"><h1>{title}</h1>{children}</main><PublicFooter lang={lang}/></div>;}
