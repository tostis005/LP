// Published Spanish-first SEO entries. Add only finished pages to this registry.
import type {PublicExampleKind} from "@/components/PublicExampleCard";
export type SeoLanding={slug:string;title:string;description:string;eyebrow:string;lead:string;kind:PublicExampleKind;interactive?:boolean;program?:"points"|"cashback";category?:"guide";visual?:"menu"|"languages"|"campaign"|"games"|"franchise"|"automation"|"analytics"|"customers"|"profile"|"wifi"|"checklist"|"sales"|"coffeeplan"|"rewards"|"paperdigital"|"frequency"|"models"|"quietdays"|"profit"|"audit"|"localplan";example:string;benefits:readonly [string,string][];sections:readonly [string,string][];steps:readonly [string,string][];faq:readonly [string,string][];related:readonly string[]};
export const SEO_ORIGIN="https://kreyviapp.com";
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
      "fidelizacion-cadenas-franquicias",
      "campanas-notificaciones-clientes",
      "medir-visitas-fidelidad-clientes",
      "estrategias-para-fidelizar-clientes"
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
      "juegos-premios-negocios",
      "aumentar-ventas-negocio-local",
      "sellos-puntos-cashback",
      "errores-programa-recompensas"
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
      "fidelizacion-barberias",
      "fidelizacion-hamburgueserias",
      "tarjetas-papel-vs-digitales"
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
      "fidelizacion-panaderias",
      "fidelizacion-heladerias-pastelerias",
      "conseguir-mas-clientes-cafeteria",
      "wifi-clientes-negocio"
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
      "fidelizacion-pizzerias",
      "fidelizacion-taquerias",
      "menu-digital-qr",
      "menu-digital-multidioma"
    ]
  },
  {
    "slug": "sistema-puntos-recompensas",
    "title": "Sistema de puntos y recompensas para clientes",
    "description": "Diseña un programa de puntos por compras y recompensas para tus clientes frecuentes. Descubre cómo gestionar saldos y canjes.",
    "eyebrow": "Puntos y recompensas",
    "lead": "Premia el valor de cada compra, no solo el número de visitas. Un sistema de puntos permite que tus clientes acumulen saldo y lo utilicen para conseguir recompensas.",
    "kind": "burger",
    "program": "points",
    "example": "Ejemplo: con una regla de un punto por unidad monetaria de compra, tres compras elegibles de 50, 70 y 120 unidades suman 240 puntos. El objetivo ilustrado es de 300 puntos.",
    "benefits": [
      [
        "Premia el gasto",
        "Adapta la acumulación al valor de las compras elegibles."
      ],
      [
        "Saldo fácil de consultar",
        "Muestra los puntos acumulados dentro de la tarjeta."
      ],
      [
        "Recompensas claras",
        "Define los puntos necesarios y las condiciones del canje."
      ]
    ],
    "sections": [
      [
        "Cuándo elegir puntos en lugar de sellos",
        "Si vendes productos de importes muy distintos, un sello por compra puede premiar igual una compra pequeña y una grande. Los puntos permiten relacionar el premio con el importe registrado. Decide si excluyes descuentos, devoluciones o productos de margen reducido."
      ],
      [
        "Define el valor de los puntos",
        "Establece cuántos puntos se obtienen por unidad monetaria y cuántos hacen falta para cada recompensa. Calcula el coste del premio frente a las compras necesarias para conseguirlo. No confundas el saldo de puntos con dinero disponible para retirar."
      ],
      [
        "Revisa la acumulación y el canje",
        "Utiliza el historial para detectar errores, revisar premios pendientes y entender el ritmo de acumulación. Comunica las reglas a tu equipo y a tus clientes antes de cambiar la equivalencia de los puntos."
      ]
    ],
    "steps": [
      [
        "Establece la acumulación",
        "Define puntos por importe elegible."
      ],
      [
        "Elige un premio",
        "Fija el objetivo de puntos y sus condiciones."
      ],
      [
        "Controla los movimientos",
        "Registra las compras y valida los canjes."
      ]
    ],
    "faq": [
      [
        "¿Los puntos son dinero?",
        "No. Son unidades de recompensa según las reglas del programa."
      ],
      [
        "¿Qué diferencia hay con los sellos?",
        "Los sellos suelen premiar visitas o compras; los puntos permiten premiar el importe de compra."
      ],
      [
        "¿Puedo consultar el saldo del cliente?",
        "Kreyvi permite consultar el saldo y la actividad del programa mediante los permisos correspondientes."
      ]
    ],
    "related": [
      "programa-lealtad-negocio",
      "programa-cashback-comercios",
      "software-fidelizacion-clientes"
    ]
  },
  {
    "slug": "programa-cashback-comercios",
    "title": "Programa de cashback para comercios",
    "description": "Descubre cómo ofrecer saldo de recompensa por compras, calcular el coste del cashback y fomentar próximas visitas a tu comercio.",
    "eyebrow": "Cashback",
    "lead": "Devuelve una parte del valor de las compras elegibles como saldo de recompensa para utilizar según las condiciones de tu comercio.",
    "kind": "coffee",
    "program": "cashback",
    "example": "Ejemplo en euros: con un cashback del 5%, una compra elegible de 30 € genera 1,50 € de saldo. No es una tarifa de Kreyvi ni una devolución bancaria.",
    "benefits": [
      [
        "Premia compras elegibles",
        "Define el porcentaje de acumulación del programa."
      ],
      [
        "Fomenta otra visita",
        "El saldo acumulado ofrece un motivo para regresar."
      ],
      [
        "Controla el coste",
        "Calcula cuánto supone la recompensa respecto al margen."
      ]
    ],
    "sections": [
      [
        "Qué es el cashback de un comercio",
        "Es una recompensa calculada sobre el importe elegible de una compra. El saldo se acumula en el programa y se utiliza según sus reglas. A diferencia de una rebaja inmediata, la recompensa puede incentivar una próxima compra. No debe presentarse como una cuenta bancaria o dinero retirable."
      ],
      [
        "Calcula un porcentaje sostenible",
        "Si una venta de 100 unidades genera 5 unidades de saldo, el coste máximo de ese incentivo es 5 unidades cuando se utiliza íntegramente. Considera el margen, otras promociones y el tratamiento de devoluciones antes de elegir el porcentaje."
      ],
      [
        "Explica las condiciones del saldo",
        "Indica qué compras acumulan cashback, cómo se utiliza y si existen límites de canje. La moneda debe corresponder al programa de tu negocio. Revisa periódicamente el saldo acumulado y las recompensas utilizadas."
      ]
    ],
    "steps": [
      [
        "Define el porcentaje",
        "Calcula la recompensa compatible con tu margen."
      ],
      [
        "Configura el programa",
        "Establece condiciones de acumulación y canje."
      ],
      [
        "Mide las visitas",
        "Consulta el historial y revisa el coste del incentivo."
      ]
    ],
    "faq": [
      [
        "¿El cashback es una transferencia a la cuenta bancaria?",
        "No. En este programa es saldo de recompensa para utilizar según las condiciones del negocio."
      ],
      [
        "¿Debo ofrecer siempre el mismo porcentaje?",
        "Elige la regla de tu programa y comunica cualquier cambio antes de aplicarlo."
      ],
      [
        "¿Es mejor que los puntos?",
        "Depende de tu margen y de cómo quieras que el cliente entienda la recompensa."
      ]
    ],
    "related": [
      "sistema-puntos-recompensas",
      "programa-lealtad-negocio",
      "software-fidelizacion-clientes"
    ]
  },
  {
    "slug": "fidelizacion-hamburgueserias",
    "title": "Tarjetas de fidelización para hamburgueserías",
    "description": "Crea una tarjeta de cliente frecuente para tu hamburguesería y combina recompensas, menú digital y campañas para fomentar próximas compras.",
    "eyebrow": "Hamburgueserías",
    "lead": "Haz que tu próxima hamburguesa sea la que tus clientes tengan en mente. Premia pedidos frecuentes con una recompensa fácil de entender.",
    "kind": "burger",
    "example": "Bun & Co. muestra una tarjeta ficticia con ocho sellos y una hamburguesa de regalo. Puedes definir qué pedidos o productos cuentan.",
    "benefits": [
      [
        "Premia pedidos recurrentes",
        "Elige una hamburguesa, un complemento o un producto de recompensa."
      ],
      [
        "Muestra tus especialidades",
        "Publica fotos de burgers, combos y novedades en tu menú."
      ],
      [
        "Incentiva horas tranquilas",
        "Prepara campañas para días o franjas de menor demanda."
      ]
    ],
    "sections": [
      [
        "Crea una recompensa con margen",
        "Diferencia entre hamburguesas individuales, combos y extras. Un premio que incluya todos los complementos puede costar más de lo previsto. Calcula el coste del producto y define qué pedido suma un sello antes de imprimir tu QR."
      ],
      [
        "Integra el programa en los pedidos",
        "Explica el programa junto a la caja y en tu ficha digital. Si también vendes para llevar, decide cómo se registran esos pedidos y evita contar dos veces una misma compra. Mantén visibles los enlaces de pedidos que ya utilices."
      ],
      [
        "Promociona sin saturar",
        "Presenta una nueva receta o un premio adicional durante una semana tranquila. Revisa las visitas registradas, el coste y el canje, en vez de enviar ofertas generales continuamente."
      ]
    ],
    "steps": [
      [
        "Diseña tu tarjeta",
        "Utiliza una foto atractiva de tus hamburguesas."
      ],
      [
        "Configura las reglas",
        "Define pedidos elegibles y recompensa."
      ],
      [
        "Invita a regresar",
        "Presenta novedades y revisa la recurrencia."
      ]
    ],
    "faq": [
      [
        "¿Puedo premiar combos?",
        "Sí. Define las compras que cuentan en las condiciones del programa."
      ],
      [
        "¿Puedo incluir mi menú?",
        "Sí. La ficha admite carta con fotografías, categorías e idiomas."
      ],
      [
        "¿Sirve para varias hamburgueserías?",
        "Puedes configurar programas compartidos entre establecimientos participantes."
      ]
    ],
    "related": [
      "fidelizacion-restaurantes",
      "tarjetas-sellos-digitales",
      "fidelizacion-pizzerias"
    ]
  },
  {
    "slug": "fidelizacion-pizzerias",
    "title": "Programas de recompensas para pizzerías",
    "description": "Crea un programa de lealtad para tu pizzería, con tarjetas de sellos o puntos, carta digital y promociones para próximas visitas.",
    "eyebrow": "Pizzerías",
    "lead": "Una cena de viernes puede ser el comienzo de muchas más. Premia pedidos frecuentes y mantén tus pizzas favoritas al alcance del cliente.",
    "kind": "pizza",
    "example": "Forno & Masa ilustra una tarjeta de ocho sellos con una pizza de recompensa. El tamaño, los ingredientes y los pedidos elegibles los define el negocio.",
    "benefits": [
      [
        "Premia pedidos repetidos",
        "Escoge una recompensa adecuada para pedidos individuales o familiares."
      ],
      [
        "Carta siempre disponible",
        "Muestra tamaños, ingredientes, especialidades y fotografías."
      ],
      [
        "Refuerza días de menor demanda",
        "Planifica campañas para equilibrar la actividad semanal."
      ]
    ],
    "sections": [
      [
        "Sellos por pedido o puntos por gasto",
        "Si vendes principalmente pizzas de tamaño similar, un sello por pedido elegible puede ser sencillo. Si los pedidos familiares tienen importes muy superiores, considera los puntos. Define si los complementos y las bebidas cuentan para el programa."
      ],
      [
        "Elige un premio fácil de entregar",
        "Una pizza de tamaño concreto o un complemento puede ser una recompensa asumible. Aclara si los ingredientes extra se cobran aparte y si el premio se puede combinar con otras promociones. Evita prometer productos sin disponibilidad."
      ],
      [
        "Conecta el menú con el siguiente pedido",
        "Mantén actualizadas las fotografías, las opciones de la carta y los horarios. Incluye los enlaces de pedido que ya utilices. Una campaña de temporada puede dirigir al cliente a descubrir nuevas especialidades."
      ]
    ],
    "steps": [
      [
        "Elige tu modelo",
        "Sellos para pedidos parecidos o puntos por gasto."
      ],
      [
        "Completa tu ficha",
        "Añade carta, fotos y enlaces."
      ],
      [
        "Lanza una campaña",
        "Presenta novedades y mide visitas posteriores."
      ]
    ],
    "faq": [
      [
        "¿Puedo premiar pedidos para llevar?",
        "Puedes definirlos como elegibles y registrar las compras conforme a las reglas."
      ],
      [
        "¿Kreyvi sustituye mi sistema de pedidos?",
        "No es necesario. Puedes incluir enlaces a los canales que ya utilices."
      ],
      [
        "¿Puedo limitar el premio a una pizza concreta?",
        "Sí. Define y comunica las condiciones de recompensa."
      ]
    ],
    "related": [
      "fidelizacion-restaurantes",
      "fidelizacion-hamburgueserias",
      "sistema-puntos-recompensas"
    ]
  },
  {
    "slug": "fidelizacion-taquerias",
    "title": "Cómo fidelizar clientes en una taquería",
    "description": "Ideas de tarjetas de cliente frecuente y programas de lealtad para taquerías, con recompensas, promociones y menú digital.",
    "eyebrow": "Taquerías",
    "lead": "Premia a quienes regresan por sus tacos favoritos. Crea un programa de lealtad claro para el cliente y rápido de gestionar en el mostrador.",
    "kind": "tacos",
    "example": "Nopal & Brasa muestra un programa de ocho sellos con tres tacos de recompensa. Es un diseño de ejemplo, no un comercio participante.",
    "benefits": [
      [
        "Reconoce al cliente frecuente",
        "Define compras elegibles y recompensas alcanzables."
      ],
      [
        "Muestra tu especialidad",
        "Publica fotos de tacos, salsas y otros platos."
      ],
      [
        "Promociona nuevos sabores",
        "Usa campañas y juegos con premios para dar motivos para regresar."
      ]
    ],
    "sections": [
      [
        "Define qué cuenta como una compra",
        "Una orden de tacos y un pedido para un grupo pueden ser muy diferentes. Decide si entregas sellos por orden elegible o si conviene un modelo por gasto. Explica las reglas en caja para evitar discusiones."
      ],
      [
        "Premia con productos que representen tu taquería",
        "Puedes elegir una orden de tacos, una bebida o un complemento de coste controlado. Aclara las variedades incluidas y qué sucede si el cliente quiere un ingrediente adicional. El premio debe ser sencillo de preparar durante las horas de mayor actividad."
      ],
      [
        "Promociona sin frenar la atención",
        "Coloca el QR en un lugar accesible. Presenta el programa al cobrar y facilita que el equipo registre los movimientos rápidamente. Revisa las visitas en días tranquilos para decidir dónde concentrar las campañas."
      ]
    ],
    "steps": [
      [
        "Diseña una tarjeta reconocible",
        "Incluye tu marca y tus colores."
      ],
      [
        "Establece el premio",
        "Define el número de compras y el producto."
      ],
      [
        "Presenta tu programa",
        "Comparte el QR y revisa las visitas."
      ]
    ],
    "faq": [
      [
        "¿Puedo dar un sello por una orden?",
        "Sí, si esa es la regla que estableces para el programa."
      ],
      [
        "¿Puedo publicar fotos de mi menú?",
        "Sí. Puedes gestionar platos y categorías en la ficha digital."
      ],
      [
        "¿Funciona si se interrumpe internet?",
        "El registro sin conexión está disponible en los flujos compatibles y se sincroniza al recuperar conectividad."
      ]
    ],
    "related": [
      "fidelizacion-restaurantes",
      "tarjetas-sellos-digitales",
      "programa-lealtad-negocio"
    ]
  },
  {
    "slug": "fidelizacion-heladerias-pastelerias",
    "title": "Tarjetas de fidelidad para heladerías y pastelerías",
    "description": "Premia compras frecuentes en tu heladería o pastelería con tarjetas digitales, fotografías de productos y campañas de temporada.",
    "eyebrow": "Heladerías y pastelerías",
    "lead": "Convierte un pequeño capricho en una próxima visita. Una tarjeta de sellos con tus mejores fotografías ayuda a que el cliente recuerde su recompensa.",
    "kind": "gelato",
    "example": "Nivela Gelato muestra una tarjeta de seis sellos con una bola de helado de regalo. Una pastelería puede adaptar el mismo modelo a su producto estrella.",
    "benefits": [
      [
        "Recompensas visuales",
        "Elige un producto que el cliente reconozca y quiera probar."
      ],
      [
        "Diseño con fotografías",
        "Presenta sabores, dulces y novedades de temporada."
      ],
      [
        "Motiva las siguientes visitas",
        "Combina sellos con campañas y promociones."
      ]
    ],
    "sections": [
      [
        "Adapta el objetivo a tu frecuencia de compra",
        "Un helado individual puede comprarse con frecuencia, mientras que una tarta de celebración se pide de manera ocasional. Usa sellos cuando las compras son similares y valora los puntos si el importe varía mucho."
      ],
      [
        "Elige una recompensa fácil de gestionar",
        "Una bola, un dulce individual o una bebida pueden ser premios claros. Especifica el tamaño y las opciones incluidas. Calcula su coste y evita depender de productos que no puedas ofrecer todo el año."
      ],
      [
        "Aprovecha la temporada",
        "Presenta sabores nuevos, especialidades de fiestas o productos recién preparados. Mantén tu menú actualizado y revisa cuándo vuelven los clientes. No compares directamente la actividad de verano con la de invierno sin tener en cuenta el contexto."
      ]
    ],
    "steps": [
      [
        "Elige una fotografía",
        "Destaca un producto representativo."
      ],
      [
        "Crea tu programa",
        "Define sellos, puntos y recompensa."
      ],
      [
        "Comunica novedades",
        "Muestra tu carta y prepara campañas de temporada."
      ]
    ],
    "faq": [
      [
        "¿Puedo tener diferentes fotos en la ficha y en la tarjeta?",
        "Sí. La ficha y el diseño de la tarjeta tienen sus propios recursos visuales."
      ],
      [
        "¿Puedo premiar con un dulce o helado?",
        "Sí. Establece el producto y las condiciones."
      ],
      [
        "¿Puedo publicar la carta en distintos idiomas?",
        "Sí. Kreyvi permite gestionar el menú en varios idiomas."
      ]
    ],
    "related": [
      "tarjetas-fidelizacion-digitales",
      "fidelizacion-panaderias",
      "fidelizacion-cafeterias"
    ]
  },
  {
    "slug": "fidelizacion-panaderias",
    "title": "Fidelización de clientes para panaderías",
    "description": "Crea un programa de cliente frecuente para tu panadería con sellos digitales, productos de recompensa y una ficha con fotos y horarios.",
    "eyebrow": "Panaderías",
    "lead": "El pan de cada día es una oportunidad para construir una relación duradera. Premia las compras habituales y muestra tus especialidades artesanales.",
    "kind": "bakery",
    "example": "Maison Dorée ilustra una tarjeta digital de ocho sellos con un dulce de regalo. El negocio puede elegir una recompensa distinta para sus compras frecuentes.",
    "benefits": [
      [
        "Premia hábitos diarios",
        "Diseña una tarjeta para compras habituales."
      ],
      [
        "Da visibilidad a tus productos",
        "Muestra pan, bollería y horarios en tu ficha."
      ],
      [
        "Cuida el margen",
        "Escoge una recompensa proporcionada al importe de las compras."
      ]
    ],
    "sections": [
      [
        "Elige el comportamiento que quieres premiar",
        "Un cliente que compra una barra diaria tiene un hábito distinto al de quien compra varias piezas para una reunión. Decide si tu programa busca premiar visitas o gasto. Evita que una compra de importe mínimo genere un coste excesivo."
      ],
      [
        "Aprovecha el momento del pago",
        "Presenta la tarjeta digital con un QR cerca de caja. La explicación debe ser breve para no generar colas. Acuerda con el equipo qué compras cuentan y cómo se valida cada premio."
      ],
      [
        "Comunica productos y horarios útiles",
        "Actualiza los horarios y muestra especialidades de temporada. Una campaña puede anunciar pan recién hecho o novedades del fin de semana sin necesidad de ofrecer siempre descuentos. Revisa la actividad de los clientes antes de repetirla."
      ]
    ],
    "steps": [
      [
        "Define las compras",
        "Elige visitas o gasto como regla de acumulación."
      ],
      [
        "Personaliza tu tarjeta",
        "Usa una imagen de tus productos."
      ],
      [
        "Revisa la recurrencia",
        "Consulta la actividad y los canjes."
      ]
    ],
    "faq": [
      [
        "¿Sirve para panaderías de barrio?",
        "Sí. Un programa sencillo puede adaptarse a comercios de una sola ubicación."
      ],
      [
        "¿Puedo mostrar productos y horarios?",
        "Sí. Puedes completar la ficha con fotos, carta y horarios."
      ],
      [
        "¿Puedo usar un QR en caja?",
        "Sí. Kreyvi ofrece material para facilitar el acceso a la tarjeta."
      ]
    ],
    "related": [
      "fidelizacion-cafeterias",
      "fidelizacion-heladerias-pastelerias",
      "tarjetas-sellos-digitales"
    ]
  },
  {
    "slug": "fidelizacion-barberias",
    "title": "Tarjetas de cliente frecuente para barberías",
    "description": "Diseña un programa de fidelización para barberías con visitas, recompensas, ficha de servicios y campañas para incentivar el regreso.",
    "eyebrow": "Barberías",
    "lead": "Un buen corte merece una próxima visita. Premia a tus clientes habituales y facilita que encuentren tus servicios y tus canales de reserva.",
    "kind": "barber",
    "example": "Barba & Estilo muestra una tarjeta de ocho sellos con un arreglo de barba como recompensa. El servicio y las condiciones se adaptan a cada barbería.",
    "benefits": [
      [
        "Premia servicios habituales",
        "Define qué cortes y servicios suman sellos."
      ],
      [
        "Muestra tu trabajo",
        "Publica fotografías, horarios y servicios."
      ],
      [
        "Recupera visitas",
        "Prepara recordatorios y campañas según tu actividad."
      ]
    ],
    "sections": [
      [
        "Elige una recompensa que encaje con tu agenda",
        "Un arreglo de barba o un complemento puede tener menos coste de tiempo que un corte completo. Calcula los minutos necesarios y el margen de los servicios elegibles antes de elegir el premio. Establece cómo se reserva el canje."
      ],
      [
        "Adapta el programa al ritmo de cada cliente",
        "Algunos clientes vuelven cada dos semanas y otros cada dos meses. No todos necesitan el mismo recordatorio. Consulta el historial de visitas y organiza las campañas en función de hábitos y disponibilidad."
      ],
      [
        "Haz que tu ficha facilite la próxima cita",
        "Incluye fotos de trabajos, horarios, ubicación y enlaces a los canales de contacto o reserva que ya uses. La ficha digital complementa tu agenda habitual; no necesitas cambiar de sistema de reservas."
      ]
    ],
    "steps": [
      [
        "Configura los servicios",
        "Define cortes y arreglos elegibles."
      ],
      [
        "Presenta la tarjeta",
        "Comparte el QR al terminar el servicio."
      ],
      [
        "Anima a regresar",
        "Revisa visitas y comunica novedades."
      ]
    ],
    "faq": [
      [
        "¿Puedo ofrecer un arreglo de barba como premio?",
        "Sí. Define el servicio y sus condiciones."
      ],
      [
        "¿Tengo que cambiar mi agenda?",
        "No. Puedes añadir enlaces a tu canal de reservas existente."
      ],
      [
        "¿Puedo gestionar los accesos del equipo?",
        "Sí. Kreyvi permite gestionar empleados y permisos."
      ]
    ],
    "related": [
      "tarjetas-sellos-digitales",
      "software-fidelizacion-clientes",
      "programa-lealtad-negocio",
      "fidelizacion-peluquerias-belleza"
    ]
  },
  {
    "slug": "fidelizacion-peluquerias-belleza",
    "title": "Programas de fidelización para peluquerías y salones de belleza",
    "description": "Premia las visitas a tu peluquería o salón de belleza con tarjetas digitales, recompensas, servicios y campañas de fidelización.",
    "eyebrow": "Peluquerías y belleza",
    "lead": "Un cliente que sale satisfecho puede volver durante años. Diseña recompensas que encajen con tus servicios, facilita la próxima cita y mantén visible tu trabajo.",
    "kind": "beauty",
    "example": "Studio Blush muestra una tarjeta de ejemplo con ocho sellos y un diseño de uñas de regalo. Adapta el premio a la especialidad de tu salón.",
    "benefits": [
      [
        "Premia la continuidad",
        "Reconoce visitas recurrentes sin descontar todos tus servicios."
      ],
      [
        "Muestra tus trabajos",
        "Completa tu ficha con fotos, servicios y enlaces de reserva."
      ],
      [
        "Recupera visitas",
        "Organiza campañas según el historial de actividad."
      ]
    ],
    "sections": [
      [
        "Define premios que no saturen tu agenda",
        "Un tratamiento complementario puede ser más sostenible que regalar una cita completa. Calcula el tiempo, los materiales y el margen de los servicios elegibles. Aclara si el premio requiere reserva y qué tratamientos incluye."
      ],
      [
        "Adapta los sellos a cada servicio",
        "Los clientes de manicura pueden regresar cada pocas semanas; los de coloración o tratamientos capilares, con otra frecuencia. Elige sellos cuando las visitas son comparables y puntos cuando el gasto varía. Explica las reglas al terminar la cita."
      ],
      [
        "Facilita que vuelvan a encontrarte",
        "Mantén actualizadas las fotografías, los horarios y los enlaces a tus canales de reserva. Utiliza campañas para presentar servicios o recordar una próxima visita, sin sustituir el trato personal."
      ]
    ],
    "steps": [
      [
        "Elige servicios elegibles",
        "Define qué visitas acumulan recompensas."
      ],
      [
        "Personaliza tu tarjeta",
        "Usa los colores y fotografías de tu salón."
      ],
      [
        "Revisa las próximas visitas",
        "Consulta el historial y prepara campañas."
      ]
    ],
    "faq": [
      [
        "¿Puedo premiar un tratamiento complementario?",
        "Sí. Define el premio y sus condiciones."
      ],
      [
        "¿Necesito cambiar de agenda?",
        "No. Puedes añadir enlaces a tus canales de reserva actuales."
      ],
      [
        "¿Puedo gestionar los permisos del equipo?",
        "Sí. Kreyvi permite configurar empleados y permisos."
      ]
    ],
    "related": [
      "fidelizacion-barberias",
      "tarjetas-fidelizacion-digitales",
      "software-fidelizacion-clientes"
    ]
  },
  {
    "slug": "fidelizacion-gimnasios",
    "title": "Programas de recompensas para gimnasios",
    "description": "Fomenta la constancia de tus socios con programas de recompensas para gimnasios, visitas registradas y campañas de participación.",
    "eyebrow": "Gimnasios",
    "lead": "Premia la constancia, no solo el alta. Un programa de recompensas puede dar a tus socios un motivo adicional para mantener su rutina.",
    "kind": "fitness",
    "example": "Pulso Club es una tarjeta de ejemplo que recompensa ocho visitas elegibles con una sesión de cortesía. El gimnasio decide qué actividad cuenta.",
    "benefits": [
      [
        "Reconoce la constancia",
        "Configura objetivos de visitas o compras."
      ],
      [
        "Presenta tu centro",
        "Muestra instalaciones, horarios y servicios."
      ],
      [
        "Activa a tus socios",
        "Planifica campañas y experiencias con premios."
      ]
    ],
    "sections": [
      [
        "Elige objetivos realistas",
        "La fidelización de un gimnasio no debería animar a entrenar en exceso. Premia hábitos sostenibles o la asistencia a actividades elegibles, con reglas que eviten acumular recompensas mediante registros repetidos."
      ],
      [
        "Diseña premios compatibles con tu capacidad",
        "Una sesión de cortesía, un accesorio o una actividad especial puede encajar mejor que regalar cuotas completas. Comprueba horarios, aforo y coste del premio antes de ofrecerlo."
      ],
      [
        "Complementa tu gestión de socios",
        "Kreyvi no sustituye necesariamente el control de acceso ni las cuotas de tu gimnasio. Utiliza el programa de recompensas, la ficha digital y los informes de actividad como herramientas complementarias."
      ]
    ],
    "steps": [
      [
        "Define qué premias",
        "Selecciona visitas o compras elegibles."
      ],
      [
        "Prepara la tarjeta",
        "Establece el objetivo y las recompensas."
      ],
      [
        "Mide la participación",
        "Consulta la actividad y ajusta las campañas."
      ]
    ],
    "faq": [
      [
        "¿Puedo premiar la asistencia?",
        "Puedes configurar un programa basado en visitas registradas según las reglas del centro."
      ],
      [
        "¿Sustituye a mi sistema de cuotas?",
        "No es necesario. Puedes gestionar la fidelización de forma independiente."
      ],
      [
        "¿Puedo ofrecer premios distintos a descuentos?",
        "Sí. Puedes elegir productos, servicios u otras recompensas adecuadas al programa."
      ]
    ],
    "related": [
      "programa-lealtad-negocio",
      "sistema-puntos-recompensas",
      "juegos-premios-negocios"
    ]
  },
  {
    "slug": "fidelizacion-tiendas-comercios",
    "title": "Fidelización de clientes para tiendas y comercios",
    "description": "Crea un programa de lealtad para tu tienda con puntos, sellos, cashback, promociones y estadísticas de clientes frecuentes.",
    "eyebrow": "Tiendas y comercios",
    "lead": "Dale al cliente un motivo para elegirte la próxima vez. Premia las compras repetidas y conecta tu escaparate físico con una ficha digital.",
    "kind": "bakery",
    "program": "points",
    "example": "Una tarjeta de ejemplo muestra 240 puntos acumulados y un objetivo de 300. Una tienda puede establecer otra equivalencia según sus productos y margen.",
    "benefits": [
      [
        "Premia el valor de compra",
        "Los puntos permiten adaptar el premio a importes distintos."
      ],
      [
        "Haz visible tu comercio",
        "Publica fotografías, horarios y enlaces de interés."
      ],
      [
        "Mide la recurrencia",
        "Consulta altas, compras registradas y canjes."
      ]
    ],
    "sections": [
      [
        "Elige el programa según tu surtido",
        "Una tienda de compras habituales puede usar sellos; otra con artículos de precios muy diferentes puede preferir puntos o cashback. Excluye del incentivo los productos que no permitan cubrir su coste y explica las condiciones de forma sencilla."
      ],
      [
        "Relaciona la tarjeta con tu escaparate",
        "Coloca el QR en caja y muestra en tu ficha las categorías de producto, fotografías y enlaces a los canales de venta que ya utilizas. Evita prometer disponibilidad en tiempo real si no la puedes mantener actualizada."
      ],
      [
        "Utiliza los informes para mejorar",
        "Revisa compras y canjes registrados, recurrencia y actividad por fechas. Compara periodos equivalentes y ten en cuenta rebajas, festivos o cambios de surtido."
      ]
    ],
    "steps": [
      [
        "Escoge tu modelo",
        "Sellos, puntos o cashback."
      ],
      [
        "Define las recompensas",
        "Ajusta el coste a tu margen."
      ],
      [
        "Presenta el programa",
        "Comunícalo en el mostrador y en tu ficha."
      ]
    ],
    "faq": [
      [
        "¿Sirve para pequeños comercios?",
        "Sí. Puedes gestionar un programa de una sola ubicación."
      ],
      [
        "¿Puedo premiar según el importe?",
        "Sí. Los programas de puntos y cashback se basan en reglas de acumulación."
      ],
      [
        "¿Puedo añadir mi tienda online?",
        "Puedes incluir un enlace a tu web o canal de venta en la ficha."
      ]
    ],
    "related": [
      "sistema-puntos-recompensas",
      "programa-cashback-comercios",
      "software-fidelizacion-clientes",
      "competir-grandes-cadenas-comercio"
    ]
  },
  {
    "slug": "fidelizacion-cadenas-franquicias",
    "title": "Programas de fidelización para cadenas y franquicias",
    "description": "Gestiona una tarjeta de fidelización compartida entre sucursales, empleados, recompensas e informes de actividad para cadenas y franquicias.",
    "eyebrow": "Cadenas y franquicias",
    "lead": "Una misma marca, una experiencia de fidelización coherente. Permite que tus clientes acumulen recompensas en los establecimientos participantes y organiza la gestión de cada local.",
    "kind": "coffee",
    "visual": "franchise",
    "example": "Una cadena de cafeterías comparte una tarjeta entre tres establecimientos de ejemplo. Cada local registra sus propias visitas y el programa mantiene el progreso común.",
    "benefits": [
      [
        "Una tarjeta compartida",
        "Define los establecimientos que participan en el programa."
      ],
      [
        "Gestión por local",
        "Organiza ubicaciones, horarios, empleados y permisos."
      ],
      [
        "Visión de conjunto",
        "Consulta reportes globales y compara actividad por sucursal."
      ]
    ],
    "sections": [
      [
        "Establece reglas comunes y responsabilidades",
        "Acuerda qué compras acumulan recompensas, en qué establecimientos se pueden canjear y cómo se reparte el coste del premio. La tarjeta compartida debe tener condiciones consistentes, aunque los locales tengan horarios o equipos distintos."
      ],
      [
        "Da autonomía a cada establecimiento",
        "Asigna permisos según las funciones del personal y conserva los datos de ubicación, horarios y servicios de cada local. Forma a los equipos en registro de compras y validación de recompensas para evitar diferencias de criterio."
      ],
      [
        "Compara los resultados con contexto",
        "Una sucursal con más afluencia puede registrar más visitas que otra de reciente apertura. Analiza altas, recurrencia, premios y ventas registradas con periodos comparables. Los datos no sustituyen conocer las condiciones de cada establecimiento."
      ]
    ],
    "steps": [
      [
        "Organiza la cadena",
        "Define los locales participantes."
      ],
      [
        "Configura el programa común",
        "Acuerda recompensas, permisos y condiciones."
      ],
      [
        "Revisa por sucursal",
        "Consulta reportes y mejora el funcionamiento."
      ]
    ],
    "faq": [
      [
        "¿Puede un cliente utilizar la misma tarjeta en varias tiendas?",
        "Sí, cuando los establecimientos participan en el programa compartido."
      ],
      [
        "¿Puedo gestionar empleados por ubicación?",
        "Kreyvi permite gestionar equipos y permisos según la estructura del negocio."
      ],
      [
        "¿Cada local puede mostrar sus horarios?",
        "Sí. Los establecimientos pueden tener información de ubicación y horarios propios."
      ]
    ],
    "related": [
      "software-fidelizacion-clientes",
      "fidelizacion-restaurantes",
      "fidelizacion-cafeterias"
    ]
  },
  {
    "slug": "menu-digital-qr",
    "title": "Cómo crear una carta digital con código QR para tu restaurante",
    "description": "Crea un menú digital con fotos, categorías y precios, y facilita su consulta desde el móvil mediante un código QR.",
    "eyebrow": "Carta digital QR",
    "lead": "Deja que tus clientes consulten los platos antes de pedir. Una carta digital con fotografías y categorías facilita conocer tu oferta y mantenerla actualizada.",
    "kind": "tacos",
    "visual": "menu",
    "example": "Ejemplo de menú con fotos de platos y categorías. Los nombres, precios, ingredientes y disponibilidad reales los configura cada restaurante.",
    "benefits": [
      [
        "Menú visual",
        "Organiza tus platos con fotografías y categorías."
      ],
      [
        "Acceso desde el móvil",
        "Facilita encontrar la ficha digital desde un QR."
      ],
      [
        "Carta actualizada",
        "Edita la información cuando cambien los productos."
      ]
    ],
    "sections": [
      [
        "Prepara un menú que se lea bien",
        "Separa entrantes, platos principales, bebidas y postres. Usa nombres claros, fotografías correspondientes al plato y precios actualizados. Indica ingredientes o alérgenos cuando proceda y revisa que la información sea correcta."
      ],
      [
        "Coloca el QR donde resulte útil",
        "Un código visible en la entrada, mesa o mostrador debe llevar al cliente al contenido esperado. Comprueba su lectura en distintos móviles y mantén una alternativa para quien no pueda escanearlo."
      ],
      [
        "Integra la carta con la fidelización",
        "La ficha digital puede reunir menú, horarios, fotos, ubicación y enlaces. Ofrece al cliente una razón para volver mediante una tarjeta de sellos o puntos, sin obligarle a registrarse solo para leer la carta."
      ]
    ],
    "steps": [
      [
        "Organiza las categorías",
        "Prepara textos y fotografías de cada plato."
      ],
      [
        "Completa tu ficha",
        "Añade el menú y revisa su lectura en móvil."
      ],
      [
        "Comparte el acceso",
        "Coloca el QR y mantén la carta actualizada."
      ]
    ],
    "faq": [
      [
        "¿Puedo mostrar fotos de los platos?",
        "Sí. Puedes añadir fotografías y organizar el menú en categorías."
      ],
      [
        "¿Necesito imprimir otra carta al cambiar un precio?",
        "Puedes actualizar el menú digital; comprueba que la carta física también sea coherente si la mantienes."
      ],
      [
        "¿Puedo incluir enlaces de pedidos?",
        "Sí. Añade los canales de pedido que ya utilices."
      ]
    ],
    "related": [
      "menu-digital-multidioma",
      "fidelizacion-restaurantes",
      "fidelizacion-taquerias",
      "ficha-digital-comercio"
    ]
  },
  {
    "slug": "menu-digital-multidioma",
    "title": "Menú digital con fotografías y varios idiomas",
    "description": "Presenta una carta digital multidioma con fotos, categorías y descripciones para facilitar la consulta a clientes locales y visitantes.",
    "eyebrow": "Menú multidioma",
    "lead": "Que el idioma no sea una barrera para elegir un plato. Organiza tu carta con fotografías y textos adaptados a los idiomas que necesitan tus clientes.",
    "kind": "pizza",
    "visual": "languages",
    "example": "Explora una muestra de menú en español e inglés. La información del plato se mantiene, mientras el nombre y la descripción se adaptan al idioma.",
    "benefits": [
      [
        "Más fácil de entender",
        "Presenta la información en los idiomas relevantes para tu público."
      ],
      [
        "Fotos reconocibles",
        "Ayuda a identificar cada plato con imágenes adecuadas."
      ],
      [
        "Una carta organizada",
        "Mantén categorías y textos coherentes entre versiones."
      ]
    ],
    "sections": [
      [
        "Prioriza los idiomas de tus clientes",
        "En un negocio de zona turística puede ser útil ofrecer inglés además del español. En otros lugares pueden ser prioritarios otros idiomas. Empieza por los idiomas que tu equipo pueda revisar y mantener actualizados."
      ],
      [
        "Traduce el significado, no solo las palabras",
        "Los nombres tradicionales pueden conservarse y acompañarse de una descripción clara. Revisa ingredientes, alérgenos, tamaños y unidades en cada idioma. No confíes en una traducción sin comprobar cuando exista información alimentaria importante."
      ],
      [
        "Mantén todas las versiones sincronizadas",
        "Cuando cambie un ingrediente, una categoría o un precio, revisa los textos correspondientes. Las fotografías deben mostrar el plato real y la información debe coincidir con lo que ofrece el establecimiento."
      ]
    ],
    "steps": [
      [
        "Elige idiomas",
        "Identifica las necesidades de tu clientela."
      ],
      [
        "Prepara cada versión",
        "Traduce y revisa nombres y descripciones."
      ],
      [
        "Prueba la carta",
        "Comprueba el cambio de idioma y la lectura en móvil."
      ]
    ],
    "faq": [
      [
        "¿Puedo tener la carta en español e inglés?",
        "Sí. Kreyvi permite gestionar contenido de menú en varios idiomas."
      ],
      [
        "¿Las fotografías tienen que cambiar con el idioma?",
        "No. Usa imágenes representativas y revisa los textos de cada versión."
      ],
      [
        "¿Quién comprueba los ingredientes y traducciones?",
        "El negocio debe revisar y mantener la información publicada."
      ]
    ],
    "related": [
      "menu-digital-qr",
      "fidelizacion-restaurantes",
      "fidelizacion-pizzerias"
    ]
  },
  {
    "slug": "campanas-notificaciones-clientes",
    "title": "Cómo enviar promociones y notificaciones a tus clientes",
    "description": "Organiza campañas de fidelización, promociones, avisos y recordatorios para clientes frecuentes y mide la actividad posterior.",
    "eyebrow": "Campañas y notificaciones",
    "lead": "Una buena campaña llega con un motivo para volver: una novedad, una recompensa cercana o una promoción relevante. Organiza tus comunicaciones desde Kreyvi.",
    "kind": "coffee",
    "visual": "campaign",
    "example": "Prueba ejemplos de avisos de recompensa, novedades y visitas. La demostración no envía mensajes ni utiliza datos de clientes.",
    "benefits": [
      [
        "Comunica novedades",
        "Presenta ofertas, productos y recompensas."
      ],
      [
        "Elige el público adecuado",
        "Segmenta campañas según los datos disponibles."
      ],
      [
        "Revisa la respuesta",
        "Consulta avisos y visitas posteriores a las campañas."
      ]
    ],
    "sections": [
      [
        "Define un objetivo para cada envío",
        "Una campaña de producto nuevo necesita un mensaje distinto a un recordatorio de recompensa. Elige una acción sencilla, explica las condiciones y evita enviar mensajes demasiado frecuentes."
      ],
      [
        "Selecciona canales y destinatarios",
        "Usa los canales habilitados para tu negocio y respeta las preferencias de comunicación y la normativa aplicable. Selecciona los clientes relevantes para la campaña en vez de comunicar siempre a toda la base."
      ],
      [
        "Mide la actividad sin confundir coincidencia con causalidad",
        "Consulta los envíos y las visitas posteriores. Compara periodos similares y considera promociones simultáneas. Una compra después de recibir un aviso no demuestra por sí sola que se haya producido gracias a ese mensaje."
      ]
    ],
    "steps": [
      [
        "Elige un objetivo",
        "Novedad, recompensa o próxima visita."
      ],
      [
        "Redacta el aviso",
        "Explica el beneficio y las condiciones."
      ],
      [
        "Revisa resultados",
        "Consulta la actividad posterior."
      ]
    ],
    "faq": [
      [
        "¿Qué canales puedo usar?",
        "Depende de los canales de comunicación habilitados y de las preferencias del cliente."
      ],
      [
        "¿Puedo segmentar las campañas?",
        "Sí. Utiliza los criterios de segmentación disponibles para tu negocio."
      ],
      [
        "¿Puedo saber qué ventas causó una campaña?",
        "Los reportes muestran actividad y coincidencias temporales; por sí solos no prueban causalidad."
      ]
    ],
    "related": [
      "fidelizacion-cafeterias",
      "automatizar-campanas-fidelizacion",
      "base-datos-clientes-negocio",
      "promociones-dias-poca-actividad"
    ]
  },
  {
    "slug": "juegos-premios-negocios",
    "title": "Juegos con premios para atraer clientes a tu negocio",
    "description": "Descubre cómo utilizar ruletas, rascas y cajas sorpresa con premios para complementar tu programa de fidelización y fomentar visitas.",
    "eyebrow": "Juegos y premios",
    "lead": "Convierte una recompensa en una experiencia divertida. Añade juegos promocionales con premios que encajen con tu negocio y tus objetivos de fidelización.",
    "kind": "gelato",
    "visual": "games",
    "example": "Explora tres formatos de juego y un posible premio. La muestra es visual, no un sorteo real ni una participación con valor comercial.",
    "benefits": [
      [
        "Más variedad",
        "Combina ruletas, rascas y cajas sorpresa."
      ],
      [
        "Premios a medida",
        "Define recompensas asumibles y reglas claras."
      ],
      [
        "Un motivo para volver",
        "Relaciona la experiencia con tu programa de fidelización."
      ]
    ],
    "sections": [
      [
        "Elige el formato según tu objetivo",
        "Una ruleta muestra posibilidades de premio, una rasca crea una revelación y una caja sorpresa añade un elemento de descubrimiento. Elige un formato sencillo y evita que el juego complique el cobro o el canje."
      ],
      [
        "Controla el presupuesto de los premios",
        "Define qué premios existen, cuántos puedes entregar y las condiciones de participación. Calcula el coste máximo y prepara al equipo para validar las recompensas. No anuncies premios que no puedas entregar."
      ],
      [
        "Diseña promociones responsables",
        "Comunica las reglas, las restricciones y la disponibilidad antes de participar. Comprueba la normativa local sobre promociones y sorteos, especialmente si interviene el azar o existe una condición de compra. Evita incentivar gasto compulsivo."
      ]
    ],
    "steps": [
      [
        "Escoge un formato",
        "Ruleta, rasca o caja sorpresa."
      ],
      [
        "Define los premios",
        "Fija disponibilidad, condiciones y presupuesto."
      ],
      [
        "Lanza la experiencia",
        "Mide participación y canjes registrados."
      ]
    ],
    "faq": [
      [
        "¿Puedo crear distintos juegos?",
        "Kreyvi incorpora experiencias promocionales como ruleta, rasca y caja sorpresa."
      ],
      [
        "¿Puedo definir mis propios premios?",
        "Sí. Configura los premios y las condiciones de la experiencia."
      ],
      [
        "¿La demostración entrega un premio real?",
        "No. Es una muestra visual de las posibilidades del producto."
      ]
    ],
    "related": [
      "campanas-notificaciones-clientes",
      "programa-lealtad-negocio",
      "fidelizacion-heladerias-pastelerias"
    ]
  },
  {
    "slug": "automatizar-campanas-fidelizacion",
    "title": "Cómo automatizar campañas de fidelización",
    "description": "Crea automatizaciones de bienvenida, visitas, objetivos y recuperación de clientes para comunicarte en el momento oportuno.",
    "eyebrow": "Automatizaciones",
    "lead": "Deja de preparar cada recordatorio desde cero. Define qué comportamiento activa una campaña y qué mensaje recibe el cliente cuando cumple las condiciones.",
    "kind": "coffee",
    "visual": "automation",
    "example": "Selecciona un ejemplo de activador y comprueba el mensaje asociado. No se envían comunicaciones reales.",
    "benefits": [
      [
        "Bienvenida",
        "Presenta el programa cuando un cliente guarda su tarjeta."
      ],
      [
        "Objetivos",
        "Reconoce visitas, sellos y primeros canjes."
      ],
      [
        "Recuperación",
        "Prepara recordatorios cuando un cliente deja de volver."
      ]
    ],
    "sections": [
      [
        "Define un activador útil",
        "Un cliente nuevo necesita conocer las reglas; otro que lleva tiempo sin visitar el negocio puede necesitar un motivo para regresar. Kreyvi permite configurar reglas según registros, primeras visitas pendientes, visitas, objetivos, primer canje e inactividad."
      ],
      [
        "Configura condiciones y recompensas",
        "Elige los plazos, el mensaje y el incentivo si corresponde. Una cafetería puede recordar la tarjeta tras varios días sin una primera compra; una barbería puede utilizar un plazo mayor acorde con sus visitas habituales. Respeta las preferencias y los canales habilitados."
      ],
      [
        "Controla y revisa tus reglas",
        "Comprueba el público, evita campañas duplicadas y revisa los mensajes antes de activar la automatización. Analiza las visitas posteriores, el coste de los incentivos y los canjes. Ajusta la regla cuando cambien los hábitos de compra."
      ]
    ],
    "steps": [
      [
        "Selecciona un activador",
        "Alta, visitas, objetivo, canje o inactividad."
      ],
      [
        "Prepara la campaña",
        "Define condiciones, mensaje y posible incentivo."
      ],
      [
        "Revisa la actividad",
        "Comprueba resultados y ajusta las reglas."
      ]
    ],
    "faq": [
      [
        "¿Puedo recuperar clientes inactivos?",
        "Sí. Puedes configurar una regla para clientes que han dejado de volver."
      ],
      [
        "¿Puedo premiar la primera visita?",
        "Puedes configurar reglas por visitas y asociar incentivos según las opciones disponibles."
      ],
      [
        "¿Una automatización envía mensajes a todos?",
        "No. Depende de sus condiciones, los canales habilitados y las preferencias de comunicación."
      ]
    ],
    "related": [
      "campanas-notificaciones-clientes",
      "fidelizacion-cafeterias",
      "software-fidelizacion-clientes",
      "recuperar-clientes-inactivos"
    ]
  },
  {
    "slug": "medir-visitas-fidelidad-clientes",
    "title": "Cómo medir las visitas y la fidelidad de tus clientes",
    "description": "Aprende a interpretar altas, visitas, clientes habituales, canjes y ventas registradas para mejorar tu programa de fidelización.",
    "eyebrow": "Analítica y reportes",
    "lead": "No te quedes solo con el número de tarjetas entregadas. Entiende cuántos clientes vuelven, cómo usan sus recompensas y cuándo se concentra la actividad.",
    "kind": "coffee",
    "visual": "analytics",
    "example": "Cambia el periodo para comparar indicadores ficticios de altas, visitas y clientes habituales. Las cifras no corresponden a negocios reales.",
    "benefits": [
      [
        "Altas y visitas",
        "Distingue nuevos registros de compras y visitas."
      ],
      [
        "Recurrencia",
        "Observa la evolución de los clientes habituales."
      ],
      [
        "Canjes y ventas",
        "Consulta la actividad registrada y los premios utilizados."
      ]
    ],
    "sections": [
      [
        "Define qué mide cada indicador",
        "Un alta identifica una nueva tarjeta, pero no garantiza una compra. Las visitas registradas reflejan la actividad capturada por el programa. Un cliente habitual debe evaluarse con un criterio consistente. No mezcles visitantes anónimos con miembros identificados."
      ],
      [
        "Compara periodos equivalentes",
        "Compara semanas completas o meses de duración similar. Considera cierres, festivos, promociones y cambios de horario. Si gestionas varias sucursales, analiza también las diferencias de afluencia y antigüedad."
      ],
      [
        "Convierte los informes en decisiones",
        "Si crecen las altas pero no las visitas, revisa la presentación del programa. Si los clientes acumulan saldo sin canjear, revisa si la recompensa resulta alcanzable. Si hay visitas tras una campaña, investiga si el patrón se repite antes de atribuirle ventas."
      ]
    ],
    "steps": [
      [
        "Elige indicadores",
        "Altas, visitas, recurrencia y canjes."
      ],
      [
        "Define un periodo",
        "Utiliza fechas comparables."
      ],
      [
        "Toma una decisión",
        "Prueba un cambio y revisa la evolución."
      ]
    ],
    "faq": [
      [
        "¿Una tarjeta registrada equivale a una venta?",
        "No. Son indicadores distintos."
      ],
      [
        "¿Puedo comparar locales?",
        "Sí. Los reportes de cadenas permiten analizar establecimientos según los permisos y configuración."
      ],
      [
        "¿Las ventas posteriores a un aviso prueban su eficacia?",
        "No por sí solas. La coincidencia temporal no demuestra causalidad."
      ]
    ],
    "related": [
      "fidelizacion-cadenas-franquicias",
      "campanas-notificaciones-clientes",
      "aumentar-ventas-negocio-local"
    ]
  },
  {
    "slug": "base-datos-clientes-negocio",
    "title": "Cómo crear una base de datos de clientes para tu negocio",
    "description": "Organiza los clientes de tu programa de fidelización, consulta su actividad y segmenta campañas de forma responsable.",
    "eyebrow": "Gestión de clientes",
    "lead": "Conoce mejor a quienes vuelven a tu negocio sin depender de listas de contactos dispersas. Centraliza la actividad del programa y utiliza la información necesaria para gestionar recompensas.",
    "kind": "beauty",
    "visual": "customers",
    "example": "Filtra perfiles ficticios por actividad para ver cómo se puede distinguir entre clientes nuevos, habituales e inactivos. No hay datos personales reales.",
    "benefits": [
      [
        "Historial organizado",
        "Consulta la actividad de las tarjetas."
      ],
      [
        "Segmentación",
        "Diferencia públicos según su relación con el negocio."
      ],
      [
        "Permisos",
        "Gestiona el acceso a la información por funciones."
      ]
    ],
    "sections": [
      [
        "Capta clientes a través de un beneficio real",
        "Invita a guardar la tarjeta del negocio mediante un QR y explica qué recompensas ofrece. Recoge únicamente los datos necesarios y evita incorporar contactos ajenos sin una base válida. El registro de una tarjeta no implica por sí mismo aceptar publicidad."
      ],
      [
        "Organiza la información que necesitas",
        "El historial de visitas, sellos, puntos y canjes ayuda a atender al cliente. Utiliza criterios consistentes para distinguir altas recientes, clientes recurrentes y personas que llevan tiempo sin visitar. Limita la información accesible al equipo según sus funciones."
      ],
      [
        "Comunícate con responsabilidad",
        "Respeta las preferencias de comunicación, las solicitudes de privacidad y los requisitos aplicables en cada mercado. No exportes ni compartas listas sin necesidad. Evalúa la respuesta de las campañas sin convertir la base de clientes en una fuente de mensajes indiscriminados."
      ]
    ],
    "steps": [
      [
        "Presenta tu programa",
        "Explica el beneficio y comparte el QR."
      ],
      [
        "Consulta el historial",
        "Organiza los clientes según su actividad."
      ],
      [
        "Prepara comunicaciones",
        "Selecciona públicos y canales adecuados."
      ]
    ],
    "faq": [
      [
        "¿Puedo ver las visitas de un cliente?",
        "Kreyvi permite consultar el historial del programa según los permisos."
      ],
      [
        "¿Guardar una tarjeta equivale a aceptar publicidad?",
        "No. Las preferencias de comunicación se gestionan por separado."
      ],
      [
        "¿Puedo segmentar por actividad?",
        "Sí, mediante los criterios de segmentación disponibles."
      ]
    ],
    "related": [
      "automatizar-campanas-fidelizacion",
      "medir-visitas-fidelidad-clientes",
      "campanas-notificaciones-clientes"
    ]
  },
  {
    "slug": "ficha-digital-comercio",
    "title": "Cómo crear una página web digital para tu comercio",
    "description": "Presenta tu negocio con una ficha digital, fotos, horarios, ubicaciones, menú y enlaces de contacto o reserva.",
    "eyebrow": "Ficha digital",
    "lead": "Haz que tus clientes encuentren la información que necesitan antes de visitar tu negocio. Reúne tu escaparate, tus enlaces y tu programa de recompensas en una ficha digital.",
    "kind": "coffee",
    "visual": "profile",
    "example": "Vista de ejemplo de una cafetería ficticia con fotografía, horario orientativo y secciones de información. No es una ficha comercial activa.",
    "benefits": [
      [
        "Información a mano",
        "Muestra horarios, ubicación y descripción."
      ],
      [
        "Escaparate visual",
        "Presenta fotografías y menú o servicios."
      ],
      [
        "Conecta tus canales",
        "Añade enlaces a la web, redes, pedidos y reservas existentes."
      ]
    ],
    "sections": [
      [
        "Prepara una ficha que responda las preguntas habituales",
        "Incluye una descripción breve y concreta, horarios actualizados, dirección y fotografías representativas. Si tienes varios establecimientos, diferencia sus datos para evitar visitas al local equivocado."
      ],
      [
        "Muestra productos y servicios",
        "Una cafetería puede destacar su carta; un salón de belleza, sus tratamientos; una tienda, las categorías que vende. Utiliza fotografías coherentes y enlaces útiles. Una ficha digital complementa tu web o tienda online, no tiene por qué sustituirlas."
      ],
      [
        "Conecta el descubrimiento con la fidelización",
        "Cuando una persona encuentra el negocio, puede consultar su información y descubrir su tarjeta de recompensas. Facilita el acceso a la tarjeta en el mostrador y revisa las interacciones con la ficha para detectar qué contenidos necesitan actualizarse."
      ]
    ],
    "steps": [
      [
        "Completa la información",
        "Descripción, fotografías, dirección y horarios."
      ],
      [
        "Añade enlaces",
        "Redes, web y canales que realmente utilices."
      ],
      [
        "Conecta tu tarjeta",
        "Define las recompensas y presenta el programa."
      ]
    ],
    "faq": [
      [
        "¿Necesito tener una web propia?",
        "Puedes utilizar la ficha de Kreyvi para mostrar información del negocio y complementar otros canales."
      ],
      [
        "¿Puedo enlazar mis redes o reservas?",
        "Sí. Puedes añadir enlaces a los canales que utilices."
      ],
      [
        "¿Cada sucursal tiene su información?",
        "Puedes gestionar ubicaciones y horarios por establecimiento."
      ]
    ],
    "related": [
      "menu-digital-qr",
      "fidelizacion-tiendas-comercios",
      "fidelizacion-cadenas-franquicias"
    ]
  },
  {
    "slug": "wifi-clientes-negocio",
    "title": "Cómo ofrecer WiFi a tus clientes y mejorar su experiencia",
    "description": "Facilita el acceso a una red WiFi de invitados desde la ficha digital de tu comercio, con información por establecimiento.",
    "eyebrow": "WiFi para clientes",
    "lead": "Evita que el equipo tenga que repetir la contraseña en cada visita. Muestra los datos de la red de invitados en la ficha de tu negocio.",
    "kind": "coffee",
    "visual": "wifi",
    "example": "Pulsa para mostrar una contraseña ficticia de una red de ejemplo. La demostración no conecta tu dispositivo ni revela credenciales reales.",
    "benefits": [
      [
        "Menos interrupciones",
        "Facilita consultar el nombre y la contraseña de invitados."
      ],
      [
        "Información por local",
        "Configura la red correspondiente a cada establecimiento."
      ],
      [
        "Experiencia integrada",
        "Reúne la información junto a la ficha y las recompensas."
      ]
    ],
    "sections": [
      [
        "Utiliza una red separada para invitados",
        "Configura la red de invitados en tu router o infraestructura de red. No compartas la contraseña de la red interna donde funcionan la caja o los dispositivos de trabajo. Revisa la seguridad con quien administra tu conexión."
      ],
      [
        "Publica únicamente las credenciales de invitados",
        "Kreyvi permite configurar el nombre de red y la contraseña de invitados por establecimiento y mostrarlos en la ficha cuando está habilitado. El cliente puede consultar los datos y seleccionar la red desde los ajustes de su dispositivo."
      ],
      [
        "Mantén la información actualizada",
        "Si cambias la contraseña en el router, actualiza la ficha. Kreyvi facilita compartir los datos, pero no crea una red, no administra el router ni garantiza cobertura. Evita condicionar el acceso a aceptar comunicaciones comerciales."
      ]
    ],
    "steps": [
      [
        "Configura tu red",
        "Utiliza una red de invitados independiente."
      ],
      [
        "Añade los datos",
        "Introduce el nombre y la contraseña en Kreyvi."
      ],
      [
        "Comprueba el acceso",
        "Revisa la información desde la ficha del local."
      ]
    ],
    "faq": [
      [
        "¿Kreyvi instala o administra el router?",
        "No. Facilita mostrar los datos de la red de invitados existente."
      ],
      [
        "¿Puedo configurar distintas redes por sucursal?",
        "Sí. La configuración se gestiona por establecimiento."
      ],
      [
        "¿El cliente se conecta automáticamente?",
        "Consulta los datos y elige la red en los ajustes del dispositivo."
      ]
    ],
    "related": [
      "ficha-digital-comercio",
      "fidelizacion-cafeterias",
      "fidelizacion-cadenas-franquicias"
    ]
  },
  {
    "slug": "estrategias-para-fidelizar-clientes",
    "category": "guide",
    "title": "10 estrategias para conseguir que tus clientes vuelvan",
    "description": "Descubre diez estrategias prácticas para aumentar la recurrencia, desde recompensas claras hasta atención, comunicación y medición.",
    "eyebrow": "Guía de fidelización",
    "lead": "La recurrencia se construye con una buena experiencia y razones concretas para volver. Elige acciones que puedas mantener y medir, en vez de lanzar descuentos sin un objetivo.",
    "kind": "coffee",
    "visual": "checklist",
    "example": "Marca las acciones que ya aplicas. La lista es una herramienta de planificación local y no se guarda en tu cuenta.",
    "benefits": [
      [
        "Experiencia",
        "Facilita cada visita, desde encontrar el negocio hasta pagar."
      ],
      [
        "Recompensas",
        "Reconoce la repetición sin comprometer el margen."
      ],
      [
        "Seguimiento",
        "Aprende de los resultados y mejora las acciones."
      ]
    ],
    "sections": [
      [
        "1–4. Construye la base",
        "1. Mantén una calidad constante. 2. Atiende con rapidez y resuelve las incidencias. 3. Actualiza horarios, ubicación y carta. 4. Facilita que el cliente recuerde tu marca mediante una tarjeta reconocible. Estas acciones reducen la fricción antes de ofrecer incentivos."
      ],
      [
        "5–7. Crea razones concretas para volver",
        "5. Establece un premio alcanzable y rentable. 6. Reconoce las visitas o el gasto con reglas sencillas. 7. Presenta novedades y recompensas relevantes en el momento adecuado. Explica las condiciones y evita premiar siempre con descuentos."
      ],
      [
        "8–10. Aprende y mejora",
        "8. Segmenta las comunicaciones según la actividad. 9. Escucha las sugerencias de tus clientes y corrige problemas recurrentes. 10. Mide altas, visitas, recurrencia y canjes. Escoge primero dos o tres acciones y revisa su evolución en periodos comparables."
      ]
    ],
    "steps": [
      [
        "Evalúa tu situación",
        "Marca qué estrategias ya aplicas."
      ],
      [
        "Prioriza dos acciones",
        "Elige mejoras alcanzables para las próximas semanas."
      ],
      [
        "Mide y ajusta",
        "Revisa la respuesta antes de añadir más acciones."
      ]
    ],
    "faq": [
      [
        "¿Necesito aplicar las diez estrategias a la vez?",
        "No. Empieza por las que resuelvan los problemas principales de tu negocio."
      ],
      [
        "¿Fidelizar significa ofrecer descuentos?",
        "No. También influyen la experiencia, el servicio, las recompensas y la comodidad."
      ],
      [
        "¿Cómo sé si funciona?",
        "Define indicadores antes de actuar y compara periodos similares."
      ]
    ],
    "related": [
      "programa-lealtad-negocio",
      "medir-visitas-fidelidad-clientes",
      "ideas-recompensas-clientes-frecuentes",
      "fidelizar-sin-descuentos"
    ]
  },
  {
    "slug": "aumentar-ventas-negocio-local",
    "category": "guide",
    "title": "Cómo aumentar las ventas de un negocio local",
    "description": "Explora estrategias para mejorar la captación, la frecuencia de compra y el ticket medio, con un simulador de ventas adicionales.",
    "eyebrow": "Crecimiento del negocio",
    "lead": "Vender más no significa necesariamente atraer siempre a más personas. También puedes mejorar la frecuencia de visita, el valor de cada compra y la experiencia que convierte una primera visita en otra.",
    "kind": "burger",
    "visual": "sales",
    "example": "Calcula ventas adicionales hipotéticas con clientes que regresan, visitas extra y ticket medio. El resultado no es beneficio ni una previsión.",
    "benefits": [
      [
        "Captación",
        "Mejora la visibilidad y la información del negocio."
      ],
      [
        "Recurrencia",
        "Crea motivos para que tus clientes regresen."
      ],
      [
        "Ticket medio",
        "Presenta complementos y productos relevantes."
      ]
    ],
    "sections": [
      [
        "Identifica dónde pierdes oportunidades",
        "Comprueba si las personas encuentran tu negocio, si los horarios y enlaces están actualizados y si la oferta se entiende. Observa si llegan nuevos clientes pero no regresan. No inviertas en más captación antes de corregir problemas básicos de atención."
      ],
      [
        "Trabaja tres palancas de ventas",
        "Aumenta las visitas de nuevos clientes, mejora la recurrencia de quienes ya compran y ofrece complementos que aporten valor. Un programa de sellos puede incentivar otra visita; una carta clara puede facilitar descubrir productos adicionales. Evita descuentos que erosionen el margen."
      ],
      [
        "Calcula ventas y rentabilidad por separado",
        "Las ventas adicionales estimadas son clientes que regresan por visitas extra por importe medio. Para estimar el beneficio, resta el coste de los productos, recompensas, promociones y otros gastos incrementales. No presupongas que todos los clientes responderán a una campaña."
      ]
    ],
    "steps": [
      [
        "Mide tu punto de partida",
        "Clientes, visitas y ticket medio."
      ],
      [
        "Prueba una acción",
        "Mejora captación, recurrencia o valor de compra."
      ],
      [
        "Evalúa el margen",
        "Compara ingresos y costes adicionales."
      ]
    ],
    "faq": [
      [
        "¿Más ventas significan más beneficio?",
        "No necesariamente. También debes considerar los costes y el margen."
      ],
      [
        "¿Cuánto puedo aumentar mis ventas?",
        "Depende de tu punto de partida y de la respuesta de los clientes; el simulador utiliza hipótesis."
      ],
      [
        "¿Por dónde empiezo?",
        "Por identificar el mayor problema de captación, experiencia o recurrencia."
      ]
    ],
    "related": [
      "medir-visitas-fidelidad-clientes",
      "software-fidelizacion-clientes",
      "rentabilidad-programa-fidelizacion",
      "aumentar-frecuencia-compra"
    ]
  },
  {
    "slug": "conseguir-mas-clientes-cafeteria",
    "category": "guide",
    "title": "Cómo conseguir más clientes para una cafetería",
    "description": "Ideas prácticas para dar visibilidad a tu cafetería, atraer primeras visitas y convertirlas en clientes frecuentes.",
    "eyebrow": "Captación para cafeterías",
    "lead": "Una buena taza de café necesita una buena primera impresión. Combina visibilidad local, una carta atractiva y motivos para convertir una visita ocasional en una costumbre.",
    "kind": "coffee",
    "visual": "coffeeplan",
    "example": "Explora acciones de captación, primera visita y recurrencia. Adapta el plan a tu zona, horarios y tipo de clientela.",
    "benefits": [
      [
        "Que te encuentren",
        "Muestra fotos, ubicación, horarios y especialidades."
      ],
      [
        "Que te elijan",
        "Presenta una carta clara y una experiencia memorable."
      ],
      [
        "Que regresen",
        "Ofrece un programa de recompensas y novedades relevantes."
      ]
    ],
    "sections": [
      [
        "Haz visible lo que te diferencia",
        "Publica fotografías reales de tus cafés, desayunos y ambiente. Mantén actualizados horarios y ubicación en tus canales. Explica si ofreces café de especialidad, desayunos, opciones para llevar o un espacio para trabajar, sin prometer servicios que no tienes."
      ],
      [
        "Convierte el interés en una primera visita",
        "Asegúrate de que la carta se consulta fácilmente desde el móvil. Cuida la señalización, la limpieza, la rapidez y la consistencia del servicio. Una degustación o una novedad de temporada puede atraer visitas, pero debe tener un coste razonable."
      ],
      [
        "Construye una rutina de clientes frecuentes",
        "Presenta la tarjeta digital al cobrar y explica el premio en una frase. Si tienes horas tranquilas, prueba acciones específicas en esas franjas. Compara las altas, visitas y canjes antes de aumentar el presupuesto de captación."
      ]
    ],
    "steps": [
      [
        "Revisa tu presencia local",
        "Fotos, carta, ubicación y horarios."
      ],
      [
        "Mejora la primera visita",
        "Haz que elegir y comprar resulte fácil."
      ],
      [
        "Fomenta la siguiente visita",
        "Presenta una recompensa y mide recurrencia."
      ]
    ],
    "faq": [
      [
        "¿Necesito hacer publicidad de pago?",
        "No siempre. Primero revisa visibilidad, recomendaciones, servicio y recurrencia."
      ],
      [
        "¿Qué premio puede funcionar en una cafetería?",
        "Una bebida o producto de coste asumible y condiciones claras puede encajar."
      ],
      [
        "¿Cómo puedo medir si llegan más clientes?",
        "Compara altas, visitas y compras registradas en periodos similares."
      ]
    ],
    "related": [
      "fidelizacion-cafeterias",
      "menu-digital-qr",
      "estrategias-para-fidelizar-clientes"
    ]
  },
  {
    "slug": "ideas-recompensas-clientes-frecuentes",
    "title": "15 ideas de recompensas para clientes frecuentes",
    "description": "Descubre 15 ideas de premios para programas de fidelización, adaptadas a cafeterías, restaurantes, tiendas y negocios de servicios.",
    "eyebrow": "Ideas de recompensas",
    "lead": "Un buen premio tiene valor para el cliente y un coste sostenible para el negocio. Inspírate con estas quince opciones antes de diseñar tu programa.",
    "kind": "gelato",
    "visual": "rewards",
    "example": "Explora ejemplos de premios por tipo de negocio y selecciona los que podrían encajar con tu programa.",
    "benefits": [
      [
        "Premios de producto",
        "Haz que los clientes descubran tus especialidades."
      ],
      [
        "Experiencias",
        "Reconoce la recurrencia con servicios y ventajas."
      ],
      [
        "Flexibilidad",
        "Adapta los premios a tu margen y frecuencia de visita."
      ]
    ],
    "sections": [
      [
        "1–5. Premios de producto",
        "1. Un café. 2. Una bola de helado. 3. Un postre individual. 4. Un complemento de menú. 5. Una muestra de un nuevo producto. Define el tamaño, las variedades elegibles y las condiciones de entrega. Calcula el coste real, no solo el precio de venta."
      ],
      [
        "6–10. Premios de servicio y experiencia",
        "6. Un arreglo de barba. 7. Un tratamiento complementario. 8. Una mejora de tamaño. 9. Acceso a una actividad especial. 10. Una degustación. Comprueba el tiempo, las plazas y los materiales necesarios antes de incorporarlos."
      ],
      [
        "11–15. Ventajas y saldo",
        "11. Un cupón para una futura compra. 12. Puntos adicionales. 13. Saldo cashback para compras elegibles. 14. Una recompensa de bienvenida. 15. Un premio al alcanzar un objetivo de visitas. Establece límites y evita combinar ventajas sin conocer el coste total."
      ]
    ],
    "steps": [
      [
        "Selecciona un premio",
        "Elige algo que el cliente realmente valore."
      ],
      [
        "Calcula su coste",
        "Incluye producto, tiempo y otros gastos."
      ],
      [
        "Define el objetivo",
        "Comunica cuántas compras o puntos hacen falta."
      ]
    ],
    "faq": [
      [
        "¿Es mejor regalar un producto o aplicar un descuento?",
        "Depende del coste, el margen y lo que valore tu clientela."
      ],
      [
        "¿Puedo ofrecer varios premios?",
        "Puedes configurar opciones de recompensa según las posibilidades de tu programa."
      ],
      [
        "¿Cuándo conviene cambiar el premio?",
        "Revisa su disponibilidad, coste y canjes; comunica cualquier cambio con claridad."
      ]
    ],
    "related": [
      "programa-lealtad-negocio",
      "fidelizar-sin-descuentos",
      "rentabilidad-programa-fidelizacion"
    ],
    "category": "guide"
  },
  {
    "slug": "recuperar-clientes-inactivos",
    "title": "Cómo recuperar clientes que han dejado de visitar tu negocio",
    "description": "Diseña campañas de reactivación con segmentos de inactividad, mensajes relevantes y recompensas que animen a regresar.",
    "eyebrow": "Recuperación de clientes",
    "lead": "No todos los clientes que dejan de volver se han perdido. Identifica cuándo una ausencia es inusual y prepara una comunicación que aporte un motivo para regresar.",
    "kind": "coffee",
    "visual": "automation",
    "example": "Elige el activador de inactividad para explorar cómo se prepara un recordatorio de ejemplo sin enviar ningún mensaje.",
    "benefits": [
      [
        "Detecta cambios de hábito",
        "Utiliza el historial de visitas registradas."
      ],
      [
        "Personaliza el momento",
        "Adapta el plazo a la frecuencia típica de tu negocio."
      ],
      [
        "Mide el regreso",
        "Consulta la actividad posterior sin atribuir automáticamente las ventas."
      ]
    ],
    "sections": [
      [
        "Define qué significa inactividad",
        "Treinta días pueden ser mucho para un cliente de café diario y poco para una persona que visita un salón cada dos meses. Estudia los intervalos habituales entre visitas. Distingue a quien guardó una tarjeta sin comprar de quien compraba y dejó de venir."
      ],
      [
        "Prepara un mensaje relevante",
        "Presenta novedades, recuerda una recompensa pendiente o pregunta por la experiencia del cliente mediante tus canales habituales. Evita mensajes que parezcan reproches. Segmenta las comunicaciones y respeta las preferencias de quienes las reciben."
      ],
      [
        "Evalúa el coste de recuperar una visita",
        "Compara una campaña sin incentivo con una recompensa de producto cuando tenga sentido. Analiza las visitas posteriores, los costes y los canjes. Un grupo comparable que no reciba la campaña puede ayudarte a interpretar mejor los resultados, si puedes organizarlo de forma adecuada."
      ]
    ],
    "steps": [
      [
        "Detecta la inactividad",
        "Define un plazo acorde al hábito de compra."
      ],
      [
        "Crea una campaña",
        "Prepara una novedad o incentivo relevante."
      ],
      [
        "Revisa las visitas",
        "Evalúa el regreso y ajusta la regla."
      ]
    ],
    "faq": [
      [
        "¿Todos los clientes inactivos deben recibir una oferta?",
        "No. El mensaje y el incentivo deben ajustarse a su actividad y a tus objetivos."
      ],
      [
        "¿Puedo automatizar el recordatorio?",
        "Sí. Kreyvi incorpora reglas basadas en inactividad."
      ],
      [
        "¿Cómo evito saturar a mis clientes?",
        "Revisa la frecuencia, los públicos y las preferencias de comunicación."
      ]
    ],
    "related": [
      "automatizar-campanas-fidelizacion",
      "campanas-notificaciones-clientes",
      "medir-visitas-fidelidad-clientes"
    ],
    "category": "guide"
  },
  {
    "slug": "tarjetas-papel-vs-digitales",
    "title": "Tarjetas de papel vs. tarjetas de fidelización digitales",
    "description": "Compara las tarjetas de sellos de papel con las digitales: diseño, registro de visitas, gestión de canjes, costes y comunicación.",
    "eyebrow": "Comparativa de tarjetas",
    "lead": "La tarjeta de papel es fácil de entregar. La digital añade nuevas posibilidades de gestión y comunicación. Decide cuál encaja con tu operación y cómo realizar la transición.",
    "kind": "gelato",
    "visual": "paperdigital",
    "example": "Explora las diferencias entre los dos formatos. Las posibilidades de una tarjeta digital dependen de la plataforma utilizada.",
    "benefits": [
      [
        "Progreso accesible",
        "El cliente puede consultar su tarjeta digital desde el móvil."
      ],
      [
        "Gestión centralizada",
        "Registra movimientos y canjes según los permisos."
      ],
      [
        "Menos trabajo manual",
        "Actualiza el diseño y las reglas sin imprimir nuevas tarjetas."
      ]
    ],
    "sections": [
      [
        "Qué aporta el papel",
        "Una tarjeta física funciona sin móvil ni internet y es fácil de explicar. Sin embargo, puede perderse, olvidarse o deteriorarse. Un sello en papel no crea por sí mismo un historial digital de visitas ni permite medir recurrencia."
      ],
      [
        "Qué aporta una tarjeta digital",
        "Kreyvi combina una tarjeta personalizada con registro de compras, recompensas, informes y comunicación. El cliente necesita acceder a su cuenta y el negocio debe preparar el flujo de registro. También es importante ofrecer ayuda a las personas con dificultades de acceso digital."
      ],
      [
        "Cómo hacer la transición sin perder confianza",
        "Anuncia cuándo empieza el nuevo programa. Decide cómo reconocerás los sellos de papel pendientes y qué alternativas ofrecerás a quienes necesiten ayuda. Forma al equipo y prueba el proceso en caja antes de retirar el formato anterior."
      ]
    ],
    "steps": [
      [
        "Evalúa el formato actual",
        "Identifica pérdidas, dudas y tiempo de gestión."
      ],
      [
        "Configura tu tarjeta digital",
        "Conserva una recompensa fácil de entender."
      ],
      [
        "Comunica la transición",
        "Aclara cómo se reconocen los sellos anteriores."
      ]
    ],
    "faq": [
      [
        "¿Tengo que eliminar el papel de golpe?",
        "No. Puedes planificar una transición según tus clientes y operación."
      ],
      [
        "¿Puedo mantener el diseño de mi marca?",
        "Sí. Kreyvi permite personalizar fondos, colores y sellos."
      ],
      [
        "¿La tarjeta digital funciona siempre sin internet?",
        "El registro sin conexión está disponible en flujos compatibles; otras funciones requieren conexión."
      ]
    ],
    "related": [
      "tarjetas-sellos-digitales",
      "tarjetas-fidelizacion-digitales",
      "errores-programa-recompensas"
    ],
    "category": "guide"
  },
  {
    "slug": "aumentar-frecuencia-compra",
    "title": "Cómo aumentar la frecuencia de compra de tus clientes",
    "description": "Descubre cómo medir el intervalo entre visitas y diseñar recompensas, novedades y recordatorios para fomentar compras recurrentes.",
    "eyebrow": "Frecuencia de compra",
    "lead": "No necesitas que todos compren más de una vez por semana. Necesitas entender cuándo tiene sentido que regresen y facilitar esa próxima compra.",
    "kind": "bakery",
    "visual": "frequency",
    "example": "Compara la frecuencia media hipotética antes y después de una acción cambiando las compras y el número de clientes activos.",
    "benefits": [
      [
        "Identifica hábitos",
        "Analiza la frecuencia por periodos comparables."
      ],
      [
        "Objetivos alcanzables",
        "Define recompensas acordes con el ciclo de compra."
      ],
      [
        "Acciones oportunas",
        "Planifica campañas para momentos relevantes."
      ]
    ],
    "sections": [
      [
        "Calcula una frecuencia comparable",
        "Divide las compras registradas entre los clientes activos del periodo. Define qué significa activo y utiliza el mismo criterio al comparar. La media no muestra por sí sola las diferencias entre clientes diarios y ocasionales."
      ],
      [
        "Adapta la recompensa al ciclo de compra",
        "En una panadería puede ser razonable premiar compras habituales; en una peluquería, el ciclo depende del servicio. No fomentes compras innecesarias ni objetivos inalcanzables. Ofrece novedades y comodidad que aporten valor entre visitas."
      ],
      [
        "Comprueba si cambia el comportamiento",
        "Compara la frecuencia antes y después utilizando periodos semejantes. Revisa cambios de temporada, mezcla de clientes y volumen de altas. Si aumenta la recurrencia, calcula también el coste de las recompensas y las campañas."
      ]
    ],
    "steps": [
      [
        "Mide compras y clientes",
        "Calcula una frecuencia inicial."
      ],
      [
        "Diseña una acción",
        "Elige una recompensa o recordatorio relevante."
      ],
      [
        "Compara los resultados",
        "Revisa frecuencia, margen y contexto."
      ]
    ],
    "faq": [
      [
        "¿Qué frecuencia es buena?",
        "Depende del producto, sector y hábito habitual de compra."
      ],
      [
        "¿Más visitas siempre son rentables?",
        "No. Considera el margen y el coste de los incentivos."
      ],
      [
        "¿Cómo puedo incentivar una nueva visita?",
        "Mediante una recompensa alcanzable, una novedad o un recordatorio relevante."
      ]
    ],
    "related": [
      "medir-visitas-fidelidad-clientes",
      "recuperar-clientes-inactivos",
      "aumentar-ventas-negocio-local"
    ],
    "category": "guide"
  },
  {
    "slug": "sellos-puntos-cashback",
    "title": "Sellos, puntos o cashback: ¿qué programa elegir?",
    "description": "Compara tres modelos de fidelización y elige según el ticket medio, la frecuencia de compra y el coste de las recompensas.",
    "eyebrow": "Modelos de fidelización",
    "lead": "El mejor programa es el que tus clientes entienden y tu negocio puede mantener. Compara sellos, puntos y cashback antes de decidir.",
    "kind": "coffee",
    "visual": "models",
    "example": "Selecciona un modelo y explora una regla de acumulación y recompensa de ejemplo. Los valores son ilustrativos.",
    "benefits": [
      [
        "Sellos",
        "Sencillos para compras habituales de importes parecidos."
      ],
      [
        "Puntos",
        "Flexibles para premiar importes diferentes."
      ],
      [
        "Cashback",
        "Saldo de recompensa calculado sobre compras elegibles."
      ]
    ],
    "sections": [
      [
        "Sellos: premia compras o visitas",
        "Funcionan bien cuando las compras son relativamente similares. Una cafetería puede entregar un sello por bebida elegible y premiar al completar una tarjeta. Aclara si cuentan visitas, productos o tickets para evitar duplicidades."
      ],
      [
        "Puntos: premia el importe",
        "Un comercio con productos de distinto valor puede asignar puntos por unidad monetaria. Define la equivalencia de acumulación y los puntos necesarios para obtener el premio. Los puntos no son dinero retirables."
      ],
      [
        "Cashback: saldo para una próxima compra",
        "Establece un porcentaje sobre el importe elegible y las condiciones de uso del saldo. Calcula el coste máximo del incentivo cuando se canjee. Compara los tres modelos con el margen real y la facilidad de explicar las reglas en caja."
      ]
    ],
    "steps": [
      [
        "Analiza tus compras",
        "Comprueba si son frecuentes y de importe similar."
      ],
      [
        "Compara el coste",
        "Calcula la recompensa de cada modelo."
      ],
      [
        "Elige y prueba",
        "Lanza una regla clara y revisa los canjes."
      ]
    ],
    "faq": [
      [
        "¿Cuál es más sencillo para el cliente?",
        "Los sellos suelen ser fáciles de entender en compras recurrentes similares."
      ],
      [
        "¿Cuál encaja con compras de distinto importe?",
        "Los puntos o cashback pueden reflejar mejor el gasto."
      ],
      [
        "¿Puedo configurar el programa en Kreyvi?",
        "Sí. Kreyvi permite gestionar sellos, puntos y cashback."
      ]
    ],
    "related": [
      "tarjetas-sellos-digitales",
      "sistema-puntos-recompensas",
      "programa-cashback-comercios"
    ],
    "category": "guide"
  },
  {
    "slug": "fidelizar-sin-descuentos",
    "title": "Cómo fidelizar clientes sin recurrir siempre a descuentos",
    "description": "Ideas para construir relaciones duraderas mediante calidad, atención, recompensas de producto, comodidad y experiencias.",
    "eyebrow": "Fidelización rentable",
    "lead": "No conviertas el descuento en la única razón para elegirte. La calidad, la comodidad y un reconocimiento bien diseñado también pueden hacer que tus clientes vuelvan.",
    "kind": "beauty",
    "visual": "rewards",
    "example": "Explora alternativas al descuento directo, como productos de recompensa, servicios complementarios y experiencias.",
    "benefits": [
      [
        "Valor percibido",
        "Ofrece algo que el cliente aprecie."
      ],
      [
        "Margen protegido",
        "Calcula el coste real de cada incentivo."
      ],
      [
        "Relación duradera",
        "Refuerza la experiencia en lugar de competir solo por precio."
      ]
    ],
    "sections": [
      [
        "Cuida el valor que ya ofreces",
        "La consistencia, la atención y la facilidad de compra son motivos para regresar. Mantén actualizada tu información y resuelve las incidencias con rapidez. Una promoción no compensa de forma duradera una mala experiencia."
      ],
      [
        "Reconoce la recurrencia con otros beneficios",
        "Un complemento de servicio, un producto de degustación o un premio tras varias compras puede ser más sostenible que rebajar cada visita. Calcula los materiales y el tiempo del premio, y comprueba que sea realmente atractivo para el cliente."
      ],
      [
        "Combina novedades y reconocimiento",
        "Utiliza tu ficha para mostrar nuevos productos y prepara campañas relevantes. Reconoce los hitos de clientes habituales con reglas claras. Mide recurrencia y coste antes de decidir si mantener la acción."
      ]
    ],
    "steps": [
      [
        "Identifica tu valor",
        "Define qué distingue tu negocio."
      ],
      [
        "Elige una alternativa",
        "Premio, servicio o experiencia de coste asumible."
      ],
      [
        "Mide el efecto",
        "Comprueba visitas y rentabilidad."
      ]
    ],
    "faq": [
      [
        "¿Los descuentos son siempre negativos?",
        "No. Pueden ser útiles cuando tienen un objetivo y un coste controlado."
      ],
      [
        "¿Qué puedo ofrecer sin bajar precios?",
        "Productos, complementos, experiencias o recompensas por recurrencia."
      ],
      [
        "¿Cómo sé si el premio es sostenible?",
        "Calcula su coste y compáralo con el margen de las compras elegibles."
      ]
    ],
    "related": [
      "ideas-recompensas-clientes-frecuentes",
      "rentabilidad-programa-fidelizacion",
      "estrategias-para-fidelizar-clientes"
    ],
    "category": "guide"
  },
  {
    "slug": "promociones-dias-poca-actividad",
    "title": "Ideas de promociones para días de poca actividad",
    "description": "Planifica promociones por días y franjas horarias, con recompensas, novedades y campañas para aprovechar capacidad disponible.",
    "eyebrow": "Promociones por horario",
    "lead": "Si conoces tus momentos tranquilos, puedes preparar una acción específica sin tener que descontar durante toda la semana.",
    "kind": "coffee",
    "visual": "quietdays",
    "example": "Explora una semana ficticia y selecciona un día tranquilo para consultar una posible acción. Los datos no son previsiones.",
    "benefits": [
      [
        "Identifica oportunidades",
        "Consulta patrones de actividad y horarios."
      ],
      [
        "Limita el incentivo",
        "Acota la campaña a fechas y condiciones concretas."
      ],
      [
        "Aprovecha la capacidad",
        "Planifica acciones compatibles con el equipo y los productos."
      ]
    ],
    "sections": [
      [
        "Localiza los periodos de menor actividad",
        "Compara varias semanas y distingue días normales de festivos o cierres. Una cafetería puede tener tardes tranquilas mientras un restaurante tiene menos demanda entre semana. No elijas un horario únicamente por una observación aislada."
      ],
      [
        "Diseña promociones concretas",
        "Prueba una novedad de temporada, un complemento de recompensa, una experiencia con premio o una campaña para clientes habituales. Define fechas, productos, disponibilidad y coste. Evita trasladar compras que ya se producirían en momentos rentables."
      ],
      [
        "Mide las visitas y el margen",
        "Compara periodos equivalentes y revisa si la acción generó visitas adicionales o solo cambió el día de compra. Calcula costes, premios y capacidad disponible. Ajusta la promoción en lugar de repetirla automáticamente."
      ]
    ],
    "steps": [
      [
        "Elige una franja",
        "Utiliza datos de actividad comparables."
      ],
      [
        "Define la acción",
        "Establece fecha, incentivo y condiciones."
      ],
      [
        "Evalúa el resultado",
        "Revisa visitas, costes y margen."
      ]
    ],
    "faq": [
      [
        "¿Tengo que bajar precios?",
        "No. También puedes comunicar novedades u ofrecer recompensas de producto."
      ],
      [
        "¿Puedo limitar una campaña a un periodo?",
        "Puedes configurar las fechas y condiciones disponibles para la campaña."
      ],
      [
        "¿Cómo sé si funcionó?",
        "Compara periodos similares y analiza costes y visitas posteriores."
      ]
    ],
    "related": [
      "campanas-notificaciones-clientes",
      "fidelizar-sin-descuentos",
      "medir-visitas-fidelidad-clientes"
    ],
    "category": "guide"
  },
  {
    "slug": "rentabilidad-programa-fidelizacion",
    "title": "Cómo calcular la rentabilidad de un programa de fidelización",
    "description": "Calcula el resultado incremental de un programa de lealtad teniendo en cuenta ventas adicionales, margen, premios y otros costes.",
    "eyebrow": "Rentabilidad y margen",
    "lead": "Un programa de recompensas no se evalúa únicamente por las ventas. Calcula qué margen generan las compras adicionales y cuánto cuesta mantener las recompensas.",
    "kind": "burger",
    "visual": "profit",
    "example": "Introduce ventas adicionales, margen de contribución y costes del programa para calcular un resultado hipotético. No es una previsión de resultados.",
    "benefits": [
      [
        "Separa ventas y beneficio",
        "Aplica el margen de contribución al ingreso adicional."
      ],
      [
        "Incluye los costes",
        "Considera premios, campañas y operación."
      ],
      [
        "Decide con hipótesis claras",
        "Comprueba cómo cambia el resultado al modificar los supuestos."
      ]
    ],
    "sections": [
      [
        "Estima ventas realmente adicionales",
        "Distingue compras que probablemente habrían ocurrido de las que estimas adicionales. Multiplica las visitas extra por el ticket medio. No cuentes todas las compras registradas como ingresos generados por el programa."
      ],
      [
        "Calcula el margen y los costes",
        "Aplica el margen de contribución antes de incentivos a las ventas incrementales. Resta los costes de premios, comunicación y operación que no estén ya incluidos en ese margen. Evita contar un mismo coste dos veces."
      ],
      [
        "Interpreta el resultado y el punto de equilibrio",
        "El resultado incremental aproximado es ventas adicionales por margen menos costes adicionales. Si el margen es positivo, el punto de equilibrio en ventas es costes divididos entre margen expresado como decimal. Prueba varios supuestos y contrasta con datos reales."
      ]
    ],
    "steps": [
      [
        "Introduce hipótesis",
        "Ventas adicionales y margen de contribución."
      ],
      [
        "Suma los costes",
        "Premios, campañas y operación."
      ],
      [
        "Compara escenarios",
        "Comprueba el resultado y el punto de equilibrio."
      ]
    ],
    "faq": [
      [
        "¿El resultado de la calculadora está garantizado?",
        "No. Es una simulación basada en tus hipótesis."
      ],
      [
        "¿Debo incluir el coste de los productos vendidos?",
        "Sí, mediante el margen de contribución, evitando duplicarlo."
      ],
      [
        "¿Las compras registradas son todas incrementales?",
        "No. Es necesario estimar qué compras son adicionales respecto al escenario sin el programa."
      ]
    ],
    "related": [
      "aumentar-ventas-negocio-local",
      "ideas-recompensas-clientes-frecuentes",
      "medir-visitas-fidelidad-clientes"
    ],
    "category": "guide"
  },
  {
    "slug": "errores-programa-recompensas",
    "title": "Errores habituales al crear un programa de recompensas",
    "description": "Evita errores de diseño, acumulación, premios, comunicación y medición al lanzar un programa de fidelización de clientes.",
    "eyebrow": "Buenas prácticas",
    "lead": "Un programa demasiado complicado puede crear dudas en lugar de fidelidad. Antes de lanzarlo, revisa las reglas, el coste y el proceso de canje.",
    "kind": "coffee",
    "visual": "audit",
    "example": "Marca los controles de lanzamiento que ya tienes preparados. La lista ayuda a detectar aspectos pendientes.",
    "benefits": [
      [
        "Reglas comprensibles",
        "Evita condiciones ambiguas."
      ],
      [
        "Premios sostenibles",
        "Calcula costes y disponibilidad."
      ],
      [
        "Equipo preparado",
        "Prueba registro, canje y resolución de incidencias."
      ]
    ],
    "sections": [
      [
        "Errores en las reglas y los premios",
        "Un objetivo demasiado lejano, premios de coste desconocido o condiciones que cambian sin explicación dificultan la confianza. Define compras elegibles, acumulación, recompensa y canje antes de presentar la tarjeta. Comunica las reglas de forma breve y accesible."
      ],
      [
        "Errores en la operación diaria",
        "No formar al personal, registrar dos veces una compra o no saber cómo corregir una incidencia genera problemas. Asigna permisos y prueba los flujos habituales. Prepara una política para devoluciones, canjes y posibles errores de registro."
      ],
      [
        "Errores en comunicación y análisis",
        "Enviar avisos indiscriminados, medir únicamente altas o atribuir toda compra posterior a una campaña puede llevar a decisiones equivocadas. Respeta las preferencias, revisa recurrencia y costes y compara periodos similares."
      ]
    ],
    "steps": [
      [
        "Revisa las reglas",
        "Comprueba que se entienden en caja."
      ],
      [
        "Prueba la operación",
        "Registra una compra y simula un canje."
      ],
      [
        "Define indicadores",
        "Mide visitas, premios, costes y recurrencia."
      ]
    ],
    "faq": [
      [
        "¿Cuándo debo revisar las reglas?",
        "Antes de lanzar y cuando cambien productos, márgenes o procesos."
      ],
      [
        "¿Es necesario formar al equipo?",
        "Sí. Todos deben aplicar las condiciones y gestionar incidencias de forma coherente."
      ],
      [
        "¿Qué indicadores debería mirar?",
        "Altas, visitas, recurrencia, canjes y coste de los incentivos."
      ]
    ],
    "related": [
      "programa-lealtad-negocio",
      "tarjetas-papel-vs-digitales",
      "rentabilidad-programa-fidelizacion"
    ],
    "category": "guide"
  },
  {
    "slug": "competir-grandes-cadenas-comercio",
    "title": "Cómo competir con las grandes cadenas siendo un pequeño comercio",
    "description": "Estrategias de diferenciación, visibilidad local, servicio y fidelización para que un pequeño negocio construya relaciones duraderas.",
    "eyebrow": "Comercio local",
    "lead": "No necesitas copiar a una gran cadena para competir. Tu conocimiento del cliente, tu especialización y una experiencia cercana pueden convertirse en motivos para elegirte.",
    "kind": "bakery",
    "visual": "localplan",
    "example": "Explora un plan de diferenciación, visibilidad y recurrencia para un comercio de barrio.",
    "benefits": [
      [
        "Especialización",
        "Haz visible lo que distingue tu oferta."
      ],
      [
        "Cercanía",
        "Reconoce a tus clientes habituales."
      ],
      [
        "Herramientas digitales",
        "Organiza tu ficha, recompensas y actividad sin perder tu identidad."
      ]
    ],
    "sections": [
      [
        "Define una diferencia concreta",
        "Identifica qué puedes ofrecer mejor: un producto especializado, una preparación propia, asesoramiento o un servicio cercano. Comunícalo con fotografías y descripciones verificables. No bases tu propuesta únicamente en ser más barato."
      ],
      [
        "Facilita que te descubran",
        "Mantén actualizados horarios, ubicación y canales de contacto. Una ficha digital puede mostrar tus productos y tu programa de recompensas. Invita a los clientes satisfechos a compartir su experiencia de forma voluntaria."
      ],
      [
        "Conserva la relación después de cada compra",
        "Presenta una tarjeta digital con condiciones sencillas, muestra novedades y utiliza el historial para comprender la recurrencia. Revisa resultados con un presupuesto adecuado a tu escala. Una herramienta digital debe facilitar la atención, no sustituir el trato personal."
      ]
    ],
    "steps": [
      [
        "Define tu propuesta",
        "Elige una diferencia que puedas demostrar."
      ],
      [
        "Mejora tu presencia",
        "Actualiza ficha, fotos y enlaces."
      ],
      [
        "Fomenta la recurrencia",
        "Configura recompensas y mide resultados."
      ]
    ],
    "faq": [
      [
        "¿Necesito el mismo presupuesto que una cadena?",
        "No. Prioriza acciones sostenibles para tu escala y mide su coste."
      ],
      [
        "¿Cómo puedo diferenciarme sin bajar precios?",
        "Mediante especialización, servicio, comodidad y recompensas de valor."
      ],
      [
        "¿Kreyvi sirve para una sola tienda?",
        "Sí. Puedes gestionar un programa de fidelización para una ubicación."
      ]
    ],
    "related": [
      "fidelizacion-tiendas-comercios",
      "ficha-digital-comercio",
      "estrategias-para-fidelizar-clientes"
    ],
    "category": "guide"
  }
];
export const seoPath=(slug:string)=>(seoLandings.find(item=>item.slug===slug)?.category==="guide"?"/recursos/":"/soluciones/")+slug;
export const getSeoLanding=(slug:string)=>seoLandings.find(item=>item.slug===slug);
