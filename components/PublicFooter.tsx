import Link from "next/link";
import {Brand} from "@/components/Brand";
import {publicLinks,publicHref,type PublicPage} from "@/lib/public-navigation";
import type {LandingLanguage} from "@/lib/landing-copy";
export function PublicFooter({lang="es",page}:{lang?:LandingLanguage;page?:PublicPage}){
 const en=lang==="en",prefix=en?"/en":"";
 return <footer className="shared-public-footer">
  <div className="container shared-public-footer-inner">
   <div className="shared-public-footer-brand"><Brand href={publicHref("customer",lang)}/><p>{en?"Small moments. More reasons to return.":"Pequeños momentos. Más motivos para volver."}</p></div>
   <nav className="shared-public-footer-main" aria-label={en?"Footer links":"Enlaces del pie de página"}>
    {publicLinks(lang).filter(item=>item.page!=="customer").map(item=><Link key={item.page} href={item.href} aria-current={page===item.page?"page":undefined}>{item.label}</Link>)}
    <Link href="/recursos" lang="es">{en?"Resources (ES)":"Recursos"}</Link>
    <Link href={prefix+"/nosotros"}>{en?"About us":"Nosotros"}</Link>
   </nav>
  </div>
  <div className="container shared-public-footer-bottom"><span>© {new Date().getFullYear()} Kreyvi</span><nav className="shared-public-footer-legal" aria-label={en?"Legal links":"Información legal"}><Link href={prefix+"/privacidad"}>{en?"Privacy":"Privacidad"}</Link><Link href={prefix+"/terminos"}>{en?"Terms":"Términos"}</Link></nav></div>
 </footer>;
}
