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
export default function Resources(){return <div className="loi-site seo-site" lang="es"><LandingLanguageSync lang="es"/><PublicHeader lang="es" page="business"/><main className="seo-container seo-resource-index"><span className="seo-kicker">Recursos para negocios</span><h1>Ideas para que tus clientes vuelvan</h1><p>Explora soluciones de fidelización, programas de lealtad y consejos para tu negocio.</p><div className="seo-index-grid">{seoLandings.map(entry=><Link href={seoPath(entry.slug)} key={entry.slug}><span className="seo-kicker">{entry.eyebrow}</span><h2>{entry.title}</h2><p>{entry.description}</p><span className="seo-text-link">Descubrir <ArrowUpRight size={16}/></span></Link>)}</div></main><PublicFooter lang="es" page="business"/></div>}
