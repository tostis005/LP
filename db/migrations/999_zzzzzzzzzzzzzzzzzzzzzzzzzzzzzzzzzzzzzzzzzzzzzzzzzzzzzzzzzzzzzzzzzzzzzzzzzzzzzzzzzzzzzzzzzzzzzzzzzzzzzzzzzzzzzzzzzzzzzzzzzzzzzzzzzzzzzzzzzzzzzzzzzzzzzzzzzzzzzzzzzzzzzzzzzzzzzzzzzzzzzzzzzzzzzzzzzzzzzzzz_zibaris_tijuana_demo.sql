-- Zibaris Hospitality: sourced native catalog for the Tijuana demo.
-- Existing showcase records retain their IDs, memberships and loyalty programs.
-- Sources: official group pages and Uber Eats published delivery menus (MXN).
-- Unknown coordinates and opening hours are left null rather than invented.
DO $zibaris$
DECLARE r jsonb; l jsonb; bid uuid; lid uuid; d jsonb := $data$[
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "name": "Mantequilla",
    "description": "Brunch de inspiración californiana con sabores mexicanos, chilaquiles, desayunos dulces y café.",
    "accent": "#D99A22",
    "cover": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/22eea430-f440-47a4-a248-a573d8ca6257/manmod.png",
    "reward": "Demostración: Bebida de cortesía",
    "cost": 5,
    "locations": [
      {
        "name": "Mantequilla · Cacho",
        "address": "Av. Colima 2292, Col. Madero, 22040",
        "lat": 32.5219779,
        "lng": -117.028914,
        "published_hours": "Lun–vie 08:30–12:45; sáb–dom 08:30–13:45",
        "match": "colima",
        "precision": "address"
      },
      {
        "name": "Mantequilla · Hipódromo",
        "address": "Av. Tapachula 398, Chapultepec Este, 22020",
        "lat": 32.508167,
        "lng": -116.999757,
        "published_hours": "Lun–sáb 08:30–12:45; dom 08:30–13:45",
        "match": null,
        "precision": null
      },
      {
        "name": "Mantequilla · Península",
        "address": "Vía Rápida Oriente 15000, 22110",
        "lat": 32.5136526,
        "lng": -116.9656266,
        "published_hours": null,
        "match": null,
        "precision": null
      },
      {
        "name": "Mantequilla · Culinary",
        "address": "P.º del Río 7124, Río Tijuana 3a. Etapa, 22226",
        "lat": 32.4801825,
        "lng": -116.9265753,
        "published_hours": null,
        "match": null,
        "precision": null
      }
    ],
    "profile": {
      "links": [
        {
          "id": "f6000000-0000-4000-8000-000000000001",
          "type": "web",
          "label": "Web oficial",
          "url": "https://www.zibarishospitality.com/mantequilla",
          "visible": true
        },
        {
          "id": "f6000000-0000-4000-8000-000000000002",
          "type": "orders",
          "label": "Menú y pedidos",
          "url": "https://www.ubereats.com/mx/store/mantequilla-cacho/KFL4tpUVSM6bnK9qBWX_Ug",
          "visible": true
        },
        {
          "id": "f5400000-0000-4000-8000-000000000015",
          "type": "instagram",
          "label": "Instagram",
          "url": "https://www.instagram.com/mantequillamx/",
          "visible": true
        },
        {
          "id": "f5400000-0000-4000-8000-000000000016",
          "type": "custom",
          "label": "Carta completa y enlaces",
          "url": "https://linktr.ee/mantequillamx",
          "visible": true
        },
        {
          "id": "f5400000-0000-4000-8000-000000000017",
          "type": "orders",
          "label": "Pedidos a domicilio",
          "url": "https://www.rappi.com.mx/restaurantes/1930441708-mantequilla",
          "visible": true
        }
      ],
      "wifi": {
        "enabled": false,
        "ssid": "",
        "password": "",
        "access": "member"
      },
      "gallery": [
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/22eea430-f440-47a4-a248-a573d8ca6257/manmod.png",
          "alt": "Brunch de Mantequilla · web oficial"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1775512451551-SRG8UAYY4KU2PK6FDGH1/Mantequilla%2BCacho%2B-%2BMar24-19-Edit.jpg",
          "alt": "Chilaquiles de Mantequilla Cacho · web oficial"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1775511881287-9P9KLP59D3DN5XS9NE8L/Mantequilla%2BCacho%2B-%2BMar24-18-Edit.jpg",
          "alt": "Hotcakes de Mantequilla Cacho · web oficial"
        }
      ]
    },
    "menu": {
      "languages": [
        "es"
      ],
      "default_language": "es",
      "published": true,
      "categories": [
        {
          "id": "f6000000-0000-4000-8000-000000000003",
          "translations": {
            "es": {
              "name": "Chilaquiles"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-00000000000a",
              "translations": {
                "es": {
                  "name": "Chilaquiles Chipotle",
                  "description": "Con huevo y frijoles. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 23900,
              "image_url": "https://images.rappi.com.mx/products/aeb2b2b7-1771-4e03-b15c-c34e7309411c.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000005",
              "translations": {
                "es": {
                  "name": "Chilaquiles Morita Jengibre",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 23900,
              "image_url": "/catalog/menu/chilaquiles.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000006",
              "translations": {
                "es": {
                  "name": "Chilaquiles Poblanos",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 23900,
              "image_url": "/catalog/menu/chilaquiles.webp",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-00000000000b",
              "translations": {
                "es": {
                  "name": "Birria Kiles",
                  "description": "Con birria y huevo. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 31500,
              "image_url": "https://images.rappi.com.mx/products/2e984e0f-b569-4c08-b516-4d6c6ebf343f.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000008",
              "translations": {
                "es": {
                  "name": "Brioche de Chilaquiles",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 27900,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000009",
          "translations": {
            "es": {
              "name": "French toast y pancakes"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-00000000000e",
              "translations": {
                "es": {
                  "name": "French Toast",
                  "description": "Brioche, fresas y mascarpone. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 27500,
              "image_url": "https://images.rappi.com.mx/products/fcd32d92-bda7-4c37-81b8-bf7935e7e797.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-00000000000d",
              "translations": {
                "es": {
                  "name": "Hot Cakes",
                  "description": "Fruta y mascarpone. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 21500,
              "image_url": "https://images.rappi.com.mx/products/770a0231-a1ac-434e-a394-3235202a6f46.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-000000000005",
              "translations": {
                "es": {
                  "name": "All American",
                  "description": "Hot cakes con acompañamientos salados. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 29900,
              "image_url": "https://images.rappi.com.mx/products/c924ddf8-f467-4fd0-8622-5f7063eaace8.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-00000000000d",
          "translations": {
            "es": {
              "name": "Desayunos y omelettes"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000008",
              "translations": {
                "es": {
                  "name": "Omelette Mantequilla",
                  "description": "Salchicha, tocino y queso. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 30500,
              "image_url": "https://images.rappi.com.mx/products/c2972d4c-60b7-4241-8189-443b8c421ffb.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000000f",
              "translations": {
                "es": {
                  "name": "Omelette de Claras",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 26000,
              "image_url": "/catalog/menu/omelette.webp",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-000000000006",
              "translations": {
                "es": {
                  "name": "Gran Eslam",
                  "description": "Huevos, tocino, jamón y pan francés. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 29900,
              "image_url": "https://images.rappi.com.mx/products/c6cdb0fd-b173-4249-a77f-ff71d2d4bfd0.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000011",
              "translations": {
                "es": {
                  "name": "Egg Sandwich",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 28900,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000012",
              "translations": {
                "es": {
                  "name": "Salmon Toast",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 27000,
              "image_url": null,
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-000000000004",
              "translations": {
                "es": {
                  "name": "Burrito de Machaca",
                  "description": "Machaca y huevo en tortilla de harina. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 25900,
              "image_url": "https://images.rappi.com.mx/products/96a7f818-0cb8-4f8f-91fc-5abfb88530c9.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000014",
              "translations": {
                "es": {
                  "name": "Taco de Birria",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 9900,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000015",
              "translations": {
                "es": {
                  "name": "Fruta de Temporada",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 21900,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000016",
          "translations": {
            "es": {
              "name": "Café y bebidas"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-000000000017",
              "translations": {
                "es": {
                  "name": "Latte",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 7800,
              "image_url": "/catalog/menu/latte.webp",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-000000000013",
              "translations": {
                "es": {
                  "name": "Chai Latte 355 ml",
                  "description": "Frío o caliente. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 10900,
              "image_url": "https://images.rappi.com.mx/products/65f418e7-1b9c-4886-bff7-f0349bb555b9.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000019",
              "translations": {
                "es": {
                  "name": "Espresso Americano",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 7500,
              "image_url": "/catalog/menu/cafe-filtrado.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000001a",
              "translations": {
                "es": {
                  "name": "Jugo de Naranja",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 9000,
              "image_url": "/catalog/menu/jugo-naranja.webp",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000001",
          "translations": {
            "es": {
              "name": "Panadería"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000002",
              "translations": {
                "es": {
                  "name": "Rol de Guayaba",
                  "description": "Hojaldre con guayaba. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 9500,
              "image_url": "https://images.rappi.com.mx/products/01304d53-e77a-49ac-944c-75fe29fdfae5.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-00000000000f",
          "translations": {
            "es": {
              "name": "Toast & Etc"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000010",
              "translations": {
                "es": {
                  "name": "Avocado Toast",
                  "description": "Aguacate, ricotta y huevo. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 25900,
              "image_url": "https://images.rappi.com.mx/products/115a050a-f635-4185-847a-7e3d19c18201.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000011",
          "translations": {
            "es": {
              "name": "Cafés y bebidas"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000012",
              "translations": {
                "es": {
                  "name": "Jugo Verde 355 ml",
                  "description": "Jugo de la casa. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 7500,
              "image_url": "https://images.rappi.com.mx/products/dddbb359-6f8f-490d-8692-81492a40cb5e.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        }
      ]
    }
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "name": "Saketori-Ya",
    "description": "Izakaya de cocina japonesa con sushi, ramen, donburi y un ambiente inspirado en la música hi-fi.",
    "accent": "#A91D25",
    "cover": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/15afc0c9-5351-41bc-b384-4d8b12472a24/fono.png",
    "reward": "Demostración: Edamames",
    "cost": 8,
    "locations": [
      {
        "name": "Saketori-Ya · Hipódromo",
        "address": "Av. Tapachula 7, Chapultepec Este, 22020",
        "lat": 32.5082077,
        "lng": -116.9996823,
        "published_hours": null,
        "match": null,
        "precision": null
      },
      {
        "name": "Saketori-Ya · Culinary",
        "address": "P.º del Río 7124, Río Tijuana 3a. Etapa, 22226",
        "lat": 32.4801825,
        "lng": -116.9265753,
        "published_hours": null,
        "match": null,
        "precision": null
      },
      {
        "name": "Saketori-Ya · Cacho",
        "address": "Av. Colima 2292, Col. Madero, 22040",
        "lat": 32.5219779,
        "lng": -117.028914,
        "published_hours": "Lun–jue 13:30–22:00; vie 13:30–23:00; sáb 14:00–23:00; dom 14:00–22:00",
        "match": null,
        "precision": null
      }
    ],
    "profile": {
      "links": [
        {
          "id": "f6000000-0000-4000-8000-00000000001b",
          "type": "web",
          "label": "Web oficial",
          "url": "https://www.zibarishospitality.com/galeria",
          "visible": true
        },
        {
          "id": "f6000000-0000-4000-8000-00000000001c",
          "type": "orders",
          "label": "Menú y pedidos",
          "url": "https://www.ubereats.com/mx/store/saketori-ya-culinari/3N64icpGW6qa9SaoBGuQxw",
          "visible": true
        },
        {
          "id": "f5400000-0000-4000-8000-00000000002a",
          "type": "instagram",
          "label": "Instagram",
          "url": "https://www.instagram.com/saketoriyamx/",
          "visible": true
        },
        {
          "id": "f5400000-0000-4000-8000-00000000002b",
          "type": "custom",
          "label": "Carta completa y enlaces",
          "url": "https://linktr.ee/saketoriyamx",
          "visible": true
        },
        {
          "id": "f5400000-0000-4000-8000-00000000002c",
          "type": "orders",
          "label": "Pedidos a domicilio",
          "url": "https://www.rappi.com.mx/restaurantes/1930470144-saketori-ya",
          "visible": true
        }
      ],
      "wifi": {
        "enabled": false,
        "ssid": "",
        "password": "",
        "access": "member"
      },
      "gallery": [
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/15afc0c9-5351-41bc-b384-4d8b12472a24/fono.png",
          "alt": "Fachada Saketori-Ya · web oficial"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/09f5a515-a128-4fb2-920a-6e900f612510/2.png",
          "alt": "Barra japonesa y vinilos · web oficial"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/06a9db60-6f07-45a3-a130-10fd10a3605c/3.png",
          "alt": "Nigiris · web oficial"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/07f5a43b-78f8-4708-8218-ed3fc815dbbe/4.png",
          "alt": "Rollos de sushi · web oficial"
        }
      ]
    },
    "menu": {
      "languages": [
        "es"
      ],
      "default_language": "es",
      "published": true,
      "categories": [
        {
          "id": "f6000000-0000-4000-8000-00000000001d",
          "translations": {
            "es": {
              "name": "Entradas"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-00000000001e",
              "translations": {
                "es": {
                  "name": "Edamames",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 11000,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000001f",
              "translations": {
                "es": {
                  "name": "Gyozas (6 pz)",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 18900,
              "image_url": "/catalog/menu/gyozas.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000020",
              "translations": {
                "es": {
                  "name": "Camarones Roca",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 24500,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000021",
              "translations": {
                "es": {
                  "name": "Sopa Miso",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 9900,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000022",
          "translations": {
            "es": {
              "name": "Rollos clásicos y tradicionales"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-00000000001c",
              "translations": {
                "es": {
                  "name": "Chronic Atún",
                  "description": "Atún picante y camarón tempura. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 29000,
              "image_url": "https://images.rappi.com.mx/products/52ec77e0-44fb-4123-aa9a-b69b49543e09.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000024",
              "translations": {
                "es": {
                  "name": "Shrimp Tempura",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 22500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000025",
              "translations": {
                "es": {
                  "name": "Spicy Tuna",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 25900,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-00000000001b",
              "translations": {
                "es": {
                  "name": "Sun Kist",
                  "description": "Salmón, camarón y aguacate. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 28500,
              "image_url": "https://images.rappi.com.mx/products/c4dd3ef5-2e6a-41a0-bc3d-4245f8c80d09.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000027",
              "translations": {
                "es": {
                  "name": "Pink Floyd",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 39500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000028",
              "translations": {
                "es": {
                  "name": "Don Katun",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 30500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000029",
              "translations": {
                "es": {
                  "name": "Tuna Lemon",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 31500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000002a",
              "translations": {
                "es": {
                  "name": "California",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 16500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000002b",
              "translations": {
                "es": {
                  "name": "California Especial",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 18500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000002c",
              "translations": {
                "es": {
                  "name": "California Panko",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 24500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000002d",
              "translations": {
                "es": {
                  "name": "California VIP",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 21500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-00000000002e",
          "translations": {
            "es": {
              "name": "Rollos premium"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-00000000002f",
              "translations": {
                "es": {
                  "name": "Tuna King",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 39900,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000030",
              "translations": {
                "es": {
                  "name": "Salmon Queen",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 37500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000031",
              "translations": {
                "es": {
                  "name": "Hamachichi",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 39500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000032",
              "translations": {
                "es": {
                  "name": "María Proteina",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 32000,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000033",
              "translations": {
                "es": {
                  "name": "Zenviche Salmón 2.0",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 31500,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000034",
              "translations": {
                "es": {
                  "name": "Kani Flama",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 32300,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000035",
              "translations": {
                "es": {
                  "name": "Doble Tuna Trufa",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 38900,
              "image_url": "/catalog/menu/sushi-roll.webp",
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000036",
          "translations": {
            "es": {
              "name": "Ramen y donburi"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000020",
              "translations": {
                "es": {
                  "name": "Ramen Clásico",
                  "description": "Fideos, huevo, cerdo y nori. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 25000,
              "image_url": "https://images.rappi.com.mx/products/84d263f2-343b-48f0-8852-ce8e50ed5ae8.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-00000000001f",
              "translations": {
                "es": {
                  "name": "Ramen Diablo",
                  "description": "Pork belly, chistorra y chile morita. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 27500,
              "image_url": "https://images.rappi.com.mx/products/15208cb0-959b-4ea1-9b25-9c5037c79219.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000039",
              "translations": {
                "es": {
                  "name": "Donburi Camarones Roca",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 26900,
              "image_url": null,
              "available": true
            },
            {
              "id": "f5400000-0000-4000-8000-000000000022",
              "translations": {
                "es": {
                  "name": "Donburi Teriyaki",
                  "description": "Arroz con pollo teriyaki y vegetales. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 22500,
              "image_url": "https://images.rappi.com.mx/products/ec87daaa-fdaf-4b6a-95c1-7682443b2dfe.png?d=640x640&e=webp&q=85",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000003b",
              "translations": {
                "es": {
                  "name": "Donburi KFC",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 21900,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000018",
          "translations": {
            "es": {
              "name": "Baos"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000019",
              "translations": {
                "es": {
                  "name": "Bao Pork Belly",
                  "description": "Cerdo y salsa hoisin. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 7800,
              "image_url": "https://images.rappi.com.mx/products/0521d9d9-7633-406b-a2b7-306b50e1a388.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-00000000001a",
          "translations": {
            "es": {
              "name": "Rollos"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-00000000001d",
              "translations": {
                "es": {
                  "name": "Habanero Roll",
                  "description": "Atún, kampachi y habanero. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 31500,
              "image_url": "https://images.rappi.com.mx/products/c52961a7-f4e0-4bbb-86ea-27b6ef75b055.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000023",
          "translations": {
            "es": {
              "name": "Nigiris"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000024",
              "translations": {
                "es": {
                  "name": "Nigiri Salmón",
                  "description": "Dos piezas. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 10000,
              "image_url": "https://images.rappi.com.mx/products/8e02d2bb-862d-4c62-84ea-008e1e20c21c.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000025",
          "translations": {
            "es": {
              "name": "Sashimis"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000026",
              "translations": {
                "es": {
                  "name": "Sashimi Salmón",
                  "description": "Cinco piezas. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 27800,
              "image_url": "https://images.rappi.com.mx/products/a02aed59-1147-4aa0-aa6e-bbadb0b4d3cc.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000027",
          "translations": {
            "es": {
              "name": "Postres"
            }
          },
          "items": [
            {
              "id": "f5400000-0000-4000-8000-000000000028",
              "translations": {
                "es": {
                  "name": "Borrachito de Dátil",
                  "description": "Con helado de vainilla. Precio de referencia de pedido a domicilio."
                }
              },
              "price_cents": 16800,
              "image_url": "https://images.rappi.com.mx/products/1da59c94-b14a-48a8-8799-1dc4258e9033.png?d=640x640&e=webp&q=85",
              "available": true
            }
          ]
        }
      ]
    }
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "name": "Ziba Mediterráneo",
    "description": "Cocina mediterránea contemporánea, hummus, pan pita, gyros, ensaladas y bowls.",
    "accent": "#244D83",
    "cover": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/fe6737e8-81b4-4083-bd53-09cc2bb7db44/ENE2026%2B-%2BZiba-26.jpg",
    "reward": "Demostración: Postre de la casa",
    "cost": 8,
    "locations": [
      {
        "name": "Ziba Mediterráneo · Cacho",
        "address": "Av. Colima 2292, Col. Madero (Cacho)",
        "lat": 32.5219779,
        "lng": -117.028914,
        "published_hours": "Lun–jue 13:15–22:00; vie 13:15–23:00; sáb 14:00–23:00; dom 14:00–22:00",
        "match": "colima",
        "precision": "address"
      },
      {
        "name": "Ziba Mediterráneo · Hipódromo",
        "address": "Av. Tapachula 7, Chapultepec Este",
        "lat": 32.5082077,
        "lng": -116.9996823,
        "published_hours": null,
        "match": null
      }
    ],
    "profile": {
      "links": [
        {
          "id": "f6000000-0000-4000-8000-00000000003c",
          "type": "web",
          "label": "Web oficial",
          "url": "https://www.zibarishospitality.com/ziba-mediterrneo",
          "visible": true
        },
        {
          "id": "f6000000-0000-4000-8000-00000000003d",
          "type": "orders",
          "label": "Menú y pedidos",
          "url": "https://www.ubereats.com/mx/store/ziba-mediterraneocacho/CuNqX0umSIWKy1C49Ze7-A",
          "visible": true
        }
      ],
      "wifi": {
        "enabled": false,
        "ssid": "",
        "password": "",
        "access": "member"
      },
      "gallery": [
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/fe6737e8-81b4-4083-bd53-09cc2bb7db44/ENE2026%2B-%2BZiba-26.jpg",
          "alt": "Mesa de Ziba · web oficial"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/c94755ea-b2d8-401d-bc59-d2931609310f/ENE2026%2B-%2BZiba-4.jpg",
          "alt": "Especialidades mediterráneas · web oficial"
        },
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
    "menu": {
      "languages": [
        "es"
      ],
      "default_language": "es",
      "published": true,
      "categories": [
        {
          "id": "f6000000-0000-4000-8000-00000000003e",
          "translations": {
            "es": {
              "name": "Hummus y mezzes"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-00000000003f",
              "translations": {
                "es": {
                  "name": "Hummus clásico",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 22500,
              "image_url": "/catalog/menu/hummus.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000040",
              "translations": {
                "es": {
                  "name": "Hummus Fries",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 16000,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000041",
              "translations": {
                "es": {
                  "name": "Pan pita (3 piezas)",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 5800,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000042",
          "translations": {
            "es": {
              "name": "Gyros"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-000000000043",
              "translations": {
                "es": {
                  "name": "Gyro Clásico",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 38500,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000044",
              "translations": {
                "es": {
                  "name": "Gyro Pollo Asado",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 38500,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000045",
          "translations": {
            "es": {
              "name": "Bowls"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-000000000046",
              "translations": {
                "es": {
                  "name": "Pechuga Asada Bowl",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 38500,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000047",
              "translations": {
                "es": {
                  "name": "Gyro Bowl",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 38500,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-000000000048",
              "translations": {
                "es": {
                  "name": "Salmón a las Brasas Bowl",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 29800,
              "image_url": null,
              "available": true
            }
          ]
        },
        {
          "id": "f6000000-0000-4000-8000-000000000049",
          "translations": {
            "es": {
              "name": "Vegetales y ensaladas"
            }
          },
          "items": [
            {
              "id": "f6000000-0000-4000-8000-00000000004a",
              "translations": {
                "es": {
                  "name": "Coliflor Frita Asada",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal."
                }
              },
              "price_cents": 28500,
              "image_url": null,
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000004b",
              "translations": {
                "es": {
                  "name": "La Caesar's",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 27000,
              "image_url": "/catalog/menu/ensalada.webp",
              "available": true
            },
            {
              "id": "f6000000-0000-4000-8000-00000000004c",
              "translations": {
                "es": {
                  "name": "Ensalada Griega",
                  "description": "Precio de referencia del menú a domicilio; puede variar por sucursal. Fotografía gastronómica ilustrativa."
                }
              },
              "price_cents": 27000,
              "image_url": "/catalog/menu/ensalada.webp",
              "available": true
            }
          ]
        }
      ]
    }
  }
]$data$::jsonb;
BEGIN
 FOR r IN SELECT value FROM jsonb_array_elements(d) LOOP
  SELECT id INTO bid FROM public.businesses WHERE slug=r->>'slug';
  IF bid IS NULL THEN
   IF EXISTS (SELECT 1 FROM public.businesses b JOIN public.business_locations x ON x.business_id=b.id WHERE lower(b.name)=lower(r->>'name') AND lower(x.city)='tijuana') THEN
    RAISE NOTICE 'Independent merchant already exists: %',r->>'name'; CONTINUE;
   END IF;
   INSERT INTO public.businesses(name,slug,category,description,currency,accent_color,card_photo_url,card_text,card_title_font,card_text_color,stamp_color,stamp_icon,active,public_listing,shared_locations)
   VALUES(r->>'name',r->>'slug','Restaurante',r->>'description','MXN',r->>'accent',r->>'cover','Vuelve por más','rounded','#ffffff','#ffffff','restaurante',true,true,true) RETURNING id INTO bid;
  ELSE
   UPDATE public.businesses SET name=r->>'name',description=r->>'description',accent_color=r->>'accent',card_photo_url=r->>'cover',active=true,public_listing=true,shared_locations=true WHERE id=bid;
  END IF;
  INSERT INTO public.business_slug_aliases(alias,business_id) VALUES(r->>'slug',bid) ON CONFLICT DO NOTHING;
  INSERT INTO public.loyalty_programs(business_id,type,reward_label,reward_cost,cashback_bps,points_per_euro,max_stamps_per_action)
   VALUES(bid,'stamps',r->>'reward',(r->>'cost')::int,500,1,1) ON CONFLICT(business_id) DO NOTHING;
  FOR l IN SELECT value FROM jsonb_array_elements(r->'locations') LOOP
   SELECT id INTO lid FROM public.business_locations WHERE business_id=bid AND (name=l->>'name' OR lower(trim(address))=lower(trim(l->>'address')) OR (l->>'match' IS NOT NULL AND lower(address) LIKE '%'||(l->>'match')||'%')) ORDER BY id LIMIT 1;
   IF lid IS NULL THEN
    INSERT INTO public.business_locations(business_id,name,address,city,country,lat,lng,visible,published_hours,coordinate_precision)
    VALUES(bid,l->>'name',l->>'address','Tijuana','México',(l->>'lat')::double precision,(l->>'lng')::double precision,true,l->>'published_hours',l->>'precision');
   ELSE
    UPDATE public.business_locations SET name=l->>'name',address=l->>'address',city='Tijuana',country='México',lat=coalesce((l->>'lat')::double precision,lat),lng=coalesce((l->>'lng')::double precision,lng),visible=true,published_hours=coalesce(l->>'published_hours',published_hours),coordinate_precision=coalesce(l->>'precision',coordinate_precision) WHERE id=lid;
   END IF;
  END LOOP;
  INSERT INTO public.business_profile_extras(business_id,document) VALUES(bid,r->'profile') ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=public.business_profile_extras.version+1;
  INSERT INTO public.business_menus(business_id,document) VALUES(bid,r->'menu') ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=public.business_menus.version+1;
 END LOOP;
END $zibaris$;
