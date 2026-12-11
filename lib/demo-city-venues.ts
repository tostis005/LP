// Public directory research. Names and listed addresses are not evidence of Kreyvi membership.
// Hours are directory-listed, not independently guaranteed. Missing data stays null.
export type DemoVenue={name:string;kind:string;city:string;country:string;zone:string;address:string|null;hours:string|null;lat:number|null;lng:number|null;source:string;dishes?:string[];menuPrices?:Record<string,number>;menuPriceNote?:string;menuSections?:{name:string;items:{name:string;priceCents?:number;description?:string;photo?:string}[]}[];menuUrl?:string;galleryUrl?:string;links?:string[];coordinateSource?:string;photos?:{url:string;alt:string}[]};
export const demoVenues:DemoVenue[]=[
  {
    "name": "Tijuanazo Hipódromo",
    "kind": "tacos",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 126 Int. B",
    "hours": "Lun–jue 08:00–01:00; vie 08:00–03:00; sáb 08:50–03:00; dom 08:00–00:00",
    "lat": 32.5038668,
    "lng": -116.9988131,
    "source": "https://quecomer.com/places/tijuanazo-hipodromo/",
    "dishes": [
      "Tacos de adobada",
      "Tacos de carne asada",
      "Birria"
    ],
    "coordinateSource": "https://www.zonacomercial.com.mx/tijuana/tijuanazo-hipodromo/",
    "menuUrl": "https://www.ubereats.com/mx/store/tijuanazo-hipodromo/Y2YJCaxCTGWwiZYTrRGE9w",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/tijuanazo-hipodromo-hipodromo-1-819x1024.webp",
        "alt": "Tacos de Tijuanazo Hipódromo · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/33ffc79f90f42090ceff466d23a136fc/bc9c318a9c96996e2d990faf2b0c65f6.jpeg",
        "alt": "Taco de Tijuanazo Hipódromo · imagen de su carta publicada en Uber Eats"
      }
    ],
    "menuSections": [
      {
        "name": "Tacos",
        "items": [
          {
            "name": "Tacos de adobada",
            "photo": "https://tb-static.uber.com/prod/image-proc/processed_images/33ffc79f90f42090ceff466d23a136fc/bc9c318a9c96996e2d990faf2b0c65f6.jpeg"
          },
          {
            "name": "Tacos de carne asada"
          },
          {
            "name": "Birria"
          }
        ]
      }
    ]
  },
  {
    "name": "Alma Verde Hipódromo",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 19",
    "hours": "Lun–sáb 07:30–22:00; dom 08:00–20:00",
    "lat": 32.50714,
    "lng": -116.99934,
    "source": "https://www.almaverde.com.mx/hipodromo",
    "coordinateSource": "https://mexico.worldplaces.me/health-food-restaurants-in-tijuana/52313111-alma-verde-hipodromo.html",
    "menuUrl": "https://www.ubereats.com/mx/store/alma-verde-hipodromo/Z-0zd3GzXdOlifGvjtCJvw?isMatchbox=true",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/alma-verde-hipodromo-hipodromo-1.webp",
        "alt": "Desayuno de Alma Verde · vía Qué Comer"
      },
      {
        "url": "https://static.wixstatic.com/media/d1cd56_ae90d14b520c4254807dbbfe4023fb14~mv2.jpg/v1/fill/w_1560%2Ch_1119%2Cal_c/d1cd56_ae90d14b520c4254807dbbfe4023fb14~mv2.jpg",
        "alt": "Fachada de Alma Verde Hipódromo · web oficial"
      }
    ],
    "menuPriceNote": "Precios de pedido a domicilio; pueden diferir en el local.",
    "menuSections": [
      {
        "name": "Desayunos",
        "items": [
          {
            "name": "Chilaquiles de la casa",
            "priceCents": 26000
          },
          {
            "name": "Breakfast burrito",
            "priceCents": 23000
          },
          {
            "name": "Omelette de la casa",
            "priceCents": 26000
          },
          {
            "name": "Omelette de calabaza",
            "priceCents": 26000
          },
          {
            "name": "Pancakes integrales",
            "priceCents": 25000
          },
          {
            "name": "Chilaquiles verdes",
            "priceCents": 26000
          },
          {
            "name": "French toast relleno",
            "priceCents": 29000
          },
          {
            "name": "Avena y quinoa",
            "priceCents": 18000
          }
        ]
      },
      {
        "name": "Comidas",
        "items": [
          {
            "name": "Pin-pollo",
            "priceCents": 22000
          },
          {
            "name": "Rainbow spring rolls",
            "priceCents": 25000
          },
          {
            "name": "Nachos veganos",
            "priceCents": 25000
          },
          {
            "name": "Hamburguesa AV",
            "priceCents": 26500
          }
        ]
      },
      {
        "name": "Bebidas y postres",
        "items": [
          {
            "name": "Pistaccino",
            "priceCents": 13500
          },
          {
            "name": "Cacao Bliss",
            "priceCents": 18500
          },
          {
            "name": "Pinky promise",
            "priceCents": 15000
          },
          {
            "name": "Detox II",
            "priceCents": 15000
          },
          {
            "name": "Pay de queso frutos rojos",
            "priceCents": 16500
          }
        ]
      }
    ]
  },
  {
    "name": "Merlot Bistro",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Tapachula 3",
    "hours": "Dom–jue 08:00–22:00; vie–sáb 08:00–23:00",
    "lat": 32.50908,
    "lng": -116.99802,
    "source": "https://quecomer.com/places/merlot-bistro/",
    "dishes": [
      "Pasta",
      "Chilaquiles",
      "Lasaña"
    ],
    "menuUrl": "https://www.merlotbistro.com/menu/",
    "galleryUrl": "https://www.merlotbistro.com/galeria/",
    "coordinateSource": "https://cafestijuana.com/cafe/merlot-bistro/",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/merlot-bistro-hipodromo-1-1024x768.webp",
        "alt": "Pasta de Merlot Bistro · vía Qué Comer"
      },
      {
        "url": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0a/3d/1b/f1/nuestras-mesas.jpg?h=500&s=1&w=900",
        "alt": "Comedor de Merlot Bistro · TripAdvisor"
      }
    ]
  },
  {
    "name": "Taquería Hipódromo",
    "kind": "tacos",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 14",
    "hours": "Diario 08:00–00:00",
    "lat": 32.5058,
    "lng": -116.9992,
    "source": "https://www.addresshistory.mx/av-hip%C3%B3dromo-14-hipodromo-22020-tijuana-b-c-mexico",
    "dishes": [
      "Tacos de carne asada"
    ],
    "photos": [
      {
        "url": "https://img-sandiegored.buscafs.com/303963/303963_735x390.jpg",
        "alt": "Fachada de Taquería Hipódromo · San Diego Red"
      },
      {
        "url": "https://www.urbantj.com/wp-content/uploads/2022/07/TAQUERIA-HIPODROMO-10.jpg",
        "alt": "Exterior de Taquería Hipódromo · Urban TJ"
      }
    ],
    "menuUrl": "https://invermovil10.mobi/tacoshipodromo/menu/",
    "menuSections": [
      {
        "name": "Tacos",
        "items": [
          {
            "name": "Taco de carne asada"
          },
          {
            "name": "Taco de adobada"
          },
          {
            "name": "Taco de chorizo"
          },
          {
            "name": "Taco de pollo"
          },
          {
            "name": "Taco vegetariano"
          },
          {
            "name": "Taco de suadero"
          },
          {
            "name": "Taco de tripa"
          },
          {
            "name": "Taco de cabeza"
          },
          {
            "name": "Taco de lengua"
          }
        ]
      },
      {
        "name": "Burros",
        "items": [
          {
            "name": "Orden de burros de asada"
          },
          {
            "name": "Orden de burros de adobada"
          },
          {
            "name": "Orden de burros de pollo"
          },
          {
            "name": "Orden de burros de machaca"
          }
        ]
      },
      {
        "name": "Bebidas",
        "items": [
          {
            "name": "Jugo de naranja"
          },
          {
            "name": "Café"
          },
          {
            "name": "Chocolate caliente"
          },
          {
            "name": "Aguas frescas"
          },
          {
            "name": "Refrescos"
          }
        ]
      }
    ],
    "links": [
      "https://www.facebook.com/pages/Taqueria%20Hipodromo/794314920709147/",
      "https://www.zonacomercial.com.mx/tijuana/taqueria-hipodromo/"
    ]
  },
  {
    "name": "Princess Tea Party Glamour Restaurante",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Galerías Hipódromo, Blvd. Agua Caliente 11999, local 203",
    "hours": "Lun–sáb 09:00–20:00; dom 09:00–19:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/",
    "dishes": [
      "Crepas",
      "Chilaquiles",
      "Waffles",
      "Hotcakes"
    ],
    "photos": [
      {
        "url": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/24/84/99/48/galerias-hipodromo-tijuana.jpg?h=-1&s=1&w=900",
        "alt": "Salón de Princess Tea Party, Galerías Hipódromo · TripAdvisor"
      },
      {
        "url": "https://cdn.kpbs.org/dims4/default/132e36a/2147483647/strip/true/crop/731x450%2B35%2B0/resize/880x542%21/quality/90/?url=http%3A%2F%2Fkpbs-brightspot.s3.us-west-2.amazonaws.com%2Fimg%2Fphotos%2F2020%2F05%2F13%2FCS_906_Jorge_Tijuana_Princess_Tea_Party_Glamour.jpg",
        "alt": "Malteada de Princess Tea Party Glamour · Crossing South, KPBS (2020)"
      }
    ]
  },
  {
    "name": "Cervecería Chapultepec",
    "kind": "bar",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Blvd. Agua Caliente 11999, Galerías Hipódromo",
    "hours": "Lun–mié/dom 12:00–00:00; jue 12:00–01:00; vie–sáb 12:00–02:00",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Cerveceria-Chapultepec-Tijuana",
    "dishes": [
      "Tacos",
      "Hamburguesas",
      "Cochinita",
      "Cerveza artesanal",
      "Mojitos"
    ],
    "galleryUrl": "https://cerveceriachapultepec.com/sucursales/",
    "photos": [
      {
        "url": "https://img3.restaurantguru.com/w550/h367/r2bf-design-Cerveceria-Chapultepec-2025-10-1.jpg",
        "alt": "Interior de Cervecería Chapultepec Galerías Hipódromo · Restaurant Guru"
      },
      {
        "url": "https://img02.restaurantguru.com/ce76-Cerveceria-Chapultepec-Tijuana-meals.jpg",
        "alt": "Platos de Cervecería Chapultepec Galerías Hipódromo · Restaurant Guru"
      }
    ]
  },
  {
    "name": "TACO-N-TODO Sonora",
    "kind": "tacos",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 10-3 local 1",
    "hours": "Lun–jue 13:00–00:30; vie–dom 12:00–00:30",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/",
    "menuUrl": "https://www.rappi.com.mx/restaurantes/1923793100-taco-n-todo-sonora-tijuana",
    "dishes": [
      "Taco de costilla",
      "Taco de arrachera",
      "Tostada lorenza",
      "Torta de sirloin"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/taco-n-todo-sonora-hipodromo-1-1024x1024.webp",
        "alt": "Taco de TACO-N-TODO · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/f49b2b6710f6e3bbfbdb92d42b65f9a1/4218ca1d09174218364162cd0b1a8cc1.jpeg",
        "alt": "Caramelo de TACO-N-TODO Hipódromo · carta publicada"
      },
      {
        "url": "https://cl2.buscafs.com/www.sandiegored.com/public/uploads/images/303694/303694_735x390.jpg",
        "alt": "Exterior de TACO-N-TODO Sonora · San Diego Red"
      }
    ]
  },
  {
    "name": "CHURROS EL 4TO ANHELO",
    "kind": "postres",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 4575",
    "hours": "Lun 13:00–21:00; mar cerrado; mié–dom 13:00–21:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/churros-el-4to-anhelo/",
    "dishes": [
      "Churros",
      "Dip de cajeta",
      "Churros con nieve",
      "Mermelada de zarzamora",
      "Café"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/churros-el-4to-anhelo-hipodromo-1-768x1024.webp",
        "alt": "Churros de El 4to Anhelo · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/1532d09290b32c5c0c21ac7fbd843e87/a19bb09692310dfd41e49a96c424b3a6.jpeg",
        "alt": "Churros en caja de El 4to Anhelo Hipódromo · Uber Eats"
      }
    ]
  },
  {
    "name": "ELECTRIC Coffee Roasters",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 9-A",
    "hours": "Lun–vie 07:00–22:00; sáb 09:00–21:00; dom 10:00–19:00",
    "lat": 32.50501,
    "lng": -116.99896,
    "source": "https://cafestijuana.com/cafe/electric-coffee-roasters-hipodromo/",
    "dishes": [
      "Latte"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/electric-coffee-roasters-hipodromo-1.webp",
        "alt": "Latte de Electric Coffee Roasters · vía Qué Comer"
      },
      {
        "url": "https://img02.restaurantguru.com/c156-Cafe-ELECTRIC-Coffee-Roasters-design.jpg",
        "alt": "Interior Electric Coffee Roasters Hipódromo · Restaurant Guru"
      }
    ]
  },
  {
    "name": "Tacos El Jockey",
    "kind": "tacos",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 15",
    "hours": "Mar–dom 14:00–01:00; lun cerrado",
    "lat": 32.506,
    "lng": -116.9992,
    "source": "https://www.addresshistory.mx/av-hip%C3%B3dromo-15-hipodromo-22480-tijuana-b-c-mexico",
    "dishes": [
      "Tacos de asada"
    ],
    "photos": [
      {
        "url": "https://ca-times.brightspotcdn.com/dims4/default/4e4e926/2147483647/strip/true/crop/2820x1562%2B0%2B0/resize/1200x665%21/quality/75/?url=https%3A%2F%2Fcalifornia-times-brightspot.s3.amazonaws.com%2Fb7%2F2d%2F3b8edd554534a50b7916f96ca6d2%2Ftacos-el-jockey.png",
        "alt": "Fachada de Tacos El Jockey · Los Angeles Times"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/da778b6f457364e92155c221f375bbe1/fb86662148be855d931b37d6c1e5fcbe.jpeg",
        "alt": "Tacos El Jockey · Uber Eats"
      }
    ],
    "links": [
      "https://quecomer.com/places/tacos-el-jockey/"
    ]
  },
  {
    "name": "Luna Restaurante",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 4",
    "hours": "Lun/mié 13:00–22:00; jue–sáb 13:00–23:00; dom 13:00–21:00; mar cerrado",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/luna-restaurante/",
    "dishes": [
      "Bento",
      "Tostadas de atún",
      "Ramen"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/luna-restaurante-hipodromo-1.webp",
        "alt": "Rollos de Luna Restaurante · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/36ddffb32597e8f6810e1c55c159a1ed/5143f1e218c67c20fe5a4cd33d90b07b.jpeg",
        "alt": "Bento de Luna Restaurante · carta publicada"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/5b4c7f965f9f449a1997e583b5ce704e/5143f1e218c67c20fe5a4cd33d90b07b.jpeg",
        "alt": "Loong Roll de Luna Restaurante · carta publicada"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/7eb13d1ac2077c1e5d53eed23426ca6a/58f691da9eaef86b0b51f9b2c483fe63.jpeg",
        "alt": "Ramen de Luna Restaurante · carta publicada"
      }
    ]
  },
  {
    "name": "Restaurant BELLA CRISTAL",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Calle Alba Roja 13038-2",
    "hours": "Diario 11:30–20:00",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Restaurant-Bello-Cristal-Tijuana",
    "dishes": [
      "Pollo a la naranja",
      "Camarones",
      "Chow mein"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/restaurant-bella-cristal-hipodromo-1.webp",
        "alt": "Plato de Bella Cristal · vía Qué Comer"
      },
      {
        "url": "https://img3.restaurantguru.com/c4/Restaurant-Bella-Crista-food.jpg",
        "alt": "Galería de Bella Cristal · Restaurant Guru"
      }
    ]
  },
  {
    "name": "Poke Lounge & Sushi Bar",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 16",
    "hours": "Lun–mié 12:00–21:00; jue–sáb 12:00–23:00; dom 12:00–21:00",
    "lat": 32.5065105,
    "lng": -116.9992446,
    "source": "https://www.zonacomercial.com.mx/tijuana/poke-lounge-sushi-bar/",
    "coordinateSource": "https://www.zonacomercial.com.mx/tijuana/poke-lounge-sushi-bar/",
    "dishes": [
      "Poke bowls",
      "Nigiri de wagyu",
      "Nigiri de salmón",
      "Alaska roll",
      "Temaki de soft shell crab",
      "Nieve tempura de matcha"
    ],
    "links": [
      "https://www.instagram.com/poke_lounge/",
      "https://restaurantguru.com/Poke-Lounge-Tijuana",
      "https://www.facebook.com/pokelounge"
    ],
    "photos": [
      {
        "url": "https://img02.restaurantguru.com/cf8f-Restaurant-Poke-Lounge-sushi.jpg",
        "alt": "Sushi de Poke Lounge · Restaurant Guru"
      },
      {
        "url": "https://img02.restaurantguru.com/c845-Poke-Lounge-and-Sushi-Bar-food-1.jpg",
        "alt": "Fachada y platos de Poke Lounge · Restaurant Guru"
      }
    ]
  },
  {
    "name": "Taberna Dijhon Pizza",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": "Diario 14:00–02:00",
    "lat": null,
    "lng": null,
    "source": "https://localmexico.net/negocio/taberna-dijhon-pizza-tijuana",
    "dishes": [
      "Pizza",
      "Cerveza artesanal"
    ],
    "photos": [
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/3cc396e70e0df439b1280e5819048813/fb86662148be855d931b37d6c1e5fcbe.jpeg",
        "alt": "Pizzas y especialidades de Taberna DiJhon · Uber Eats"
      },
      {
        "url": "https://backend.bestsportsbars.net/uploads/general/2026/04/d4a2146d-c870-436f-b437-ac5e52fa9732.webp",
        "alt": "Pizza de Taberna Dijhon · Best Sports Bars"
      }
    ]
  },
  {
    "name": "Corteza Madre",
    "kind": "panadería",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Zitácuaro 178",
    "hours": "Diario 06:30–21:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/",
    "dishes": [
      "Matcha"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/corteza-madre-hipodromo-1-768x1024.webp",
        "alt": "Bebidas y salón de Corteza Madre · vía Qué Comer"
      },
      {
        "url": "https://tjgram.com/sites/tjgram.com/files/styles/max_1300x1300/public/2025-05/cor4.png?itok=mZlxtDrK",
        "alt": "Bebidas de Corteza Madre, sede Gabilondo · Tjgram"
      }
    ]
  },
  {
    "name": "Jintori",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": "Lun–jue 13:00–21:00; vie/dom 13:00–21:30; sáb 12:30–21:30",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Jintori-Tijuana",
    "dishes": [
      "Pho"
    ],
    "photos": [
      {
        "url": "https://img-sandiegored.buscafs.com/321818/321818.png",
        "alt": "Ramen de Jintori · San Diego Red"
      },
      {
        "url": "https://img02.restaurantguru.com/cec4-Restaurant-Jintori-gyoza.jpg",
        "alt": "Galería de gyozas de Jintori · Restaurant Guru"
      }
    ]
  },
  {
    "name": "Mizuchi Sushi House",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Plaza Galerías Hipódromo, Blvd. Gustavo Díaz Ordaz 11999",
    "hours": "Diario 13:00–22:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/mizuchi-sushi-house/",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/mizuchi-sushi-house-hipodromo-1-1024x768.webp",
        "alt": "Rollos de Mizuchi Sushi House · vía Qué Comer"
      },
      {
        "url": "https://img02.restaurantguru.com/c17c-Mizuchi-Sushi-House-Tijuana-sashimi.jpg",
        "alt": "Especialidades de Mizuchi Sushi House · Restaurant Guru"
      }
    ],
    "dishes": [
      "Ramen",
      "Pollo teriyaki",
      "Limonada"
    ]
  },
  {
    "name": "Saint Cocó Coffee Bar Hipódromo",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Tapachula 7i",
    "hours": "Diario 07:00–21:30",
    "lat": null,
    "lng": null,
    "source": "https://www.waze.com/live-map/directions/mx/b.c./tijuana/saint-coco-coffee-bar-hipodromo?to=place.ChIJkbXG289J2YARfuHb7z98fE4",
    "dishes": [
      "Latte"
    ],
    "photos": [
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/19cb49e25bc66270f43c2c320e350825/58f691da9eaef86b0b51f9b2c483fe63.jpeg",
        "alt": "Bebida fría de Saint Cocó Hipódromo · carta publicada"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/afbfbc8110c5e43d090c6cd687f10e72/bc9c318a9c96996e2d990faf2b0c65f6.jpeg",
        "alt": "Affogato de Saint Cocó · carta de la marca, sede The Landmark"
      }
    ],
    "links": [
      "https://stcoco.mx/ubicaciones/",
      "https://www.instagram.com/saintcocomx/",
      "https://linktr.ee/saintcocomx"
    ],
    "menuUrl": "https://stcoco.mx/our-menu/"
  },
  {
    "name": "Leccero Café Social",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Zitácuaro 40B",
    "hours": "Diario 07:00–22:45",
    "lat": 32.5041,
    "lng": -116.99918,
    "source": "https://es.restaurantguru.com/Leccero-Cafe-Social-Tijuana",
    "dishes": [
      "Espresso",
      "Latte",
      "Galletas"
    ],
    "menuUrl": "https://es.restaurantguru.com/Leccero-Cafe-Social-Tijuana/menu",
    "photos": [
      {
        "url": "https://img3.restaurantguru.com/w550/h367/r7a5-Leccero-Cafe-Social-interior-2025-10-1.jpg",
        "alt": "Interior de Leccero Café Social · Restaurant Guru"
      },
      {
        "url": "https://mundobrg.com/wp-content/uploads/2023/06/1.jpeg",
        "alt": "Entrada de Leccero Café Social · Mundo BRG"
      }
    ]
  },
  {
    "name": "Sabor a Mí Hipódromo",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 12 B",
    "hours": "Diario 08:00–16:00",
    "lat": null,
    "lng": null,
    "source": "https://ggara.com/sabor-a-mi-hipodromo/",
    "dishes": [
      "Lengua de res",
      "Cabeza de res",
      "Tacos de costilla",
      "Huevos tatemados",
      "Machaca",
      "Chilaquiles",
      "Café de olla",
      "Tacos de carne asada",
      "Tacos de adobada"
    ],
    "photos": [
      {
        "url": "https://ggara.com/wp-content/uploads/2023/07/ggara-sabor-a-mi-restaurante-tijuana-3.jpg",
        "alt": "Platos de Sabor a Mí · web oficial Grupo Ara"
      },
      {
        "url": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2f/6f/0a/aa/recien-salido-de-cocina.jpg?h=500&s=1&w=900",
        "alt": "Plato recién salido de cocina en Sabor a Mí Hipódromo · Tripadvisor"
      }
    ]
  },
  {
    "name": "Mantequilla Cacho",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Colima 2292",
    "hours": "Lun–vie 08:30–12:45; fin de semana 08:30–13:45",
    "lat": null,
    "lng": null,
    "source": "https://www.zibarishospitality.com/mantequilla",
    "galleryUrl": "https://www.zibarishospitality.com/mantequilla",
    "photos": [
      {
        "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1775512451551-SRG8UAYY4KU2PK6FDGH1/Mantequilla%2BCacho%2B-%2BMar24-19-Edit.jpg",
        "alt": "Chilaquiles de Mantequilla Cacho · web oficial"
      },
      {
        "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1775511881287-9P9KLP59D3DN5XS9NE8L/Mantequilla%2BCacho%2B-%2BMar24-18-Edit.jpg",
        "alt": "Hotcakes de Mantequilla Cacho · web oficial"
      }
    ],
    "dishes": [
      "Chilaquiles",
      "Hotcakes con fruta"
    ]
  },
  {
    "name": "IMPUNTUAL social coffee",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Aguascalientes 2270",
    "hours": "Lun–vie 07:30–21:00; sáb 08:00–21:00; dom 10:00–18:00",
    "lat": null,
    "lng": null,
    "source": "https://jfwebagency.com/impuntual/",
    "galleryUrl": "https://jfwebagency.com/impuntual/",
    "menuUrl": "https://jfwebagency.com/impuntual/",
    "dishes": [
      "Latte de pistache con compota de fresa",
      "Latte",
      "Americano",
      "Espresso",
      "Latte de vainilla",
      "Moccachino",
      "Café de olla",
      "Matcha latte",
      "Chocolate",
      "Té",
      "Cold brew",
      "Espresso tonic",
      "Frappé",
      "Galletas",
      "Pasteles y pan",
      "Waffles"
    ],
    "photos": [
      {
        "url": "https://jfwebagency.com/impuntual/img/ig/post09.jpg",
        "alt": "Interior y barra de IMPUNTUAL · página del café"
      },
      {
        "url": "https://jfwebagency.com/impuntual/img/ig/post05.jpg",
        "alt": "Máquina de espresso · página del café"
      }
    ]
  },
  {
    "name": "Golden Espresso Coffee Bar",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 8871",
    "hours": "Diario 07:00–22:00",
    "lat": null,
    "lng": null,
    "source": "https://cafestijuana.com/cafe/golden-espresso-coffee-bar-la-cacho-tijuana/",
    "dishes": [
      "Flat white",
      "Cinnamon rolls",
      "Cookies con sal de mar"
    ],
    "galleryUrl": "https://notiportada.com/negocios/golden-espresso",
    "photos": [
      {
        "url": "https://notiportada.com/_image?f=webp&fit=cover&h=1600&href=https%3A%2F%2Fnotiportada.com%2F_emdash%2Fapi%2Fmedia%2Ffile%2F01M6FNVWJFCJR66PBE256KB7J1.jpg&position=center&q=85&w=1600",
        "alt": "Bebidas en la barra de Golden Espresso · NotiPortada"
      },
      {
        "url": "https://i0.wp.com/sandiegored.buscafs.com/2026/04/WhatsApp-Image-2026-04-24-at-17.09.41.jpeg?quality=75&strip=all",
        "alt": "Interior de Golden Espresso Coffee Bar · San Diego Red"
      },
      {
        "url": "https://i0.wp.com/sandiegored.buscafs.com/2026/04/WhatsApp-Image-2026-04-24-at-15.39.58.jpeg?quality=75&strip=all",
        "alt": "Golden Espresso Coffee Bar · San Diego Red"
      }
    ]
  },
  {
    "name": "Pancake Place",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 8603",
    "hours": "Diario 07:00–15:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/pancake-place/",
    "dishes": [
      "Chilaquiles",
      "Hotcakes",
      "Pan francés relleno de queso crema"
    ],
    "menuUrl": "https://www.ubereats.com/mx/store/pancake-place-cacho/3SyN5dMvWP2ptDyPzb8jZQ",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/pancake-place-madero-cacho-1-1024x769.webp",
        "alt": "Desayuno de Pancake Place · vía Qué Comer"
      },
      {
        "url": "https://img02.restaurantguru.com/c605-Pancake-Place-meals-4.jpg",
        "alt": "Platos de Pancake Place · Restaurant Guru"
      }
    ]
  },
  {
    "name": "Cachos Café",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "España 9011",
    "hours": "Lun–vie 08:00–21:00; sáb 13:00–21:00",
    "lat": 32.51703,
    "lng": -117.02678,
    "source": "https://cafestijuana.com/cafe/cachos-cafe/",
    "dishes": [
      "Paninis"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/cachos-cafe-madero-cacho-1-768x1024.webp",
        "alt": "Panini y decoración de Cachos Café · vía Qué Comer"
      },
      {
        "url": "https://tjgram.com/sites/tjgram.com/files/styles/wide/public/2025-06/ca1.jpg?itok=IygQbWBp",
        "alt": "Fachada de Cachos Café · TJgram"
      }
    ]
  },
  {
    "name": "Das Cortez La Cacho",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 8920",
    "hours": "Lun–sáb 07:00–21:00; dom 07:00–20:00",
    "lat": 32.52177,
    "lng": -117.02797,
    "source": "https://dascortez.com/pages/ubicaciones",
    "coordinateSource": "https://mexico.worldplaces.me/es/review/99031575-das-cortez.html",
    "dishes": [
      "Latte"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/das-cortez-la-cacho-madero-cacho-1-1024x656.webp",
        "alt": "Bebida de Das Cortez · vía Qué Comer"
      },
      {
        "url": "https://img02.restaurantguru.com/c808-Cafe-Das-Cortez-La-Cacho-facade.jpg",
        "alt": "Galería de Das Cortez La Cacho · Restaurant Guru"
      }
    ]
  },
  {
    "name": "El Pan Nuestro Express - Cacho",
    "kind": "panadería",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 9130",
    "hours": "Diario 07:00–22:30",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/",
    "menuPriceNote": "Precios de pedido a domicilio; pueden diferir en el local.",
    "menuSections": [
      {
        "name": "Desayunos",
        "items": [
          {
            "name": "Chilaquiles",
            "priceCents": 19500
          },
          {
            "name": "Omelette del Patrón",
            "priceCents": 22500
          },
          {
            "name": "Omelette de chilaquiles",
            "priceCents": 22500
          },
          {
            "name": "Montecristo",
            "priceCents": 21000
          }
        ]
      },
      {
        "name": "Comidas",
        "items": [
          {
            "name": "Papa Heavy",
            "priceCents": 15000
          },
          {
            "name": "Torta Heavy",
            "priceCents": 12500
          },
          {
            "name": "Club sándwich",
            "priceCents": 20000
          },
          {
            "name": "Sopa de tortilla",
            "priceCents": 9500
          },
          {
            "name": "Torta de cochinita",
            "priceCents": 18500
          }
        ]
      },
      {
        "name": "Bebidas",
        "items": [
          {
            "name": "Vainilla chai latte",
            "priceCents": 9500
          },
          {
            "name": "Mocka mexicano",
            "priceCents": 9000
          },
          {
            "name": "Refresco",
            "priceCents": 4500
          }
        ]
      }
    ],
    "links": [
      "https://www.elpannuestro.mx/",
      "https://wa.me/526646341632"
    ],
    "photos": [
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/ee9a3960a80c7cd9e7b1e0c616146ecb/9e31c708e4cf73b6e3ea1bd4a9b6e16b.jpeg",
        "alt": "Desayunos de El Pan Nuestro Express Cacho · Uber Eats"
      },
      {
        "url": "https://www.elpannuestro.mx/cdn/shop/files/Pan-Nuestro--JunioArtboard-3.png?v=1757703372&width=3840",
        "alt": "Platos de El Pan Nuestro · web oficial de la marca"
      }
    ]
  },
  {
    "name": "Cervecería Madero",
    "kind": "bar",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Colima 2393",
    "hours": "Mié/jue/dom 16:00–23:00; vie/sáb 16:00–01:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/",
    "dishes": [
      "Cerveza artesanal",
      "Tacos"
    ],
    "menuUrl": "https://es.restaurantguru.com/Cerveceria-Madero-Tijuana/menu",
    "photos": [
      {
        "url": "https://cdn.res-menu.net/cerveceria-madero/3.jpg",
        "alt": "Mesa de Cervecería Madero · galería pública"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/1489fda8393803da180c7a9ce17eff8f/6ea4f72e303000fbf403bbb36f971f85.jpeg",
        "alt": "Platos de Cervecería Madero · Uber Eats"
      }
    ]
  },
  {
    "name": "Regenerativo Coffee & Wellness Bar",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Fresnillo 2305",
    "hours": "Diario 07:00–22:00",
    "lat": 32.52155,
    "lng": -117.02667,
    "source": "https://cafestijuana.com/cafe/regenerativo-coffee-wellness-bar-la-cacho/",
    "dishes": [
      "Smoothie"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/regenerativo-coffee-wellness-bar-madero-cacho-1-768x1024.webp",
        "alt": "Bebida de Regenerativo · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/ffb3df75abe74e6111c19dbd298378b2/5283d81c664b43c5f57a3a186d273063.jpeg",
        "alt": "Smoothies de Regenerativo · carta de la marca, sede Las Américas"
      }
    ]
  },
  {
    "name": "Euphoria Café",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Ensenada 2213",
    "hours": "Lun–vie 07:00–21:00; sáb 08:00–20:00; dom 12:00–19:00",
    "lat": null,
    "lng": null,
    "source": "https://jfwebagency.com/euphoria-cafe/",
    "menuUrl": "https://jfwebagency.com/euphoria-cafe/",
    "galleryUrl": "https://jfwebagency.com/euphoria-cafe/",
    "dishes": [
      "Euphoria House",
      "Latte frío",
      "Ojos Rojos",
      "Tónico",
      "Cold brew",
      "Latte crema de coco"
    ],
    "menuPrices": {
      "Euphoria House": 6500,
      "Latte frío": 6500
    },
    "photos": [
      {
        "url": "https://jfwebagency.com/euphoria-cafe/img/g/51-0.webp",
        "alt": "Salón de Euphoria Café · página del local"
      },
      {
        "url": "https://jfwebagency.com/euphoria-cafe/img/g/48-0.webp",
        "alt": "Neón del interior · página del local"
      }
    ]
  },
  {
    "name": "ANCOR RESTAURANT",
    "kind": "restaurante",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Durango 2263",
    "hours": "Lun–mar 08:00–22:00; mié–jue 08:00–23:00; vie sin confirmar; sáb 08:00–23:59; dom 08:00–20:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/ancor-restaurant/",
    "dishes": [
      "Pulpo",
      "Chilaquiles",
      "Pizza de pesto",
      "Costillas"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/ancor-restaurant-madero-cacho-1-1024x461.webp",
        "alt": "Pulpo de Ancor · vía Qué Comer"
      },
      {
        "url": "https://static2.menufyy.com/ancor-restaurant-menu-highlight-4.jpg",
        "alt": "Pulpo a las brasas de ANCOR · Menufyy"
      }
    ]
  },
  {
    "name": "Almanara Cacho",
    "kind": "restaurante",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Guanajuato 2350",
    "hours": "Lun–jue 12:00–21:00; vie–sáb 12:00–22:00; dom 12:00–20:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/almanara-cacho/",
    "galleryUrl": "https://quecomer.com/places/almanara-cacho/",
    "dishes": [
      "Gyros",
      "Shawarma de pollo",
      "Shawarma de carne",
      "Hummus",
      "Labneh",
      "Sopa de lentejas",
      "Pay de dátil"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/almanara-cacho-madero-cacho-1-1024x978.webp",
        "alt": "Plato de Almanara · vía Qué Comer"
      },
      {
        "url": "https://img02.restaurantguru.com/c32f-Restaurant-Almanara-Cacho-interior.jpg",
        "alt": "Interior de Almanara Cacho · Restaurant Guru"
      }
    ]
  },
  {
    "name": "DIM SUM",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Querétaro 2556 L2",
    "hours": "Diario 12:00–21:00",
    "lat": null,
    "lng": null,
    "source": "https://dim-sum.zoyaf.com/menu.html",
    "dishes": [
      "Ha Gao",
      "Sheng Jian Bao",
      "Xiao Long Bao",
      "Camarones con nueces",
      "Res a la pimienta negra",
      "Fideos con res",
      "Fideos con pollo"
    ],
    "photos": [
      {
        "url": "https://img02.restaurantguru.com/ca7d-Dim-sum-Tijuana-dumplings.jpg",
        "alt": "Especialidades de DIM SUM · Restaurant Guru"
      },
      {
        "url": "https://img02.restaurantguru.com/ca63-Restaurant-Dim-sum-soup.jpg",
        "alt": "Platos de DIM SUM · Restaurant Guru"
      }
    ]
  },
  {
    "name": "La Ventanita del Pan",
    "kind": "panadería",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Durango 2426",
    "hours": "Jue 10:00–18:00; sáb 10:00–14:00 (consultar resto de días)",
    "lat": 32.5198307,
    "lng": -117.027993,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/",
    "coordinateSource": "https://www.zonacomercial.com.mx/tijuana/la-ventanita-del-pan/",
    "menuUrl": "https://es.restaurantguru.com/La-Ventanita-Del-Pan-Tijuana",
    "dishes": [
      "Empanadas",
      "Pasteles"
    ],
    "photos": [
      {
        "url": "https://tjgram.com/sites/tjgram.com/files/styles/wide/public/2025-12/vent6.jpg?itok=q67iZy7A",
        "alt": "Exterior de La Ventanita del Pan · TJgram"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/854f354485bfeee3723778fe703a0f92/3ac2b39ad528f8c8c5dc77c59abb683d.jpeg",
        "alt": "Pastelería de La Ventanita del Pan Cacho · Uber Eats"
      }
    ]
  },
  {
    "name": "La Postal – Cacho",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 201",
    "hours": "Diario 10:00–23:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/",
    "dishes": [
      "Teriyaki"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/la-postal-cacho-madero-cacho-1-1024x576.webp",
        "alt": "Sushi de La Postal Cacho · vía Qué Comer"
      },
      {
        "url": "https://img3.restaurantguru.com/c9d2-La-postal-sushi-y-teriyaki-Sucursal-Cacho-meals.jpg",
        "alt": "Sushi y teriyaki de La Postal Cacho · Restaurant Guru"
      }
    ]
  },
  {
    "name": "boh",
    "kind": "panadería",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Querétaro 2371",
    "hours": "Lun–sáb 07:00–19:00; dom 09:30–16:00",
    "lat": 32.52144,
    "lng": -117.02496,
    "source": "https://www.zonacomercial.com.mx/tijuana/boh/",
    "coordinateSource": "https://mapcarta.com/es/N10698746513",
    "galleryUrl": "https://quecomer.com/places/boh/",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/12/boh-madero-cacho-1-1024x576.webp",
        "alt": "Vitrina de bollería de boh · vía Qué Comer"
      },
      {
        "url": "https://img0.didiglobal.com/static/soda_public/do1_BVgn21sHiuS8TB3TTJYb",
        "alt": "Chocolate y croissant de Boh Panadería · DiDi Food"
      }
    ],
    "dishes": [
      "Pan de masa madre",
      "Croissants",
      "Conchas",
      "Pasteles"
    ]
  },
  {
    "name": "Tijuanazo Cacho",
    "kind": "tacos",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Guanajuato 2416",
    "hours": "Dom–jue 09:00–00:00; vie–sáb 09:00–02:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/tijuanazo-cacho/",
    "menuUrl": "https://taconazo.ps.me/",
    "dishes": [
      "Tacos de adobada",
      "Burros",
      "Tacos de buche",
      "Birria"
    ],
    "galleryUrl": "https://quecomer.com/places/tijuanazo-cacho/",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/tijuanazo-cacho-madero-cacho-1-768x1024.webp",
        "alt": "Fachada de Tijuanazo Cacho · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/33ffc79f90f42090ceff466d23a136fc/bc9c318a9c96996e2d990faf2b0c65f6.jpeg",
        "alt": "Taco de adobada de Tijuanazo · carta de la marca, sede Hipódromo"
      }
    ]
  },
  {
    "name": "Takunoya Ramen & Gyoza",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Calle Durango 2227, locales 2 y 3",
    "hours": "Lun–jue 12:00–21:00; vie–sáb 12:00–22:00; dom 12:00–20:00",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Tacunoya-Tijuana?com=1070860",
    "menuPriceNote": "Precios de pedido a domicilio; pueden diferir en el local.",
    "menuSections": [
      {
        "name": "Ramen",
        "items": [
          {
            "name": "Ramen miso",
            "priceCents": 29000
          },
          {
            "name": "Ramen shoyu",
            "priceCents": 28000
          },
          {
            "name": "Ramen tonkotsu",
            "priceCents": 29500
          },
          {
            "name": "Tantan men",
            "priceCents": 27500
          },
          {
            "name": "Ramen de res"
          }
        ]
      },
      {
        "name": "Entradas",
        "items": [
          {
            "name": "Gyoza clásica",
            "priceCents": 25500
          },
          {
            "name": "Arroz blanco",
            "priceCents": 7800
          },
          {
            "name": "Takoyaki"
          }
        ]
      },
      {
        "name": "Bebidas",
        "items": [
          {
            "name": "Té con fruta",
            "priceCents": 9500
          },
          {
            "name": "Té helado",
            "priceCents": 8000
          },
          {
            "name": "Limonada",
            "priceCents": 7500
          }
        ]
      }
    ],
    "photos": [
      {
        "url": "https://images.squarespace-cdn.com/content/v1/6077889c3aa7e15cf4be56f7/1760658279093-1SYUZV6UG5AQOTFO85GA/504252225_1533540641324436_3102545526059551314_n.jpg",
        "alt": "Platos de Takunoya Ramen · web del centro comercial Península"
      },
      {
        "url": "https://img-sandiegored.buscafs.com/321808/321808.png",
        "alt": "Ramen de Takunoya · San Diego Red"
      }
    ]
  },
  {
    "name": "Amora Restaurante",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Guanajuato 2589",
    "hours": "Lun–sáb 08:30–15:30; dom 08:30–15:00",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Amora-Restaurante-Tijuana",
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/amora-restaurante-madero-cacho-1-1024x768.webp",
        "alt": "Desayuno de Amora · vía Qué Comer"
      },
      {
        "url": "https://img02.restaurantguru.com/c6fc-Amora-Restaurante-Tijuana-design-1.jpg",
        "alt": "Interior de Amora Restaurante · Restaurant Guru"
      }
    ],
    "dishes": [
      "Chilaquiles rojos"
    ],
    "menuUrl": "https://www.urbantj.com/restaurant/amora-restaurante/"
  },
  {
    "name": "Café de la Flor Pastelería Cacho",
    "kind": "panadería",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Colombia 2511",
    "hours": "Diario 07:00–21:00",
    "lat": null,
    "lng": null,
    "source": "https://cafedelaflor.com/sucursal.php?id=61",
    "dishes": [
      "Pasteles enteros",
      "Pasteles por rebanada",
      "Crepas",
      "Postres",
      "Bebidas"
    ],
    "menuUrl": "https://cafedelaflor.com/sucursal.php?id=61",
    "photos": [
      {
        "url": "https://cafedelaflor.com/images/sucursales/20250806182400pag.web_-_2025-08-06t152400.450.jpg",
        "alt": "Fachada de Café de La Flor Cacho · sitio oficial"
      },
      {
        "url": "https://www.cafedelaflor.com/images/sucursales/202508061819241.jpg",
        "alt": "Interior de Café de La Flor Cacho · sitio oficial"
      },
      {
        "url": "https://cafedelaflor.com/images/sucursales/202508061820064.jpg",
        "alt": "Interior del café · web oficial"
      }
    ],
    "links": [
      "https://www.instagram.com/cafedelaflor/"
    ]
  },
  {
    "name": "Giuseppis",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Blvd. Agua Caliente 2600, Colonia Cacho",
    "hours": "Lun–jue 12:00–21:00; vie–dom 12:00–22:00",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Giuseppis-Tijuana",
    "dishes": [
      "Sangría"
    ],
    "photos": [
      {
        "url": "https://www.grupoplascencia.com/img/giuseppis/giuseppis-b-7.jpg",
        "alt": "Interior de Giuseppis · web de Grupo Plascencia"
      },
      {
        "url": "https://giuseppis.mx/wp-content/uploads/2017/05/giu_sucur_blvdagua1_hi.jpg",
        "alt": "Fachada Giuseppis Agua Caliente · web oficial"
      },
      {
        "url": "https://giuseppis.mx/wp-content/uploads/2017/05/giu_sucur_blvdagua4_hi.jpg",
        "alt": "Salón Giuseppis Agua Caliente · web oficial"
      }
    ]
  },
  {
    "name": "Tony’s Pizza",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 9030, Col. Madero",
    "hours": "Lun cerrado; mar–mié 11:30–20:00; jue–sáb 11:30–22:00; dom 13:30–19:00",
    "lat": null,
    "lng": null,
    "source": "https://localmexico.net/negocio/tonys-pizza-tijuana",
    "dishes": [
      "Pizza"
    ],
    "photos": [
      {
        "url": "https://www.bccalmedia.com/images/stories/general/2020/Agosto_2020/2_de_agosto_de_2020/unnamed-3.jpg",
        "alt": "Pizza de Tony’s Pizza · BC Cal Media"
      },
      {
        "url": "https://www.bccalmedia.com/images/stories/general/2020/Agosto_2020/2_de_agosto_de_2020/IMG_1633.jpeg",
        "alt": "Fachada de Tony's Original New York Pizza · BC Cal Media"
      }
    ]
  },
  {
    "name": "The Sushi Tap – La Cacho",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 8971, Col. Madero (Cacho)",
    "hours": "Lun–sáb 13:00–23:00; dom 13:00–20:00",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Tijuana-TapHouse-Tijuana",
    "menuUrl": "https://thesushitaplacacho.gotoeat.net/menu",
    "menuSections": [
      {
        "name": "Nigiris",
        "items": [
          {
            "name": "Nigiri O'toro",
            "priceCents": 14000
          },
          {
            "name": "Nigiri Hiramasa",
            "priceCents": 6500
          },
          {
            "name": "Nigiri Atún Chu Toro",
            "priceCents": 11500
          },
          {
            "name": "Nigiri Sake",
            "priceCents": 8000
          },
          {
            "name": "Nigiri Hotate",
            "priceCents": 8500
          },
          {
            "name": "Nigiri Unagi",
            "priceCents": 10500
          },
          {
            "name": "Nigiri Ebi",
            "priceCents": 6500
          },
          {
            "name": "Nigiri Atún Akami",
            "priceCents": 10000
          },
          {
            "name": "Nigiri Hamachi",
            "priceCents": 10000
          },
          {
            "name": "Nigiri Albacore",
            "priceCents": 8000
          }
        ]
      },
      {
        "name": "Tazones",
        "items": [
          {
            "name": "Spicy Karage Don",
            "priceCents": 27500
          },
          {
            "name": "Poke",
            "priceCents": 35500
          },
          {
            "name": "Teriyaki",
            "priceCents": 26500
          },
          {
            "name": "Sake",
            "priceCents": 34000
          }
        ]
      }
    ],
    "photos": [
      {
        "url": "https://img02.restaurantguru.com/cc87-The-Sushi-Tap-La-Cacho-Tijuana-food-1.jpg",
        "alt": "Platos de Sushi Tap La Cacho · Restaurant Guru"
      },
      {
        "url": "https://mx.habcdn.com/photos/business/medium/img-20200625-wa0045-667296.jpg",
        "alt": "Interior de Sushi Tap La Cacho · Constructive, Habitissimo"
      }
    ]
  },
  {
    "name": "Mondo",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": "Diario 12:00–20:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/mondo-2/",
    "dishes": [
      "Pastel Magnum"
    ],
    "photos": [
      {
        "url": "https://quecomer.com/wp-content/uploads/2026/11/mondo-madero-cacho-1-768x1024.webp",
        "alt": "Postres y bebidas de Mondo · vía Qué Comer"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/dd4d6500d603cd81e0b07d19ca86e75e/811141f8f192e16f7ae3ad5ab7d1de57.jpeg",
        "alt": "Bebidas de Mondo Coffee Bar · carta publicada"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/1e5b35d2a1f36a8ab0688106d8edf7a5/e00617ce8176680d1c4c1a6fb65963e2.png",
        "alt": "Postres de Mondo Coffee Bar · carta publicada"
      }
    ]
  },
  {
    "name": "Electric Coffee Roasters Cacho",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 2309",
    "hours": "Lun–vie 07:00–22:00; sáb 08:00–21:00; dom 10:00–19:00",
    "lat": 32.52175,
    "lng": -117.02599,
    "source": "https://cafestijuana.com/cafe/electric-coffee-roasters-la-cacho/",
    "dishes": [
      "Limonada de frutos rojos"
    ],
    "photos": [
      {
        "url": "https://amotijuana.com/wp-content/uploads/2019/06/ele.jpg",
        "alt": "Interior de Electric Coffee Roasters · Yo Amo Tijuana"
      },
      {
        "url": "https://cdn.prod.website-files.com/669abf662c877ad8274fe68a/694b1f2d8b95e5733f55f5e3_Electric%20Coffee%20Roasters.jpg",
        "alt": "Electric Coffee Roasters · Baja California Travel (sucursal no confirmada)"
      }
    ]
  },
  {
    "name": "Sophia Cucina Italiana",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": "Lun–mié/dom 13:00–21:00; vie–sáb 13:00–22:00; jue sin confirmar",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/Riochia-7-Cacho-Tijuana",
    "dishes": [
      "Tiramisú"
    ],
    "photos": [
      {
        "url": "https://invermovil10.mobi/sophia/assets/images/slideshows/01.jpg",
        "alt": "Decoración de Sophia · sitio del establecimiento"
      },
      {
        "url": "https://invermovil10.mobi/sophia/assets/images/slideshows/02.jpg",
        "alt": "Pasta de Sophia · carta oficial"
      }
    ]
  },
  {
    "name": "La Corriente Cevichería + Nais",
    "kind": "mariscos",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Colombia 9350, Plaza 14",
    "hours": "Lun/dom 12:00–21:00; mar–mié 12:00–22:00; jue–sáb 12:00–23:00",
    "lat": null,
    "lng": null,
    "source": "https://www.opentable.com/r/la-corriente-cevicheria-and-nais-cacho-tijuana?lang=es",
    "menuPriceNote": "Los precios disponibles proceden de la carta de pedido a domicilio y pueden diferir en el local.",
    "menuSections": [
      {
        "name": "Barra cruda",
        "items": [
          {
            "name": "Almeja chocolata"
          },
          {
            "name": "Aguachile de camarón El Picosito"
          },
          {
            "name": "Aguachile de camarón El Werito"
          },
          {
            "name": "Cóctel de camarón"
          },
          {
            "name": "Cóctel de pulpo"
          },
          {
            "name": "Tiradito de atún aleta azul"
          },
          {
            "name": "Callo de hacha"
          }
        ]
      },
      {
        "name": "Ceviches y tostadas",
        "items": [
          {
            "name": "Orden de ceviche de pescado",
            "priceCents": 35000
          },
          {
            "name": "Ceviche de camarón"
          },
          {
            "name": "Tostada La Corriente",
            "priceCents": 20500
          },
          {
            "name": "Tostada Red Snapper",
            "priceCents": 15500
          },
          {
            "name": "Tostada Ahí Tuna",
            "priceCents": 15500
          },
          {
            "name": "Tostada ahogada La Reyna"
          },
          {
            "name": "Tostada Pacífico"
          }
        ]
      },
      {
        "name": "Tacos",
        "items": [
          {
            "name": "Taco de pescado Ensenada",
            "priceCents": 15500
          },
          {
            "name": "Taco de camarón Ensenada",
            "priceCents": 15500
          },
          {
            "name": "Taco Chorriada de camarón",
            "priceCents": 19500
          },
          {
            "name": "Taco Kalifornia",
            "priceCents": 19500
          },
          {
            "name": "Tacos árabes de camarón (2)",
            "priceCents": 31500
          },
          {
            "name": "Taco Cachetada de pulpo",
            "priceCents": 20500
          }
        ]
      },
      {
        "name": "Caldo y huerto",
        "items": [
          {
            "name": "Chowder de almeja"
          },
          {
            "name": "Pozole de camarón"
          },
          {
            "name": "Ensalada La Corriente"
          },
          {
            "name": "Coliflor asada"
          },
          {
            "name": "Guacamole del patrón"
          }
        ]
      }
    ],
    "photos": [
      {
        "url": "https://www.grupolacorriente.com/assets/demo/media-elements/cacho-30.jpg",
        "alt": "Interior de La Corriente Nais Cacho · web oficial"
      },
      {
        "url": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0e/f6/87/8b/photo0jpg.jpg?h=500&s=1&w=900",
        "alt": "Comedor de La Corriente · Tripadvisor"
      }
    ]
  },
  {
    "name": "Baristas Bravos",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Calle Jalisco 2511, Plaza XIV, local 6",
    "hours": "Dom–vie 08:00–20:00; sáb con reserva",
    "lat": null,
    "lng": null,
    "source": "https://dascortez.com/pages/baristas-bravos",
    "dishes": [
      "Café de especialidad preparado al momento",
      "Degustación de temporada (con reserva; menú no publicado)"
    ],
    "menuUrl": "https://dascortez.com/pages/baristas-bravos",
    "photos": [
      {
        "url": "https://cdn.myportfolio.com/03795767-22cd-45c0-a2d1-2560f5ec7e50/4954fdf8-676b-444b-bcd4-eded123a8277_rw_1920.png?h=b90a72dd7d3a1a83bdd7aec532547df1",
        "alt": "Fachada de Baristas Bravos · Brandea Studio"
      },
      {
        "url": "https://cdn.myportfolio.com/03795767-22cd-45c0-a2d1-2560f5ec7e50/fa70e896-0474-4108-b750-601fcf400509_rw_1920.png?h=6a2b7641b6e73ee15d3a4de7aa157079",
        "alt": "Preparación de café de Baristas Bravos · Brandea Studio"
      }
    ]
  },
  {
    "name": "Ziba Mediterráneo",
    "kind": "restaurante",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Av. Colima 2292, Col. Madero (Cacho), 22040 Tijuana",
    "hours": "Lun–jue 13:15–22:00; vie 13:15–23:00; sáb 14:15–23:00; dom 14:15–22:00",
    "lat": null,
    "lng": null,
    "source": "https://www.zonacomercial.com.mx/tijuana/ziba-mediterraneo/",
    "dishes": [
      "Hummus"
    ],
    "photos": [
      {
        "url": "https://resizer.otstatic.com/v2/photos/xlarge/3/48702622.webp",
        "alt": "Fachada de Ziba Cacho · OpenTable"
      },
      {
        "url": "https://tb-static.uber.com/prod/image-proc/processed_images/52327a2e3837315a56b9b2f9e774470e/3ac2b39ad528f8c8c5dc77c59abb683d.jpeg",
        "alt": "Especialidades de Ziba Cacho · Uber Eats"
      }
    ]
  },
  {
    "name": "KEMURI RAMEN",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Av. Guanajuato 2730",
    "hours": "Lun cerrado; mar–dom 14:00–21:30",
    "lat": null,
    "lng": null,
    "source": "https://es.restaurantguru.com/KEMURI-RAMEN-Tijuana",
    "dishes": [
      "Ramen miso",
      "Gyozas",
      "Bao",
      "Edamames"
    ],
    "photos": [
      {
        "url": "https://images.squarespace-cdn.com/content/v1/66773366892db152575b3409/77804582-2a0a-41b1-86f2-002ab0a06bb1/Kemuri-1.jpg",
        "alt": "Fachada de Kemuri · Saen Studio"
      },
      {
        "url": "https://architizer-prod.imgix.net/media/mediadata/uploads/1761932602926Kemuri-13-Copy.jpg?auto=format%2Ccompress&cs=strip&q=60&w=1680",
        "alt": "Barra de Kemuri · Saen Studio"
      }
    ]
  },
  {
    "name": "Café Motatán",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Quinta Nelly, Av. Guaicaipuro",
    "hours": "Diario 08:00–20:00",
    "lat": 10.495801,
    "lng": -66.857896,
    "source": "https://hango.live/venue/cafe-motatan",
    "dishes": [
      "Espresso",
      "Latte",
      "Cold brew"
    ],
    "galleryUrl": "https://hango.live/venue/cafe-motatan",
    "menuUrl": "https://hango.live/venue/cafe-motatan",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/7bf8fe12-302e-472e-842b-576b8f117071/hero-97ee7933-w640.jpg",
        "alt": "Tés de Motatán · Café Motatán (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/7bf8fe12-302e-472e-842b-576b8f117071/hero-a34713bc-w640.jpg",
        "alt": "Tarjeta de fidelidad publicada por @cafemotatan · vía Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Café",
        "items": [
          {
            "name": "Ristretto"
          },
          {
            "name": "Espresso"
          },
          {
            "name": "Doppio espresso"
          },
          {
            "name": "Lungo"
          },
          {
            "name": "Americano"
          },
          {
            "name": "Latte"
          },
          {
            "name": "Latte vainilla"
          },
          {
            "name": "Capuccino"
          },
          {
            "name": "Mocaccino"
          },
          {
            "name": "Flat white"
          },
          {
            "name": "Macchiato"
          },
          {
            "name": "Latte macchiato"
          },
          {
            "name": "Caramel iced latte"
          },
          {
            "name": "Chocolate iced latte"
          },
          {
            "name": "Caramel frozen latte"
          },
          {
            "name": "Chocolate frozen"
          },
          {
            "name": "Cold brew"
          },
          {
            "name": "Café catuche"
          },
          {
            "name": "Leche de almendra o merey"
          }
        ]
      },
      {
        "name": "Té",
        "items": [
          {
            "name": "Matcha latte"
          },
          {
            "name": "Iced matcha latte"
          },
          {
            "name": "Matcha palmer"
          },
          {
            "name": "African melon"
          },
          {
            "name": "Granny apple"
          },
          {
            "name": "Piña colada"
          },
          {
            "name": "Chai"
          },
          {
            "name": "Chai latte"
          },
          {
            "name": "Dirty chai"
          }
        ]
      }
    ]
  },
  {
    "name": "Carbone Coffee Shop",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Páez",
    "hours": "Diario 08:30–20:00",
    "lat": 10.494675,
    "lng": -66.854454,
    "source": "https://enchacao.com/carbone-espresso/",
    "dishes": [
      "Espresso",
      "Cappuccino",
      "Cold brew"
    ],
    "galleryUrl": "https://hango.live/venue/carbone",
    "menuUrl": "https://hango.live/venue/carbone",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/970a4f42-5d24-4893-8267-1d47185bd314/hero-9e791945-w640.jpg",
        "alt": "Interior del café · Carbone (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/970a4f42-5d24-4893-8267-1d47185bd314/hero-2406d7d8-w640.jpg",
        "alt": "Estantes y tazas del local · Carbone (Hango)"
      }
    ],
    "menuSections": [
      {
        "name": "Bebidas calientes",
        "items": [
          {
            "name": "Espresso",
            "priceCents": 250
          },
          {
            "name": "Americano",
            "priceCents": 250
          },
          {
            "name": "Café colado",
            "priceCents": 250
          },
          {
            "name": "Café colado free refill",
            "priceCents": 400
          },
          {
            "name": "Cappuccino",
            "priceCents": 350
          },
          {
            "name": "Cappuccino grande",
            "priceCents": 450
          },
          {
            "name": "Macchiato",
            "priceCents": 270
          },
          {
            "name": "Mokaccino",
            "priceCents": 400
          },
          {
            "name": "Bombón",
            "priceCents": 350
          },
          {
            "name": "Té e infusiones",
            "priceCents": 350
          },
          {
            "name": "Chocolate caliente especiado",
            "priceCents": 400
          },
          {
            "name": "Café filtrado",
            "priceCents": 500
          },
          {
            "name": "Matcha",
            "priceCents": 450
          },
          {
            "name": "Matcha latte",
            "priceCents": 500
          }
        ]
      },
      {
        "name": "Bebidas frías",
        "items": [
          {
            "name": "Carbone Frozen",
            "priceCents": 500
          },
          {
            "name": "Coldbrew",
            "priceCents": 400
          },
          {
            "name": "Coldbrew con limón o parchita",
            "priceCents": 500
          },
          {
            "name": "Carbone Tonic",
            "priceCents": 500
          },
          {
            "name": "Iced coffee",
            "priceCents": 450
          },
          {
            "name": "Infusiones frías",
            "priceCents": 400
          },
          {
            "name": "Limonada",
            "priceCents": 350
          },
          {
            "name": "Parchitada",
            "priceCents": 350
          },
          {
            "name": "Agua Fontana",
            "priceCents": 350
          },
          {
            "name": "Refrescos",
            "priceCents": 200
          }
        ]
      },
      {
        "name": "Dulces",
        "items": [
          {
            "name": "Tiramisú",
            "priceCents": 850
          },
          {
            "name": "Tiramisú de pistacho",
            "priceCents": 950
          }
        ]
      }
    ]
  },
  {
    "name": "Chelitē",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Elice, San Marino",
    "hours": "Lun cerrado; mar–sáb 11:00–20:00; dom cerrado",
    "lat": 10.498353,
    "lng": -66.856555,
    "source": "https://hango.live/venue/chelite-cafe",
    "dishes": [
      "Pizza sin gluten",
      "Pastelería sin gluten"
    ],
    "galleryUrl": "https://hango.live/venue/chelite-cafe",
    "menuUrl": "https://hango.live/venue/chelite-cafe",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/74b1f297-56ce-474f-a9d3-2b5b49643816/hero-77c4a05f-w640.jpg",
        "alt": "Café y bebidas · Chelitē (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/74b1f297-56ce-474f-a9d3-2b5b49643816/hero-a574a28a-w640.jpg",
        "alt": "Empanadas · Chelitē (Hango)"
      }
    ],
    "menuSections": [
      {
        "name": "Brunch",
        "items": [
          {
            "name": "Trío de arepas"
          },
          {
            "name": "Tostada capressa"
          }
        ]
      },
      {
        "name": "Combos",
        "items": [
          {
            "name": "Combo individual"
          },
          {
            "name": "Combo mixto"
          },
          {
            "name": "Combo familiar"
          }
        ]
      },
      {
        "name": "Pastas, hamburguesas y pizzas",
        "items": [
          {
            "name": "Pasta bologna"
          },
          {
            "name": "Pasta amatricciana"
          },
          {
            "name": "Hamburguesa tradicional"
          },
          {
            "name": "Hamburguesa crispy chicken"
          },
          {
            "name": "Pizza margarita de zanahoria"
          }
        ]
      }
    ]
  },
  {
    "name": "Labranza Coffee Roasters",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Av. Mohedano con Urdaneta",
    "hours": "Lun–mié 08:00–18:00; jue–sáb 09:00–19:00; dom cerrado",
    "lat": 10.496269,
    "lng": -66.853734,
    "source": "https://hango.live/venue/labranza",
    "galleryUrl": "https://hango.live/venue/labranza",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/88682fc6-5c08-42ea-9af2-a0b09b9f2291/g1-e4a32ddc.jpg",
        "alt": "Métodos de preparación · Labranza (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/88682fc6-5c08-42ea-9af2-a0b09b9f2291/hero-0181cb1f-w640.jpg",
        "alt": "Interior de la cafetería · Labranza (Hango)"
      }
    ],
    "menuSections": [
      {
        "name": "Café",
        "items": [
          {
            "name": "Flat white",
            "priceCents": 300
          },
          {
            "name": "Espresso",
            "priceCents": 200
          },
          {
            "name": "Ristretto",
            "priceCents": 200
          },
          {
            "name": "Macchiato",
            "priceCents": 200
          },
          {
            "name": "Lungo",
            "priceCents": 200
          },
          {
            "name": "Doppio",
            "priceCents": 200
          },
          {
            "name": "Americano",
            "priceCents": 200
          },
          {
            "name": "Guayoyo",
            "priceCents": 200
          },
          {
            "name": "Cubano",
            "priceCents": 250
          },
          {
            "name": "Irlandés",
            "priceCents": 250
          },
          {
            "name": "Capuccino",
            "priceCents": 250
          },
          {
            "name": "Latte",
            "priceCents": 250
          },
          {
            "name": "Mocaccino",
            "priceCents": 300
          },
          {
            "name": "Chocolate",
            "priceCents": 350
          },
          {
            "name": "Bombón",
            "priceCents": 350
          },
          {
            "name": "Latte vainilla",
            "priceCents": 350
          }
        ]
      },
      {
        "name": "Métodos",
        "items": [
          {
            "name": "Cold brew",
            "priceCents": 500
          },
          {
            "name": "V-60",
            "priceCents": 500
          },
          {
            "name": "V-60 Kalita",
            "priceCents": 500
          },
          {
            "name": "Chemex",
            "priceCents": 500
          },
          {
            "name": "Aeropress",
            "priceCents": 500
          },
          {
            "name": "Origami",
            "priceCents": 500
          },
          {
            "name": "Prensa francesa",
            "priceCents": 500
          },
          {
            "name": "Sifón",
            "priceCents": 800
          },
          {
            "name": "Moka",
            "priceCents": 400
          }
        ]
      }
    ]
  },
  {
    "name": "Lunetto",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Cecilio Acosta",
    "hours": "Lun cerrado; mar–dom 09:00–20:00",
    "lat": 10.496048,
    "lng": -66.854187,
    "source": "https://hango.live/venue/lunetto",
    "dishes": [
      "Medialunas"
    ],
    "galleryUrl": "https://hango.live/venue/lunetto",
    "menuUrl": "https://hango.live/venue/lunetto",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/955aae13-4158-4f92-97fe-89da2d43b58a/hero-ebb6c05a-w640.jpg",
        "alt": "Fachada · Lunetto (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/955aae13-4158-4f92-97fe-89da2d43b58a/hero-5b207e8a-w640.jpg",
        "alt": "Vitrina y salón · Lunetto (Hango)"
      }
    ],
    "menuSections": [
      {
        "name": "Dulces 7 cm",
        "items": [
          {
            "name": "Clásica",
            "priceCents": 364
          },
          {
            "name": "Café",
            "priceCents": 431
          },
          {
            "name": "Nutella",
            "priceCents": 431
          },
          {
            "name": "Pastelera",
            "priceCents": 431
          },
          {
            "name": "Dulce de leche",
            "priceCents": 431
          },
          {
            "name": "Mermelada de fresa",
            "priceCents": 431
          },
          {
            "name": "Mermelada de parchita",
            "priceCents": 431
          },
          {
            "name": "Pistacho",
            "priceCents": 431
          },
          {
            "name": "Chocolate Dubai",
            "priceCents": 543
          }
        ]
      },
      {
        "name": "Salados 7 cm",
        "items": [
          {
            "name": "Jamón y queso",
            "priceCents": 431
          },
          {
            "name": "Salmón ahumado",
            "priceCents": 448
          },
          {
            "name": "Caprese",
            "priceCents": 431
          },
          {
            "name": "TLT",
            "priceCents": 431
          },
          {
            "name": "Mortadela de pistacho",
            "priceCents": 431
          }
        ]
      },
      {
        "name": "Medialunas 10 cm",
        "items": [
          {
            "name": "Lunetto Clásica",
            "priceCents": 504
          },
          {
            "name": "Jamón y queso",
            "priceCents": 588
          },
          {
            "name": "TLT",
            "priceCents": 588
          },
          {
            "name": "Salmón ahumado",
            "priceCents": 588
          },
          {
            "name": "Mortadela de pistacho",
            "priceCents": 588
          },
          {
            "name": "Caprese",
            "priceCents": 588
          }
        ]
      },
      {
        "name": "Café",
        "items": [
          {
            "name": "Expreso",
            "priceCents": 224
          },
          {
            "name": "Americano",
            "priceCents": 224
          },
          {
            "name": "Capuchino",
            "priceCents": 392
          },
          {
            "name": "Mocaccino",
            "priceCents": 392
          },
          {
            "name": "Latte",
            "priceCents": 392
          }
        ]
      },
      {
        "name": "Alfajores",
        "items": [
          {
            "name": "Alfajores (4 unidades)",
            "priceCents": 560
          }
        ]
      }
    ]
  },
  {
    "name": "La Casa Bistró",
    "kind": "brunch",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "3ra Av., Los Palos Grandes",
    "hours": "Diario 08:00–18:00",
    "lat": 10.502381,
    "lng": -66.843578,
    "source": "https://hango.live/venue/la-casa-bistro",
    "galleryUrl": "https://hango.live/venue/la-casa-bistro",
    "menuSections": [
      {
        "name": "Desayunos",
        "items": [
          {
            "name": "Huevos benedictinos",
            "priceCents": 1140
          },
          {
            "name": "Huevos horneados al sartén",
            "priceCents": 780
          },
          {
            "name": "Huevos fritos",
            "priceCents": 660
          },
          {
            "name": "Omelette de jamón y queso",
            "priceCents": 780
          },
          {
            "name": "Omelette de vegetales",
            "priceCents": 780
          },
          {
            "name": "Sánduche de desayuno",
            "priceCents": 840
          },
          {
            "name": "Tostada Casa Bistro",
            "priceCents": 780
          }
        ]
      },
      {
        "name": "Empanadas",
        "items": [
          {
            "name": "Queso",
            "priceCents": 300
          },
          {
            "name": "Dominó",
            "priceCents": 300
          },
          {
            "name": "Cazón",
            "priceCents": 450
          },
          {
            "name": "Plátano con queso",
            "priceCents": 300
          },
          {
            "name": "Chicharrón",
            "priceCents": 400
          },
          {
            "name": "Carne desmechada",
            "priceCents": 400
          },
          {
            "name": "Camarón",
            "priceCents": 500
          },
          {
            "name": "Carne molida",
            "priceCents": 350
          },
          {
            "name": "Pollo",
            "priceCents": 350
          }
        ]
      },
      {
        "name": "De maíz",
        "items": [
          {
            "name": "Arepa de maíz pilado al horno",
            "priceCents": 400
          },
          {
            "name": "Mandocas",
            "priceCents": 600
          },
          {
            "name": "Cachapa",
            "priceCents": 540
          },
          {
            "name": "Cachapa con queso",
            "priceCents": 900
          }
        ]
      },
      {
        "name": "Principales",
        "items": [
          {
            "name": "Arroz con pollo",
            "priceCents": 2200
          },
          {
            "name": "Asado negro",
            "priceCents": 1900
          },
          {
            "name": "Lengua de res en salsa caraqueña",
            "priceCents": 2200
          },
          {
            "name": "Pollo rostizado",
            "priceCents": 2000
          },
          {
            "name": "Hamburguesa de la casa",
            "priceCents": 1450
          }
        ]
      }
    ],
    "menuUrl": "https://www.casabistrocaracas.com/menu",
    "photos": [
      {
        "url": "https://revistapanorama.com/storage/2024/04/D2_8-Casa-Bristo-04-768x576.jpg",
        "alt": "Terraza de La Casa Bistró · Revista Panorama"
      },
      {
        "url": "https://media.elestimulo.com/uploads/2025/02/La-Casa-bistro_foto-Samuel-Kaufman_2-576x1024.webp",
        "alt": "Salón de La Casa Bistró · Samuel Kaufman, Bienmesabe"
      },
      {
        "url": "https://media.elestimulo.com/uploads/2015/11/La_casa_bistro_portada-1100x572.jpg",
        "alt": "Desayuno de La Casa Bistró · Bienmesabe"
      }
    ]
  },
  {
    "name": "Aida",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Ed. Miami, 2da Av., Los Palos Grandes",
    "hours": "Lun–sáb 07:00–20:00; dom sin confirmar",
    "lat": 10.499527,
    "lng": -66.844526,
    "source": "https://hango.live/venue/aida",
    "galleryUrl": "https://hango.live/venue/aida",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/d1a261d9-47c4-4c30-9f1d-49910d939101/hero-ae4e3220-w640.jpg",
        "alt": "Terraza del establecimiento · Aida (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/d1a261d9-47c4-4c30-9f1d-49910d939101/hero-ca8deeb8-w640.jpg",
        "alt": "Vitrina de bollería de Aida · vía Hango"
      }
    ],
    "dishes": [
      "Caracolas",
      "Cachitos de jamón y queso",
      "Bastones de almendra"
    ]
  },
  {
    "name": "Café Arábica",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Multicentro Empresarial, Los Palos Grandes",
    "hours": "Lun–vie 07:00–18:00; sáb–dom 07:00–17:00",
    "lat": 10.498008,
    "lng": -66.845522,
    "source": "https://hango.live/venue/cafe-arabica-lpg",
    "galleryUrl": "https://hango.live/venue/cafe-arabica-lpg",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/7d64a925-ccf1-41b3-8c02-46a81c8c9d37/g1-e374cc25-r.jpg",
        "alt": "Desayuno en el café · Café Arábica (Hango)"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/7d64a925-ccf1-41b3-8c02-46a81c8c9d37/g2-6b647e06-r.jpg",
        "alt": "Tostador del café de Café Arábica · vía Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Bebidas calientes",
        "items": [
          {
            "name": "Espresso / Ristretto pequeño",
            "priceCents": 250
          },
          {
            "name": "Espresso grande",
            "priceCents": 300
          },
          {
            "name": "Macchiato pequeño",
            "priceCents": 350
          },
          {
            "name": "Macchiato grande",
            "priceCents": 400
          },
          {
            "name": "Latte pequeño",
            "priceCents": 350
          },
          {
            "name": "Latte grande",
            "priceCents": 400
          },
          {
            "name": "Cappuccino pequeño",
            "priceCents": 350
          },
          {
            "name": "Cappuccino grande",
            "priceCents": 400
          },
          {
            "name": "Guayoyo pequeño",
            "priceCents": 250
          },
          {
            "name": "Guayoyo grande",
            "priceCents": 350
          },
          {
            "name": "Bowl de café con leche",
            "priceCents": 500
          },
          {
            "name": "Frappuccino de caramelo",
            "priceCents": 550
          },
          {
            "name": "Chocolate caliente",
            "priceCents": 550
          }
        ]
      },
      {
        "name": "Bebidas frías",
        "items": [
          {
            "name": "Naranja fresca",
            "priceCents": 400
          },
          {
            "name": "Limonada",
            "priceCents": 350
          },
          {
            "name": "Piña / Lechosa / Parchita",
            "priceCents": 350
          },
          {
            "name": "Papelón con limón",
            "priceCents": 350
          },
          {
            "name": "Green juice",
            "priceCents": 500
          },
          {
            "name": "Smoothie Detox",
            "priceCents": 500
          },
          {
            "name": "Smoothie OM",
            "priceCents": 600
          }
        ]
      },
      {
        "name": "Desayunos",
        "items": [
          {
            "name": "Ensalada de frutas",
            "priceCents": 800
          },
          {
            "name": "Ensalada de frutas con yogurt, granola y miel",
            "priceCents": 950
          },
          {
            "name": "Tostadas de aguacate",
            "priceCents": 900
          },
          {
            "name": "Cachapa con queso de mano",
            "priceCents": 1000
          },
          {
            "name": "Desayuno criollo",
            "priceCents": 1300
          },
          {
            "name": "Desayuno americano",
            "priceCents": 1200
          },
          {
            "name": "Huevos al gusto",
            "priceCents": 1100
          },
          {
            "name": "Omelette",
            "priceCents": 1000
          }
        ]
      },
      {
        "name": "Panadería",
        "items": [
          {
            "name": "Croissant simple",
            "priceCents": 400
          },
          {
            "name": "Croissant de jamón, queso y tomate",
            "priceCents": 700
          },
          {
            "name": "Croissant con huevos",
            "priceCents": 700
          },
          {
            "name": "Caracola",
            "priceCents": 500
          },
          {
            "name": "Pan de banana / Torta de zanahoria",
            "priceCents": 400
          }
        ]
      }
    ]
  },
  {
    "name": "Quadro Café",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "4ta Av., Los Palos Grandes",
    "hours": "Lun–sáb 08:00–19:00; dom 11:00–19:00",
    "lat": 10.500588,
    "lng": -66.842908,
    "source": "https://hango.live/venue/quadro-cafe",
    "galleryUrl": "https://hango.live/venue/quadro-cafe",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/e34aad86-7661-423d-bcc5-0cb03a89e9e6/hero-21e34eac-w640.jpg",
        "alt": "Tostador de Quadro Café · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/e34aad86-7661-423d-bcc5-0cb03a89e9e6/hero-1d605405-w640.jpg",
        "alt": "Taza de Quadro Café · @quadro.cafe vía Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Café",
        "items": [
          {
            "name": "Espresso",
            "priceCents": 300
          },
          {
            "name": "Americano",
            "priceCents": 300
          },
          {
            "name": "Macchiato",
            "priceCents": 300
          },
          {
            "name": "Cortado",
            "priceCents": 350
          },
          {
            "name": "Latte",
            "priceCents": 350
          },
          {
            "name": "Cappuccino",
            "priceCents": 350
          },
          {
            "name": "Flat white",
            "priceCents": 450
          }
        ]
      },
      {
        "name": "Bebidas frías",
        "items": [
          {
            "name": "Frappuccino clásico",
            "priceCents": 500
          },
          {
            "name": "Frappuccino Oreo",
            "priceCents": 500
          },
          {
            "name": "Frappuccino caramelo",
            "priceCents": 500
          },
          {
            "name": "Frappuccino Nutella",
            "priceCents": 500
          },
          {
            "name": "Cold brew",
            "priceCents": 500
          },
          {
            "name": "Iced latte",
            "priceCents": 450
          },
          {
            "name": "Matcha latte",
            "priceCents": 400
          }
        ]
      },
      {
        "name": "Panadería",
        "items": [
          {
            "name": "Croissant clásico",
            "priceCents": 400
          },
          {
            "name": "Croissant tradicional",
            "priceCents": 700
          },
          {
            "name": "Croissant mediterráneo",
            "priceCents": 900
          },
          {
            "name": "Campestre Cherry",
            "priceCents": 700
          },
          {
            "name": "Pica Croiss",
            "priceCents": 700
          },
          {
            "name": "Cachito de jamón",
            "priceCents": 400
          },
          {
            "name": "Media luna simple",
            "priceCents": 250
          },
          {
            "name": "Media luna dulce",
            "priceCents": 400
          },
          {
            "name": "Empanada horneada",
            "priceCents": 350
          }
        ]
      },
      {
        "name": "Postres",
        "items": [
          {
            "name": "Brownie",
            "priceCents": 400
          },
          {
            "name": "Brownie con helado",
            "priceCents": 500
          },
          {
            "name": "Marquesa",
            "priceCents": 550
          },
          {
            "name": "Tiramisú",
            "priceCents": 550
          },
          {
            "name": "Cheesecake",
            "priceCents": 550
          },
          {
            "name": "Torta de zanahoria",
            "priceCents": 750
          },
          {
            "name": "Torta ChocoPistacho",
            "priceCents": 750
          },
          {
            "name": "Torta de manzana",
            "priceCents": 750
          },
          {
            "name": "Red velvet",
            "priceCents": 750
          }
        ]
      }
    ]
  },
  {
    "name": "Zaituna Café",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "4ta Av. con 1ra transversal, Los Palos Grandes",
    "hours": "Lun 09:00–22:00; mar–dom 08:30–22:00",
    "lat": 10.498764,
    "lng": -66.842861,
    "source": "https://hango.live/venue/zaituna-cafe-los-palos-grandes",
    "galleryUrl": "https://hango.live/venue/zaituna-cafe-los-palos-grandes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/0adc1060-a8d4-4ca4-bb57-2855c1144978/hero-1f58db4a-w640.jpg",
        "alt": "Croissants de Zaituna · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/0adc1060-a8d4-4ca4-bb57-2855c1144978/hero-e2341ac9-w640.jpg",
        "alt": "Malteada Oreo · @zaitunacafe vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/0adc1060-a8d4-4ca4-bb57-2855c1144978/hero-7429338c-v2o1500.jpg",
        "alt": "Cheesecake de fresa · @zaitunacafe vía Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Bollería",
        "items": [
          {
            "name": "Croissant caprese",
            "priceCents": 699
          },
          {
            "name": "Croissant de fresa",
            "priceCents": 396
          },
          {
            "name": "Croissant de pavo",
            "priceCents": 750
          },
          {
            "name": "Croissant de pavo ahumado",
            "priceCents": 750
          },
          {
            "name": "Croissant dulce sweet",
            "priceCents": 599
          },
          {
            "name": "Croissant simple",
            "priceCents": 299
          },
          {
            "name": "Croissant tipo sándwich",
            "priceCents": 999
          },
          {
            "name": "Cachito de jamón de pavo",
            "priceCents": 396
          },
          {
            "name": "Cachito de jamón y queso",
            "priceCents": 396
          },
          {
            "name": "Cachito de tapara",
            "priceCents": 396
          },
          {
            "name": "Croissant de almendras",
            "priceCents": 396
          },
          {
            "name": "Croissant de chocolate",
            "priceCents": 446
          },
          {
            "name": "Croissant de pistacho",
            "priceCents": 545
          },
          {
            "name": "Pastel de manzana",
            "priceCents": 396
          },
          {
            "name": "Pastelito de carne",
            "priceCents": 396
          },
          {
            "name": "Pastelito de pollo",
            "priceCents": 396
          }
        ]
      }
    ]
  },
  {
    "name": "Antonino's Pizza Napoletana",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Altamira Village, Av. Luis Roche",
    "hours": "Diario 12:30–23:00",
    "lat": 10.502378,
    "lng": -66.848584,
    "source": "https://hango.live/venue/antoninos-pizza-napoletana",
    "galleryUrl": "https://hango.live/venue/antoninos-pizza-napoletana",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/b8dbdeb4-2b24-44e8-b480-cbe1964d9913/g1-b6559d2a.jpg",
        "alt": "Entradas de Antonino's · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b8dbdeb4-2b24-44e8-b480-cbe1964d9913/hero-b94a26b9-w640.jpg",
        "alt": "Interior de Antonino's · Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Entradas",
        "items": [
          {
            "name": "Insalata di rucola",
            "priceCents": 1300
          },
          {
            "name": "Insalata caprese",
            "priceCents": 1100
          },
          {
            "name": "Parmigiana di melanzane",
            "priceCents": 1400
          },
          {
            "name": "Arancino di riso",
            "priceCents": 600
          },
          {
            "name": "Montanarine",
            "priceCents": 1600
          },
          {
            "name": "Crocchè di patate",
            "priceCents": 600
          },
          {
            "name": "Frittatina napoletana",
            "priceCents": 600
          }
        ]
      },
      {
        "name": "Pizza y postres",
        "items": [
          {
            "name": "Margherita"
          },
          {
            "name": "Napoli"
          },
          {
            "name": "Calzone de Nutella"
          },
          {
            "name": "Gelato artesanal"
          }
        ]
      }
    ]
  },
  {
    "name": "Aprile",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "4ta Av., Altamira",
    "hours": "Lun–sáb 12:00–23:00; dom 12:00–21:30",
    "lat": 10.502227,
    "lng": -66.851046,
    "source": "https://hango.live/venue/aprile",
    "galleryUrl": "https://hango.live/venue/aprile",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/11003c5e-3c0a-49a4-876d-011827843410/hero-c817c71a-w640.jpg",
        "alt": "Salón y barra de Aprile · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/11003c5e-3c0a-49a4-876d-011827843410/hero-91e556de-v2o0.jpg",
        "alt": "Plato del restaurante de Aprile · vía Hango"
      }
    ],
    "dishes": [
      "Carpaccio de pulpo",
      "Ravioli de hongos con mantequilla de trufa",
      "Risotto negro con calamares"
    ]
  },
  {
    "name": "Burger Shack Altamira",
    "kind": "hamburguesas",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "3ra transversal 0904",
    "hours": "Diario 24 horas",
    "lat": 10.500446,
    "lng": -66.848509,
    "source": "https://hango.live/venue/burger-shack-altamira",
    "galleryUrl": "https://hango.live/venue/burger-shack-altamira",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1e8fb216-967f-4f40-9451-bb023aa350ee/hero-b72f9410-w640.jpg",
        "alt": "Hamburguesas y papas de Burger Shack · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1e8fb216-967f-4f40-9451-bb023aa350ee/hero-ad3fb19c-w640.jpg",
        "alt": "Hamburguesa y aros de cebolla de Burger Shack Altamira · vía Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Combos",
        "items": [
          {
            "name": "Combo Chicken Sandwich",
            "priceCents": 1119
          },
          {
            "name": "Combo Chicken Slo New",
            "priceCents": 1119
          },
          {
            "name": "Combo Doble Smash",
            "priceCents": 1175
          },
          {
            "name": "Combo Holy Cheese & Bacon",
            "priceCents": 1344
          }
        ]
      },
      {
        "name": "Acompañamientos",
        "items": [
          {
            "name": "Papas fritas"
          },
          {
            "name": "Aros de cebolla"
          },
          {
            "name": "Tenders"
          },
          {
            "name": "Malteadas"
          }
        ]
      }
    ]
  },
  {
    "name": "Cachapas del Este",
    "kind": "venezolana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Ed. Dumas, Plaza Altamira Sur",
    "hours": "Diario 09:00–19:00",
    "lat": 10.494706,
    "lng": -66.849436,
    "source": "https://cachapasdelesteccs.winktienda.com/contacto",
    "galleryUrl": "https://hango.live/venue/cachapas-del-este-altamira",
    "menuSections": [
      {
        "name": "Cachapas",
        "items": [
          {
            "name": "Cachapa de jamón (50 g)",
            "priceCents": 599
          },
          {
            "name": "Doble queso fino",
            "priceCents": 699
          },
          {
            "name": "Tocineta (80 g)",
            "priceCents": 799
          },
          {
            "name": "Mechada (80 g)",
            "priceCents": 799
          },
          {
            "name": "Pernil (100 g)",
            "priceCents": 799
          },
          {
            "name": "Pollo (170 g)",
            "priceCents": 899
          },
          {
            "name": "Queso grueso",
            "priceCents": 599
          },
          {
            "name": "Doble queso grueso",
            "priceCents": 899
          },
          {
            "name": "Cachapa sola",
            "priceCents": 149
          }
        ]
      },
      {
        "name": "Entradas",
        "items": [
          {
            "name": "Tequeños de maíz (6 unidades)",
            "priceCents": 399
          },
          {
            "name": "Mini cachapas con natilla (4 unidades)",
            "priceCents": 199
          }
        ]
      }
    ],
    "menuPriceNote": "Precios de pedido en línea; pueden diferir en el local.",
    "menuUrl": "https://cachapasdeleste.winktienda.com/productos",
    "photos": [
      {
        "url": "https://degusta-pic-sq.b-cdn.net/pix_5_102839_52951_65fa5a2e583df.jpg",
        "alt": "Cachapa de jamón y queso con tequeños · Degusta, sede Altamira"
      },
      {
        "url": "https://cdn.guiadegusta.com/userPix.medium.web/pix_5_102839_51598_6a3060337db70.jpg",
        "alt": "Cachapa con queso en Altamira · Degusta"
      },
      {
        "url": "https://cdn.guiadegusta.com/userPix.medium.web/pix_5_102839_88215_69d003e3e63dd.jpg",
        "alt": "Combo parejas en Altamira · Degusta"
      }
    ]
  },
  {
    "name": "Kiraku",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Av. 4, Altamira",
    "hours": "Diario 12:00–00:00",
    "lat": 10.501329,
    "lng": -66.851012,
    "source": "https://hango.live/venue/kiraku",
    "galleryUrl": "https://hango.live/venue/kiraku",
    "menuSections": [
      {
        "name": "Entradas",
        "items": [
          {
            "name": "Edamame asado con ajo",
            "priceCents": 800
          },
          {
            "name": "Ensalada Neptuno",
            "priceCents": 1200
          },
          {
            "name": "Tartar de atún rojo",
            "priceCents": 1400
          },
          {
            "name": "Gyozas de cerdo ibérico",
            "priceCents": 1000
          },
          {
            "name": "Pulpo a la robata",
            "priceCents": 2400
          }
        ]
      },
      {
        "name": "Robata",
        "items": [
          {
            "name": "Presa ibérica",
            "priceCents": 1800
          },
          {
            "name": "Lomito con salsa teriyaki",
            "priceCents": 2000
          },
          {
            "name": "Salmón teriyaki",
            "priceCents": 2000
          }
        ]
      },
      {
        "name": "Makis",
        "items": [
          {
            "name": "Spicy tuna",
            "priceCents": 1300
          },
          {
            "name": "Kiraku especial",
            "priceCents": 1500
          },
          {
            "name": "Fuji",
            "priceCents": 1800
          }
        ]
      },
      {
        "name": "Fideos",
        "items": [
          {
            "name": "Yakisoba con cerdo ibérico",
            "priceCents": 1600
          },
          {
            "name": "Yakisoba de lomito",
            "priceCents": 1500
          },
          {
            "name": "Udon a la carbonara",
            "priceCents": 1200
          }
        ]
      },
      {
        "name": "Postres",
        "items": [
          {
            "name": "Tarta clásica",
            "priceCents": 1200
          },
          {
            "name": "Flan de coco",
            "priceCents": 1000
          }
        ]
      }
    ],
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/4ebc1dc2-5c2f-4044-ab49-e6f4dbd6529d/hero-fd636dfd-1280.jpg",
        "alt": "Salón de Kiraku · @kirakucaracas vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/4ebc1dc2-5c2f-4044-ab49-e6f4dbd6529d/g1-d291f295-r.jpg",
        "alt": "Comedor · @kirakucaracas vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/4ebc1dc2-5c2f-4044-ab49-e6f4dbd6529d/g1-a10450c4-r.jpg",
        "alt": "Decoración del salón · @kirakucaracas vía Hango"
      }
    ]
  },
  {
    "name": "Quiero1Café Los Palos Grandes",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "3ra Av., Los Palos Grandes",
    "hours": "Lun–mar 08:00–19:00; mié–sáb 08:00–21:00; dom 08:00–19:00",
    "lat": 10.498955,
    "lng": -66.843496,
    "source": "https://hango.live/venue/quiero-1-cafe-los-palos-grandes",
    "galleryUrl": "https://hango.live/venue/quiero-1-cafe-los-palos-grandes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/4500f375-9e6e-4138-93d5-42e791d1d0b4/hero-e8bbe273-w640.jpg",
        "alt": "Café Greca Blend de Quiero1Café · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/4500f375-9e6e-4138-93d5-42e791d1d0b4/hero-e329de20-w640.jpg",
        "alt": "Café filtrado de Quiero1Café Los Palos Grandes · vía Hango"
      }
    ],
    "dishes": [
      "Mocaccino de origen",
      "Café Greca Blend"
    ]
  },
  {
    "name": "Foam Café",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Monseñor Juan Grilc Rezman, Edif. Los Cárpatos",
    "hours": "Lun–sáb 09:00–20:30; dom 10:30–18:30",
    "lat": 10.494921,
    "lng": -66.857712,
    "source": "https://hango.live/venue/foam-cafe",
    "dishes": [
      "Espresso",
      "Flat white",
      "Cappuccino"
    ],
    "galleryUrl": "https://hango.live/venue/foam-cafe",
    "menuUrl": "https://hango.live/venue/foam-cafe",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/86ec64da-f643-4653-bee7-a5bbc8d3f6f6/hero-8574f0f5-w640.jpg",
        "alt": "Fachada de Foam Café · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/86ec64da-f643-4653-bee7-a5bbc8d3f6f6/hero-8a8d05bd-w640.jpg",
        "alt": "Fachada nocturna de Foam Café · vía Hango"
      }
    ],
    "menuSections": [
      {
        "name": "Café y bebidas",
        "items": [
          {
            "name": "Espresso"
          },
          {
            "name": "Macchiato"
          },
          {
            "name": "Flat white",
            "priceCents": 350
          },
          {
            "name": "Cappuccino",
            "priceCents": 350
          },
          {
            "name": "Moccacino",
            "priceCents": 400
          },
          {
            "name": "Filtrado (2 tazas)"
          },
          {
            "name": "Latte"
          },
          {
            "name": "Latte vainilla"
          },
          {
            "name": "Iced vanilla latte",
            "priceCents": 450
          },
          {
            "name": "Iced caramel latte",
            "priceCents": 450
          },
          {
            "name": "Matcha latte",
            "priceCents": 500
          },
          {
            "name": "Iced matcha latte",
            "priceCents": 650
          },
          {
            "name": "Strawberry matcha latte",
            "priceCents": 700
          }
        ]
      }
    ]
  },
  {
    "name": "Mingus Café Bar",
    "kind": "bar",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "C. José Félix Ribas, entre Av. Mohedano y C. Cecilio Acosta",
    "hours": "Dom–mié 08:00–21:00; jue–sáb 08:00–00:00",
    "lat": 10.495652,
    "lng": -66.853767,
    "source": "https://hango.live/venue/mingus-cafe-bar",
    "dishes": [
      "Espresso",
      "Matcha latte",
      "Tostada de aguacate y salmón",
      "Té",
      "Bollería",
      "Postres"
    ],
    "galleryUrl": "https://hango.live/venue/mingus-cafe-bar",
    "menuUrl": "https://hango.live/venue/mingus-cafe-bar",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/de5ef300-7340-40ff-85e2-78b7f6a84a56/hero-c60c9103-w640.jpg",
        "alt": "Equipo de vinilos de Mingus · @__mingus · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/de5ef300-7340-40ff-85e2-78b7f6a84a56/hero-f8b59bf1-w640.jpg",
        "alt": "Tocadiscos de Mingus Café Bar · vía Hango"
      }
    ]
  },
  {
    "name": "MANVÄ Natural Market",
    "kind": "brunch",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Miranda, Edif. Elvira, PB, local 5",
    "hours": "Lun–mié 09:00–18:00; jue–sáb 09:00–19:00; dom 11:00–18:00",
    "lat": 10.495991,
    "lng": -66.852627,
    "source": "https://hango.live/venue/manva-natural-market",
    "dishes": [
      "Pastelito de asado negro",
      "Buñuelos de yuca",
      "Hamburguesa artesanal",
      "Café de especialidad",
      "Torta de jojoto"
    ],
    "galleryUrl": "https://hango.live/venue/manva-natural-market",
    "menuUrl": "https://hango.live/venue/manva-natural-market",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/c43a899e-0deb-4296-aa18-61552da6882a/hero-87d4bc85-w640.jpg",
        "alt": "Café de MANVÄ · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/c43a899e-0deb-4296-aa18-61552da6882a/hero-d1984021-v2o0.jpg",
        "alt": "Torta de maíz de MANVÄ · @manvanaturalmarket, vía Hango"
      }
    ],
    "links": [
      "https://www.instagram.com/manvanaturalmarket/"
    ]
  },
  {
    "name": "Panadería Cachito",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Av. Francisco de Miranda",
    "hours": "Diario 06:30–20:00",
    "lat": 10.492913,
    "lng": -66.855072,
    "source": "https://hango.live/venue/panaderia-cachito",
    "dishes": [
      "Pan de jamón tradicional",
      "Empanada de carne porteña",
      "Empanada de pollo funghi",
      "Pan de jamón",
      "Cachitos",
      "Pastelitos",
      "Empanadas argentinas",
      "Palmeritas",
      "Ponqués"
    ],
    "galleryUrl": "https://hango.live/venue/panaderia-cachito",
    "menuUrl": "https://hango.live/venue/panaderia-cachito",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/f185fcc9-a245-48a2-8f41-2535ef9ddb6a/hero-b5353d4e-w640.jpg",
        "alt": "Pan de jamón de Panadería Cachito · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/f185fcc9-a245-48a2-8f41-2535ef9ddb6a/hero-0a58f0a6-w640.jpg",
        "alt": "Pan de jamón de Panadería Cachito · vía Hango"
      }
    ]
  },
  {
    "name": "Laco Café",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Urdaneta con Av. Guaicaipuro, Edificio San Marcos, PB local 4",
    "hours": "Diario 08:00–23:30",
    "lat": 10.492793,
    "lng": -66.858298,
    "source": "https://hango.live/venue/laco-cafe",
    "galleryUrl": "https://hango.live/venue/laco-cafe",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/a0799419-8ae3-4f55-adc2-7ebdcad39048/hero-bde9f158-w640.jpg",
        "alt": "Pizza de Laco Café · vía Hango"
      },
      {
        "url": "https://degusta-thumb-sq.b-cdn.net/pix_5_102753_86018_6444b701d263b.jpg",
        "alt": "Pasta boloñesa de Laco Café Chacao · Degusta"
      },
      {
        "url": "https://degusta-thumb-sq.b-cdn.net/pix_5_102753_86018_6444b6df79e2b.jpg",
        "alt": "Pasta al pesto de Laco Café Chacao · Degusta"
      }
    ],
    "dishes": [
      "Café árabe",
      "Dulcería árabe",
      "Cheesecake",
      "Pizzas",
      "Pastas",
      "Waffles"
    ],
    "links": [
      "https://www.instagram.com/laco_cafe/"
    ]
  },
  {
    "name": "Kōkō Sushi Bar",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Páez, Chacao",
    "hours": "Diario 11:30–01:00",
    "lat": 10.494878,
    "lng": -66.852716,
    "source": "https://hango.live/venue/koko-sushi-chacao",
    "galleryUrl": "https://hango.live/venue/koko-sushi-chacao",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/735d32c1-8349-45f4-a8f0-2b2a5a0a6f64/hero-koko-chacao-letrero.jpg",
        "alt": "Letrero del local · @kokosushiccs, vía Hango"
      },
      {
        "url": "https://degusta-pic-sq.b-cdn.net/pix_5_103026_75074_6522231fd42ab.jpg",
        "alt": "Plato de Kōkō Sushi, sede Prados del Este · Degusta"
      }
    ],
    "dishes": [
      "Sushi",
      "Rolls flambeados"
    ]
  },
  {
    "name": "Nola Gourmet Bakery",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "2da Av. Los Palos Grandes entre 1ra Transversal y Av. Francisco de Miranda",
    "hours": "Dom–mié 06:30–22:00; jue–sáb 06:30–00:00",
    "lat": 10.497232,
    "lng": -66.844767,
    "source": "https://hango.live/venue/nola-gourmet-bakery",
    "galleryUrl": "https://hango.live/venue/nola-gourmet-bakery",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/6885c133-a714-4a8d-87e2-019229b06554/hero-a22aec47-w640.jpg",
        "alt": "Pizza de Nola Gourmet Bakery · vía Hango"
      },
      {
        "url": "https://degusta-pic-sq.b-cdn.net/pix_5_103099_29046_64294483d5643.jpg",
        "alt": "Bollería de pistacho de Nola Gourmet Bakery · Degusta"
      }
    ],
    "dishes": [
      "Croissant",
      "Ensalada prosciutto",
      "Carpaccio de punta trasera",
      "Huevos benedictinos",
      "Empanadas de cazón",
      "Pasta carbonara"
    ]
  },
  {
    "name": "Catar",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Cuadra Gastronómica, Los Palos Grandes",
    "hours": "Diario 11:00–23:59",
    "lat": 10.505268,
    "lng": -66.843133,
    "source": "https://hango.live/venue/catar-los-palos-grandes",
    "dishes": [
      "Tiradito de pesca del día",
      "Ensalada de lentejas",
      "Pollo al curry",
      "Ceviche Catar",
      "Risottos",
      "Pizza de masa fina",
      "Hamburguesa en pan de batata",
      "Salmón con miso y mandarina"
    ],
    "galleryUrl": "https://hango.live/venue/catar-los-palos-grandes",
    "menuUrl": "https://hango.live/venue/catar-los-palos-grandes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1e354f09-7f36-4d9b-b68a-54b57271949a/salon-mesas.jpg",
        "alt": "Mesas del restaurante Catar · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1e354f09-7f36-4d9b-b68a-54b57271949a/hero-906410f9-v2o0.jpg",
        "alt": "Iluminación del comedor de Catar · vía Hango"
      }
    ]
  },
  {
    "name": "Arepa Factory",
    "kind": "venezolana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Edif. Cristal Palace, local 7, 2da Transversal, Los Palos Grandes",
    "hours": "Lun cerrado; mar–vie 07:30–15:00; sáb–dom 08:30–14:00",
    "lat": 10.499583,
    "lng": -66.845144,
    "source": "https://hango.live/venue/arepa-factory",
    "galleryUrl": "https://hango.live/venue/arepa-factory",
    "dishes": [
      "Capresa",
      "Asado Negro"
    ],
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b5f647d3-0def-4ce7-8563-2b5c22b28222/hero-68b63d3f-w640.jpg",
        "alt": "Arepa de Arepa Factory · @arepafactory, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b5f647d3-0def-4ce7-8563-2b5c22b28222/hero-71b9269f-w640.jpg",
        "alt": "Empanadas · @arepafactory, vía Hango"
      }
    ]
  },
  {
    "name": "Granier Las Mercedes",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Orinoco con calle Perijá",
    "hours": "Diario 07:00–20:30",
    "lat": 10.480475,
    "lng": -66.862296,
    "source": "https://hango.live/venue/granier-las-mercedes",
    "dishes": [
      "Croissant",
      "Bollería",
      "Café",
      "Croissant París",
      "Croissant de jamón y queso",
      "Pan Tradición",
      "Muffins",
      "Cappuccino",
      "Latte",
      "Mocaccino",
      "Caramel latte"
    ],
    "galleryUrl": "https://hango.live/venue/granier-las-mercedes",
    "menuUrl": "https://hango.live/venue/granier-las-mercedes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/a793b979-8340-4ee5-94c2-b43d96da7dd1/hero-97dfe6cf-w640.jpg",
        "alt": "Bocadillo y bebidas de Granier · vía Hango"
      },
      {
        "url": "https://degusta-pictures-hd.b-cdn.net/5_102694_r_0.jpg?v=1847",
        "alt": "Interior de Granier Las Mercedes · Degusta"
      }
    ]
  },
  {
    "name": "Solar del Este",
    "kind": "venezolana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Río de Janeiro, Las Mercedes",
    "hours": "24 horas, todos los días",
    "lat": 10.485217,
    "lng": -66.862263,
    "source": "https://hango.live/venue/solar-del-este",
    "dishes": [
      "Medio pollo con hallaquitas",
      "Pollo entero con ensalada",
      "Pollo con papas fritas",
      "Arepas",
      "Cachapas",
      "Pabellón criollo",
      "Parrillas",
      "Mondongo"
    ],
    "galleryUrl": "https://hango.live/venue/solar-del-este",
    "menuUrl": "https://hango.live/venue/solar-del-este",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b325f1f7-75e4-41e8-903c-32f256db0afb/hero-b1c82137-w640.jpg",
        "alt": "Plato de Solar del Este · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b325f1f7-75e4-41e8-903c-32f256db0afb/hero-2e40df82-w640.jpg",
        "alt": "Plato criollo de Solar del Este · Hango"
      }
    ]
  },
  {
    "name": "Panadería La Yaya",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Comercio, Prados del Este",
    "hours": "Diario 06:00–22:00",
    "lat": 10.45072,
    "lng": -66.8792,
    "source": "https://mapcarta.com/es/W322924605",
    "coordinateSource": "https://mapcarta.com/es/W322924605",
    "dishes": [
      "Cachito de jamón, queso manchego y pimientos morrones"
    ],
    "menuUrl": "https://elestimulo.com/bienmesabe/el-cachito-de-caracas/2025-10-03/cachitos-ganadores-2025/",
    "photos": [
      {
        "url": "https://media.elestimulo.com/uploads/2025/10/IMG_8968-768x1024.webp",
        "alt": "Cachito de autor de la pastelería Yaya · Bienmesabe"
      },
      {
        "url": "https://degusta-thumb-sq.b-cdn.net/pix_5_100474_4997_63cd918cb7724.jpg",
        "alt": "Cachito de Panadería La Yaya, Prados del Este · Degusta"
      },
      {
        "url": "https://degusta-thumb-sq.b-cdn.net/pix_5_100474_31349_63abc5cc12f43.jpg",
        "alt": "Especialidades de Panadería La Yaya · Degusta"
      }
    ]
  },
  {
    "name": "Casa Canela",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "La Grand Plaz, Av. Río de Janeiro, Las Mercedes",
    "hours": "Diario 08:00–21:00",
    "lat": 10.48317,
    "lng": -66.85806,
    "source": "https://casacanelacafe.com/casa-canela",
    "coordinateSource": "https://mapcarta.com/es/W1057782056",
    "menuUrl": "https://casacanelacafe.com/casa-canela",
    "galleryUrl": "https://casacanelacafe.com/casa-canela",
    "dishes": [
      "Salmón Premium",
      "2 huevos",
      "Ketolicious",
      "Roast Beef",
      "César · Pan proteico",
      "Tunacado · Pan proteico",
      "Salmón Grill CasaCanela",
      "Lomito Café de París",
      "Paillard de Pollo",
      "Pasta Hecha en Casa",
      "Shrimp Sandwich",
      "Espresso / Doble",
      "Latte",
      "Latte Macchiato Canela",
      "Latte Caramel",
      "Cappuccino",
      "Mocaccino",
      "Mousse de Parchita",
      "Pie de Limón",
      "Tiramisú",
      "Quesillo",
      "Torta de Zanahoria",
      "Cheese Tart · Entera",
      "Helado de pistacho"
    ],
    "menuPrices": {
      "Salmón Premium": 1450,
      "2 huevos": 180,
      "Ketolicious": 950,
      "Roast Beef": 1300,
      "César · Pan proteico": 1100,
      "Tunacado · Pan proteico": 1250,
      "Salmón Grill CasaCanela": 1950,
      "Lomito Café de París": 1990,
      "Paillard de Pollo": 1400,
      "Pasta Hecha en Casa": 1200,
      "Shrimp Sandwich": 1200,
      "Espresso / Doble": 280,
      "Latte": 380,
      "Latte Macchiato Canela": 450,
      "Latte Caramel": 450,
      "Cappuccino": 250,
      "Mocaccino": 450,
      "Mousse de Parchita": 1050,
      "Pie de Limón": 1050,
      "Tiramisú": 1050,
      "Quesillo": 900,
      "Torta de Zanahoria": 5000,
      "Cheese Tart · Entera": 5000,
      "Helado de pistacho": 550
    },
    "photos": [
      {
        "url": "https://degusta-pictures-hd.b-cdn.net/5_102992_r_0.jpg?v=77",
        "alt": "Barra de Casa Canela · Degusta"
      },
      {
        "url": "https://images.latamcoffeetrip.com/cafes/casa-canela/photo-1-1600w.webp",
        "alt": "Café y croissant en Casa Canela · LATAM Coffee Trip"
      }
    ]
  },
  {
    "name": "Balconata Romana",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Río de Janeiro entre Caroní y Nueva York",
    "hours": "Lun–sáb 12:00–23:00; dom 12:00–22:00",
    "lat": 10.482963,
    "lng": -66.857673,
    "source": "https://hango.live/venue/balconata-romana",
    "dishes": [
      "Carpaccio de lomito",
      "Cartoccio de lomito",
      "Osobuco",
      "Lomito Balconata",
      "Pizza al horno de leña",
      "Carpaccio",
      "Risotto"
    ],
    "galleryUrl": "https://hango.live/venue/balconata-romana",
    "menuUrl": "https://hango.live/venue/balconata-romana",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/cb85f857-0836-4587-8e51-3fc367e9ed36/hero-864b8720-w640.jpg",
        "alt": "Entrada de Balconata Romana · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/cb85f857-0836-4587-8e51-3fc367e9ed36/hero-d6023486-v2o0.jpg",
        "alt": "Costillas y risotto de Balconata Romana · Hango"
      }
    ]
  },
  {
    "name": "Barriott",
    "kind": "bar",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Quinta Toscanella, Calle Madrid",
    "hours": "Diario 11:30–23:59",
    "lat": 10.483381,
    "lng": -66.859598,
    "source": "https://hango.live/venue/barriott",
    "dishes": [
      "Carpaccio de pulpo",
      "Vitello tonnato",
      "Penne carbonara",
      "Carpaccio di polpo",
      "Frutto di mare",
      "Risotto",
      "Penne alla carbonara"
    ],
    "galleryUrl": "https://hango.live/venue/barriott",
    "menuUrl": "https://hango.live/venue/barriott",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1b4d9604-6a6b-495d-8fd8-eaa75b06e36f/hero-8cf2dbdc-w640.jpg",
        "alt": "Risotto de Barriott · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1b4d9604-6a6b-495d-8fd8-eaa75b06e36f/hero-9487ef4f-w640.jpg",
        "alt": "Platos de Barriott · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/1b4d9604-6a6b-495d-8fd8-eaa75b06e36f/hero-6af4c024-v2o0.jpg",
        "alt": "Risotto con langostinos de Barriott · Hango"
      }
    ]
  },
  {
    "name": "Bone Restaurante",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Torre Nakatomi",
    "hours": "Lun–mié/dom 12:00–23:00; jue–sáb 11:00–21:00",
    "lat": 10.481682,
    "lng": -66.856017,
    "source": "https://guiapana.com/restaurantes/bone-restaurante/",
    "dishes": [
      "T-Bone",
      "Stracciatella trufada",
      "Rolls de sushi"
    ],
    "galleryUrl": "https://hango.live/venue/bone-restaurante",
    "menuUrl": "https://hango.live/venue/bone-restaurante",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/3abce495-0770-4c58-8587-c749f6455115/g2-e7c7fd10.jpg",
        "alt": "Decoración interior de Bone Restaurante · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/3abce495-0770-4c58-8587-c749f6455115/g1-8e0c6d3f.jpg",
        "alt": "Iluminación del salón de Bone Restaurante · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/3abce495-0770-4c58-8587-c749f6455115/g3-cd07691e-r.jpg",
        "alt": "Vinoteca de Bone Restaurante · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/3abce495-0770-4c58-8587-c749f6455115/g4-e78eb08c.jpg",
        "alt": "Interior de Bone Restaurante · vía Hango"
      }
    ]
  },
  {
    "name": "Buddha-Bar Caracas",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Orinoco",
    "hours": "Lun–sáb 12:00–02:00; dom 12:00–00:00",
    "lat": 10.480635,
    "lng": -66.855341,
    "source": "https://hango.live/venue/buddha-bar-caracas",
    "dishes": [
      "Bao de pollo",
      "Róbalo glaseado en miso",
      "Roll Shogun"
    ],
    "galleryUrl": "https://hango.live/venue/buddha-bar-caracas",
    "menuUrl": "https://hango.live/venue/buddha-bar-caracas",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/0cd4e315-eee8-4ad4-9798-64ec034265a8/hero-162954c1-1280.jpg",
        "alt": "Salón de Buddha-Bar · @buddhabarccs, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/0cd4e315-eee8-4ad4-9798-64ec034265a8/g1-8a6d9322-r.jpg",
        "alt": "Fachada de Buddha-Bar · @buddhabarccs, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/0cd4e315-eee8-4ad4-9798-64ec034265a8/g2-bab67ffb-r.jpg",
        "alt": "Interior de Buddha-Bar · @buddhabarccs, vía Hango"
      }
    ]
  },
  {
    "name": "El Maizal del Este",
    "kind": "venezolana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Madrid",
    "hours": "Diario 24 horas",
    "lat": 10.483883,
    "lng": -66.861228,
    "source": "https://hango.live/venue/el-maizal-del-este",
    "dishes": [
      "Cachapa llanera",
      "Arepa de asado negro",
      "Arepa con queso guayanés",
      "Arepa El Maizal",
      "Arepa La Llanera",
      "Arepa de pernil",
      "Cachapas",
      "Pizzas",
      "Batidos de fruta"
    ],
    "galleryUrl": "https://hango.live/venue/el-maizal-del-este",
    "menuUrl": "https://hango.live/venue/el-maizal-del-este",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/c33bbd5e-d771-416a-a4e8-38623282bb5e/hero-e32d05b9-w640.jpg",
        "alt": "Interior de El Maizal del Este · vía Hango"
      },
      {
        "url": "https://elnacional-uploads.nyc3.digitaloceanspaces.com/wp-content/uploads/2023/08/31054604/ArepasyPerros-ElNacional-Ezequiel-Carias-46.jpg",
        "alt": "Fachada de El Maizal del Este · El Nacional"
      }
    ]
  },
  {
    "name": "Il Vero Morandi",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle París",
    "hours": "Diario 11:30–21:00",
    "lat": 10.483555,
    "lng": -66.862453,
    "source": "https://hango.live/venue/il-vero-morandi",
    "dishes": [
      "Pasticho",
      "Fettuccine all’amatriciana",
      "Tres leches"
    ],
    "galleryUrl": "https://hango.live/venue/il-vero-morandi",
    "menuUrl": "https://hango.live/venue/il-vero-morandi",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/42dfb225-9d3a-4310-bd6c-8492b1eb2e99/hero-b612cf79-w640.jpg",
        "alt": "Pastas de Il Vero Morandi · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/42dfb225-9d3a-4310-bd6c-8492b1eb2e99/hero-69832557-v2o0.jpg",
        "alt": "Pasticho de Il Vero Morandi · Hango"
      }
    ]
  },
  {
    "name": "Ilios Estiatorio",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Torre Jalisco",
    "hours": "Lun cerrado; mar–mié 12:00–22:00; jue–sáb 12:00–23:59; dom 12:00–18:00",
    "lat": 10.483731,
    "lng": -66.866419,
    "source": "https://hango.live/venue/ilios-estiatorio",
    "dishes": [
      "Spanakopita con tzatziki",
      "Langostinos en kataifi",
      "Souvlaki de lomito",
      "Spanakopitas con tzatziki",
      "Keftedes de cordero",
      "Souvlaki de lomito con papas trufadas"
    ],
    "galleryUrl": "https://hango.live/venue/ilios-estiatorio",
    "menuUrl": "https://hango.live/venue/ilios-estiatorio",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b77e5bec-15b0-412c-904b-4dc0b9d20c68/hero-ca4dba2a-w640.jpg",
        "alt": "Langostinos de Ilios Estiatorio · vía Hango"
      },
      {
        "url": "https://cdn.novovibe.com/photos/places/venezuela/caracas/ilios-estiatorio-google-6.jpg",
        "alt": "Terraza nocturna de Ilios Estiatorio · Novovibe"
      },
      {
        "url": "https://cdn.novovibe.com/photos/places/venezuela/caracas/ilios-estiatorio-google-1.jpg",
        "alt": "Terraza de Ilios Estiatorio · Novovibe"
      },
      {
        "url": "https://cdn.novovibe.com/photos/places/venezuela/caracas/ilios-estiatorio-google-2.jpg",
        "alt": "Plato de Ilios Estiatorio · Novovibe"
      }
    ]
  },
  {
    "name": "La Volta Caracas",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Principal con Nueva York",
    "hours": "Mar 12:00–22:00; mié–lun 12:00–22:30",
    "lat": 10.480895,
    "lng": -66.860424,
    "source": "https://lavolta.winktienda.com/contacto",
    "dishes": [
      "Pasta fresca",
      "Risotto",
      "Carpaccio"
    ],
    "galleryUrl": "https://hango.live/venue/la-volta-caracas",
    "menuUrl": "https://hango.live/venue/la-volta-caracas",
    "photos": [
      {
        "url": "https://storage.googleapis.com/aur-sitemap-img/dishes/la-volta-ccs/47e05d4961ad.jpg",
        "alt": "Pizza caprese de La Volta · GuíaPana"
      },
      {
        "url": "https://degusta-pic-sq.b-cdn.net/pix_5_102820_32468_6900f5c7a6038.jpg",
        "alt": "Pizza de pepperoni de La Volta · Degusta"
      }
    ]
  },
  {
    "name": "Marguerite",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle California",
    "hours": "Lun–jue 08:00–21:00; vie–sáb 08:00–22:00; dom 08:00–19:00",
    "lat": 10.484226,
    "lng": -66.865191,
    "source": "https://hango.live/venue/marguerite",
    "dishes": [
      "Huevos benedictinos",
      "Bagel de salmón",
      "Waffle de pollo crujiente",
      "Avo toast",
      "Waffle de pollo crispy"
    ],
    "galleryUrl": "https://hango.live/venue/marguerite",
    "menuUrl": "https://hango.live/venue/marguerite",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/a148a1df-eda0-42b7-a5d8-1b9d17dca42f/hero-ac5a3f46-w640.jpg",
        "alt": "Hamburguesa de Marguerite · vía Hango"
      },
      {
        "url": "https://mmedia.misrevistas.com/XTC/19881/marguerite-restaurant-xity-00090jpg-47282.jpg",
        "alt": "Equipo de Marguerite Las Mercedes · Xityclub"
      }
    ]
  },
  {
    "name": "Maute Grill",
    "kind": "parrilla",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Río de Janeiro",
    "hours": "Lun–sáb 11:30–23:00; dom 11:30–22:00",
    "lat": 10.483584,
    "lng": -66.859069,
    "source": "https://hango.live/venue/maute-grill",
    "dishes": [
      "Solomo",
      "Punta trasera",
      "Pabellón criollo",
      "Pabellón",
      "Pork belly",
      "Lomito al roquefort"
    ],
    "galleryUrl": "https://hango.live/venue/maute-grill",
    "menuUrl": "https://hango.live/venue/maute-grill",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/d554fd24-3682-4b18-b3ff-1f5a889637cf/hero-385a9b04-w640.jpg",
        "alt": "Fachada de Maute Grill · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/d554fd24-3682-4b18-b3ff-1f5a889637cf/hero-368be857-w640.jpg",
        "alt": "Arroz con mariscos de Maute Grill · vía Hango"
      }
    ]
  },
  {
    "name": "Miso",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "La Grand Plaz",
    "hours": "Dom–mié 12:00–23:00; jue–sáb 12:00–00:00",
    "lat": 10.483044,
    "lng": -66.858037,
    "source": "https://hango.live/venue/miso-las-mercedes",
    "dishes": [
      "Nigiri de atún con foie",
      "Uramaki de salmón flambeado",
      "Nigiri de wagyu"
    ],
    "galleryUrl": "https://hango.live/venue/miso-las-mercedes",
    "menuUrl": "https://hango.live/venue/miso-las-mercedes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/9db771a4-877d-447b-83b2-9548cd67fa29/g1-b888f62e-r.jpg",
        "alt": "Decoración de Miso · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/imported/9db771a4-877d-447b-83b2-9548cd67fa29/g2-1668c220.jpg",
        "alt": "Especialidad de Miso · Hango"
      }
    ]
  },
  {
    "name": "Mola",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Madrid, Las Mercedes",
    "hours": "Lun–sáb 12:00–00:00; dom 09:00–00:00",
    "lat": 10.483037,
    "lng": -66.858966,
    "source": "https://hango.live/venue/mola",
    "dishes": [
      "Paella",
      "Tapas",
      "Paellas",
      "Carnes"
    ],
    "galleryUrl": "https://hango.live/venue/mola",
    "menuUrl": "https://hango.live/venue/mola",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/450fbd97-20fc-4f39-800c-88db97d3ccc2/hero-79f04ab3-w640.jpg",
        "alt": "Salón de Mola · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/450fbd97-20fc-4f39-800c-88db97d3ccc2/hero-5e8d89fa-w640.jpg",
        "alt": "Entrada de Mola · Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/450fbd97-20fc-4f39-800c-88db97d3ccc2/hero-f242df71-v2o0.jpg",
        "alt": "Paella de Mola · Hango"
      }
    ],
    "links": [
      "https://www.instagram.com/molacaracas/"
    ]
  },
  {
    "name": "Restaurant Aranjuez",
    "kind": "parrilla",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Madrid entre Mucuchíes y Monterrey, Quinta Anacoa, Las Mercedes",
    "hours": "Diario 12:00–23:00",
    "lat": 10.484467,
    "lng": -66.862731,
    "source": "https://hango.live/venue/restaurant-aranjuez",
    "dishes": [
      "Ensalada Kojak",
      "Cortes de carne"
    ],
    "galleryUrl": "https://hango.live/venue/restaurant-aranjuez",
    "menuUrl": "https://hango.live/venue/restaurant-aranjuez",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/e0f11481-6f74-47f4-ab97-20d9236699b5/hero-22e57c0b-w640.jpg",
        "alt": "Barra de Restaurant Aranjuez · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/e0f11481-6f74-47f4-ab97-20d9236699b5/hero-67a7aecf-w640.jpg",
        "alt": "Ceviche de Aranjuez · Hango"
      }
    ],
    "links": [
      "https://www.instagram.com/restaurantaranjuezccs/",
      "https://wa.me/584122704218"
    ]
  },
  {
    "name": "Restaurante Babel",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "C.C. El Tolón, PB, locales 23-24, Av. Principal de Las Mercedes",
    "hours": "Diario 12:00–23:59",
    "lat": 10.480326,
    "lng": -66.860789,
    "source": "https://hango.live/venue/restaurante-babel",
    "menuUrl": "https://hango.live/venue/restaurante-babel",
    "galleryUrl": "https://hango.live/venue/restaurante-babel",
    "dishes": [
      "Hummus",
      "Bandeja Babel",
      "Mashawi Babel",
      "Kibbe labaniye",
      "Knafeh"
    ],
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/6c5f0a64-8e35-4547-adc6-c221672524ba/hero-8c4a46b2-w640.jpg",
        "alt": "Plato de Restaurante Babel · @restaurantbabel, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/6c5f0a64-8e35-4547-adc6-c221672524ba/hero-185207dd-w640.jpg",
        "alt": "Entradas de Restaurante Babel · @restaurantbabel, vía Hango"
      }
    ]
  },
  {
    "name": "Salón Cantón Las Mercedes",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Londres entre Calle Caroní y Calle Nueva York",
    "hours": "Diario 12:00–22:00",
    "lat": 10.480626,
    "lng": -66.857672,
    "source": "https://hango.live/venue/salon-canton-las-mercedes",
    "dishes": [
      "Lumpias",
      "Dim sum",
      "Arroz frito cantonés",
      "Plato de degustación",
      "Pollo a la miel",
      "Costillas sal y pimienta",
      "Pato laqueado"
    ],
    "galleryUrl": "https://hango.live/venue/salon-canton-las-mercedes",
    "menuUrl": "https://hango.live/venue/salon-canton-las-mercedes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/bd408ef3-92df-40ab-8bd5-73cc94ffe3c4/hero-d0297441-w640.jpg",
        "alt": "Plato de Salón Cantón · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/bd408ef3-92df-40ab-8bd5-73cc94ffe3c4/hero-875d2bc9-w640.jpg",
        "alt": "Platos de Salón Cantón · Hango"
      }
    ]
  },
  {
    "name": "San Pietro",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Londres",
    "hours": "Diario 12:00–23:00",
    "lat": 10.481876,
    "lng": -66.860255,
    "source": "https://hango.live/venue/san-pietro",
    "dishes": [
      "Pastas",
      "Risottos",
      "Postres de la casa",
      "Carnes"
    ],
    "galleryUrl": "https://hango.live/venue/san-pietro",
    "menuUrl": "https://hango.live/venue/san-pietro",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/fc30de4b-45ef-4018-8e94-0eb56810a58d/hero-ae6adf46-w640.jpg",
        "alt": "Pasta de San Pietro · vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/fc30de4b-45ef-4018-8e94-0eb56810a58d/hero-61e3da18-v2o0.jpg",
        "alt": "Carne y risotto de San Pietro · Hango"
      }
    ]
  },
  {
    "name": "Taquería Tres Amigos Las Mercedes",
    "kind": "tacos",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Avenida Jalisco, Las Mercedes",
    "hours": "Lun–mié y dom 12:00–22:00; jue–sáb 12:00–00:00",
    "lat": 10.484398,
    "lng": -66.865491,
    "source": "https://hango.live/venue/taqueria-tres-amigos-las-mercedes",
    "galleryUrl": "https://hango.live/venue/taqueria-tres-amigos-las-mercedes",
    "menuUrl": "https://hango.live/venue/taqueria-tres-amigos-las-mercedes",
    "dishes": [
      "Taco al pastor",
      "Taco de carnitas",
      "Taco de pollo asado",
      "Taco de choriqueso",
      "Tacos de birria (2 uds.)",
      "Quesadillas",
      "Totopos guacamole",
      "Totopos choriqueso",
      "Combo Pa' Uno",
      "Combo Pa' Uno Premium",
      "Combo Pa' Dos Premium",
      "Pal' Combo (grupal)",
      "Agua",
      "Jugos naturales",
      "Jugo de tamarindo",
      "Jugo de parchita",
      "Lipton",
      "Refrescos"
    ],
    "menuPrices": {
      "Taco al pastor": 319,
      "Taco de carnitas": 348,
      "Taco de pollo asado": 232,
      "Taco de choriqueso": 348,
      "Tacos de birria (2 uds.)": 754,
      "Quesadillas": 348,
      "Totopos guacamole": 406,
      "Totopos choriqueso": 580,
      "Combo Pa' Uno": 899,
      "Combo Pa' Uno Premium": 1276,
      "Combo Pa' Dos Premium": 2494,
      "Pal' Combo (grupal)": 6960,
      "Agua": 116,
      "Jugos naturales": 290,
      "Jugo de tamarindo": 290,
      "Jugo de parchita": 290,
      "Lipton": 348,
      "Refrescos": 232
    },
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/6941a86c-4174-4030-8825-b0bdcc7cfbbf/hero-adc34463-w640.jpg",
        "alt": "Mesa en Taquería Tres Amigos · @taqueriatresamigos, vía Hango"
      },
      {
        "url": "https://degusta-pic-sq.b-cdn.net/pix_5_103213_51598_6806ae780a568.jpg",
        "alt": "Birria de Taquería Tres Amigos, fotografía de la marca en Chacao · Degusta"
      }
    ]
  },
  {
    "name": "Fior di Latte",
    "kind": "postres",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle París con Calle Nueva York, Quinta Zumarraga",
    "hours": "Dom–mié y sáb 09:00–23:00; jue–vie 09:00–23:30",
    "lat": 10.481626,
    "lng": -66.858939,
    "source": "https://hango.live/venue/fior-di-latte-las-mercedes",
    "dishes": [
      "Espresso",
      "Latte de pistacho",
      "Torta vasca",
      "Gelato artesanal"
    ],
    "galleryUrl": "https://hango.live/venue/fior-di-latte-las-mercedes",
    "menuUrl": "https://hango.live/venue/fior-di-latte-las-mercedes",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b9c0c15e-7e40-4274-8331-10b29d4bba82/hero-c036d5ae-w640.jpg",
        "alt": "Bebidas de Fior di Latte · @fiordilattevzla, vía Hango"
      },
      {
        "url": "https://www.fior-dilatte.com/_next/image?q=75&url=%2Fimages%2Fmenu%2Fgelato.webp&w=3840",
        "alt": "Gelato artesanal de Fior di Latte · web oficial de la marca"
      }
    ]
  },
  {
    "name": "JJJardín",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Centro Financiero Madrid, PB local 1, Calle Madrid",
    "hours": "Diario 07:00–21:00",
    "lat": 10.483941,
    "lng": -66.860815,
    "source": "https://hango.live/venue/jjjardin",
    "dishes": [
      "Café con crema de cajú",
      "Latte",
      "Café espresso"
    ],
    "galleryUrl": "https://hango.live/venue/jjjardin",
    "menuUrl": "https://hango.live/venue/jjjardin",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/fd179bda-74a3-4881-8d87-f15252f075f3/hero-f0fa2af5-v2o0.jpg",
        "alt": "Café de JJJardín · @jjjardin_caracas, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/fd179bda-74a3-4881-8d87-f15252f075f3/hero-aeb320e7-w640.jpg",
        "alt": "Pasta de JJJardín · @jjjardin_caracas, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/fd179bda-74a3-4881-8d87-f15252f075f3/hero-9e1be07a-w640.jpg",
        "alt": "Desayuno de JJJardín · @jjjardin_caracas, vía Hango"
      }
    ]
  },
  {
    "name": "Sanza Cucina Italiana",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Chuao",
    "hours": "Lun–mié 12:00–21:00; jue–sáb 12:00–22:30; dom 12:00–20:00",
    "lat": 10.481272,
    "lng": -66.841724,
    "source": "https://hango.live/venue/sanza-chuao",
    "dishes": [
      "Pappardelle con osobuco",
      "Risotto",
      "Pizza artesanal"
    ],
    "galleryUrl": "https://hango.live/venue/sanza-chuao",
    "menuUrl": "https://hango.live/venue/sanza-chuao",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/4d209f06-8914-42bc-ba6e-757ec509f1b5/fachada.jpg",
        "alt": "Fachada de Sanza · @sanzacucina, vía Hango"
      },
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/4d209f06-8914-42bc-ba6e-757ec509f1b5/salon.jpg",
        "alt": "Decoración de Sanza · @sanzacucina, vía Hango"
      }
    ]
  },
  {
    "name": "El Tizón Restaurant (CCCT)",
    "kind": "parrilla",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "PB CCCT, Chuao",
    "hours": "Lun–jue 12:00–21:00; vie–sáb 12:00–22:00; dom 12:00–20:00",
    "lat": 10.485354,
    "lng": -66.855039,
    "source": "https://guiapana.com/restaurantes/el-tizon/",
    "dishes": [
      "Causas",
      "Flautas",
      "Anticuchos"
    ],
    "galleryUrl": "https://hango.live/venue/el-tizon-ccct",
    "menuUrl": "https://hango.live/venue/el-tizon-ccct",
    "photos": [
      {
        "url": "https://zvdfbitwxyopqiipiofp.supabase.co/storage/v1/object/public/merchant-media/curador/b1404c59-fbf9-4f56-b6ca-a7421b8c8f2e/hero-b82d4663-w640.jpg",
        "alt": "Flautas con salsa de El Tizón Restaurant (CCCT) · vía Hango"
      },
      {
        "url": "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/11/0c/df/5f/renovado-con-una-excelente.jpg?h=-1&s=1&w=1100",
        "alt": "Letrero de El Tizón · Tripadvisor"
      }
    ]
  }
];
