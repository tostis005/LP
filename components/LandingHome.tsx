import {PUBLIC_BUSINESS_SECTORS} from "@/lib/public-business-sectors";
import Link from "next/link";
import {ArrowRight,ArrowUpRight,Check,Download} from "lucide-react";
import {PublicHeader} from "@/components/PublicHeader";
import {InstallGuide} from "@/components/InstallGuide";
import {PublicFooter} from "@/components/PublicFooter";
import {publicBusinessContactHref,publicBusinessDemoHref} from "@/lib/public-navigation";
import {BrandText} from "@/components/BrandText";
import {PublicExampleCard} from "@/components/PublicExampleCard";
import {BusinessGrowth,BusinessDemo} from "@/components/BusinessGrowth";
import {StampMark} from "@/components/StampMarks";
import {KreyvIcon} from "@/components/KreyvIcon";
import {LANDING_COPY,type LandingLanguage} from "@/lib/landing-copy";

const BENEFIT_ICONS=["premios","comercio","perfil","favoritos"] as const;

export function LandingHome({lang="es"}:{lang?:LandingLanguage}){
 const t=LANDING_COPY[lang];
 return <div className="loi-site">
  <PublicHeader lang={lang}/>
  <main>
   <section className="loi-hero" id="inicio">
    <div className="container loi-hero-layout">
     <div className="loi-hero-copy">
      <span className="loi-overline">{t.hero.eyebrow}</span>
      <h1>{t.hero.title} <em>{t.hero.accent}<svg className="loi-hero-underline" viewBox="0 0 300 16" fill="none" aria-hidden="true" preserveAspectRatio="none"><path d="M3 12 Q145 -3 297 8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"/></svg></em></h1>
      <p>{lang==="en"?"Turn shoppers into regulars and help new customers discover your business. All from one platform.":"Convierte compradores en clientes habituales y consigue que nuevas personas descubran tu negocio. Todo desde una sola plataforma."}</p>
      <div className="loi-hero-actions">
       <Link href={publicBusinessDemoHref(lang)} className="loi-button loi-button-main">{lang==="en"?"Request a demo":"Solicitar demo"} <ArrowUpRight size={19}/></Link>
       <Link href="#demo" className="loi-button loi-button-light">{lang==="en"?"Try a loyalty card":"Prueba una tarjeta"} <ArrowRight size={18}/></Link>
       <a href="/mi-loyally?instalar=1" className="loi-button loi-button-install"><Download size={18}/><BrandText value={lang==="en"?"Kreyvi on my phone":"Kreyvi en mi móvil"}/></a>
      </div>
      <div className="loi-hero-foot"><Check size={16}/><span>{t.hero.footBold}</span></div>
     </div>
     <div className="loi-hero-showcase" aria-label={t.hero.previewLabel}>
      <div className="loi-hero-orbit orbit-a" aria-hidden="true"/><div className="loi-hero-orbit orbit-b" aria-hidden="true"/>
      <div className="loi-showcase-caption">{t.hero.previewLabel}</div>
      <div className="loi-showcase-phone">
       <div className="loi-phone-status"><span>9:41</span><span>●●●</span></div>
       <div className="loi-phone-heading"><span>{t.hero.myCard}</span><span className="loi-phone-mini-icon"><KreyvIcon name="favoritos" size={17}/></span></div>
       
       <div className="loi-marketing-card loi-marketing-card-coffee"><PublicExampleCard kind="coffee" lang={lang}/></div>
       
       <div className="loi-phone-nav"><span className="active"><KreyvIcon name="mis-tarjetas" size={17}/> {t.hero.cardNav}</span><span><KreyvIcon name="comercio" size={17}/> {t.hero.businessNav}</span><span><KreyvIcon name="perfil" size={17}/> {t.hero.profileNav}</span></div>
      </div>
     </div>
    </div>
   </section>

   <section className="loi-capabilities" id="beneficios">
    <div className="container loi-benefit-strip" aria-label={lang==="en"?"Benefits":"Ventajas"}>
     {t.benefits.items.map((f,i)=><article key={f.title}><KreyvIcon name={BENEFIT_ICONS[i]} size={23}/><div><h3>{f.title}</h3><p>{f.text}</p></div></article>)}
    </div>
    <BusinessGrowth lang={lang} section="comparativa"/>
   </section>

   <section className="loi-design-section loi-product-section" id="personalizacion">
    <div className="container loi-design-layout">
     <div className="loi-design-preview">
      <div className="loi-design-preview-label">{t.design.previewLabel}</div>
      <BusinessDemo lang={lang}/>
      <div className="loi-stamp-library"><span>{t.design.iconsLabel}</span><div>{["cafeteria","hamburgueseria","restaurante","barberia","peluqueria","pizzeria","panaderia","taqueria","gimnasio","mascotas","floristeria","spa"].map(kind=><span key={kind}><StampMark kind={kind} size={25} color="#5E1A2B"/></span>)}</div></div>
     </div>
     <div className="loi-design-copy" id="como-funciona">
      <span className="loi-overline">{lang==="en"?"READY IN THREE STEPS":"EN TRES PASOS"}</span>
      <h2>{lang==="en"?"Your business. Your brand.":"Tu negocio. Tu marca."} <em>{lang==="en"?"Your rewards.":"Tus recompensas."}</em></h2>
      <p>{t.design.description} {lang==="en"?"Try a purchase on the interactive card.":"Prueba a registrar una compra en la tarjeta interactiva."}</p>
      <div className="loi-compact-steps">{t.how.items.map((step,i)=><article key={step.title}><span>0{i+1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div>
      <Link href={publicBusinessDemoHref(lang)} className="loi-button loi-button-main">{lang==="en"?"Request a demo":"Solicitar demo"} <ArrowUpRight size={18}/></Link>
     </div>
    </div>
   </section>

   <BusinessGrowth lang={lang} section="crecimiento"/>

   <section className="loi-section loi-operations" id="panel-negocio">
    <div className="container">
     <div className="loi-section-lead"><div><span className="loi-overline">{lang==="en"?"ONE PLATFORM, MORE OPPORTUNITIES":"UNA PLATAFORMA, MÁS OPORTUNIDADES"}</span><h2>{lang==="en"?"Everything you need to":"Todo lo que necesitas para"} <em>{lang==="en"?"grow your business.":"hacer crecer tu negocio."}</em></h2></div><p>{lang==="en"?"From the first visit to managing a whole chain, keep your customers and your business connected.":"Desde la primera visita hasta la gestión de toda una cadena, conecta a tus clientes con tu negocio."}</p></div>
     <div className="loi-operations-grid">
      <article id="comunidad" className="loi-operation-card"><KreyvIcon name="comercio" size={27}/><h3>{lang==="en"?"Attract and showcase":"Atrae y da visibilidad"}</h3><p>{lang==="en"?"Get discovered on the map and show your menu, photos, social links, hours and guest Wi-Fi in your business profile.":"Aparece en el mapa y muestra tu carta, fotos, redes sociales, horarios y WiFi de invitados en tu ficha."}</p><p>{lang==="en"?"Customers keep their favourite cards together in one app.":"Tus clientes reúnen las tarjetas de sus negocios favoritos en una sola app."}</p></article>
      <article className="loi-operation-card"><KreyvIcon name="premios" size={27}/><h3>{lang==="en"?"Connect and reward":"Conecta y premia"}</h3><p>{lang==="en"?"Reach opted-in customers through campaigns, reminders and offers. Create prize wheels, scratch cards and surprise boxes to encourage repeat visits.":"Crea campañas, recordatorios y ofertas para clientes que acepten recibirlos. Configura ruletas, rascas y cajas sorpresa con premios para incentivar las visitas."}</p><div className="loi-message-example"><small>{lang==="en"?"Example notification":"Ejemplo de aviso"}</small><strong>{lang==="en"?"You're one stamp away from your reward!":"¡Te falta un sello para conseguir tu premio!"}</strong></div></article>
      <article id="franquicias" className="loi-operation-card"><KreyvIcon name="perfil" size={27}/><h3>{lang==="en"?"Manage and measure":"Gestiona y mide"}</h3><p>{lang==="en"?"Review customer history, visits, sales and campaign results. Manage employees and permissions from your dashboard.":"Consulta el historial de clientes, visitas, ventas y rendimiento de campañas. Gestiona empleados y permisos desde tu panel."}</p><p>{lang==="en"?"For chains: shared loyalty cards, location-specific management and consolidated reports.":"Para cadenas: tarjeta compartida, gestión por establecimiento y reportes consolidados."}</p></article>
     </div>
     <div className="loi-sector-compact"><div><strong>{lang==="en"?"For every kind of business":"Para todo tipo de negocios"}</strong><p>{lang==="en"?"From a neighbourhood shop to a chain.":"Desde un comercio de barrio hasta una cadena."}</p></div><div className="loi-sector-chips">{PUBLIC_BUSINESS_SECTORS.map(sector=><span key={sector.value}><StampMark kind={sector.icon} size={18}/>{sector[lang]}</span>)}</div></div>
    </div>
   </section>

   <div className="loi-get-started">
    <BusinessGrowth lang={lang} section="preguntas"/>
    <div className="loi-business-install"><InstallGuide lang={lang}/></div>
   </div>

   <section className="loi-final-section" id="empezar"><div className="container"><div className="loi-final-card"><div><span className="loi-overline">{t.final.eyebrow}</span><h2>{t.final.first}<br/><em>{t.final.second}</em></h2><p>{lang==="en"?"Tell us about your business and discover how Kreyvi can help you attract customers and keep them coming back.":"Cuéntanos cómo es tu negocio y descubre cómo Kreyvi puede ayudarte a captar clientes y conseguir que vuelvan."}</p><div className="loi-final-actions"><Link href={publicBusinessDemoHref(lang)} className="loi-button loi-button-cream">{lang==="en"?"Request a demo":"Solicitar demo"} <ArrowUpRight size={19}/></Link><Link href={publicBusinessContactHref(lang)} className="loi-final-secondary">{lang==="en"?"Request access":"Solicitar acceso"} <ArrowRight size={17}/></Link><Link href="/acceder" className="loi-final-secondary">{t.final.secondary} <ArrowRight size={17}/></Link></div></div><div className="loi-final-deco" aria-hidden="true"><KreyvIcon name="premios" size={170}/><KreyvIcon name="recompensa" size={58}/></div></div></div></section>
  </main>
  <PublicFooter lang={lang} page="business"/>
 </div>;
}
