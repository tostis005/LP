// Informational merchant profiles; not an activated loyalty program.
// Published price excerpts are dated references, not guaranteed in-store prices.
// Unverified menus contain examples without fabricated prices. All food photos are illustrative.
export type MonterreyReference={id:string;name:string;category:string;color:string;icon:string;programType:"stamps"|"points"|"cashback";photos:{url:string;alt:string}[];menu:{name:string;price:number|null;image:string|null}[];menuSource:{url:string;label:string}|null;website:string|null;locations:{id:string;name:string;address:string;city:string;country:string;lat:number|null;lng:number|null;hours:string|null}[]};
export const MONTERREY_REFERENCES:MonterreyReference[]=[
  {
    "id": "mty-demo-lomma-limma",
    "name": "Lomma & Limma",
    "category": "Cafetería",
    "color": "#9c7156",
    "icon": "cafeteria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/latte.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/chilaquiles.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Espresso",
        "price": null,
        "image": "/catalog/menu/latte.webp"
      },
      {
        "name": "Flat white",
        "price": null,
        "image": "/catalog/menu/latte.webp"
      },
      {
        "name": "Vanilla latte",
        "price": null,
        "image": "/catalog/menu/latte.webp"
      },
      {
        "name": "Matcha latte",
        "price": null,
        "image": "/catalog/menu/matcha-latte.webp"
      },
      {
        "name": "Matcha de pistacho",
        "price": null,
        "image": "/catalog/menu/matcha-latte.webp"
      },
      {
        "name": "Pan dulce",
        "price": null,
        "image": null
      },
      {
        "name": "Té de la casa",
        "price": null,
        "image": "/catalog/menu/te.webp"
      }
    ],
    "menuSource": null,
    "website": "https://lommalimmacafe.com/",
    "locations": [
      {
        "id": "mty-demo-lomma-limma-1",
        "name": "Lomma & Limma · Gómez Morín",
        "address": "Av. Manuel Gómez Morín 801, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–vie 09:00–19:00; sáb–dom 10:00–19:00"
      },
      {
        "id": "mty-demo-lomma-limma-2",
        "name": "Lomma & Limma · Arboleda",
        "address": "Av. del Roble 660, local A2-113, Valle del Campestre",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 08:00–20:00; vie–dom 09:00–21:00"
      }
    ]
  },
  {
    "id": "mty-demo-taqueria-orinoco",
    "name": "Taquería Orinoco",
    "category": "Taquería",
    "color": "#a72930",
    "icon": "taqueria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Taco trompo maíz",
        "price": 3500,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Taco res harina",
        "price": 6400,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Taco chicharrón harina",
        "price": 6300,
        "image": null
      },
      {
        "name": "Pirata",
        "price": 16200,
        "image": null
      },
      {
        "name": "Orden de tortillas de harina",
        "price": 2300,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://mx.pricelisto.com/menu-prices/taqueria-orinoco-mx",
      "label": "PriceListo · febrero de 2026; precios de referencia de la cadena"
    },
    "website": "https://www.tacosorinoco.com.mx/",
    "locations": [
      {
        "id": "mty-demo-taqueria-orinoco-1",
        "name": "Taquería Orinoco · Del Valle",
        "address": "Río Orinoco 101, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 13:00–02:00; vie–sáb 13:00–04:00; dom 13:00–02:00"
      }
    ]
  },
  {
    "id": "mty-demo-tacos-atarantados",
    "name": "Tacos Atarantados",
    "category": "Taquería",
    "color": "#71332b",
    "icon": "taqueria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Trompo de puerco (3 piezas)",
        "price": 10400,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Trompo de res (3 piezas)",
        "price": 18000,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Bistec (2 piezas)",
        "price": 12500,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Trompo de chicharrón (3 piezas)",
        "price": 18900,
        "image": null
      },
      {
        "name": "Trompo surtido (4 piezas)",
        "price": 19500,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Carne asada (2 piezas)",
        "price": 19200,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Suadero (2 piezas)",
        "price": 13500,
        "image": null
      },
      {
        "name": "Papas enchiladas",
        "price": 15500,
        "image": null
      },
      {
        "name": "Cachetada campechana",
        "price": 11000,
        "image": null
      },
      {
        "name": "Volcán carne asada",
        "price": 8000,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/tacos-atarantados-distrito-armida/9GKBkqToWxCjnYCd9P_oUQ",
      "label": "Uber Eats · Distrito Armida"
    },
    "website": "https://es.restaurantguru.com/Tacos-Atarantados-San-Pedro-Garza-Garcia/menu",
    "locations": [
      {
        "id": "mty-demo-tacos-atarantados-1",
        "name": "Tacos Atarantados · Del Valle",
        "address": "Av. José Vasconcelos 465, interior 7, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–mié 18:00–00:00; jue 18:00–01:00; vie–sáb 18:00–03:00; dom 18:00–00:00"
      },
      {
        "id": "mty-demo-tacos-atarantados-2",
        "name": "Tacos Atarantados · Distrito Armida",
        "address": "Av. Frida Kahlo 303, Haciendas de la Sierra",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–mié 13:00–00:00; jue 13:00–01:00; vie–sáb 13:00–02:00; dom 13:00–00:00"
      }
    ]
  },
  {
    "id": "mty-demo-tacos-los-capri",
    "name": "Tacos Los Capri",
    "category": "Taquería",
    "color": "#bc5424",
    "icon": "taqueria",
    "programType": "points",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Papa especial",
        "price": 19900,
        "image": null
      },
      {
        "name": "Campechana mediana",
        "price": 16900,
        "image": null
      },
      {
        "name": "Pirata mediano",
        "price": 17900,
        "image": null
      },
      {
        "name": "Taco trompo arrachera",
        "price": 8300,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Gringa mediana",
        "price": 15500,
        "image": null
      },
      {
        "name": "Costra trompo arrachera",
        "price": 10500,
        "image": null
      },
      {
        "name": "Costra carne asada",
        "price": 9300,
        "image": null
      },
      {
        "name": "Papas piquín",
        "price": 12900,
        "image": null
      },
      {
        "name": "Frijoles a la charra",
        "price": 6500,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://apple-maps-app-clip.failover.ubereats.com/mx/store/tacos-los-capri-san-agustin/1BkWFYAlT9CY6IhCzaF7EQ",
      "label": "Uber Eats · San Agustín (otra sucursal)"
    },
    "website": "https://es.restaurantguru.com/Tacos-Los-Capri-San-Pedro-San-Pedro-Garza-Garcia/menu",
    "locations": [
      {
        "id": "mty-demo-tacos-los-capri-1",
        "name": "Tacos Los Capri · Tampiquito",
        "address": "Av. José Vasconcelos 222, Lomas del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 18:00–00:00; vie–sáb 18:00–01:00; dom 18:00–00:00"
      }
    ]
  },
  {
    "id": "mty-demo-el-papalote-taco-grill",
    "name": "El Papalote Taco & Grill",
    "category": "Taquería",
    "color": "#824236",
    "icon": "taqueria",
    "programType": "cashback",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Tacos Monterrey",
        "price": 23100,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Tacos Establo",
        "price": 26800,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Tacos Santa Fe",
        "price": 25100,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Tacos Norteño",
        "price": 23900,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Tacos Papalote",
        "price": 25100,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Parrillada Papalote (4 personas)",
        "price": 145500,
        "image": null
      },
      {
        "name": "Old Fashioned Cheeseburger",
        "price": 28000,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Beef Quesadillas",
        "price": 21900,
        "image": null
      },
      {
        "name": "Tacos Baja",
        "price": 25600,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/el-papalote-taco-%26-grill-san-agustin/telWJDFFRouOybLMVieawA",
      "label": "Uber Eats · San Agustín"
    },
    "website": "https://elpapalote.com/",
    "locations": [
      {
        "id": "mty-demo-el-papalote-taco-grill-1",
        "name": "El Papalote Taco & Grill · Del Valle",
        "address": "Río Manzanares 313, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 12:00–23:00; vie–sáb 12:00–23:30; dom 12:00–23:00"
      },
      {
        "id": "mty-demo-el-papalote-taco-grill-2",
        "name": "El Papalote Taco & Grill · San Agustín",
        "address": "Av. José Vasconcelos 202, Residencial San Agustín 2o Sector",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 12:00–23:30; vie–sáb 12:00–00:30; dom 12:00–23:30"
      }
    ]
  },
  {
    "id": "mty-demo-los-picosos-de-puebla",
    "name": "Los Picosos de Puebla",
    "category": "Taquería",
    "color": "#b63e28",
    "icon": "taqueria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Taco al pastor",
        "price": null,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Taco de bistec",
        "price": null,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Gringa",
        "price": null,
        "image": null
      },
      {
        "name": "Quesadilla",
        "price": null,
        "image": null
      },
      {
        "name": "Orden de tacos",
        "price": null,
        "image": null
      },
      {
        "name": "Agua fresca",
        "price": null,
        "image": "/catalog/menu/limonada.webp"
      }
    ],
    "menuSource": null,
    "website": "https://es.restaurantguru.com/Los-picosos-de-puebla-San-Pedro-Garza-Garcia",
    "locations": [
      {
        "id": "mty-demo-los-picosos-de-puebla-1",
        "name": "Los Picosos de Puebla · Los Sauces",
        "address": "Emilio Carranza 702, esquina Mariano Jiménez, Los Sauces 2o Sector",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 19:00–02:00; vie–sáb 19:00–04:00; dom 19:00–02:00"
      }
    ]
  },
  {
    "id": "mty-demo-ak-b",
    "name": "AK-B",
    "category": "Taquería",
    "color": "#393730",
    "icon": "taqueria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Enchiladas verdes",
        "price": null,
        "image": null
      },
      {
        "name": "Tacos dorados",
        "price": null,
        "image": null
      },
      {
        "name": "Tacos de trompo",
        "price": null,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Flautas",
        "price": null,
        "image": null
      },
      {
        "name": "Limonada",
        "price": null,
        "image": "/catalog/menu/limonada.webp"
      }
    ],
    "menuSource": null,
    "website": "https://es.restaurantguru.com/AK-B-San-Pedro-Garza-Garcia",
    "locations": [
      {
        "id": "mty-demo-ak-b-1",
        "name": "AK-B · Del Valle",
        "address": "Av. José Vasconcelos 633, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 18:30–23:00; vie–sáb 18:30–23:59; dom 18:30–23:00"
      }
    ]
  },
  {
    "id": "mty-demo-taquis-taco",
    "name": "TAQUIS TACO",
    "category": "Taquería",
    "color": "#c57931",
    "icon": "taqueria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/tacos-asada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/tacos-pastor.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Papa asada",
        "price": 17500,
        "image": null
      },
      {
        "name": "Orden de bistec",
        "price": 18500,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Orden de trompo",
        "price": 18000,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Lorenza",
        "price": 22800,
        "image": null
      },
      {
        "name": "Hass",
        "price": 22800,
        "image": null
      },
      {
        "name": "Gringas",
        "price": 19200,
        "image": null
      },
      {
        "name": "Hamburguesa Toña",
        "price": 21500,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Hamburguesa especial",
        "price": 19000,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Sahuaripa",
        "price": 22800,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/taquis-taco/TDq6RjSsTUy3gMf4eiHE1Q",
      "label": "Uber Eats · Casco Urbano"
    },
    "website": "https://taquistaco.com/",
    "locations": [
      {
        "id": "mty-demo-taquis-taco-1",
        "name": "TAQUIS TACO · Casco urbano",
        "address": "Av. José Vasconcelos 108-B, Casco Urbano",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–dom 18:00–02:00"
      }
    ]
  },
  {
    "id": "mty-demo-joker-tortas-burgers",
    "name": "Joker Tortas & Burgers",
    "category": "Restaurante",
    "color": "#593351",
    "icon": "restaurante",
    "programType": "points",
    "photos": [
      {
        "url": "/catalog/menu/hamburguesa.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Torta de pollo chica",
        "price": 13200,
        "image": null
      },
      {
        "name": "Torta arrachera chica",
        "price": 20300,
        "image": null
      },
      {
        "name": "Tres quesos chica",
        "price": 14100,
        "image": null
      },
      {
        "name": "Milanesa norteña chica",
        "price": 13800,
        "image": null
      },
      {
        "name": "Mata hambre chica",
        "price": 9700,
        "image": null
      },
      {
        "name": "Torta loca chica",
        "price": 13000,
        "image": null
      },
      {
        "name": "Super torta Joker chica",
        "price": 17200,
        "image": null
      },
      {
        "name": "Café",
        "price": 2600,
        "image": "/catalog/menu/cafe-filtrado.webp"
      }
    ],
    "menuSource": {
      "url": "https://residente.mx/restaurantes/joker",
      "label": "Residente · carta publicada"
    },
    "website": null,
    "locations": [
      {
        "id": "mty-demo-joker-tortas-burgers-1",
        "name": "Joker Tortas & Burgers · Del Valle",
        "address": "Río Orinoco 116 Oriente, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–mié 08:00–23:00; jue–sáb 08:00–00:00; dom 09:00–23:00"
      }
    ]
  },
  {
    "id": "mty-demo-the-food-box",
    "name": "The Food Box",
    "category": "Restaurante",
    "color": "#36554a",
    "icon": "restaurante",
    "programType": "cashback",
    "photos": [
      {
        "url": "/catalog/menu/hamburguesa.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Billy Cheese Smash",
        "price": 24900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Smash Lewis",
        "price": 25900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Oklahoma Smash Burger",
        "price": 24900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Calvin",
        "price": 28900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Spurgeon",
        "price": 29900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Whitefield Burger",
        "price": 27400,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Chicken Tenders",
        "price": 28900,
        "image": null
      },
      {
        "name": "Crazy Fries",
        "price": 16700,
        "image": "/catalog/menu/papas-fritas.webp"
      },
      {
        "name": "Combo Foodbox",
        "price": 29400,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Chicken Ranch Salad",
        "price": 22900,
        "image": "/catalog/menu/ensalada.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/the-foodbox-nativa/wL78gwa1XWqH7e1gVMqt4g",
      "label": "Uber Eats · Nativa"
    },
    "website": "https://www.rappi.com.mx/restaurantes/990003972-the-food-box",
    "locations": [
      {
        "id": "mty-demo-the-food-box-1",
        "name": "The Food Box · Nativa",
        "address": "Av. Alfonso Reyes 901, Plaza Nativa, locales 38 y 39, Valle Poniente",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–sáb 12:00–22:00; dom 13:00–21:00"
      }
    ]
  },
  {
    "id": "mty-demo-burgers-perronas",
    "name": "Burgers Perronas",
    "category": "Restaurante",
    "color": "#7f462c",
    "icon": "restaurante",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/hamburguesa.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Cheeseburger",
        "price": 19900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Perrona Original",
        "price": 22900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Perrifornia",
        "price": 25900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Del Oeste",
        "price": 26900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "La Perrústica",
        "price": 25900,
        "image": "/catalog/menu/hamburguesa.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/burgers-perronas/YWjxkifQS7KnupQZmLQqow",
      "label": "Uber Eats · Los Sauces"
    },
    "website": null,
    "locations": [
      {
        "id": "mty-demo-burgers-perronas-1",
        "name": "Burgers Perronas · Los Sauces",
        "address": "José Mariano Jiménez 509, Los Sauces 1o Sector",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun cerrado; mar–vie 18:00–22:45; sáb 13:00–22:45; dom 13:00–21:45"
      }
    ]
  },
  {
    "id": "mty-demo-valo-smash-burgers",
    "name": "Valo Smash Burgers",
    "category": "Restaurante",
    "color": "#293b4e",
    "icon": "restaurante",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/hamburguesa.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Cheese Burger",
        "price": 24900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Bacon Burger",
        "price": 25900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Mushroom Burger",
        "price": 25900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Fiery Jalapeño Burger",
        "price": 25900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Classic Fries",
        "price": 12500,
        "image": "/catalog/menu/papas-fritas.webp"
      },
      {
        "name": "Loaded Fries",
        "price": 26900,
        "image": "/catalog/menu/papas-fritas.webp"
      },
      {
        "name": "Combo Cheese Burger",
        "price": 33900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Combo Bacon Burger",
        "price": 35900,
        "image": "/catalog/menu/hamburguesa.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/valo-smash-burgers-san-pedro/OZWhhFBnXh2uOkT-pcNR6w",
      "label": "Uber Eats · San Pedro"
    },
    "website": "https://www.rappi.com.mx/restaurantes/1930487092-valo-smash-burgers",
    "locations": [
      {
        "id": "mty-demo-valo-smash-burgers-1",
        "name": "Valo Smash Burgers · Carrizalejo",
        "address": "Ing. Alberto P. González 125, Carrizalejo",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–mié 12:00–22:00; jue 12:00–23:00; vie–sáb 12:00–03:00; dom 12:00–23:00"
      }
    ]
  },
  {
    "id": "mty-demo-pound",
    "name": "Pound",
    "category": "Restaurante",
    "color": "#292929",
    "icon": "restaurante",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/hamburguesa.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Pound Original",
        "price": 24000,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Combo Pound Original",
        "price": 38000,
        "image": "/catalog/menu/hamburguesa.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/pound-gomez-morin/THQ9EgFwSKCClYMVfJ6zbg",
      "label": "Uber Eats · Gómez Morín"
    },
    "website": null,
    "locations": [
      {
        "id": "mty-demo-pound-1",
        "name": "Pound · Carrizalejo",
        "address": "Av. Manuel Gómez Morín 900, Carrizalejo",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 12:00–22:00; vie–dom 12:00–23:00"
      }
    ]
  },
  {
    "id": "mty-demo-busta-s-bbq",
    "name": "Busta's BBQ",
    "category": "Restaurante",
    "color": "#833e24",
    "icon": "restaurante",
    "programType": "points",
    "photos": [
      {
        "url": "/catalog/menu/hamburguesa.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "La Americana",
        "price": 33900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Ultimate Jalapeño Popper Smash Burger",
        "price": 24900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "La Suiza",
        "price": 33900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "La Tejana",
        "price": 39900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "La Regia",
        "price": 34900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Peanut Butter & Jelly Smash Burger",
        "price": 24900,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Papas trufa-parmesano",
        "price": 9900,
        "image": "/catalog/menu/papas-fritas.webp"
      },
      {
        "name": "Big pulled pork sandwich",
        "price": 24900,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://guava.failover.uber.com/mx/store/wagyu-burgers-by-bustas-bbq-monterrey/gHe3oq9uWHyVGEb0ZC0LNw",
      "label": "Uber Eats · Plaza Ellion"
    },
    "website": "https://es.restaurantguru.com/Bustas-BBQ-San-Jose-del-Cabo",
    "locations": [
      {
        "id": "mty-demo-busta-s-bbq-1",
        "name": "Busta's BBQ · Plaza Ellion",
        "address": "Av. Manuel Gómez Morín 918, Plaza Ellion, piso 2, Villas de Aragón",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–mar cerrado; mié–jue 13:00–21:30; vie–sáb 13:00–22:00; dom 13:00–19:00"
      }
    ]
  },
  {
    "id": "mty-demo-bread-arboleda",
    "name": "BreAd Arboleda",
    "category": "Panadería",
    "color": "#815c3b",
    "icon": "panaderia",
    "programType": "cashback",
    "photos": [
      {
        "url": "/catalog/menu/latte.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/chilaquiles.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Grilled Cheese",
        "price": 18800,
        "image": null
      },
      {
        "name": "Bread burger",
        "price": 24500,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Bolillo",
        "price": 2400,
        "image": null
      },
      {
        "name": "Dona azúcar",
        "price": 4900,
        "image": null
      },
      {
        "name": "Brioche ligera grande",
        "price": 16900,
        "image": null
      },
      {
        "name": "Empanada de guayaba",
        "price": 9900,
        "image": "/catalog/menu/empanadas.webp"
      },
      {
        "name": "French toast blueberry",
        "price": 23800,
        "image": "/catalog/menu/french-toast.webp"
      },
      {
        "name": "Baguette de carnes frías",
        "price": 24900,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/bread-panaderos-artesanales-cocina-monterrey/FdQsewATRYyVxDUbjrjbZA",
      "label": "Uber Eats · Valle del Campestre"
    },
    "website": "https://breadpanaderos.com/pages/arboleda",
    "locations": [
      {
        "id": "mty-demo-bread-arboleda-1",
        "name": "BreAd Arboleda · Arboleda",
        "address": "Av. del Roble 660, local E-101, Valle del Campestre",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": 25.64937,
        "lng": -100.35576,
        "hours": "lun–sáb 07:00–23:00; dom 08:30–22:00"
      }
    ]
  },
  {
    "id": "mty-demo-nonstophouse",
    "name": "NonStopHouse",
    "category": "Cafetería",
    "color": "#65714b",
    "icon": "cafeteria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/latte.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/chilaquiles.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Rack",
        "price": 69500,
        "image": null
      },
      {
        "name": "Top Sandwich",
        "price": 37500,
        "image": null
      },
      {
        "name": "Nonstop Burger",
        "price": 29500,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Pesto Pasta",
        "price": 26500,
        "image": "/catalog/menu/pasta.webp"
      },
      {
        "name": "The Classic",
        "price": 22500,
        "image": "/catalog/menu/pizza-margarita.webp"
      },
      {
        "name": "The Cheese",
        "price": 22500,
        "image": "/catalog/menu/pizza-margarita.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.opentable.com/r/nonstophouse-san-pedro-garza-garcia?lang=es",
      "label": "OpenTable · carta publicada"
    },
    "website": null,
    "locations": [
      {
        "id": "mty-demo-nonstophouse-1",
        "name": "NonStopHouse · Del Valle",
        "address": "Río Colorado 415, local 1, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–mié 07:00–22:00; jue–sáb 07:00–00:00; dom 07:00–18:00 (OpenTable)"
      }
    ]
  },
  {
    "id": "mty-demo-cafe-laurel",
    "name": "Café Laurel",
    "category": "Cafetería",
    "color": "#45604b",
    "icon": "cafeteria",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/latte.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/chilaquiles.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Everything Bagel tostado",
        "price": 10500,
        "image": null
      },
      {
        "name": "Concha de vainilla",
        "price": 7400,
        "image": null
      },
      {
        "name": "Concha planchada con nata",
        "price": 12800,
        "image": null
      },
      {
        "name": "Cream donut",
        "price": 9300,
        "image": null
      },
      {
        "name": "Double Smashed Burger",
        "price": 37100,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Classic Caesar Salad",
        "price": 26300,
        "image": "/catalog/menu/ensalada.webp"
      },
      {
        "name": "Hummus casero",
        "price": 26300,
        "image": "/catalog/menu/hummus.webp"
      },
      {
        "name": "Gnocchetti & lemon miso butter",
        "price": 35800,
        "image": "/catalog/menu/pasta.webp"
      },
      {
        "name": "Lasaña",
        "price": 39800,
        "image": "/catalog/menu/lasana.webp"
      },
      {
        "name": "Pepperoni",
        "price": 38500,
        "image": "/catalog/menu/pizza-pepperoni.webp"
      },
      {
        "name": "Tarta de chocolate",
        "price": 22300,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://www.ubereats.com/mx/store/cafe-laurel-arboleda/KK1IeiD9WBKQSN3Ihuj8ow",
      "label": "Uber Eats · Arboleda"
    },
    "website": "https://cafelaurel.net/",
    "locations": [
      {
        "id": "mty-demo-cafe-laurel-1",
        "name": "Café Laurel · Arboleda",
        "address": "Av. del Roble 660, local A2-111, Valle del Campestre",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–sáb 08:00–23:00; dom 08:00–22:00"
      }
    ]
  },
  {
    "id": "mty-demo-kifo-mesa-libanesa",
    "name": "KIFO Mesa Libanesa",
    "category": "Restaurante",
    "color": "#655b38",
    "icon": "restaurante",
    "programType": "stamps",
    "photos": [
      {
        "url": "/catalog/menu/hummus.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/ensalada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Fattoush",
        "price": 22000,
        "image": "/catalog/menu/ensalada.webp"
      },
      {
        "name": "Tabbouleh",
        "price": 20500,
        "image": "/catalog/menu/ensalada.webp"
      },
      {
        "name": "Betabel",
        "price": 27500,
        "image": "/catalog/menu/ensalada.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.opentable.com/r/kifo-san-pedro-garza-garcia?lang=es",
      "label": "OpenTable · carta del 17/11/2026"
    },
    "website": null,
    "locations": [
      {
        "id": "mty-demo-kifo-mesa-libanesa-1",
        "name": "KIFO Mesa Libanesa · Valle del Mezquite",
        "address": "Av. José Vasconcelos 1563, Valle del Mezquite",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun cerrado; mar–sáb 13:00–23:00; dom 13:00–18:00"
      }
    ]
  },
  {
    "id": "mty-demo-los-gyros",
    "name": "Los Gyros",
    "category": "Restaurante",
    "color": "#254c75",
    "icon": "restaurante",
    "programType": "points",
    "photos": [
      {
        "url": "/catalog/menu/hummus.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/ensalada.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Gyro tradicional",
        "price": 34000,
        "image": null
      },
      {
        "name": "Gyro gratinado",
        "price": 36900,
        "image": null
      },
      {
        "name": "Gyro sirloin",
        "price": 30500,
        "image": null
      },
      {
        "name": "Gyro de pollo",
        "price": 34900,
        "image": null
      },
      {
        "name": "Taco de carne asada",
        "price": 12500,
        "image": "/catalog/menu/tacos-asada.webp"
      },
      {
        "name": "Papa asada especial",
        "price": 34000,
        "image": null
      },
      {
        "name": "Gyro's Smash Burger",
        "price": 38000,
        "image": "/catalog/menu/hamburguesa.webp"
      },
      {
        "name": "Orden de trompo rojo (5 piezas)",
        "price": 28500,
        "image": "/catalog/menu/tacos-pastor.webp"
      },
      {
        "name": "Ensalada griega",
        "price": 22500,
        "image": "/catalog/menu/ensalada.webp"
      },
      {
        "name": "Pita rib eye",
        "price": 32500,
        "image": null
      }
    ],
    "menuSource": {
      "url": "https://guava.failover.uber.com/mx/store/los-gyros/zVytmtf8SJKrmTVS-QsFcA",
      "label": "Uber Eats · Río Orinoco"
    },
    "website": "https://www.losgyros.mx/",
    "locations": [
      {
        "id": "mty-demo-los-gyros-1",
        "name": "Los Gyros · Del Valle",
        "address": "Río Orinoco 171, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "lun–jue 13:00–01:00; vie–sáb 13:00–02:00; dom 13:00–01:00"
      }
    ]
  },
  {
    "id": "mty-demo-emma-food-cafe",
    "name": "Emma Food Café",
    "category": "Cafetería",
    "color": "#b26975",
    "icon": "cafeteria",
    "programType": "cashback",
    "photos": [
      {
        "url": "/catalog/menu/latte.webp",
        "alt": "Referencia gastronómica ilustrativa"
      },
      {
        "url": "/catalog/menu/chilaquiles.webp",
        "alt": "Referencia gastronómica ilustrativa"
      }
    ],
    "menu": [
      {
        "name": "Cheesecake vasco",
        "price": 11900,
        "image": null
      },
      {
        "name": "Pan de elote",
        "price": 7900,
        "image": null
      },
      {
        "name": "Banana bread",
        "price": 8000,
        "image": null
      },
      {
        "name": "Croissant dulce de leche",
        "price": 7700,
        "image": null
      },
      {
        "name": "Pomodoro pasta",
        "price": 23300,
        "image": "/catalog/menu/pasta.webp"
      },
      {
        "name": "Pasta Emma Mia",
        "price": 22000,
        "image": "/catalog/menu/pasta.webp"
      },
      {
        "name": "Margherita pizza",
        "price": 29400,
        "image": "/catalog/menu/pizza-margarita.webp"
      },
      {
        "name": "Pepperoni pizza",
        "price": 40500,
        "image": "/catalog/menu/pizza-pepperoni.webp"
      },
      {
        "name": "Berry Joyful Salad",
        "price": 27000,
        "image": "/catalog/menu/ensalada.webp"
      },
      {
        "name": "Capuchino 12 oz",
        "price": 9800,
        "image": "/catalog/menu/latte.webp"
      },
      {
        "name": "Honey latte caliente",
        "price": 11100,
        "image": "/catalog/menu/latte.webp"
      },
      {
        "name": "Flat white 12 oz",
        "price": 7400,
        "image": "/catalog/menu/latte.webp"
      },
      {
        "name": "Matcha helado 10 oz",
        "price": 11500,
        "image": "/catalog/menu/matcha-latte.webp"
      },
      {
        "name": "Americano helado 10 oz",
        "price": 6500,
        "image": "/catalog/menu/cafe-filtrado.webp"
      }
    ],
    "menuSource": {
      "url": "https://www.rappi.com.mx/restaurantes/1930023465-emma-food-cafe",
      "label": "Rappi · Del Valle"
    },
    "website": "https://emmafoodcafe.com/",
    "locations": [
      {
        "id": "mty-demo-emma-food-cafe-1",
        "name": "Emma Food Café · Del Valle",
        "address": "Calzada del Valle 104, Del Valle",
        "city": "San Pedro Garza García",
        "country": "México",
        "lat": null,
        "lng": null,
        "hours": "mar–vie 08:00–21:30; sáb–dom 08:00–19:30 (Rappi)"
      }
    ]
  }
];
