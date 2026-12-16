-- Tijuana: two native brand cards, preserving the existing Mantequilla Cacho business and memberships.
-- Source: Zibaris Hospitality official brand pages and official Linktree branch links.
-- Menu selections, photos and reference MXN delivery prices: Rappi Culinary.
-- Branch-specific menus may differ (Península has a separate official menu).
-- Demo loyalty configurations are not merchant-authorized offers.
DO $tijuana$
DECLARE d jsonb := $catalog$[
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "alias": "showcase-tijuana-mantequilla",
    "name": "Mantequilla",
    "description": "Desayunos, brunch, café y panadería en Tijuana.",
    "color": "#a16e13",
    "text": "Mucho brunch",
    "logo": null,
    "cover": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/22eea430-f440-47a4-a248-a573d8ca6257/manmod.png",
    "reward": "Demostración: Bebida de cortesía",
    "cost": 5,
    "locations": [
      {
        "key": "cacho",
        "name": "Mantequilla · Cacho",
        "address": "Av. Colima 2292, Col. Madero, 22040",
        "lat": 32.5219779,
        "lng": -117.028914,
        "hours": "Lun–vie 08:30–12:45; sáb–dom 08:30–13:45",
        "precision": "address"
      },
      {
        "key": "hipodromo",
        "name": "Mantequilla · Hipódromo",
        "address": "Av. Tapachula 398, Chapultepec Este, 22020",
        "lat": 32.508167,
        "lng": -116.999757,
        "hours": "Lun–sáb 08:30–12:45; dom 08:30–13:45",
        "precision": null
      },
      {
        "key": "peninsula",
        "name": "Mantequilla · Península",
        "address": "Vía Rápida Oriente 15000, 22110",
        "lat": 32.5136526,
        "lng": -116.9656266,
        "hours": null,
        "precision": null
      },
      {
        "key": "culinary",
        "name": "Mantequilla · Culinary",
        "address": "P.º del Río 7124, Río Tijuana 3a. Etapa, 22226",
        "lat": 32.4801825,
        "lng": -116.9265753,
        "hours": null,
        "precision": null
      }
    ],
    "menu": {
      "languages": [
        "es"
      ],
      "default_language": "es",
      "published": true,
      "categories": [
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
          "id": "f5400000-0000-4000-8000-000000000003",
          "translations": {
            "es": {
              "name": "Mucho Brunch"
            }
          },
          "items": [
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
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000007",
          "translations": {
            "es": {
              "name": "Omelettes"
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
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000009",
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
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-00000000000c",
          "translations": {
            "es": {
              "name": "French & Pancakes"
            }
          },
          "items": [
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
            }
          ]
        }
      ]
    },
    "profile": {
      "links": [
        {
          "id": "f5400000-0000-4000-8000-000000000014",
          "type": "web",
          "label": "Web oficial",
          "url": "https://www.zibarishospitality.com/mantequilla",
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
          "alt": "Brunch Mantequilla"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1775512451551-SRG8UAYY4KU2PK6FDGH1/Mantequilla%2BCacho%2B-%2BMar24-19-Edit.jpg",
          "alt": "Chilaquiles de Mantequilla"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1775511881287-9P9KLP59D3DN5XS9NE8L/Mantequilla%2BCacho%2B-%2BMar24-18-Edit.jpg",
          "alt": "Hot cakes de Mantequilla"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/1595891908404-ZQ4NRWDPKO6BWZ6A2HED/IMG_2275.jpg",
          "alt": "Mesa de brunch"
        }
      ]
    }
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "alias": "showcase-tijuana-saketori",
    "name": "Saketori-Ya",
    "description": "Izakaya japonés, sushi, ramen y hi-fi bar en Tijuana.",
    "color": "#b51228",
    "text": "El pub del barrio",
    "logo": "https://ugc.production.linktr.ee/880d9432-e316-47f5-a055-bb0f5bdea9f4_UtOpCoaQvMI3Lj53UUuQ-MQmuIT8fj3nU37LB.jpeg?io=true&size=avatar-v3_0",
    "cover": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/15afc0c9-5351-41bc-b384-4d8b12472a24/fono.png",
    "reward": "Demostración: Bao Pork Belly",
    "cost": 8,
    "locations": [
      {
        "key": "cacho",
        "name": "Saketori-Ya · Cacho",
        "address": "Av. Colima 2292, Col. Madero, 22040",
        "lat": 32.5219779,
        "lng": -117.028914,
        "hours": "Lun–jue 13:30–22:00; vie 13:30–23:00; sáb 14:00–23:00; dom 14:00–22:00",
        "precision": null
      },
      {
        "key": "hipodromo",
        "name": "Saketori-Ya · Hipódromo",
        "address": "Av. Tapachula 7, Chapultepec Este, 22020",
        "lat": 32.5082077,
        "lng": -116.9996823,
        "hours": null,
        "precision": null
      },
      {
        "key": "culinary",
        "name": "Saketori-Ya · Culinary",
        "address": "P.º del Río 7124, Río Tijuana 3a. Etapa, 22226",
        "lat": 32.4801825,
        "lng": -116.9265753,
        "hours": null,
        "precision": null
      }
    ],
    "menu": {
      "languages": [
        "es"
      ],
      "default_language": "es",
      "published": true,
      "categories": [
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
          "id": "f5400000-0000-4000-8000-00000000001e",
          "translations": {
            "es": {
              "name": "Ramen"
            }
          },
          "items": [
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
            }
          ]
        },
        {
          "id": "f5400000-0000-4000-8000-000000000021",
          "translations": {
            "es": {
              "name": "Donburi"
            }
          },
          "items": [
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
    },
    "profile": {
      "links": [
        {
          "id": "f5400000-0000-4000-8000-000000000029",
          "type": "web",
          "label": "Web oficial",
          "url": "https://www.zibarishospitality.com/galeria",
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
          "alt": "Fachada Saketori-Ya"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/09f5a515-a128-4fb2-920a-6e900f612510/2.png",
          "alt": "Barra de Saketori-Ya"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/06a9db60-6f07-45a3-a130-10fd10a3605c/3.png",
          "alt": "Selección de nigiris"
        },
        {
          "url": "https://images.squarespace-cdn.com/content/v1/5ed82f7a529187029d73d1ca/07f5a43b-78f8-4708-8218-ed3fc815dbbe/4.png",
          "alt": "Rollos de la casa"
        }
      ]
    }
  }
]$catalog$::jsonb;
 r jsonb; l jsonb; bid uuid; lid uuid;
BEGIN
 FOR r IN SELECT value FROM jsonb_array_elements(d) LOOP
  bid:=NULL;
  SELECT id INTO bid FROM public.businesses WHERE slug=r->>'slug';
  IF bid IS NULL THEN
   IF EXISTS(SELECT 1 FROM public.businesses b JOIN public.business_locations x ON x.business_id=b.id
      WHERE lower(x.city)='tijuana' AND regexp_replace(lower(b.name),'[^a-z]','','g') LIKE regexp_replace(lower(r->>'name'),'[^a-z]','','g')||'%') THEN
    RAISE NOTICE 'Existing merchant found for %; review before importing',r->>'name';
    CONTINUE;
   END IF;
   INSERT INTO public.businesses(name,slug,category,description,currency,accent_color,logo_url,card_photo_url,card_text,card_title_font,card_text_color,stamp_color,stamp_icon,stamp_image_url,active,public_listing,shared_locations)
    VALUES(r->>'name',r->>'slug','Restaurante',r->>'description','MXN',r->>'color',r->>'logo',r->>'cover',r->>'text','rounded','#ffffff',r->>'color','restaurante',r->>'logo',true,true,true)
    RETURNING id INTO bid;
  ELSE
   UPDATE public.businesses SET name=r->>'name',description=r->>'description',accent_color=r->>'color',logo_url=coalesce(r->>'logo',logo_url),card_photo_url=r->>'cover',card_text=r->>'text',stamp_color=r->>'color',stamp_image_url=coalesce(r->>'logo',stamp_image_url),active=true,public_listing=true,shared_locations=true WHERE id=bid;
  END IF;
  INSERT INTO public.business_slug_aliases(alias,business_id) VALUES(r->>'alias',bid) ON CONFLICT DO NOTHING;
  IF NOT EXISTS(SELECT 1 FROM public.loyalty_programs WHERE business_id=bid) THEN
   INSERT INTO public.loyalty_programs(business_id,type,reward_label,reward_cost,cashback_bps,points_per_euro,max_stamps_per_action)
    VALUES(bid,'stamps',r->>'reward',(r->>'cost')::integer,500,1,1);
  END IF;
  FOR l IN SELECT value FROM jsonb_array_elements(r->'locations') LOOP
   lid:=NULL;
   SELECT id INTO lid FROM public.business_locations WHERE business_id=bid
    AND (name=l->>'name' OR lower(name) LIKE '%'||(l->>'key')||'%') ORDER BY id LIMIT 1;
   IF lid IS NULL THEN
    INSERT INTO public.business_locations(business_id,name,address,city,country,lat,lng,visible,published_hours,coordinate_precision)
     VALUES(bid,l->>'name',l->>'address','Tijuana','México',(l->>'lat')::double precision,(l->>'lng')::double precision,true,l->>'hours',l->>'precision');
   ELSE
    UPDATE public.business_locations SET name=l->>'name',address=l->>'address',city='Tijuana',country='México',lat=(l->>'lat')::double precision,lng=(l->>'lng')::double precision,visible=true,published_hours=l->>'hours',coordinate_precision=l->>'precision' WHERE id=lid;
   END IF;
   INSERT INTO public.business_slug_aliases(alias,business_id) VALUES((r->>'alias')||'-'||(l->>'key'),bid) ON CONFLICT DO NOTHING;
  END LOOP;
  INSERT INTO public.business_profile_extras(business_id,document) VALUES(bid,r->'profile') ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=public.business_profile_extras.version+1;
  INSERT INTO public.business_menus(business_id,document) VALUES(bid,r->'menu') ON CONFLICT(business_id) DO UPDATE SET document=EXCLUDED.document,version=public.business_menus.version+1;
 END LOOP;
END $tijuana$;
