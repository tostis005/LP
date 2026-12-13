import type {Metadata} from "next";
import Link from "next/link";
import {ArrowUpRight} from "lucide-react";
import {PublicHeader} from "@/components/PublicHeader";
import {PublicFooter} from "@/components/PublicFooter";
import {LandingLanguageSync} from "@/components/LandingLanguageSync";
import {SEO_ORIGIN,seoLandings,seoPath} from "@/lib/seo-landings";
import "../landing.css";
import "../seo-landings.css";
export const metadata:Metadata={title:"Recursos de fidelización para negocios | Kreyvi",description:"Ideas y soluciones para crear programas de lealtad, tarjetas de fidelización y recompensas en tu negocio.",alternates:{canonical:SEO_ORIGIN+"/recursos"}};
const categories=[{title:"Soluciones de fidelización",entries:seoLandings.slice(0,4).concat(seoLandings.filter(e=>e.slug==="sistema-puntos-recompensas"||e.slug==="programa-cashback-comercios"))},{title:"Soluciones por tipo de negocio",entries:seoLandings.filter(e=>e.slug.startsWith("fidelizacion-"))},{title:"Herramientas para tu negocio",entries:seoLandings.filter(e=>e.visual&&e.category!=="guide"&&!e.slug.startsWith("fidelizacion-"))},{title:"Guías y estrategias",entries:seoLandings.filter(e=>e.category==="guide")}];
export default function Resources(){return <div className="loi-site seo-site" lang="es"><LandingLanguageSync lang="es"/><PublicHeader lang="es" page="business"/><main className="seo-container seo-resource-index"><span className="seo-kicker">Recursos para negocios</span><h1>Ideas para que tus clientes vuelvan</h1><p>Explora soluciones de fidelización, programas de lealtad y consejos para tu negocio.</p>{categories.map(category=><section className="seo-index-section" key={category.title}><h2>{category.title}</h2><div className="seo-index-grid">{category.entries.map(entry=><Link href={seoPath(entry.slug)} key={entry.slug}><span className="seo-kicker">{entry.eyebrow}</span><h2>{entry.title}</h2><p>{entry.description}</p><span className="seo-text-link">Descubrir <ArrowUpRight size={16}/></span></Link>)}</div></section>)}</main><PublicFooter lang="es" page="business"/></div>}
