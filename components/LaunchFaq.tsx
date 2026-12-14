import Link from "next/link";
const questions=[
["¿Tengo que conectar Kreyvi a mi caja o POS?","No. Solo necesitas un QR y el celular de tu equipo.","Do I need to connect my POS?","No. You only need a QR code and your team's phone."],
["¿Mis clientes tienen que descargar una app?","No para empezar. Se registran desde la web y después pueden instalar la app para juntar sus tarjetas, explorar el mapa y consultar sus premios.","Do my customers need to install an app?","Not to get started. They can sign up on the web and install the app later."],
["¿Cuánto tardo en crear mi programa?","Menos de 5 minutos con una plantilla: sube tu logo, elige el fondo y escribe el mensaje. Tu equipo escanea el QR en cada compra.","How long does setup take?","Under 5 minutes with a template. Add your logo, choose a background and write your message."],
["¿Puedo usar puntos o cashback en lugar de sellos?","Sí. Tú eliges cómo premiar.","Can I use points or cashback instead of stamps?","Yes. You choose how to reward customers."],
["¿Cómo evito que alguien haga trampa?","Tu equipo valida cada compra escaneando el QR del cliente. Consulta las compras por empleado y los sellos fuera de horario.","How can I prevent fraud?","Your team validates purchases by scanning the customer's QR code. Review employee activity and out-of-hours stamps."],
["¿Cuánto cuesta?","Agenda una demo para conocer las opciones disponibles en tu país y para tu negocio.","How much does it cost?","Book a demo to learn about options for your country and business."],
["¿Qué pasa si me salgo?","Puedes descargar la información de tus usuarios cuando quieras.","What if I leave?","You can download your customer information whenever you need it."],
["Ya tengo mi tarjeta de cartón, ¿para qué cambiar?","Conserva el premio y conoce quién regresa, cada cuánto y quién dejó de venir.","Why switch from paper cards?","Keep your reward and understand who returns, how often and who has stopped visiting."],
["¿Kreyvi me trae clientes nuevos?","Los usuarios de la app pueden descubrir negocios en el mapa y en Descubrir. No garantizamos nuevas visitas.","Can Kreyvi bring new customers?","App users can discover businesses on the map and in Discover. New visits are not guaranteed."],
["¿Puedo ver cuánto dinero me deja?","Consulta el reporte mensual con el ingreso estimado. Para conocer el monto exacto registrado, tu equipo captura el importe al sellar.","Can I see how much revenue it brings?","Review monthly estimated revenue. For exact recorded amounts, your team enters the purchase amount when stamping."]
];
export function LaunchFaq({lang="es",short=false}:{lang?:"es"|"en";short?:boolean}){
 const en=lang==="en",items=(short?questions.slice(0,6):questions).map(q=>en?[q[2],q[3]]:[q[0],q[1]]);
 return <section className={short?"public-launch launch-faq":"launch-faq"}>{short&&<h2>{en?"Frequently asked questions":"Preguntas frecuentes"}</h2>}<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:items.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))}).replace(/</g,"\\u003c")}}/>{items.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}{short&&<Link href={"/preguntas-frecuentes"+(en?"?lang=en":"")}>{en?"See all questions":"Ver todas las preguntas"}</Link>}</section>;
}
