"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Check,Minus,Coffee,Gift,Store,MessageCircle} from "lucide-react";
import {PublicExampleCard} from "@/components/PublicExampleCard";
import {publicBusinessContactHref} from "@/lib/public-navigation";
import type {LandingLanguage} from "@/lib/landing-copy";

export function BusinessGrowth({lang="es"}:{lang?:LandingLanguage}){
 const en=lang==="en", tr=(es:string,english:string)=>en?english:es;
 const [customers,setCustomers]=useState("500"),[ticket,setTicket]=useState("12"),[share,setShare]=useState(20),[visits,setVisits]=useState(1),[currency,setCurrency]=useState("EUR");
 const bounded=(value:string)=>Math.min(1000000,Math.max(0,Number(value)||0));
 const monthly=Math.floor(bounded(customers))*bounded(ticket)*share/100*visits;
 const format=(n:number)=>new Intl.NumberFormat(en?"en-US":"es-ES",{style:"currency",currency,maximumFractionDigits:0}).format(n);
 const cta=publicBusinessContactHref(lang);
 const rows=[
  [tr("Tarjeta de fidelización","Loyalty card"),1,1,1],
  [tr("Progreso de sellos en el móvil","Mobile stamp progress"),0,1,1],
  [tr("Ficha del negocio con fotos y carta","Business profile with photos and menu"),0,0,1],
  [tr("Descubrimiento en un mapa de comercios","Discovery on a local business map"),0,0,1],
  [tr("Gestión de clientes y recompensas","Customer and reward management"),0,2,1],
  [tr("Preparación de campañas","Campaign preparation"),0,2,1],
  [tr("Programas compartidos entre locales","Shared multi-location programs"),0,2,1]
 ] as const;
 return <div className="kg-growth">
 <section id="comparativa"><div className="container"><span className="loi-overline">{tr("MÁS QUE UNA TARJETA","MORE THAN A CARD")}</span><h2>{tr("Una tarjeta guarda sellos. Kreyvi te ayuda a construir relaciones.","A card holds stamps. Kreyvi helps you build relationships.")}</h2><p className="kg-intro">{tr("Digitalizar es solo el primer paso. Descubre qué aporta una plataforma de fidelización frente a una tarjeta sencilla.","Going digital is just the first step. See what a loyalty platform adds beyond a basic card.")}</p><div className="kg-table-wrap"><table aria-label={tr("Comparativa de fidelización","Loyalty comparison")}><thead><tr><th scope="col">{tr("Funcionalidad","Feature")}</th><th scope="col">{tr("Papel","Paper")}</th><th scope="col">{tr("Wallet básico","Basic wallet")}</th><th scope="col">Kreyvi</th></tr></thead><tbody>{rows.map(([name,...values])=><tr key={name}><th scope="row">{name}</th>{values.map((v,i)=><td key={i}>{v===1?<Check className="kg-yes" size={19} aria-label={tr("Sí","Yes")}/>:v===2?<span>{tr("Depende","Varies")}</span>:<Minus className="kg-no" size={18} aria-label={tr("No incluido de base","Not built in")}/>}</td>)}</tr>)}</tbody></table></div><p className="kg-muted">{tr("Comparativa orientativa con tarjetas de papel y pases Wallet básicos. Algunos proveedores incorporan servicios adicionales.","Illustrative comparison with paper cards and basic wallet passes. Some providers offer additional services.")}</p></div></section>
 <section id="crecimiento"><div className="container kg-split"><div><span className="loi-overline">{tr("EL VALOR DE QUE VUELVAN","THE VALUE OF REPEAT VISITS")}</span><h2>{tr("¿Cuánto valdría una visita más?","What would one more visit be worth?")}</h2><p>{tr("Calcula el impacto potencial de conseguir que una parte de tus clientes compre más a menudo. Cambia las cifras según tu negocio.","Estimate the potential impact if some of your customers buy more frequently. Adjust the figures to fit your business.")}</p><div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Hablemos de tu negocio","Let's talk about your business")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel"><div className="kg-form"><label>{tr("Clientes únicos al mes","Unique monthly customers")}<input type="number" min="0" max="1000000" step="1" value={customers} onChange={e=>setCustomers(e.target.value)}/></label><label>{tr("Ticket medio","Average spend")}<input type="number" min="0" max="1000000" step=".01" value={ticket} onChange={e=>setTicket(e.target.value)}/></label><label className="kg-wide">{tr("Moneda","Currency")}<select value={currency} onChange={e=>setCurrency(e.target.value)}>{["EUR","USD","MXN","COP","VES","CLP","PEN","ARS","GBP"].map(c=><option key={c}>{c}</option>)}</select></label><label className="kg-wide">{tr("Clientes que vuelven más veces","Customers making extra visits")}: {share}%<input type="range" min="0" max="100" step="5" value={share} onChange={e=>setShare(Number(e.target.value))}/></label><label className="kg-wide">{tr("Visitas adicionales por cliente y mes","Extra monthly visits per customer")}: {visits}<input type="range" min="1" max="5" value={visits} onChange={e=>setVisits(Number(e.target.value))}/></label></div><div className="kg-results" aria-live="polite"><div className="kg-result"><small>{tr("Facturación adicional mensual","Additional monthly revenue")}</small><strong>{format(monthly)}</strong></div><div className="kg-result"><small>{tr("Facturación adicional anual","Additional annual revenue")}</small><strong>{format(monthly*12)}</strong></div></div><p className="kg-muted">{tr("Simulación hipotética, no una previsión de resultados. No incluye costes, impuestos ni recompensas. El total anual supone 12 meses iguales.","Hypothetical scenario, not a forecast. Excludes costs, taxes and rewards. Annual total assumes 12 identical months.")}</p></div></div></section>
 <section id="franquicias"><div className="container kg-split"><div><span className="loi-overline">{tr("PARA CADENAS Y FRANQUICIAS","FOR CHAINS AND FRANCHISES")}</span><h2>{tr("Una marca. Una tarjeta. Todos tus locales.","One brand. One card. All your locations.")}</h2><p>{tr("Unifica tu programa de fidelización y permite que tus clientes acumulen y canjeen recompensas en los locales que participan. Cada establecimiento conserva su presencia y ubicación.","Unify your loyalty program and let customers earn and redeem rewards at participating locations. Each store retains its own presence and location.")}</p><div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Kreyvi para mi cadena","Kreyvi for my chain")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel"><div className="kg-shared loi-marketing-card"><PublicExampleCard kind="tacos" lang={lang}/></div><div className="kg-branch">{[tr("Local Centro","Downtown"),tr("Local Norte","North"),tr("Local Sur","South")].map(name=><span key={name}><Store size={23}/>{name}</span>)}</div><p className="kg-muted">{tr("Ejemplo ilustrativo de programa compartido.","Illustration of a shared program.")}</p></div></div></section>
 <section id="preguntas"><div className="container"><span className="loi-overline">FAQ</span><h2>{tr("¿Tienes dudas antes de empezar?","Questions before you get started?")}</h2><div className="kg-panel">{[
 [tr("¿Tengo que cambiar mi sistema de caja?","Do I need to change my POS?"),tr("No. Puedes gestionar tu programa de fidelización de forma independiente desde Kreyvi.","No. You can manage your loyalty program independently in Kreyvi.")],
 [tr("¿Puedo elegir mis propios premios?","Can I choose my own rewards?"),tr("Sí. Tú defines las condiciones, el objetivo y las recompensas de tu programa.","Yes. You define the conditions, goal and rewards of your program.")],
 [tr("¿Puedo utilizarlo con varios establecimientos?","Can I use it across multiple stores?"),tr("Sí. Puedes gestionar locales y configurar programas compartidos entre los establecimientos participantes.","Yes. You can manage locations and configure shared programs across participating stores.")]
 ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Solicitar información","Request information")}<ArrowUpRight size={18}/></Link></div></div></div></section>
 </div>;
}

export function BusinessDemo({lang="es"}:{lang?:LandingLanguage}){
 const en=lang==="en";
 const [stamps,setStamps]=useState(2);
 return <div className="loi-marketing-card kg-demo-card" id="demo">
  <PublicExampleCard kind="gelato" lang={lang} balance={stamps}/>
  <div className="kg-demo-controls">
   <strong aria-live="polite">{stamps===6?(en?"Reward earned!":"¡Recompensa conseguida!"):(en?`${6-stamps} stamps to your reward`:`Te faltan ${6-stamps} sellos`)}</strong>
   <button type="button" className="loi-button loi-button-main" onClick={()=>setStamps(n=>n===6?0:n+1)}>{stamps===6?(en?"Simulate redemption":"Simular canje"):(en?"Simulate a purchase":"Simular una compra")}</button>
   <small>{en?"Interactive example. No real rewards.":"Ejemplo interactivo. No genera premios reales."}</small>
  </div>
 </div>;
}

export function BusinessCampaigns({lang="es"}:{lang?:LandingLanguage}){
 const tr=(es:string,en:string)=>lang==="en"?en:es;
 const campaigns=[
  {icon:Coffee, title:tr("Estás a un café de tu premio","One coffee away from your reward"),body:tr("Te falta un sello. ¡Te esperamos!","One stamp to go. See you soon!")},
  {icon:MessageCircle,title:tr("¡Te echamos de menos!","We miss you!"),body:tr("Descubre lo nuevo que tenemos para ti esta semana.","Discover what’s new for you this week.")},
  {icon:Gift,title:tr("Un motivo más para visitarnos","One more reason to visit"),body:tr("Ven a conocer nuestra promoción especial.","Come discover our special offer.")}
 ];
 return <div className="container kg-growth kg-campaign-examples">
  <h3>{tr("Ideas para tu próxima campaña","Ideas for your next campaign")}</h3>
  <div className="kg-grid">{campaigns.map(({icon:Icon,title,body})=><article className="kg-panel" key={title}><span className="kg-icon"><Icon size={20}/></span><div><h4>{title}</h4><p>{body}</p></div></article>)}</div>
  <p className="kg-muted">{tr("Ejemplos de mensajes; el envío y la segmentación dependen de las funciones habilitadas y del consentimiento del cliente.","Example messages; delivery and segmentation depend on enabled features and customer consent.")}</p>
 </div>;
}
