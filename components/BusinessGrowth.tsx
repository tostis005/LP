"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Check,Minus,Coffee,Gift,Store,MessageCircle} from "lucide-react";
import {PublicExampleCard} from "@/components/PublicExampleCard";
import {publicBusinessDemoHref} from "@/lib/public-navigation";
import type {LandingLanguage} from "@/lib/landing-copy";

export function BusinessGrowth({lang="es",section}:{lang?:LandingLanguage;section:"comparativa"|"crecimiento"|"franquicias"|"preguntas"}){
 const en=lang==="en", tr=(es:string,english:string)=>en?english:es;
 const [customers,setCustomers]=useState("500"),[ticket,setTicket]=useState("12"),[share,setShare]=useState(20),[visits,setVisits]=useState(1),[currency,setCurrency]=useState("EUR");
 const bounded=(value:string)=>Math.min(1000000,Math.max(0,Number(value)||0));
 const monthly=Math.floor(bounded(customers))*bounded(ticket)*share/100*visits;
 const format=(n:number)=>new Intl.NumberFormat(en?"en-US":"es-ES",{style:"currency",currency,maximumFractionDigits:0}).format(n);
 const cta=publicBusinessDemoHref(lang);
 const groups=[
  {title:tr("Fidelización y recompensas","Loyalty and rewards"),rows:[
   [tr("Tarjeta digital con logotipo, colores y sellos propios","Branded digital card, colors and stamps"),0,1,1],
   [tr("Programas de sellos, puntos y cashback","Stamp, points and cashback programs"),2,2,1],
   [tr("Progreso de la tarjeta y canje de premios","Card progress and reward redemption"),2,2,1],
   [tr("Premios por etapas y opciones de recompensa","Milestone rewards and reward choices"),2,2,1],
   [tr("Registro de compras por QR y control de canjes","QR purchase logging and redemption controls"),0,2,1],
   [tr("Registro de sellos sin conexión","Offline stamp logging"),1,2,1],
   [tr("Tarjetas en una app y pases Wallet compatibles","Cards in one app and compatible Wallet passes"),0,2,1],
   [tr("Material de mostrador y QR para captar clientes","Counter displays and customer sign-up QR"),2,2,1]
  ] as const},
  {title:tr("Tu escaparate digital","Your digital storefront"),rows:[
   [tr("Descubrimiento en el mapa de comercios","Discovery on the business map"),0,0,1],
   [tr("Ficha de negocio con descripción y galería de fotos","Business profile with description and photo gallery"),0,2,1],
   [tr("Carta o menú con fotografías, precios y categorías","Menu with photos, prices and categories"),2,2,1],
   [tr("Carta disponible en varios idiomas","Multilingual menu"),2,2,1],
   [tr("Ubicaciones, horarios y cómo llegar","Locations, opening hours and directions"),2,2,1],
   [tr("Redes sociales, web, reservas, pedidos y reseñas","Social links, website, bookings, orders and reviews"),2,2,1],
   [tr("WiFi de invitados con control de acceso","Guest Wi-Fi with access controls"),0,0,1]
  ] as const},
  {title:tr("Campañas, promociones y juegos","Campaigns, promotions and games"),rows:[
   [tr("Campañas y promociones para clientes","Customer campaigns and promotions"),0,2,1],
   [tr("Avisos en la aplicación y notificaciones push","In-app alerts and push notifications"),0,2,1],
   [tr("Email y WhatsApp (canales habilitados y consentimiento)","Email and WhatsApp (enabled channels and consent)"),0,2,1],
   [tr("Segmentación de clientes y públicos de campaña","Customer segmentation and campaign audiences"),0,2,1],
   [tr("Automatizaciones por visitas, inactividad y objetivos","Automations by visits, inactivity and milestones"),0,2,1],
   [tr("Ofertas, cupones y premios adicionales","Offers, vouchers and bonus rewards"),2,2,1],
   [tr("Juegos con premios: ruleta, rasca y caja sorpresa","Prize games: wheel, scratch card and surprise box"),0,2,1]
  ] as const},
  {title:tr("Clientes, analítica y reportes","Customers, analytics and reports"),rows:[
   [tr("Gestión de clientes y su historial de actividad","Customer management and activity history"),0,2,1],
   [tr("Estadísticas de altas, visitas y recurrencia","Sign-up, visit and repeat-customer statistics"),0,2,1],
   [tr("Informes de ventas, premios y canjes registrados","Recorded sales, rewards and redemption reports"),0,2,1],
   [tr("Rendimiento de campañas y visitas posteriores","Campaign performance and subsequent visits"),0,2,1],
   [tr("Mapa de calor de actividad y filtros por fechas","Activity heatmap and date filters"),0,2,1],
   [tr("Estadísticas de interacción con la ficha del negocio","Business profile interaction analytics"),0,2,1]
  ] as const},
  {title:tr("Equipos, cadenas y franquicias","Teams, chains and franchises"),rows:[
   [tr("Gestión de empleados y permisos","Staff and permissions management"),0,2,1],
   [tr("Una tarjeta compartida entre sucursales","One card shared across participating locations"),2,2,1],
   [tr("Gestión de horarios y WiFi por sucursal","Location-specific hours and Wi-Fi management"),0,2,1],
   [tr("Reportes globales y comparativas por sucursal","Chain-wide reports and location comparisons"),0,2,1]
  ] as const}
 ] as const;
 return <div className="kg-growth">
 {section==="comparativa"&&<section id="comparativa"><div className="container"><span className="loi-overline">{tr("MÁS QUE UNA TARJETA","MORE THAN A CARD")}</span><h2>{tr("Mucho más que una tarjeta de sellos.","Much more than a stamp card.")}</h2><p className="kg-intro">{tr("Fideliza, da visibilidad a tu negocio, conecta con tus clientes y mide los resultados desde una sola plataforma.","Build loyalty, showcase your business, connect with customers and track results in one platform.")}</p><div className="kg-table-wrap"><table className="kg-comparison-table" aria-label={tr("Comparativa de fidelización","Loyalty comparison")}><thead><tr><th scope="col">{tr("Funcionalidad","Feature")}</th><th scope="col">{tr("Tarjeta de papel","Paper card")}</th><th scope="col">{tr("Wallet básico","Basic wallet")}</th><th scope="col">Kreyvi</th></tr></thead>{groups.map(group=><tbody key={group.title}><tr className="kg-category-row"><th colSpan={4} scope="rowgroup">{group.title}</th></tr>{group.rows.map(([name,...values])=><tr key={name}><th scope="row">{name}</th>{values.map((v,i)=><td key={i}>{v===1?<Check className="kg-yes" size={18} aria-label={tr("Incluido","Included")}/>:v===2?<span className="kg-varies" title={tr("Depende de cómo se configure","Depends on configuration")}>{tr("Depende","Varies")}</span>:<Minus className="kg-no" size={16} aria-label={tr("No incluido de base","Not built in")}/>}</td>)}</tr>)}</tbody>)}</table></div></div></section>}
 {section==="crecimiento"&&<section id="crecimiento"><div className="container kg-split"><div><span className="loi-overline">{tr("SIMULADOR DE CRECIMIENTO","GROWTH SIMULATOR")}</span><h2>{tr("¿Cuánto valdría una visita más?","What would one more visit be worth?")}</h2><p>{tr("Simula los ingresos adicionales si una parte de tus clientes compra más a menudo. Introduce tus propios datos.","Simulate additional revenue if some of your customers buy more frequently. Enter your own figures.")}</p><div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Solicitar una demo","Request a demo")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel"><div className="kg-form"><label>{tr("Clientes únicos al mes","Unique monthly customers")}<input type="number" min="0" max="1000000" step="1" value={customers} onChange={e=>setCustomers(e.target.value)}/></label><label>{tr("Ticket medio","Average spend")}<input type="number" min="0" max="1000000" step=".01" value={ticket} onChange={e=>setTicket(e.target.value)}/></label><label className="kg-wide">{tr("Moneda","Currency")}<select value={currency} onChange={e=>setCurrency(e.target.value)}>{["EUR","USD","MXN","COP","VES","CLP","PEN","ARS","GBP"].map(c=><option key={c}>{c}</option>)}</select></label><label className="kg-wide">{tr("Clientes que vuelven más veces","Customers making extra visits")}: {share}%<input type="range" min="0" max="100" step="5" value={share} onChange={e=>setShare(Number(e.target.value))}/></label><label className="kg-wide">{tr("Visitas adicionales por cliente y mes","Extra monthly visits per customer")}: {visits}<input type="range" min="1" max="5" value={visits} onChange={e=>setVisits(Number(e.target.value))}/></label></div><div className="kg-results" aria-live="polite"><div className="kg-result"><small>{tr("Facturación adicional mensual estimada","Estimated additional monthly revenue")}</small><strong>{format(monthly)}</strong></div><div className="kg-result"><small>{tr("Facturación adicional anual estimada","Estimated additional annual revenue")}</small><strong>{format(monthly*12)}</strong></div></div></div></div></section>}
 {section==="franquicias"&&<section id="franquicias"><div className="container kg-split"><div><span className="loi-overline">{tr("PARA CADENAS Y FRANQUICIAS","FOR CHAINS AND FRANCHISES")}</span><h2>{tr("Una marca. Una tarjeta. Todos tus locales.","One brand. One card. All your locations.")}</h2><p>{tr("Unifica tu programa de fidelización y permite que tus clientes acumulen y canjeen recompensas en los locales que participan. Cada establecimiento conserva su presencia y ubicación.","Unify your loyalty program and let customers earn and redeem rewards at participating locations. Each store retains its own presence and location.")}</p><div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Kreyvi para mi cadena","Kreyvi for my chain")}<ArrowUpRight size={18}/></Link></div></div><div className="kg-panel"><div className="kg-shared loi-marketing-card"><PublicExampleCard kind="tacos" lang={lang}/></div><div className="kg-branch">{[tr("Local Centro","Downtown"),tr("Local Norte","North"),tr("Local Sur","South")].map(name=><span key={name}><Store size={23}/>{name}</span>)}</div></div></div></section>}
 {section==="preguntas"&&<section id="preguntas"><div className="container"><span className="loi-overline">FAQ</span><h2>{tr("¿Tienes dudas antes de empezar?","Questions before you get started?")}</h2><div className="kg-panel">{[
 [tr("¿Tengo que cambiar mi sistema de caja?","Do I need to change my POS?"),tr("No. Puedes gestionar tu programa de fidelización de forma independiente desde Kreyvi.","No. You can manage your loyalty program independently in Kreyvi.")],
 [tr("¿Puedo elegir mis propios premios?","Can I choose my own rewards?"),tr("Sí. Tú defines las condiciones, el objetivo y las recompensas de tu programa.","Yes. You define the conditions, goal and rewards of your program.")],
 [tr("¿Puedo utilizarlo con varios establecimientos?","Can I use it across multiple stores?"),tr("Sí. Puedes gestionar locales y configurar programas compartidos entre los establecimientos participantes.","Yes. You can manage locations and configure shared programs across participating stores.")]
 ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<div className="kg-actions"><Link href={cta} className="loi-button loi-button-main">{tr("Solicitar demo","Request a demo")}<ArrowUpRight size={18}/></Link></div></div></div></section>}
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
  <p className="kg-muted">{tr("Comunica tus novedades a los clientes que acepten recibirlas.","Share updates with customers who opt in.")}</p>
 </div>;
}
