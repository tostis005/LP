// Published Spanish-first SEO entries. Add only finished pages to this registry.
import type {PublicExampleKind} from "@/components/PublicExampleCard";
export type SeoLanding={slug:string;title:string;description:string;eyebrow:string;lead:string;kind:PublicExampleKind;interactive?:boolean;program?:"points"|"cashback";visual?:"menu"|"languages"|"campaign"|"games"|"franchise";example:string;benefits:readonly [string,string][];sections:readonly [string,string][];steps:readonly [string,string][];faq:readonly [string,string][];related:readonly string[]};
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
      "sistema-puntos-recompensas",
      "programa-cashback-comercios",
      "fidelizacion-cadenas-franquicias",
      "campanas-notificaciones-clientes"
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
      "tarjetas-sellos-digitales",
      "fidelizacion-restaurantes",
      "fidelizacion-tiendas-comercios",
      "juegos-premios-negocios"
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
      "fidelizacion-hamburgueserias"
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
      "fidelizacion-panaderias",
      "fidelizacion-heladerias-pastelerias"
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
      "software-fidelizacion-clientes"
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
      "fidelizacion-taquerias"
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
      "software-fidelizacion-clientes",
      "juegos-premios-negocios",
      "fidelizacion-cafeterias"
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
  }
];
export const seoPath=(slug:string)=>"/soluciones/"+slug;
export const getSeoLanding=(slug:string)=>seoLandings.find(item=>item.slug===slug);
