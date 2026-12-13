"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Check,Minus,Coffee,Gift,MapPin,Store,WalletCards,MessageCircle,TrendingUp,Users} from "lucide-react";
import {StampCard} from "@/components/StampCard";
import {PublicExampleCard} from "@/components/PublicExampleCard";
import {publicBusinessContactHref,publicHref} from "@/lib/public-navigation";
import type {LandingLanguage} from "@/lib/landing-copy";

export function BusinessGrowth({lang="es"}:{lang?:LandingLanguage}){
 const en=lang==="en", tr=(es:string,english:string)=>en?english:es;
 const [stamps,setStamps]=useState(5);
 const [customers,setCustomers]=useState("500"),[ticket,setTicket]=useState("12"),[share,setShare]=useState(20),[visits,setVisits]=useState(1),[currency,setCurrency]=useState("EUR");
 const monthly=Math.max(0,Number(customers)||0)*Math.max(0,Number(ticket)||0)*share/100*visits;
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
 const sectors=[
  ["coffee",tr("Cafeterías","Coffee shops"),tr("Convierte el café de cada mañana en una costumbre.","Make the morning coffee a habit.")],
  ["gelato",tr("Heladerías","Ice cream shops"),tr("Dales un motivo para volver por su sabor favorito.","Give them a reason to return for their favorite flavor.")],
  ["tacos",tr("Restaurantes","Restaurants"),tr("Que su próxima comida sea contigo.","Make their next meal with you.")],
  ["beauty",tr("Belleza y cuidado personal","Beauty and personal care"),tr("Recompensa la próxima visita de tus clientes.","Reward their next appointment.")]
 ] as const;
 const campaigns=[
  {icon:Coffee, title:tr("Estás a un café de tu premio","One coffee away from your reward"),body:tr("Te falta un sello. ¡Te esperamos!","One stamp to go. See you soon!")},
  {icon:MessageCircle,title:tr("¡Te echamos de menos!","We miss you!"),body:tr("Descubre lo nuevo que tenemos para ti esta semana.","Discover what’s new for you this week.")},
  {icon:Gift,title:tr("Un motivo más para visitarnos","One more reason to visit"),body:tr("Ven a conocer nuestra promoción especial.","Come discover our special offer.")}
 ];
 return <div className="kg-growth">
 <style>{`
 .kg-growth{color:var(--color-text);background:var(--color-bg)}
 .kg-growth section{padding:76px 0;scroll-margin-top:100px}
 .kg-growth section:nth-of-type(even){background:var(--color-bg-2)}
 .kg-growth h2{font-size:clamp(32px,4vw,51px);line-height:1.12;margin:12px 0 16px;max-width:780px}
 .kg-growth h3{font-size:19px;line-height:1.25;margin:12px 0 8px}
 .kg-growth p{font-size:15px;line-height:1.7;color:var(--color-text-2);margin:0 0 16px}
 .kg-growth .kg-intro{max-width:700px}
 .kg-growth .kg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:28px 0 0}
 .kg-growth .kg-panel{background:white;border:1px solid var(--color-brand-100);border-radius:24px;padding:24px;min-width:0}
 .kg-growth .kg-panel p:last-child{margin-bottom:0}
 .kg-growth .kg-icon{width:46px;height:46px;display:grid;place-items:center;border-radius:14px;background:var(--color-brand-100);color:var(--color-brand)}
 .kg-growth .kg-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:44px;align-items:center}
 .kg-growth .kg-demo .stamp-visual-card{width:100%;margin:12px auto;max-width:520px}
 .kg-growth .kg-demo{display:grid;gap:12px}
 .kg-growth .kg-demo .loi-button{justify-content:center;white-space:normal;text-align:center}
 .kg-growth .kg-muted{font-size:12px;line-height:1.5;color:var(--color-text-2);margin:12px 0 0}
 .kg-growth .kg-table-wrap{overflow-x:auto;border:1px solid var(--color-brand-100);border-radius:20px;margin-top:24px;background:white}
 .kg-growth table{border-collapse:collapse;width:100%;font-size:14px}
 .kg-growth th,.kg-growth td{padding:15px 12px;border-bottom:1px solid var(--color-bg-2);text-align:center}
 .kg-growth th:first-child,.kg-growth td:first-child{text-align:left;padding-left:22px;width:44%}
 .kg-growth th:last-child,.kg-growth td:last-child{background:var(--color-brand-100);color:var(--color-brand-900);font-weight:800}
 .kg-growth td svg{vertical-align:middle}
 .kg-growth .kg-yes{color:var(--color-brand)}
 .kg-growth .kg-no{color:var(--color-text-2)}
 .kg-growth .kg-form{display:grid;grid-template-columns:1fr 1fr;gap:15px}
 .kg-growth .kg-form label{display:grid;gap:7px;min-width:0;font-size:13px;font-weight:700}
 .kg-growth .kg-form input:not([type=range]),.kg-growth select{width:100%;min-width:0;border:1px solid var(--color-brand-300);border-radius:10px;padding:11px;background:white;color:var(--color-text)}
 .kg-growth input[type=range]{width:100%;accent-color:var(--color-brand)}
 .kg-growth .kg-wide{grid-column:1/-1}
 .kg-growth .kg-results{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:20px 0 0}
 .kg-growth .kg-result{background:var(--color-brand-100);border-radius:15px;padding:16px;overflow-wrap:anywhere}
 .kg-growth .kg-result small{display:block;font-size:12px;line-height:1.4;margin-bottom:8px}
 .kg-growth .kg-result strong{font-size:clamp(20px,3vw,34px);color:var(--color-brand-900);letter-spacing:-.04em}
 .kg-growth .kg-sectors{grid-template-columns:repeat(2,minmax(0,1fr))}
 .kg-growth .kg-sector-card{padding:18px}
 .kg-growth .kg-sector-card .loi-marketing-card{margin:0 auto 16px;max-width:420px}
 .kg-growth .kg-branch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin:15px 0}
 .kg-growth .kg-branch span{display:grid;gap:6px;justify-items:center;background:var(--color-brand-100);padding:13px 5px;border-radius:12px;font-size:12px;font-weight:700;color:var(--color-brand-900)}
 .kg-growth .kg-shared{margin:auto;max-width:400px}
 .kg-growth .kg-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
 .kg-growth .kg-actions a{white-space:normal;text-align:center}
 .kg-growth details{padding:16px 0;border-bottom:1px solid var(--color-brand-100)}
 .kg-growth summary{cursor:pointer;font-weight:800;line-height:1.4}
 .kg-growth details p{margin:12px 0 0}
 .kg-growth .kg-problem{background:var(--color-brand-900);color:white}
 .kg-growth .kg-problem p,.kg-growth .kg-problem .loi-overline{color:var(--color-brand-100)}
 .kg-growth .kg-problem .kg-panel{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.2)}
 .kg-growth .kg-problem .kg-panel h3{color:white}
 @media(max-width:850px){.kg-growth .kg-split{grid-template-columns:1fr;gap:24px}.kg-growth .kg-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:560px){.kg-growth section{padding:48px 0}.kg-growth .kg-grid{grid-template-columns:1fr}.kg-growth .kg-panel{padding:18px}.kg-growth table{font-size:11px}.kg-growth th,.kg-growth td{padding:11px 5px}.kg-growth th:first-child,.kg-growth td:first-child{padding-left:9px}.kg-growth .kg-form{gap:12px}.kg-growth .kg-result{padding:11px}.kg-growth .kg-actions a{width:100%;justify-content:center}}
 `}</style>
 <section className="kg-problem" id="por-que-kreyvi"><div className="container"><span className="loi-overline">{tr("EL RETO DE CADA NEGOCIO","EVERY BUSINESS'S CHALLENGE")}</span><h2>{tr("Conseguir una venta cuesta. ¿Y si esa venta fuera el inicio de muchas más?","Winning a sale takes effort. What if it was the start of many more?")}</h2><p className="kg-intro">{tr("Cada cliente que se marcha sin un motivo para volver es una oportunidad que puedes recuperar. Kreyvi te ayuda a construir una relación más allá del ticket.","Every customer who leaves without a reason to return is an opportunity to reconnect. Kreyvi helps you build a relationship beyond the receipt.")}</p><div className="kg-grid">{[
 {icon:Users,title:tr("No empieces de cero cada día","Stop starting from scratch"),body:tr("Premia a quienes ya te eligen y fomenta las visitas habituales.","Reward existing customers and encourage repeat visits.")},
 {icon:MapPin,title:tr("Que te encuentren nuevos clientes","Get discovered by new customers"),body:tr("Muestra tu negocio, carta y recompensas a personas que exploran su zona.","Show your business, menu and rewards to people exploring their area.")},
 {icon:TrendingUp,title:tr("Toma decisiones con información","Make informed decisions"),body:tr("Conoce la actividad de tu programa y prepara acciones para que vuelvan.","Understand program activity and prepare actions to encourage return visits.")}
 ].map(({icon:Icon,title,body})=><article className="kg-panel" key={title}><span className="kg-icon"><Icon size={24}/></span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
 <section id="demo"><div className="container kg-split"><div><span className="loi-overline">{tr("PRUÉBALO TÚ MISMO","TRY IT YOURSELF")}</span><h2>{tr("Así de fácil es dar un motivo para volver.","See how easy it is to give customers a reason to return.")}</h2><p>{tr("Simula una compra y observa cómo se llena la tarjeta. Cuando el cliente alcanza su objetivo, puede disfrutar de su recompensa.","Simulate a purchase and watch the card fill up. When customers reach their goal, they can enjoy their reward.")}</p><p>{tr("Con tu logo, tus colores y el premio que tú decidas. Sin desarrollar una app propia.","Your logo, your colors and your choice of reward. No need to build your own app.")}</p><div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Quiero mi tarjeta","I want my card")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel kg-demo"><StampCard name="Lúmora Café" color="#402a22" reward={tr("Un café gratis","A coffee on us")} total={8} earned={stamps} icon="coffee" logoUrl="/brand/public-examples/lumora.svg" backgroundUrl="/brand/card-photos/cafe-noma-latte.webp" stampColor="#75452c" locale={lang} programType="stamps"/><strong aria-live="polite">{stamps===8?tr("¡Recompensa conseguida!","Reward earned!"):tr("Te faltan "+(8-stamps)+" sellos","You need "+(8-stamps)+" more stamps")}</strong><button type="button" className="loi-button loi-button-main" onClick={()=>setStamps(n=>n===8?0:n+1)}>{stamps===8?tr("Simular canje","Simulate redemption"):tr("Simular una compra","Simulate a purchase")}</button><p className="kg-muted">{tr("Demostración interactiva. No genera sellos ni premios reales.","Interactive demo. No real stamps or rewards are issued.")}</p></div></div></section>
 <section id="comparativa"><div className="container"><span className="loi-overline">{tr("MÁS QUE UNA TARJETA","MORE THAN A CARD")}</span><h2>{tr("Una tarjeta guarda sellos. Kreyvi te ayuda a construir relaciones.","A card holds stamps. Kreyvi helps you build relationships.")}</h2><p className="kg-intro">{tr("Digitalizar es solo el primer paso. Descubre qué aporta una plataforma de fidelización frente a una tarjeta sencilla.","Going digital is just the first step. See what a loyalty platform adds beyond a basic card.")}</p><div className="kg-table-wrap"><table aria-label={tr("Comparativa de fidelización","Loyalty comparison")}><thead><tr><th scope="col">{tr("Funcionalidad","Feature")}</th><th scope="col">{tr("Papel","Paper")}</th><th scope="col">{tr("Wallet básico","Basic wallet")}</th><th scope="col">Kreyvi</th></tr></thead><tbody>{rows.map(([name,...values])=><tr key={name}><th scope="row">{name}</th>{values.map((v,i)=><td key={i}>{v===1?<Check className="kg-yes" size={19} aria-label={tr("Sí","Yes")}/>:v===2?<span>{tr("Depende","Varies")}</span>:<Minus className="kg-no" size={18} aria-label={tr("No incluido de base","Not built in")}/>}</td>)}</tr>)}</tbody></table></div><p className="kg-muted">{tr("Comparativa orientativa con tarjetas de papel y pases Wallet básicos. Algunos proveedores incorporan servicios adicionales.","Illustrative comparison with paper cards and basic wallet passes. Some providers offer additional services.")}</p></div></section>
 <section id="crecimiento"><div className="container kg-split"><div><span className="loi-overline">{tr("EL VALOR DE QUE VUELVAN","THE VALUE OF REPEAT VISITS")}</span><h2>{tr("¿Cuánto valdría una visita más?","What would one more visit be worth?")}</h2><p>{tr("Calcula el impacto potencial de conseguir que una parte de tus clientes compre más a menudo. Cambia las cifras según tu negocio.","Estimate the potential impact if some of your customers buy more frequently. Adjust the figures to fit your business.")}</p><div className="kg-actions"><Link href={publicHref("pricing",lang)} className="loi-button loi-button-light">{tr("Ver precios","See pricing")}<ArrowUpRight size={18}/></Link><Link href={cta} className="loi-button loi-button-main">{tr("Hablemos de tu negocio","Let's talk about your business")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel"><div className="kg-form"><label>{tr("Clientes únicos al mes","Unique monthly customers")}<input type="number" min="0" max="1000000" step="1" value={customers} onChange={e=>setCustomers(e.target.value)}/></label><label>{tr("Ticket medio","Average spend")}<input type="number" min="0" max="1000000" step=".01" value={ticket} onChange={e=>setTicket(e.target.value)}/></label><label className="kg-wide">{tr("Moneda","Currency")}<select value={currency} onChange={e=>setCurrency(e.target.value)}>{["EUR","USD","MXN","COP","VES","CLP","PEN","ARS","GBP"].map(c=><option key={c}>{c}</option>)}</select></label><label className="kg-wide">{tr("Clientes que vuelven más veces","Customers making extra visits")}: {share}%<input type="range" min="0" max="100" step="5" value={share} onChange={e=>setShare(Number(e.target.value))}/></label><label className="kg-wide">{tr("Visitas adicionales por cliente y mes","Extra monthly visits per customer")}: {visits}<input type="range" min="1" max="5" value={visits} onChange={e=>setVisits(Number(e.target.value))}/></label></div><div className="kg-results" aria-live="polite"><div className="kg-result"><small>{tr("Facturación adicional mensual","Additional monthly revenue")}</small><strong>{format(monthly)}</strong></div><div className="kg-result"><small>{tr("Facturación adicional anual","Additional annual revenue")}</small><strong>{format(monthly*12)}</strong></div></div><p className="kg-muted">{tr("Simulación hipotética, no una previsión de resultados. No incluye costes, impuestos ni recompensas. El total anual supone 12 meses iguales.","Hypothetical scenario, not a forecast. Excludes costs, taxes and rewards. Annual total assumes 12 identical months.")}</p></div></div></section>
 <section id="campanas"><div className="container"><span className="loi-overline">{tr("MANTÉN VIVA LA RELACIÓN","KEEP THE RELATIONSHIP ALIVE")}</span><h2>{tr("No esperes a que se acuerden de ti.","Don't wait for customers to remember you.")}</h2><p className="kg-intro">{tr("Prepara comunicaciones relevantes para tus clientes y dales nuevas razones para volver. Ideas de mensajes para tus próximas campañas.","Prepare relevant communications and give customers new reasons to return. Message ideas for your next campaigns.")}</p><div className="kg-grid">{campaigns.map(({icon:Icon,title,body})=><article className="kg-panel" key={title}><span className="kg-icon"><Icon size={23}/></span><h3>{title}</h3><p>{body}</p></article>)}</div><p className="kg-muted">{tr("Ejemplos de mensajes; el envío y la segmentación dependen de las funciones habilitadas y del consentimiento del cliente.","Example messages; delivery and segmentation depend on enabled features and customer consent.")}</p></div></section>
 <section id="franquicias"><div className="container kg-split"><div><span className="loi-overline">{tr("PARA CADENAS Y FRANQUICIAS","FOR CHAINS AND FRANCHISES")}</span><h2>{tr("Una marca. Una tarjeta. Todos tus locales.","One brand. One card. All your locations.")}</h2><p>{tr("Unifica tu programa de fidelización y permite que tus clientes acumulen y canjeen recompensas en los locales que participan. Cada establecimiento conserva su presencia y ubicación.","Unify your loyalty program and let customers earn and redeem rewards at participating locations. Each store retains its own presence and location.")}</p><div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Kreyvi para mi cadena","Kreyvi for my chain")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel"><div className="kg-shared loi-marketing-card"><PublicExampleCard kind="tacos" lang={lang}/></div><div className="kg-branch">{[tr("Local Centro","Downtown"),tr("Local Norte","North"),tr("Local Sur","South")].map(name=><span key={name}><Store size={23}/>{name}</span>)}</div><p className="kg-muted">{tr("Ejemplo ilustrativo de programa compartido.","Illustration of a shared program.")}</p></div></div></section>
 <section id="sectores"><div className="container"><span className="loi-overline">{tr("DISEÑADO PARA TU SECTOR","DESIGNED FOR YOUR SECTOR")}</span><h2>{tr("Cada negocio tiene su propia forma de fidelizar.","Every business has its own way to build loyalty.")}</h2><div className="kg-grid kg-sectors">{sectors.map(([kind,title,body])=><article className="kg-panel kg-sector-card" key={kind}><div className="loi-marketing-card"><PublicExampleCard kind={kind} lang={lang}/></div><h3>{title}</h3><p>{body}</p></article>)}</div><p className="kg-muted">{tr("Tarjetas de marcas ficticias para ilustrar el diseño.","Fictional brands illustrating card designs.")}</p></div></section>
 <section id="preguntas"><div className="container"><span className="loi-overline">FAQ</span><h2>{tr("¿Tienes dudas antes de empezar?","Questions before you get started?")}</h2><div className="kg-panel">{[
 [tr("¿Tengo que cambiar mi sistema de caja?","Do I need to change my POS?"),tr("No. Puedes gestionar tu programa de fidelización de forma independiente desde Kreyvi.","No. You can manage your loyalty program independently in Kreyvi.")],
 [tr("¿Puedo elegir mis propios premios?","Can I choose my own rewards?"),tr("Sí. Tú defines las condiciones, el objetivo y las recompensas de tu programa.","Yes. You define the conditions, goal and rewards of your program.")],
 [tr("¿Puedo utilizarlo con varios establecimientos?","Can I use it across multiple stores?"),tr("Sí. Puedes gestionar locales y configurar programas compartidos entre los establecimientos participantes.","Yes. You can manage locations and configure shared programs across participating stores.")],
 [tr("¿Cuánto cuesta?","How much does it cost?"),tr("Consulta nuestros planes y solicita información para encontrar la opción adecuada para tu negocio.","Explore our plans and request information to find the right option for your business.")]
 ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<div className="kg-actions"><Link href={publicHref("pricing",lang)} className="loi-button loi-button-light">{tr("Consultar precios","See pricing")}<ArrowUpRight size={18}/></Link><Link href={cta} className="loi-button loi-button-main">{tr("Solicitar información","Request information")}<ArrowUpRight size={18}/></Link></div></div></div></section>
 </div>;
}
