import Link from "next/link";
import {ArrowUpRight,Check,ChartNoAxesCombined,Gift,HeartHandshake,ChevronRight} from "lucide-react";
import {PublicHeader} from "@/components/PublicHeader";
import {PublicFooter} from "@/components/PublicFooter";
import {LandingLanguageSync} from "@/components/LandingLanguageSync";
import {PublicExampleCard} from "@/components/PublicExampleCard";
import {BusinessDemo} from "@/components/BusinessGrowth";
import {SeoFeaturePreview} from "@/components/SeoFeaturePreview";
import {publicBusinessDemoHref} from "@/lib/public-navigation";
import {getSeoLanding,seoPath,type SeoLanding} from "@/lib/seo-landings";
const icons=[Gift,HeartHandshake,ChartNoAxesCombined];
export function SeoLandingPage({entry}:{entry:SeoLanding}){
 const related=entry.related.map(getSeoLanding).filter((item):item is SeoLanding=>!!item);
 const demo=publicBusinessDemoHref("es");
 return <div className="loi-site seo-site" lang="es"><LandingLanguageSync lang="es"/><PublicHeader lang="es" page="business"/>
 <main className="seo-main">
 <div className="seo-breadcrumb seo-container"><Link href="/para-negocios">Para negocios</Link><ChevronRight size={14}/><Link href="/recursos">Recursos</Link><ChevronRight size={14}/><span>{entry.eyebrow}</span></div>
 <section className="seo-hero"><div className="seo-container seo-hero-grid"><div className="seo-intro"><span className="seo-kicker">{entry.eyebrow}</span><h1>{entry.title}</h1><p>{entry.lead}</p><div className="seo-actions"><Link href={demo} className="seo-button">Solicitar demo <ArrowUpRight size={18}/></Link><a className="seo-outline" href="#como-empezar">Cómo empezar</a></div></div><div className="seo-demo"><span className="launch-example">Datos de ejemplo</span><span className="seo-demo-label">{entry.visual?"Explora esta funcionalidad":entry.interactive?"Crea tu tarjeta":"Así puede verse tu tarjeta"}</span>{entry.visual?<SeoFeaturePreview key={entry.slug} kind={entry.visual}/>:entry.interactive?<BusinessDemo lang="es"/>:<div className="loi-marketing-card seo-card-preview"><PublicExampleCard kind={entry.kind} lang="es" programType={entry.program}/></div>}<p>{entry.example}</p></div></div></section>
 <section className="seo-benefits seo-container" aria-label="Ventajas">{entry.benefits.map(([title,text],i)=>{const Icon=icons[i%icons.length];return <article key={title}><div className="seo-icon"><Icon size={22}/></div><div><h2>{title}</h2><p>{text}</p></div></article>})}</section>
 <section className="seo-container seo-guide"><div className="seo-guide-copy">{entry.sections.map(([title,text])=><article key={title}><h2>{title}</h2><p>{text}</p></article>)}</div><aside className="seo-aside" aria-label="Kreyvi para negocios"><span className="seo-kicker">Una plataforma</span><h2>De la primera compra a la siguiente visita</h2><ul>{["Diseño de tarjetas y recompensas","Ficha digital con menú y fotos","Campañas y experiencias con premios","Clientes, visitas y reportes"].map(item=><li key={item}><Check size={17}/><span>{item}</span></li>)}</ul><Link href="/para-negocios" className="seo-text-link">Descubre Kreyvi <ArrowUpRight size={16}/></Link>{entry.visual&&<div className="loi-marketing-card seo-card-preview seo-aside-card"><PublicExampleCard kind={entry.kind} lang="es" programType={entry.program}/></div>}</aside></section>
 <section id="como-empezar" className="seo-steps"><div className="seo-container"><span className="seo-kicker">En tres pasos</span><h2>Empieza por lo esencial</h2><div className="seo-step-grid">{entry.steps.map(([title,text],i)=><article key={title}><span className="seo-step-number">0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:entry.faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))}).replace(/</g,"\\u003c")}}/><section className="seo-container seo-faq"><h2>Preguntas frecuentes</h2>{entry.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section className="seo-container seo-cta-wrap"><div className="seo-cta"><div><span className="seo-kicker">Kreyvi para tu negocio</span><h2>Hagamos que tus clientes vuelvan.</h2><p>Cuéntanos qué necesitas y te enseñamos cómo adaptar Kreyvi a tu negocio.</p></div><Link href={demo} className="seo-button">Solicitar demo <ArrowUpRight size={18}/></Link></div></section>
 {related.length>0&&<section className="seo-container seo-related"><h2>También te puede interesar</h2><div>{related.map(item=><Link key={item.slug} href={seoPath(item.slug)}><span><small>{item.eyebrow}</small><strong>{item.title}</strong></span><ChevronRight size={18}/></Link>)}</div><Link href="/recursos" className="seo-text-link">Ver todos los recursos <ArrowUpRight size={16}/></Link></section>}
 </main><PublicFooter lang="es" page="business"/></div>;
}
