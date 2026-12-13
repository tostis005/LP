// Published Spanish-first SEO entries. Add only finished pages to this registry.
import type {PublicExampleKind} from "@/components/PublicExampleCard";
export type SeoLanding={slug:string;title:string;description:string;eyebrow:string;lead:string;kind:PublicExampleKind;interactive?:boolean;example:string;benefits:readonly [string,string][];sections:readonly [string,string][];steps:readonly [string,string][];faq:readonly [string,string][];related:readonly string[]};
export const SEO_ORIGIN="https://kreyvi.com";
export const seoLandings:SeoLanding[]=[
  {
    "slug": "software-fidelizacion-clientes",
    "title": "Software de fidelización de clientes para negocios",
    "description": "Gestiona programas de lealtad, tarjetas digitales, campañas y recompensas para conseguir que tus clientes vuelvan a comprar.",
    "eyebrow": "Fidelización de clientes",
    "lead": "Una venta no tiene por qué ser el final de la relación. Conecta tus tarjetas de fidelización, la comunicación con tus clientes y la gestión de tu negocio desde una sola plataforma.",
    "kind": "coffee",
    "example": "Un comercio ofrece un premio tras ocho visitas. El cliente consulta su progreso desde el móvil y el negocio registra las visitas para entender cuándo vuelven sus clientes.",
    "benefits": [
      [
        "Haz que vuelvan",
        "Define recompensas que encajen con tu producto, tu margen y la frecuencia de compra."
      ],
      [
        "Conoce a tus clientes",
        "Consulta las altas, las visitas registradas y el historial de actividad."
      ],
      [
        "Activa nuevas visitas",
        "Organiza campañas, promociones y experiencias con premios."
      ]
    ],
    "sections": [
      [
        "Qué debe incluir un software de fidelización",
        "Una tarjeta digital es el punto de partida. Para gestionar un programa de lealtad de forma continuada necesitas reglas de obtención y canje, permisos para empleados, datos de actividad y herramientas de comunicación. Kreyvi reúne estas funciones junto con la ficha pública del negocio."
      ],
      [
        "Diseña un programa que puedas mantener",
        "Empieza con una recompensa fácil de entender. Explica qué compras cuentan y cuándo se puede canjear el premio. Forma a tu equipo para registrar cada visita de la misma manera. Evita premiar compras que ya no te dejan margen."
      ],
      [
        "Mide antes de ampliar",
        "Revisa cuántas personas se apuntan, qué porcentaje regresa y cuántos premios se canjean. Compara periodos semejantes y considera la estacionalidad; una visita posterior a una campaña no demuestra por sí sola que la campaña la haya causado."
      ]
    ],
    "steps": [
      [
        "Define tu objetivo",
        "Decide si quieres aumentar recurrencia, captar nuevos clientes o recuperar visitas."
      ],
      [
        "Configura tu tarjeta",
        "Elige sellos, puntos o cashback y establece la recompensa."
      ],
      [
        "Lanza y revisa",
        "Presenta el programa en el mostrador y comprueba la actividad."
      ]
    ],
    "faq": [
      [
        "¿Necesito cambiar mi sistema de caja?",
        "No. El registro de fidelización puede gestionarse de forma independiente desde Kreyvi."
      ],
      [
        "¿Sirve para varios establecimientos?",
        "Sí. Puedes gestionar locales y configurar programas compartidos entre establecimientos participantes."
      ],
      [
        "¿Puedo personalizar el premio?",
        "Sí. Define las condiciones y recompensas que se ajusten a tu negocio."
      ]
    ],
    "related": [
      "tarjetas-fidelizacion-digitales",
      "programa-lealtad-negocio",
      "fidelizacion-cafeterias"
    ]
  },
  {
    "slug": "tarjetas-fidelizacion-digitales",
    "title": "Tarjetas de fidelización digitales para empresas",
    "description": "Crea una tarjeta de fidelidad digital con tu marca, tus sellos y tus premios. Sustituye el papel por una experiencia en el móvil.",
    "eyebrow": "Tarjetas de fidelidad",
    "lead": "Tu tarjeta de cliente frecuente siempre a mano. Personaliza el diseño y las recompensas para que tus clientes tengan una razón clara para regresar.",
    "kind": "gelato",
    "example": "Una heladería ofrece una bola de regalo al completar seis sellos. Su tarjeta muestra los colores de la marca, el progreso de cada cliente y la recompensa.",
    "benefits": [
      [
        "Tu propia identidad",
        "Utiliza tu logotipo, fotografías, colores y sellos."
      ],
      [
        "Progreso visible",
        "El cliente puede consultar sus sellos y recompensas en el móvil."
      ],
      [
        "Menos papel",
        "Evita depender de una tarjeta física que se puede olvidar o perder."
      ]
    ],
    "sections": [
      [
        "Cómo funciona una tarjeta de fidelidad digital",
        "El cliente incorpora la tarjeta del negocio a su cuenta de Kreyvi. El personal registra las compras que cumplen las condiciones del programa y el cliente puede consultar su progreso. Cuando alcanza el objetivo, el negocio valida el canje."
      ],
      [
        "Qué debe verse en el diseño",
        "La marca, el número de sellos o puntos, el premio y las condiciones deben ser fáciles de identificar. Una fotografía atractiva ayuda a reconocer el negocio, pero no debe dificultar la lectura del saldo ni de la recompensa."
      ],
      [
        "Cómo pasar del papel al móvil",
        "Presenta el código QR en el mostrador y explica el programa en una frase. Si ya tienes tarjetas físicas en circulación, decide cómo gestionarás el saldo anterior y comunica esa política al equipo y a los clientes."
      ]
    ],
    "steps": [
      [
        "Personaliza",
        "Selecciona fondo, logotipo y sello."
      ],
      [
        "Define las reglas",
        "Establece qué compras suman y qué premio se consigue."
      ],
      [
        "Comparte la tarjeta",
        "Coloca el QR en un lugar visible para los clientes."
      ]
    ],
    "faq": [
      [
        "¿Cada negocio puede tener su propio diseño?",
        "Sí. El diseño y las condiciones se personalizan por negocio o programa."
      ],
      [
        "¿Tengo que imprimir tarjetas?",
        "No. Puedes usar el QR para facilitar el acceso a la tarjeta digital."
      ],
      [
        "¿Puedo cambiar los premios?",
        "Puedes configurar las recompensas del programa. Comunica los cambios y respeta las condiciones aplicables a los premios ya obtenidos."
      ]
    ],
    "related": [
      "tarjetas-sellos-digitales",
      "software-fidelizacion-clientes",
      "programa-lealtad-negocio"
    ]
  },
  {
    "slug": "programa-lealtad-negocio",
    "title": "Cómo crear un programa de lealtad para tu negocio",
    "description": "Aprende a diseñar un programa de lealtad o fidelización con reglas, premios y objetivos adaptados a tu comercio.",
    "eyebrow": "Programa de lealtad",
    "lead": "No necesitas complicar las recompensas para que funcionen. Crea un programa de cliente frecuente que tus clientes entiendan y tu equipo pueda gestionar todos los días.",
    "kind": "burger",
    "example": "Una hamburguesería decide premiar las ocho compras elegibles con una hamburguesa. Antes de lanzarlo calcula su coste y explica qué pedidos cuentan.",
    "benefits": [
      [
        "Objetivos claros",
        "Relaciona la recompensa con el comportamiento que quieres fomentar."
      ],
      [
        "Reglas sencillas",
        "Define compras elegibles, objetivo y condiciones de canje."
      ],
      [
        "Control del programa",
        "Revisa el avance y ajusta las próximas acciones con datos."
      ]
    ],
    "sections": [
      [
        "Elige entre sellos, puntos y cashback",
        "Los sellos son fáciles de entender cuando las compras son parecidas. Los puntos pueden servir cuando el gasto por visita varía mucho. El cashback permite acumular un importe para recompensas según las reglas del programa. Elige el modelo que el cliente pueda explicar de memoria."
      ],
      [
        "Calcula el coste de la recompensa",
        "Suma el coste del producto, los costes de preparación y cualquier descuento asociado. Considera cuántas compras se necesitan para ganar el premio. El objetivo es que la recompensa sea atractiva sin comprometer la rentabilidad de las ventas."
      ],
      [
        "Prepara el lanzamiento",
        "Explica el programa en caja y en tu ficha digital. Asegúrate de que todos los empleados saben registrar compras y validar premios. Revisa las altas, las visitas y los canjes durante las primeras semanas antes de modificar las reglas."
      ]
    ],
    "steps": [
      [
        "Escoge un modelo",
        "Decide si premias visitas, gasto o saldo acumulado."
      ],
      [
        "Pon un objetivo",
        "Define una recompensa alcanzable y rentable."
      ],
      [
        "Hazlo fácil",
        "Explica el programa y registra las compras elegibles."
      ]
    ],
    "faq": [
      [
        "¿Cuál es la diferencia entre lealtad y fidelización?",
        "En este contexto son formas de describir estrategias para construir una relación duradera y fomentar compras repetidas."
      ],
      [
        "¿Cuántas compras debe exigir un premio?",
        "Depende de tu margen y de la frecuencia habitual. Prueba un objetivo alcanzable y revisa el resultado."
      ],
      [
        "¿Puedo combinar promociones y recompensas?",
        "Sí. Define cómo interactúan las campañas y las condiciones del programa para evitar confusiones."
      ]
    ],
    "related": [
      "software-fidelizacion-clientes",
      "tarjetas-sellos-digitales",
      "fidelizacion-restaurantes"
    ]
  },
  {
    "slug": "tarjetas-sellos-digitales",
    "title": "Tarjetas de sellos digitales: sustituye las tarjetas de papel",
    "description": "Prueba una tarjeta de sellos interactiva y descubre cómo digitalizar el programa de cliente frecuente de tu negocio.",
    "eyebrow": "Sellos digitales",
    "lead": "Un sello por compra, un premio al completar la tarjeta. La misma idea que tus clientes ya conocen, con un diseño digital que puedes personalizar y gestionar desde Kreyvi.",
    "kind": "gelato",
    "interactive": true,
    "example": "Prueba distintos fondos y sellos en el configurador. Simula compras hasta completar la tarjeta y canjea la recompensa de demostración.",
    "benefits": [
      [
        "Fácil de entender",
        "El cliente ve cuántas compras le faltan para el premio."
      ],
      [
        "Diseño personalizable",
        "Cambia el fondo y el símbolo de los sellos."
      ],
      [
        "Registro centralizado",
        "Gestiona las visitas y los canjes con tu equipo."
      ]
    ],
    "sections": [
      [
        "Cuándo conviene usar sellos",
        "Son especialmente útiles en negocios con compras recurrentes de un valor parecido: cafeterías, heladerías, barberías o locales de comida rápida. Cuando los importes varían mucho, estudia si un sistema de puntos refleja mejor las compras."
      ],
      [
        "Del mostrador a la tarjeta digital",
        "Coloca un QR que permita encontrar el programa. Explica las condiciones, registra una compra elegible y muestra cómo se actualiza el progreso. El cliente conserva sus tarjetas de los negocios favoritos en una sola aplicación."
      ],
      [
        "Evita problemas durante el canje",
        "Establece si un sello corresponde a una compra, producto o visita. Aclara las excepciones y quién puede validar los premios. Si sustituyes tarjetas de papel, decide antes cómo reconocerás los sellos pendientes."
      ]
    ],
    "steps": [
      [
        "Elige el diseño",
        "Selecciona la imagen y el sello de tu tarjeta."
      ],
      [
        "Registra una visita",
        "Añade los sellos de las compras que cumplan las reglas."
      ],
      [
        "Entrega el premio",
        "Valida el canje al alcanzar el objetivo."
      ]
    ],
    "faq": [
      [
        "¿Puedo probar el diseño antes de empezar?",
        "Sí. El configurador de esta página permite probar fondos, iconos y sellos sin crear una cuenta."
      ],
      [
        "¿Puedo escoger mi propio icono de sello?",
        "Sí. Puedes personalizar la tarjeta con los símbolos que ofrece Kreyvi."
      ],
      [
        "¿Puedo usar sellos si falla internet?",
        "Kreyvi cuenta con registro sin conexión en los flujos compatibles; sincroniza los movimientos cuando vuelva la conectividad."
      ]
    ],
    "related": [
      "tarjetas-fidelizacion-digitales",
      "fidelizacion-cafeterias",
      "programa-lealtad-negocio"
    ]
  },
  {
    "slug": "fidelizacion-cafeterias",
    "title": "Fidelización de clientes para cafeterías",
    "description": "Crea una tarjeta de café digital y un programa de cliente frecuente para fomentar visitas a tu cafetería con recompensas y promociones.",
    "eyebrow": "Cafeterías",
    "lead": "El café de cada mañana puede convertirse en una costumbre. Premia las visitas, muestra tus especialidades y crea una relación que vaya más allá de la primera taza.",
    "kind": "coffee",
    "example": "Lúmora Café es un ejemplo de tarjeta: un sello por café elegible y un café de regalo tras ocho sellos. El negocio define sus propias condiciones.",
    "benefits": [
      [
        "Premia la rutina",
        "Un programa de sellos encaja con las compras habituales de café."
      ],
      [
        "Muestra tu carta",
        "Presenta bebidas, desayunos y especialidades con fotos."
      ],
      [
        "Anima las horas tranquilas",
        "Prepara campañas y ofertas para momentos de menor actividad."
      ]
    ],
    "sections": [
      [
        "Una recompensa que tenga sentido para una cafetería",
        "Elige un café, una bebida o un producto de bollería que resulte atractivo y cuyo coste puedas asumir. Decide si cuentan todas las bebidas o únicamente las elegibles. Si tienes distintos tamaños o extras, aclara qué incluye el premio."
      ],
      [
        "Haz visible el programa en el mostrador",
        "Un QR cerca de la caja permite que el cliente encuentre la tarjeta. El equipo puede presentar el programa al cobrar. Mantén la explicación corta: qué compras suman, cuántas necesita y qué obtiene al completar la tarjeta."
      ],
      [
        "Usa tus datos para decidir cuándo promocionar",
        "Compara visitas por día y franja horaria. Si las tardes son más tranquilas, prueba una campaña específica o una experiencia con premio. Revisa el coste y la respuesta antes de repetir una promoción."
      ]
    ],
    "steps": [
      [
        "Crea tu tarjeta de café",
        "Utiliza los colores y fotografías de tu cafetería."
      ],
      [
        "Presenta tu menú",
        "Añade bebidas, productos y horarios a tu ficha."
      ],
      [
        "Fomenta la siguiente visita",
        "Configura campañas y revisa la recurrencia."
      ]
    ],
    "faq": [
      [
        "¿Puedo ofrecer un café después de varias compras?",
        "Sí. Configura el número de sellos, las compras elegibles y la recompensa."
      ],
      [
        "¿Y si tengo varias cafeterías?",
        "Puedes gestionar establecimientos participantes y configurar una tarjeta compartida."
      ],
      [
        "¿Puedo mostrar mi carta de cafés y desayunos?",
        "Sí. La ficha admite menú con fotos, categorías e idiomas."
      ]
    ],
    "related": [
      "tarjetas-sellos-digitales",
      "fidelizacion-restaurantes",
      "tarjetas-fidelizacion-digitales"
    ]
  },
  {
    "slug": "fidelizacion-restaurantes",
    "title": "Programas de lealtad para restaurantes",
    "description": "Fomenta las visitas a tu restaurante con tarjetas digitales, puntos, recompensas, menú con fotos y campañas para clientes frecuentes.",
    "eyebrow": "Restaurantes",
    "lead": "Convierte una buena experiencia en una próxima visita. Combina tu carta digital con un programa de recompensas que encaje con el servicio de tu restaurante.",
    "kind": "tacos",
    "example": "Nopal & Brasa ilustra un programa de sellos con una recompensa de tacos tras ocho compras elegibles. Un restaurante también puede optar por puntos cuando los tickets son muy diferentes.",
    "benefits": [
      [
        "Recompensas a medida",
        "Premia visitas o gasto, según el tipo de restaurante."
      ],
      [
        "Carta digital",
        "Muestra platos, fotografías, categorías e idiomas."
      ],
      [
        "Comunica novedades",
        "Difunde promociones, platos de temporada y experiencias con premios."
      ]
    ],
    "sections": [
      [
        "Escoge un modelo según el ticket medio",
        "Un restaurante de menú diario puede preferir sellos por visitas elegibles. Si hay grandes diferencias entre una comida individual y una cena de grupo, un modelo basado en gasto puede ser más apropiado. Explica cómo se asigna el premio cuando varias personas comparten mesa."
      ],
      [
        "Conecta la carta con la próxima visita",
        "Una ficha con fotos, horarios, ubicación y enlaces facilita que los clientes vuelvan a encontrarte. Mantén la carta actualizada y utiliza categorías e idiomas para facilitar su consulta."
      ],
      [
        "Promociona sin depender siempre de descuentos",
        "Prueba recompensas de producto, promociones de temporada o juegos con premios. Revisa el coste de cada acción y la actividad registrada después de enviarla. Evita atribuir todas las ventas posteriores a la campaña."
      ]
    ],
    "steps": [
      [
        "Define las compras elegibles",
        "Elige visitas o gasto y establece las reglas."
      ],
      [
        "Completa tu ficha",
        "Publica el menú, fotografías y enlaces de interés."
      ],
      [
        "Revisa las visitas",
        "Consulta informes y planifica nuevas acciones."
      ]
    ],
    "faq": [
      [
        "¿Necesito integrar mi caja?",
        "No. Kreyvi permite gestionar la fidelización de forma independiente."
      ],
      [
        "¿Puedo publicar una carta en varios idiomas?",
        "Sí. Puedes gestionar contenido de la carta en distintos idiomas."
      ],
      [
        "¿Es útil para una cadena de restaurantes?",
        "Sí. Puedes organizar locales, gestionar permisos y consultar reportes según la estructura del negocio."
      ]
    ],
    "related": [
      "programa-lealtad-negocio",
      "fidelizacion-cafeterias",
      "software-fidelizacion-clientes"
    ]
  }
];
export const seoPath=(slug:string)=>"/soluciones/"+slug;
export const getSeoLanding=(slug:string)=>seoLandings.find(item=>item.slug===slug);
