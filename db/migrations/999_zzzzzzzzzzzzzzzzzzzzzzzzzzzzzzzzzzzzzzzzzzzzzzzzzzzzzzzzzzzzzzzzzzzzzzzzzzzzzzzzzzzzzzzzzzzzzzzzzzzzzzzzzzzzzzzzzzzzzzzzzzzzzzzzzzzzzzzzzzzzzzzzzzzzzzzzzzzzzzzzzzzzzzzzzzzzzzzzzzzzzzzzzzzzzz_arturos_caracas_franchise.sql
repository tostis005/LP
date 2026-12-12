-- Arturo's Caracas metropolitan area: one native business, one shared stamp programme.
-- Sources: https://www.arturos.com.ve/ ; public Arturo's listings on Promly and GuiaPana.
-- Branch hours and prices are reference information; unknown hours remain null. Local food illustrations are identified.
-- Centre Lido is directory-listed but not present in the official delivery selector.
-- This is a proposed loyalty programme, not a merchant-authorized commercial offer.
DO $arturos$
DECLARE bid uuid; l jsonb; d jsonb := $data${
  "locations": [
    {
      "alias": "showcase-arturos-altamira",
      "name": "Arturo’s · Altamira",
      "address": "Av. Francisco de Miranda, cruce 3ª transversal, edificio Mene Grande, PB, Los Palos Grandes, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.496348324,
      "lng": -66.846126592,
      "published_hours": "Lun–Jue 12:00–20:30; Vie–Sáb 11:30–22:00; Dom 12:00–20:30",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-la-urbina",
      "name": "Arturo’s · La Urbina",
      "address": "Calle 10 entre calles 4 y 5, La Urbina, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49035758,
      "lng": -66.80794428,
      "published_hours": "Diario 11:00–00:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-dos-caminos",
      "name": "Arturo’s · Los Dos Caminos",
      "address": "Av. Rómulo Gallegos, frente al C.C. Millenium, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49579648,
      "lng": -66.83260838,
      "published_hours": "Diario 12:00–20:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-sabana-grande",
      "name": "Arturo’s · Sabana Grande",
      "address": "Calle Negrín, bulevar de Sabana Grande, al lado de Banesco, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.4937934,
      "lng": -66.8764058,
      "published_hours": "Diario 10:00–23:30",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-plaza-espana",
      "name": "Arturo’s · Plaza España",
      "address": "Av. Urdaneta, Punceres a Plaza España, nº 50, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.50673974,
      "lng": -66.91013873,
      "published_hours": null,
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-parque-caracas",
      "name": "Arturo’s · Parque Caracas",
      "address": "Av. Vollmer, Centro Parque Caracas, PB, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.50389169,
      "lng": -66.90056918,
      "published_hours": "Diario 10:00–18:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-chaguaramos",
      "name": "Arturo’s · Los Chaguaramos",
      "address": "C.C. Los Chaguaramos, avenida Neverí, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.48633,
      "lng": -66.88439,
      "published_hours": "Lun–Mié 12:00–20:00; Jue 11:00–20:00; Vie–Sáb 11:00–21:00; Dom 12:00–20:00",
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-hatillo",
      "name": "Arturo’s · Paseo El Hatillo",
      "address": "C.C. Paseo El Hatillo, piso 4, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.42362,
      "lng": -66.82407,
      "published_hours": "Diario 10:00–20:00",
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-paraiso",
      "name": "Arturo’s · El Paraíso",
      "address": "Av. José Antonio Páez, El Paraíso, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.4852295,
      "lng": -66.9347144,
      "published_hours": "Diario 11:00–00:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-fuerte-tiuna",
      "name": "Arturo’s · Fuerte Tiuna",
      "address": "Estación de servicio, autopista Valle–Coche, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.45821,
      "lng": -66.91314,
      "published_hours": "Diario 11:00–22:00",
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-victoria-plaza",
      "name": "Arturo’s · Victoria Plaza",
      "address": "Av. Nueva Granada con av. Victoria, C.C. Multiplaza, feria F8, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.48650115,
      "lng": -66.90958101,
      "published_hours": "Lun–Vie 11:00–19:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-gran-cafe",
      "name": "Arturo’s · Gran Café",
      "address": "Av. Abraham Lincoln con San Antonio, C.C. Cristal Plaza, local 7, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49552365,
      "lng": -66.88031295,
      "published_hours": null,
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-tolon",
      "name": "Arturo’s · Tolón",
      "address": "C.C. Tolón Fashion Mall, feria piso 4, local P4-06, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.47977,
      "lng": -66.86095,
      "published_hours": "Lun–Sáb 11:00–20:00; Dom 11:00–19:00",
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-lider",
      "name": "Arturo’s · Líder",
      "address": "C.C. Líder, nivel Plaza P25, av. Francisco de Miranda, La California Norte, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.485737,
      "lng": -66.821596,
      "published_hours": null,
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-los-ruices",
      "name": "Arturo’s · Los Ruices",
      "address": "Av. Francisco de Miranda, cruce con avenida Principal de Los Ruices, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49154425,
      "lng": -66.82899334,
      "published_hours": null,
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-camejo",
      "name": "Arturo’s · Camejo",
      "address": "Esquinas Colón a Camejo, nº 46, edificio La Oficina, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.5032978,
      "lng": -66.9140702,
      "published_hours": null,
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-jesuitas",
      "name": "Arturo’s · Jesuitas",
      "address": "Esquina Jesuítas, avenida Norte, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.50919991,
      "lng": -66.91335298,
      "published_hours": "Lun–Vie 11:00–17:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-chacaito",
      "name": "Arturo’s · Expreso Chacaíto",
      "address": "Centro Expreso, av. Principal de El Bosque, frente a Plaza Brión, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49167828,
      "lng": -66.86759916,
      "published_hours": "Lun–Jue 11:00–19:30; Vie–Sáb 11:00–20:30; Dom 11:00–19:00",
      "coordinate_precision": null
    },
    {
      "alias": "showcase-arturos-ccct",
      "name": "Arturo’s · CCCT",
      "address": "Centro Ciudad Comercial Tamanaco, nivel C1, Chuao, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.48519392,
      "lng": -66.85519226,
      "published_hours": null,
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-sambil",
      "name": "Arturo’s · Sambil Chacao",
      "address": "C.C. Sambil Caracas, nivel Diversión, D-R2, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49105318,
      "lng": -66.85447692,
      "published_hours": null,
      "coordinate_precision": "address"
    },
    {
      "alias": "showcase-arturos-lido",
      "name": "Arturo’s · Centro Lido",
      "address": "Centro Lido, av. Francisco de Miranda, nivel feria, local F-0, El Rosal, Caracas, Venezuela",
      "city": "Caracas",
      "country": "Venezuela",
      "lat": 10.49114296,
      "lng": -66.86251571,
      "published_hours": null,
      "coordinate_precision": "address"
    }
  ],
  "profile": {
    "links": [
      {
        "id": "f3000000-0000-4000-8000-000000000022",
        "type": "web",
        "label": "Web oficial",
        "url": "https://www.arturos.com.ve/",
        "visible": true
      },
      {
        "id": "f3000000-0000-4000-8000-0000000000e1",
        "type": "instagram",
        "label": "Instagram",
        "url": "https://www.instagram.com/arturosdeverdad/",
        "visible": true
      },
      {
        "id": "f3000000-0000-4000-8000-0000000000e2",
        "type": "orders",
        "label": "Pedidos a domicilio",
        "url": "https://delivery.arturos.com.ve/",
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
        "url": "https://storage.googleapis.com/aur-sitemap-img/gallery/arturos-10/e013494c79e5.jpg",
        "alt": "Arturo’s Los Chaguaramos"
      },
      {
        "url": "https://storage.googleapis.com/aur-sitemap-img/gallery/arturos-sabana-grande/dea618ffd775.jpg",
        "alt": "Arturo’s Sabana Grande"
      },
      {
        "url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-sabana-grande/ca1a4ef78841.jpg",
        "alt": "Fiesta Icónico de Arturo’s"
      },
      {
        "url": "https://www.arturos.com.ve/Assets/pechuga.webp",
        "alt": "Pechuga de pollo Arturo’s"
      },
      {
        "url": "/catalog/reference/pollo.webp",
        "alt": "Imagen gastronómica ilustrativa: pollo"
      },
      {
        "url": "/catalog/menu/papas-fritas.webp",
        "alt": "Imagen gastronómica ilustrativa: papas fritas"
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
        "id": "f3000000-0000-4000-8000-000000000001",
        "translations": {
          "es": {
            "name": "Combos de pollo"
          }
        },
        "items": [
          {
            "id": "f3000000-0000-4000-8000-000000000002",
            "translations": {
              "es": {
                "name": "Combo Jumbo",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 1149,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/6b3c4b523de2.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000003",
            "translations": {
              "es": {
                "name": "Combo Súper",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 899,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/e90b6e0300e0.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000004",
            "translations": {
              "es": {
                "name": "Combo Gigante",
                "description": "Precio orientativo en USD; confirma con el establecimiento."
              }
            },
            "price_cents": 1249,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/175775ad8703.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000005",
            "translations": {
              "es": {
                "name": "Combo Muslos",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 899,
            "image_url": "/catalog/reference/pollo.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000006",
            "translations": {
              "es": {
                "name": "Combo Alas",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 899,
            "image_url": "/catalog/reference/pollo.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000007",
            "translations": {
              "es": {
                "name": "Vuela Pack",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 599,
            "image_url": "/catalog/reference/pollo.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000008",
            "translations": {
              "es": {
                "name": "Pana 6",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 599,
            "image_url": "/catalog/reference/pollo.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000009",
            "translations": {
              "es": {
                "name": "Pana 4",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 399,
            "image_url": "/catalog/reference/pollo.webp",
            "available": true
          }
        ]
      },
      {
        "id": "f3000000-0000-4000-8000-00000000000a",
        "translations": {
          "es": {
            "name": "Hamburguesas y crunch"
          }
        },
        "items": [
          {
            "id": "f3000000-0000-4000-8000-00000000000b",
            "translations": {
              "es": {
                "name": "Combo Mayo Crunch",
                "description": "Precio publicado de referencia; puede variar por local."
              }
            },
            "price_cents": 499,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/86aa14308ba5.png",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000000c",
            "translations": {
              "es": {
                "name": "Combo Doble Mayo Crunch",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 599,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/28ca731ead1f.png",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000000d",
            "translations": {
              "es": {
                "name": "Combo Pana Crunch",
                "description": "Precio orientativo en USD; confirma con el establecimiento."
              }
            },
            "price_cents": 499,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/fb67dd621f54.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000000e",
            "translations": {
              "es": {
                "name": "Combo Doble Pana Crunch",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 599,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/f5cc62e69247.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000000f",
            "translations": {
              "es": {
                "name": "Mayo Crunch",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 299,
            "image_url": "/catalog/menu/hamburguesa.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000010",
            "translations": {
              "es": {
                "name": "Doble Mayo Crunch",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 399,
            "image_url": "/catalog/menu/hamburguesa.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000011",
            "translations": {
              "es": {
                "name": "Pana Crunch",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 299,
            "image_url": "/catalog/menu/hamburguesa.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000012",
            "translations": {
              "es": {
                "name": "Doble Pana Crunch",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 399,
            "image_url": "/catalog/menu/hamburguesa.webp",
            "available": true
          }
        ]
      },
      {
        "id": "f3000000-0000-4000-8000-000000000013",
        "translations": {
          "es": {
            "name": "Nuggets y alitas"
          }
        },
        "items": [
          {
            "id": "f3000000-0000-4000-8000-000000000014",
            "translations": {
              "es": {
                "name": "Combo Nuggets",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 499,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/3852a8a8f89d.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000015",
            "translations": {
              "es": {
                "name": "Alitas BBQ",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 699,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/cd7dd5a361c6.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000016",
            "translations": {
              "es": {
                "name": "10 alitas",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 749,
            "image_url": "/catalog/reference/pollo.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000017",
            "translations": {
              "es": {
                "name": "20 nuggets",
                "description": "Precio publicado de referencia; puede variar por local. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 999,
            "image_url": "/catalog/monterrey-menu/chicken-tenders.webp",
            "available": true
          }
        ]
      },
      {
        "id": "f3000000-0000-4000-8000-000000000018",
        "translations": {
          "es": {
            "name": "Para compartir"
          }
        },
        "items": [
          {
            "id": "f3000000-0000-4000-8000-000000000019",
            "translations": {
              "es": {
                "name": "Fiesta Icónico",
                "description": "Precio orientativo en USD; confirma con el establecimiento."
              }
            },
            "price_cents": 1999,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-sabana-grande/ca1a4ef78841.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000001a",
            "translations": {
              "es": {
                "name": "Combo Barquisimeto",
                "description": "Precio orientativo en USD; confirma con el establecimiento."
              }
            },
            "price_cents": 799,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-sabana-grande/e63a2d2b8404.png",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000001b",
            "translations": {
              "es": {
                "name": "Banquetazo",
                "description": "Precio orientativo en USD; confirma con el establecimiento."
              }
            },
            "price_cents": 2999,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-sabana-grande/0add16f098be.jpg",
            "available": true
          }
        ]
      },
      {
        "id": "f3000000-0000-4000-8000-00000000001c",
        "translations": {
          "es": {
            "name": "Chamo Packs"
          }
        },
        "items": [
          {
            "id": "f3000000-0000-4000-8000-00000000001d",
            "translations": {
              "es": {
                "name": "Chamo Pack Queso Crunch",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local."
              }
            },
            "price_cents": 499,
            "image_url": "https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-calle-72/9f64c7591589.jpg",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-00000000001e",
            "translations": {
              "es": {
                "name": "Chamo Pack Nuggets",
                "description": "Precio de referencia publicado por Arturo’s; puede variar por local. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 499,
            "image_url": "/catalog/monterrey-menu/chicken-tenders.webp",
            "available": true
          }
        ]
      },
      {
        "id": "f3000000-0000-4000-8000-00000000001f",
        "translations": {
          "es": {
            "name": "Complementos"
          }
        },
        "items": [
          {
            "id": "f3000000-0000-4000-8000-000000000020",
            "translations": {
              "es": {
                "name": "Arepas (2 unidades)",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 179,
            "image_url": "/catalog/menu/arepa.webp",
            "available": true
          },
          {
            "id": "f3000000-0000-4000-8000-000000000021",
            "translations": {
              "es": {
                "name": "Ensalada regular",
                "description": "Precio orientativo en USD; confirma con el establecimiento. Imagen gastronómica ilustrativa."
              }
            },
            "price_cents": 249,
            "image_url": "/catalog/menu/ensalada.webp",
            "available": true
          }
        ]
      }
    ]
  }
}$data$::jsonb;
BEGIN
 SELECT id INTO bid FROM public.businesses WHERE slug='showcase-arturos';
 IF bid IS NOT NULL THEN RETURN; END IF;
 -- Do not overwrite or duplicate an independently registered Arturo's merchant.
 IF EXISTS(SELECT 1 FROM public.businesses b JOIN public.business_locations x ON x.business_id=b.id
  WHERE regexp_replace(lower(b.name),'[^a-z]','','g')='arturos' AND lower(x.city)='caracas') THEN
  RAISE NOTICE 'Arturos already exists in Caracas; review merchant records before import';
  RETURN;
 END IF;
 INSERT INTO public.businesses(name,slug,category,description,currency,accent_color,logo_url,card_background,card_photo_url,card_text,card_title_font,card_text_color,stamp_color,stamp_icon,stamp_image_url,active,public_listing,shared_locations)
 VALUES('Arturo’s','showcase-arturos','Restaurante','Pollo crujiente, hamburguesas, nuggets, alitas y combos para compartir.','USD','#e85e18','https://www.arturos.com.ve/Assets/logo-white-new%20(1).webp','data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%221000%22%20height%3D%22630%22%20viewBox%3D%220%200%201000%20630%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23a62d08%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23ee771c%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%221000%22%20height%3D%22630%22%20fill%3D%22url(%23g)%22%2F%3E%3Cpath%20d%3D%22M-50%20610%20Q260%20330%20520%20580%20T1100%20420%20V680%20H-50Z%22%20fill%3D%22%23ffb541%22%20opacity%3D%22.8%22%2F%3E%3Cpath%20d%3D%22M-20%20620%20Q320%20410%20540%20620%20T1100%20510%22%20fill%3D%22none%22%20stroke%3D%22%23fff4e1%22%20stroke-width%3D%2212%22%20opacity%3D%22.7%22%2F%3E%3C%2Fsvg%3E','https://storage.googleapis.com/aur-sitemap-img/dishes/arturos-sabana-grande/ca1a4ef78841.jpg','Vuelve por más sabor','rounded','#ffffff','#ffffff','restaurante','https://www.arturos.com.ve/Assets/logo-white-new%20(1).webp',true,true,true)
 RETURNING id INTO bid;
 INSERT INTO public.business_slug_aliases(alias,business_id) VALUES('showcase-arturos',bid) ON CONFLICT DO NOTHING;
 INSERT INTO public.loyalty_programs(business_id,type,reward_label,reward_cost,cashback_bps,points_per_euro,max_stamps_per_action)
 VALUES(bid,'stamps','Demostración: Combo Súper',8,500,1,1);
 FOR l IN SELECT value FROM jsonb_array_elements(d->'locations') LOOP
  INSERT INTO public.business_locations(business_id,name,address,city,country,lat,lng,visible,published_hours,coordinate_precision)
  VALUES(bid,l->>'name',l->>'address',l->>'city',l->>'country',(l->>'lat')::double precision,(l->>'lng')::double precision,true,l->>'published_hours',l->>'coordinate_precision');
  INSERT INTO public.business_slug_aliases(alias,business_id) VALUES(l->>'alias',bid) ON CONFLICT DO NOTHING;
 END LOOP;
 INSERT INTO public.business_profile_extras(business_id,document) VALUES(bid,d->'profile');
 INSERT INTO public.business_menus(business_id,document) VALUES(bid,d->'menu');
 IF (SELECT count(*) FROM public.business_locations WHERE business_id=bid)<>21 THEN
  RAISE EXCEPTION 'Arturos location count mismatch';
 END IF;
END $arturos$;
