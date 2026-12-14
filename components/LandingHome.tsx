import {OwnerLaunchPreview} from "@/components/OwnerLaunchPreview";
import {LaunchFaq} from "@/components/LaunchFaq";
import {PUBLIC_BUSINESS_SECTORS} from "@/lib/public-business-sectors";
import Link from "next/link";
import {ArrowRight,ArrowUpRight,Bell,Check,Download} from "lucide-react";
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
      <p>{lang==="en"?"Create your loyalty program in under 5 minutes. Just a QR code and your team’s phone, without connecting your POS.":"Crea tu programa de lealtad en menos de 5 minutos. Solo necesitas un QR y el celular de tu equipo, sin conectar tu caja o POS."}</p>
      <div className="loi-hero-actions">
       <Link href={publicBusinessDemoHref(lang)} className="loi-button loi-button-main">{lang==="en"?"Book a demo":"Agendar demo"} <ArrowUpRight size={19}/></Link>
       <Link href="#demo" className="loi-button loi-button-light">{lang==="en"?"Try a loyalty card":"Prueba una tarjeta"} <ArrowRight size={18}/></Link>
       <a href="/mi-loyally?instalar=1" className="loi-button loi-button-install"><Download size={18}/><BrandText value={lang==="en"?"Kreyvi on my phone":"Kreyvi en mi celular"}/></a>
      </div>
      <div className="loi-hero-foot"><Check size={16}/><span>{t.hero.footBold}</span></div>
     </div>
     <div className="loi-hero-showcase" aria-label={t.hero.previewLabel}>
      <div className="loi-hero-orbit orbit-a" aria-hidden="true"/><div className="loi-hero-orbit orbit-b" aria-hidden="true"/>
      <div className="loi-showcase-caption">{lang==="en"?"Loyalty card preview":"Vista de la tarjeta"}</div>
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
     <div className="loi-design-copy loi-product-intro" id="como-funciona">
      <span className="loi-overline">{lang==="en"?"TRY KREYVI":"PRUEBA KREYVI"}</span>
      <h2>{lang==="en"?"Your business. Your brand.":"Tu negocio. Tu marca."} <em>{lang==="en"?"Your rewards.":"Tus recompensas."}</em></h2>
      <p>{lang==="en"?"Choose a background and a stamp. Simulate a purchase and watch your card fill up.":"Elige un fondo y un sello. Simula una compra y comprueba cómo se llena tu tarjeta."}</p>
     </div>
     <div className="loi-design-preview">
      <div className="loi-design-preview-label">{lang==="en"?"Create a card in seconds":"Crea una tarjeta en segundos"}</div>
      <BusinessDemo lang={lang}/>
     </div>
     <div className="loi-product-actions">
      <div className="loi-compact-steps">{t.how.items.map((step,i)=><article key={step.title}><span>0{i+1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}</div>
      <Link href={publicBusinessDemoHref(lang)} className="loi-button loi-button-main">{lang==="en"?"Book a demo":"Agendar demo"} <ArrowUpRight size={18}/></Link>
     </div>
    </div>
   </section>

   <OwnerLaunchPreview lang={lang}/>
   <BusinessGrowth lang={lang} section="crecimiento"/>

   <section className="loi-section loi-operations" id="panel-negocio">
    <div className="container">
     <div className="loi-section-lead"><div><span className="loi-overline">{lang==="en"?"ONE PLATFORM, MORE OPPORTUNITIES":"UNA PLATAFORMA, MÁS OPORTUNIDADES"}</span><h2>{lang==="en"?"Everything you need to":"Todo lo que necesitas para"} <em>{lang==="en"?"grow your business.":"hacer crecer tu negocio."}</em></h2></div><p>{lang==="en"?"From the first visit to managing a whole chain, keep your customers and your business connected.":"Desde la primera visita hasta la gestión de toda una cadena, conecta a tus clientes con tu negocio."}</p></div>
     <div className="loi-operations-grid">
      <article id="comunidad" className="loi-operation-card">
       <div className="loi-operation-heading"><span className="loi-operation-icon"><KreyvIcon name="comercio" size={23}/></span><h3>{lang==="en"?"Attract and showcase":"Atrae y da visibilidad"}</h3></div>
       <p>{lang==="en"?"Get discovered on the map. Show your menu, photos, social links, and hours in your profile.":"Gana visibilidad en el mapa y muestra tu carta, fotos, redes sociales, y horarios."}</p>
       <div className="loi-operation-detail">{lang==="en"?"All your customers' favourite cards in one app.":"Las tarjetas de tus clientes, en una sola app."}</div>
      </article>
      <article className="loi-operation-card">
       <div className="loi-operation-heading"><span className="loi-operation-icon"><KreyvIcon name="premios" size={23}/></span><h3>{lang==="en"?"Connect and reward":"Conecta y premia"}</h3></div>
       <p>{lang==="en"?"Send campaigns, reminders and offers to your customers. Encourage visits with prize wheels, scratch cards and surprise boxes.":"Envía campañas, recordatorios y ofertas a tus clientes. Incentiva sus visitas con ruletas, rascas y cajas sorpresa con premios."}</p>
       <div className="loi-message-example"><span className="loi-message-icon"><Bell size={17}/></span><div><small>{lang==="en"?"Kreyvi · Notification":"Kreyvi · Notificación"}</small><strong>{lang==="en"?"You're one stamp away from your reward!":"¡Te falta un sello para conseguir tu premio!"}</strong></div></div>
      </article>
      <article id="franquicias" className="loi-operation-card">
       <div className="loi-operation-heading"><span className="loi-operation-icon"><KreyvIcon name="perfil" size={23}/></span><h3>{lang==="en"?"Manage and measure":"Gestiona y mide"}</h3></div>
       <p>{lang==="en"?"Track customers, visits, sales and campaign results. Manage employees and permissions from one dashboard.":"Consulta clientes, visitas, ventas y resultados de campañas. Gestiona empleados y permisos desde un único panel."}</p>
       <div className="loi-operation-detail"><strong>{lang==="en"?"Chains and franchises:":"Cadenas y franquicias:"}</strong> {lang==="en"?"shared cards, location management and consolidated reports.":"tarjeta compartida, gestión por local y reportes consolidados."}</div>
      </article>
     </div>
     <div className="loi-sector-compact"><div><strong>{lang==="en"?"For every kind of business":"Para todo tipo de negocios"}</strong><p>{lang==="en"?"From a neighbourhood shop to a chain.":"Desde un comercio de barrio hasta una cadena."}</p></div><div className="loi-sector-chips">{PUBLIC_BUSINESS_SECTORS.map(sector=><span key={sector.value}><StampMark kind={sector.icon} size={18}/>{sector[lang]}</span>)}</div></div>
    </div>
   </section>

   <div className="loi-get-started">
    <LaunchFaq lang={lang} short/>
    <div className="loi-business-install"><InstallGuide lang={lang}/></div>
   </div>

   <section className="loi-final-section" id="empezar"><div className="container"><div className="loi-final-card"><div><span className="loi-overline">{t.final.eyebrow}</span><h2>{t.final.first}<br/><em>{t.final.second}</em></h2><p>{lang==="en"?"Tell us about your business and discover how Kreyvi can help you attract customers and keep them coming back.":"Cuéntanos cómo es tu negocio y descubre cómo Kreyvi puede ayudarte a captar clientes y conseguir que vuelvan."}</p><div className="loi-final-actions"><Link href={publicBusinessDemoHref(lang)} className="loi-button loi-button-cream">{lang==="en"?"Book a demo":"Agendar demo"} <ArrowUpRight size={19}/></Link><Link href={publicBusinessContactHref(lang)} className="loi-final-secondary">{lang==="en"?"Request access":"Solicitar acceso"} <ArrowRight size={17}/></Link><Link href="/acceder" className="loi-final-secondary">{t.final.secondary} <ArrowRight size={17}/></Link></div></div><div className="loi-final-deco" aria-hidden="true"><KreyvIcon name="premios" size={170}/><KreyvIcon name="recompensa" size={58}/></div></div></div></section>
  </main>
  <PublicFooter lang={lang} page="business"/>
 </div>;
}
