// Public directory research. Names and listed addresses are not evidence of Kreyvi membership.
// Hours are directory-listed, not independently guaranteed. Missing data stays null.
export type DemoVenue={name:string;kind:string;city:string;country:string;zone:string;address:string|null;hours:string|null;lat:number|null;lng:number|null;source:string;dishes?:string[];menuPrices?:Record<string,number>;menuUrl?:string;galleryUrl?:string;coordinateSource?:string;photos?:{url:string;alt:string}[]};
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
    "menuUrl": "https://www.ubereats.com/mx/store/tijuanazo-hipodromo/Y2YJCaxCTGWwiZYTrRGE9w"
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
    "menuUrl": "https://www.almaverde.com.mx/hipodromo"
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
    "coordinateSource": "https://cafestijuana.com/cafe/merlot-bistro/"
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
    "source": "https://www.addresshistory.mx/av-hip%C3%B3dromo-14-hipodromo-22020-tijuana-b-c-mexico"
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
    ]
  },
  {
    "name": "Cervecería Chapultepec",
    "kind": "bar",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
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
    ]
  },
  {
    "name": "CHURROS EL 4TO ANHELO",
    "kind": "postres",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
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
    "source": "https://cafestijuana.com/cafe/electric-coffee-roasters-hipodromo/"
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
    "source": "https://www.addresshistory.mx/av-hip%C3%B3dromo-15-hipodromo-22480-tijuana-b-c-mexico"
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
    ]
  },
  {
    "name": "Restaurant BELLA CRISTAL",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Calle Alba Roja 13038-2",
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/places/restaurant-bella-cristal/",
    "dishes": [
      "Pollo a la naranja",
      "Camarones",
      "Chow mein"
    ]
  },
  {
    "name": "Poke Lounge & Sushi Bar",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
  },
  {
    "name": "Taberna Dijhon Pizza",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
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
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
  },
  {
    "name": "Jintori",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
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
    "source": "https://quecomer.com/places/mizuchi-sushi-house/"
  },
  {
    "name": "Saint Cocó Coffee Bar Hipódromo",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/hipodromo/"
  },
  {
    "name": "Leccero Café Social",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Zitácuaro 40B",
    "hours": null,
    "lat": 32.5041,
    "lng": -116.99918,
    "source": "https://mapcarta.com/es/N8477412717"
  },
  {
    "name": "Sabor a Mí Hipódromo",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "Hipódromo",
    "address": "Av. Hipódromo 12 B",
    "hours": "Lun–vie 08:00–14:00; fin de semana 08:00–15:00",
    "lat": null,
    "lng": null,
    "source": "https://ggara.com/sabor-a-mi-hipodromo/"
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
    "menuUrl": "https://www.ubereats.com/mx/store/pancake-place-cacho/3SyN5dMvWP2ptDyPzb8jZQ"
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
    "source": "https://cafestijuana.com/cafe/cachos-cafe/"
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
    "coordinateSource": "https://mexico.worldplaces.me/es/review/99031575-das-cortez.html"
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
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://cafestijuana.com/cafe/regenerativo-coffee-wellness-bar-la-cacho/"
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
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "menuUrl": "https://www.laventanitadelpan.com/"
  },
  {
    "name": "La Postal – Cacho",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 201",
    "hours": "Diario 10:00–23:00",
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://quecomer.com/places/boh/",
    "coordinateSource": "https://mapcarta.com/es/N10698746513",
    "galleryUrl": "https://quecomer.com/places/boh/"
  },
  {
    "name": "Tijuanazo Cacho",
    "kind": "tacos",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Guanajuato 2416",
    "hours": null,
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
    "galleryUrl": "https://quecomer.com/places/tijuanazo-cacho/"
  },
  {
    "name": "Takunoya Ramen & Gyoza",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Durango",
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
  },
  {
    "name": "Amora Restaurante",
    "kind": "brunch",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Guanajuato 2589",
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://cafedelaflor.com/sucursal.php?id=61"
  },
  {
    "name": "Giuseppis",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
  },
  {
    "name": "Tony’s Pizza",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
  },
  {
    "name": "The Sushi Tap – La Cacho",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": "Brasil 8971, Col. Madero (Cacho)",
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
  },
  {
    "name": "Mondo",
    "kind": "café",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://cafestijuana.com/cafe/electric-coffee-roasters-la-cacho/"
  },
  {
    "name": "Sophia Cucina Italiana",
    "kind": "italiana",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
  },
  {
    "name": "La Corriente Cevichería + Nais",
    "kind": "mariscos",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "source": "https://dascortez.com/pages/ubicaciones"
  },
  {
    "name": "Ziba Mediterráneo",
    "kind": "restaurante",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
  },
  {
    "name": "KEMURI RAMEN",
    "kind": "asiática",
    "city": "Tijuana",
    "country": "México",
    "zone": "La Cacho",
    "address": null,
    "hours": null,
    "lat": null,
    "lng": null,
    "source": "https://quecomer.com/tijuana/colonia/madero-cacho/"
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
    "menuUrl": "https://hango.live/venue/cafe-motatan"
  },
  {
    "name": "Carbone Coffee Shop",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Páez",
    "hours": null,
    "lat": 10.494675,
    "lng": -66.854454,
    "source": "https://hango.live/venue/carbone",
    "dishes": [
      "Espresso",
      "Cappuccino",
      "Cold brew"
    ],
    "galleryUrl": "https://hango.live/venue/carbone",
    "menuUrl": "https://hango.live/venue/carbone"
  },
  {
    "name": "Chelitē",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Elice, San Marino",
    "hours": "Mar–sáb 11:00–20:00",
    "lat": 10.498353,
    "lng": -66.856555,
    "source": "https://hango.live/venue/chelite-cafe",
    "dishes": [
      "Pizza sin gluten",
      "Pastelería sin gluten"
    ],
    "galleryUrl": "https://hango.live/venue/chelite-cafe",
    "menuUrl": "https://hango.live/venue/chelite-cafe"
  },
  {
    "name": "Labranza Coffee Roasters",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Av. Mohedano con Urdaneta",
    "hours": null,
    "lat": 10.496269,
    "lng": -66.853734,
    "source": "https://hango.live/venue/labranza",
    "galleryUrl": "https://hango.live/venue/labranza"
  },
  {
    "name": "Lunetto",
    "kind": "panadería",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Calle Cecilio Acosta",
    "hours": null,
    "lat": 10.496048,
    "lng": -66.854187,
    "source": "https://hango.live/venue/lunetto",
    "dishes": [
      "Medialunas"
    ],
    "galleryUrl": "https://hango.live/venue/lunetto",
    "menuUrl": "https://hango.live/venue/lunetto"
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
    "galleryUrl": "https://hango.live/venue/la-casa-bistro"
  },
  {
    "name": "Aida",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Ed. Miami, 2da Av., Los Palos Grandes",
    "hours": null,
    "lat": 10.499527,
    "lng": -66.844526,
    "source": "https://hango.live/venue/aida",
    "galleryUrl": "https://hango.live/venue/aida"
  },
  {
    "name": "Café Arábica",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Multicentro Empresarial, Los Palos Grandes",
    "hours": null,
    "lat": 10.498008,
    "lng": -66.845522,
    "source": "https://hango.live/venue/cafe-arabica-lpg",
    "galleryUrl": "https://hango.live/venue/cafe-arabica-lpg"
  },
  {
    "name": "Quadro Café",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "4ta Av., Los Palos Grandes",
    "hours": null,
    "lat": 10.500588,
    "lng": -66.842908,
    "source": "https://hango.live/venue/quadro-cafe",
    "galleryUrl": "https://hango.live/venue/quadro-cafe"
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
    "galleryUrl": "https://hango.live/venue/zaituna-cafe-los-palos-grandes"
  },
  {
    "name": "Antonino's Pizza Napoletana",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Altamira Village, Av. Luis Roche",
    "hours": null,
    "lat": 10.502378,
    "lng": -66.848584,
    "source": "https://hango.live/venue/antoninos-pizza-napoletana",
    "galleryUrl": "https://hango.live/venue/antoninos-pizza-napoletana"
  },
  {
    "name": "Aprile",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "4ta Av., Altamira",
    "hours": null,
    "lat": 10.502227,
    "lng": -66.851046,
    "source": "https://hango.live/venue/aprile",
    "galleryUrl": "https://hango.live/venue/aprile"
  },
  {
    "name": "Burger Shack Altamira",
    "kind": "hamburguesas",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "3ra transversal 0904",
    "hours": null,
    "lat": 10.500446,
    "lng": -66.848509,
    "source": "https://hango.live/venue/burger-shack-altamira",
    "galleryUrl": "https://hango.live/venue/burger-shack-altamira"
  },
  {
    "name": "Cachapas del Este",
    "kind": "venezolana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "Ed. Dumas, Plaza Altamira Sur",
    "hours": null,
    "lat": 10.494706,
    "lng": -66.849436,
    "source": "https://hango.live/venue/cachapas-del-este-altamira",
    "galleryUrl": "https://hango.live/venue/cachapas-del-este-altamira"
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
    "galleryUrl": "https://hango.live/venue/kiraku"
  },
  {
    "name": "Quiero1Café Los Palos Grandes",
    "kind": "café",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Chacao",
    "address": "3ra Av., Los Palos Grandes",
    "hours": null,
    "lat": 10.498955,
    "lng": -66.843496,
    "source": "https://hango.live/venue/quiero-1-cafe-los-palos-grandes",
    "galleryUrl": "https://hango.live/venue/quiero-1-cafe-los-palos-grandes"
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
    "menuUrl": "https://hango.live/venue/foam-cafe"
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
      "Tostada de aguacate y salmón"
    ],
    "galleryUrl": "https://hango.live/venue/mingus-cafe-bar",
    "menuUrl": "https://hango.live/venue/mingus-cafe-bar"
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
      "Hamburguesa artesanal"
    ],
    "galleryUrl": "https://hango.live/venue/manva-natural-market",
    "menuUrl": "https://hango.live/venue/manva-natural-market"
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
      "Empanada de pollo funghi"
    ],
    "galleryUrl": "https://hango.live/venue/panaderia-cachito",
    "menuUrl": "https://hango.live/venue/panaderia-cachito"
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
    "galleryUrl": "https://hango.live/venue/laco-cafe"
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
      }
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
    "galleryUrl": "https://hango.live/venue/nola-gourmet-bakery"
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
      "Pollo al curry"
    ],
    "galleryUrl": "https://hango.live/venue/catar-los-palos-grandes",
    "menuUrl": "https://hango.live/venue/catar-los-palos-grandes"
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
      "Café"
    ],
    "galleryUrl": "https://hango.live/venue/granier-las-mercedes",
    "menuUrl": "https://hango.live/venue/granier-las-mercedes"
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
      "Pollo con papas fritas"
    ],
    "galleryUrl": "https://hango.live/venue/solar-del-este",
    "menuUrl": "https://hango.live/venue/solar-del-este"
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
    "menuUrl": "https://elestimulo.com/bienmesabe/el-cachito-de-caracas/2025-10-03/cachitos-ganadores-2025/"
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
    }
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
      "Osobuco"
    ],
    "galleryUrl": "https://hango.live/venue/balconata-romana",
    "menuUrl": "https://hango.live/venue/balconata-romana"
  },
  {
    "name": "Barriott",
    "kind": "bar",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Quinta Toscanella, Calle Madrid",
    "hours": null,
    "lat": 10.483381,
    "lng": -66.859598,
    "source": "https://hango.live/venue/barriott",
    "dishes": [
      "Carpaccio de pulpo",
      "Vitello tonnato",
      "Penne carbonara"
    ],
    "galleryUrl": "https://hango.live/venue/barriott",
    "menuUrl": "https://hango.live/venue/barriott"
  },
  {
    "name": "Bone Restaurante",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Torre Nakatomi",
    "hours": null,
    "lat": 10.481682,
    "lng": -66.856017,
    "source": "https://hango.live/venue/bone-restaurante",
    "dishes": [
      "T-Bone",
      "Stracciatella trufada",
      "Rolls de sushi"
    ],
    "galleryUrl": "https://hango.live/venue/bone-restaurante",
    "menuUrl": "https://hango.live/venue/bone-restaurante"
  },
  {
    "name": "Buddha-Bar Caracas",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Orinoco",
    "hours": null,
    "lat": 10.480635,
    "lng": -66.855341,
    "source": "https://hango.live/venue/buddha-bar-caracas",
    "dishes": [
      "Bao de pollo",
      "Róbalo glaseado en miso",
      "Roll Shogun"
    ],
    "galleryUrl": "https://hango.live/venue/buddha-bar-caracas",
    "menuUrl": "https://hango.live/venue/buddha-bar-caracas"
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
      "Arepa con queso guayanés"
    ],
    "galleryUrl": "https://hango.live/venue/el-maizal-del-este",
    "menuUrl": "https://hango.live/venue/el-maizal-del-este"
  },
  {
    "name": "Il Vero Morandi",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle París",
    "hours": null,
    "lat": 10.483555,
    "lng": -66.862453,
    "source": "https://hango.live/venue/il-vero-morandi",
    "dishes": [
      "Pasticho"
    ],
    "galleryUrl": "https://hango.live/venue/il-vero-morandi",
    "menuUrl": "https://hango.live/venue/il-vero-morandi"
  },
  {
    "name": "Ilios Estiatorio",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Torre Jalisco",
    "hours": null,
    "lat": 10.483731,
    "lng": -66.866419,
    "source": "https://hango.live/venue/ilios-estiatorio",
    "dishes": [
      "Spanakopita con tzatziki",
      "Langostinos en kataifi",
      "Souvlaki de lomito"
    ],
    "galleryUrl": "https://hango.live/venue/ilios-estiatorio",
    "menuUrl": "https://hango.live/venue/ilios-estiatorio"
  },
  {
    "name": "La Volta Caracas",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Principal con Nueva York",
    "hours": null,
    "lat": 10.480895,
    "lng": -66.860424,
    "source": "https://hango.live/venue/la-volta-caracas",
    "dishes": [
      "Pasta fresca",
      "Risotto",
      "Carpaccio"
    ],
    "galleryUrl": "https://hango.live/venue/la-volta-caracas",
    "menuUrl": "https://hango.live/venue/la-volta-caracas"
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
      "Waffle de pollo crujiente"
    ],
    "galleryUrl": "https://hango.live/venue/marguerite",
    "menuUrl": "https://hango.live/venue/marguerite"
  },
  {
    "name": "Maute Grill",
    "kind": "parrilla",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Av. Río de Janeiro",
    "hours": null,
    "lat": 10.483584,
    "lng": -66.859069,
    "source": "https://hango.live/venue/maute-grill",
    "dishes": [
      "Solomo",
      "Punta trasera",
      "Pabellón criollo"
    ],
    "galleryUrl": "https://hango.live/venue/maute-grill",
    "menuUrl": "https://hango.live/venue/maute-grill"
  },
  {
    "name": "Miso",
    "kind": "asiática",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "La Grand Plaz",
    "hours": null,
    "lat": 10.483044,
    "lng": -66.858037,
    "source": "https://hango.live/venue/miso-las-mercedes",
    "dishes": [
      "Nigiri de atún con foie",
      "Uramaki de salmón flambeado"
    ],
    "galleryUrl": "https://hango.live/venue/miso-las-mercedes",
    "menuUrl": "https://hango.live/venue/miso-las-mercedes"
  },
  {
    "name": "Mola",
    "kind": "restaurante",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Calle Madrid",
    "hours": "Lun–sáb 12:00–00:00; dom 09:00–00:00",
    "lat": 10.483037,
    "lng": -66.858966,
    "source": "https://hango.live/venue/mola",
    "dishes": [
      "Paella",
      "Tapas"
    ],
    "galleryUrl": "https://hango.live/venue/mola",
    "menuUrl": "https://hango.live/venue/mola"
  },
  {
    "name": "Restaurant Aranjuez",
    "kind": "parrilla",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": null,
    "hours": null,
    "lat": 10.484467,
    "lng": -66.862731,
    "source": "https://hango.live/venue/restaurant-aranjuez",
    "dishes": [
      "Ensalada Kojak",
      "Cortes de carne"
    ],
    "galleryUrl": "https://hango.live/venue/restaurant-aranjuez",
    "menuUrl": "https://hango.live/venue/restaurant-aranjuez"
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
      "Arroz frito cantonés"
    ],
    "galleryUrl": "https://hango.live/venue/salon-canton-las-mercedes",
    "menuUrl": "https://hango.live/venue/salon-canton-las-mercedes"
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
      "Postres de la casa"
    ],
    "galleryUrl": "https://hango.live/venue/san-pietro",
    "menuUrl": "https://hango.live/venue/san-pietro"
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
    "menuUrl": "https://hango.live/venue/fior-di-latte-las-mercedes"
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
    "menuUrl": "https://hango.live/venue/jjjardin"
  },
  {
    "name": "Sanza Cucina Italiana",
    "kind": "italiana",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "Chuao",
    "hours": null,
    "lat": 10.481272,
    "lng": -66.841724,
    "source": "https://hango.live/venue/sanza-chuao",
    "dishes": [
      "Pappardelle con osobuco",
      "Risotto",
      "Pizza artesanal"
    ],
    "galleryUrl": "https://hango.live/venue/sanza-chuao",
    "menuUrl": "https://hango.live/venue/sanza-chuao"
  },
  {
    "name": "El Tizón Restaurant (CCCT)",
    "kind": "parrilla",
    "city": "Caracas",
    "country": "Venezuela",
    "zone": "Baruta",
    "address": "PB CCCT, Chuao",
    "hours": null,
    "lat": 10.485354,
    "lng": -66.855039,
    "source": "https://hango.live/venue/el-tizon-ccct",
    "dishes": [
      "Causas",
      "Flautas",
      "Anticuchos"
    ],
    "galleryUrl": "https://hango.live/venue/el-tizon-ccct",
    "menuUrl": "https://hango.live/venue/el-tizon-ccct"
  }
];
