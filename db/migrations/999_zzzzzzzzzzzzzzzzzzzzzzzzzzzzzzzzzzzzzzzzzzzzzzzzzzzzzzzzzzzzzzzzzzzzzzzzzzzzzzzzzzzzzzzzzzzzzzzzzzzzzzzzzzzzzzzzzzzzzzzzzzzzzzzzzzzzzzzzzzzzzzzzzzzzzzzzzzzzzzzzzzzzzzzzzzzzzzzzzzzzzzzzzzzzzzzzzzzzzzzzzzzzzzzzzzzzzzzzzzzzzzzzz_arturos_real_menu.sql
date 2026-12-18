-- Arturo's official online menu snapshot, observed 2026-12-18.
-- Reference storefront: Altamira (43 entries); cross-checked with La Urbina and Sabana Grande.
-- https://delivery.arturos.com.ve/menu?limit=100&page=1&storeId=03e098af-ba25-4778-93f9-2c466ba85273
-- https://delivery.arturos.com.ve/menu?limit=100&page=1&storeId=aa44ad80-8120-40e8-861f-a1e7e3988f84
-- https://delivery.arturos.com.ve/menu?limit=100&page=1&storeId=83a351a9-c106-478d-a372-4e89a9614b5f
-- Names, categories, base/observed offer prices in REF/USD, product UUIDs and photo sources
-- are taken from the official menu, not from lookalike products or generic imagery.
-- Availability and price vary by branch, presentation and time. For "Desde" products,
-- the lowest-priced presentation is the reward. No temporary promotion is a permanent reward.
-- Existing reward history and the point balances/card tokens must not be modified.
DO $arturos_menu$
DECLARE
 bid uuid;
 menu jsonb := $official_menu${
  "languages": [
    "es"
  ],
  "default_language": "es",
  "published": true,
  "categories": [
    {
      "id": "0a0cd07a-5b7f-4ed1-92bc-3f08d58e7804",
      "translations": {
        "es": {
          "name": "Promociones"
        }
      },
      "items": [
        {
          "id": "3b9df52c-e114-422e-aa83-2662f15e48e1",
          "translations": {
            "es": {
              "name": "Snack Pack",
              "description": "Oferta observada el 18/12/2026: 7,49 REF (precio habitual 12,49 REF). Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 749,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/3b9df52c-e114-422e-aa83-2662f15e48e1/aYkyPt_original_arturos_sku_aniversario_snack_.jpg",
          "available": true
        },
        {
          "id": "5df0a497-45b7-417a-9af1-4b33cf4226cf",
          "translations": {
            "es": {
              "name": "Crunch de Verdad",
              "description": "Oferta observada el 18/12/2026: 5,99 REF (precio habitual 9,99 REF). Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 599,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/5df0a497-45b7-417a-9af1-4b33cf4226cf/3ARXcc_original_arturos_art_crunch_de_verdad_.jpeg",
          "available": true
        },
        {
          "id": "31407e8e-d2ad-49db-b171-27acded11ffc",
          "translations": {
            "es": {
              "name": "Full de Verdad",
              "description": "Oferta observada el 18/12/2026: 5,99 REF (precio habitual 9,99 REF). Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 599,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/31407e8e-d2ad-49db-b171-27acded11ffc/mSaUQx_original_arturos_160002_siempre_on_.jpg",
          "available": true
        }
      ]
    },
    {
      "id": "05b49084-99ea-41c1-a5c3-ad4488648c59",
      "translations": {
        "es": {
          "name": "Fiesta Packs"
        }
      },
      "items": [
        {
          "id": "e66c4f80-8ef6-4b40-9908-2c54ea5f6fd6",
          "translations": {
            "es": {
              "name": "Fanático",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 2599,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/e66c4f80-8ef6-4b40-9908-2c54ea5f6fd6/PrEW6i_original_arturos_art_108902_.png",
          "available": true
        },
        {
          "id": "0b9d89a1-3e52-4043-b49a-55767a66343a",
          "translations": {
            "es": {
              "name": "Banquetazo",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 3299,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/0b9d89a1-3e52-4043-b49a-55767a66343a/qAnqzi_original_arturos_10900_.png",
          "available": true
        },
        {
          "id": "67fb456d-1c1d-4d89-af53-41ce6e241ee5",
          "translations": {
            "es": {
              "name": "Fiesta Icónico",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 1999,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/67fb456d-1c1d-4d89-af53-41ce6e241ee5/54TSWg_original_arturos_108900_.png",
          "available": true
        }
      ]
    },
    {
      "id": "c1fe0a28-5843-442a-8fd1-db23aea2d7e5",
      "translations": {
        "es": {
          "name": "Los clásicos"
        }
      },
      "items": [
        {
          "id": "1c7c9948-d824-4a91-983f-23f04494c431",
          "translations": {
            "es": {
              "name": "Jumbo",
              "description": "Desde 11,49 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 1149,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/1c7c9948-d824-4a91-983f-23f04494c431/qEbz6E_original_arturos_10026_always_on_.jpg",
          "available": true
        },
        {
          "id": "b6113675-74b4-44da-a3f7-49cddfa0a0fc",
          "translations": {
            "es": {
              "name": "Gigante",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 1249,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/b6113675-74b4-44da-a3f7-49cddfa0a0fc/CJh5qq_original_arturos_100259_.png",
          "available": true
        },
        {
          "id": "cf28002e-7c1a-47dd-8fe9-125285377097",
          "translations": {
            "es": {
              "name": "Súper",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 899,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/cf28002e-7c1a-47dd-8fe9-125285377097/ro_oQG_original_arturos_100257_.png",
          "available": true
        }
      ]
    },
    {
      "id": "40b86506-c523-44dd-9de8-1fb5a53b5f63",
      "translations": {
        "es": {
          "name": "Crujientes"
        }
      },
      "items": [
        {
          "id": "491221df-423d-4e32-b1ce-637bda718d91",
          "translations": {
            "es": {
              "name": "Tenders 6",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 600,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/491221df-423d-4e32-b1ce-637bda718d91/UdmvFO_original_arturos_tender_5_.png",
          "available": true
        },
        {
          "id": "d1ae922e-c365-4936-9d51-ec991f849d01",
          "translations": {
            "es": {
              "name": "Tenders 8",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 800,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/d1ae922e-c365-4936-9d51-ec991f849d01/0DY656_original_arturos_tender_6_.png",
          "available": true
        },
        {
          "id": "9392a560-c3d8-4887-a5ed-f37db5acddca",
          "translations": {
            "es": {
              "name": "Nuggets Combo",
              "description": "Desde 4,99 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 499,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/9392a560-c3d8-4887-a5ed-f37db5acddca/lYB8hb_original_arturos_11380_siempre_on_.png",
          "available": true
        },
        {
          "id": "a9072d21-a8d0-4a92-92e9-d88b83d33cd4",
          "translations": {
            "es": {
              "name": "Nuggets 10",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 700,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/a9072d21-a8d0-4a92-92e9-d88b83d33cd4/gpRjMe_original_arturos_nuggets_10_.png",
          "available": true
        },
        {
          "id": "86b067aa-002f-4993-8129-a906c89bc38f",
          "translations": {
            "es": {
              "name": "Mayo Crunch",
              "description": "Hamburguesa doble de pollo con lechuga y aderezo de la casa. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 399,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/86b067aa-002f-4993-8129-a906c89bc38f/QvXZSE_original_arturos_11323_.png",
          "available": true
        },
        {
          "id": "f7e1667e-2d05-4c96-a753-84eadec91e14",
          "translations": {
            "es": {
              "name": "Nuggets 6",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 499,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/f7e1667e-2d05-4c96-a753-84eadec91e14/hAEldH_original_arturos_nuggets_6_.png",
          "available": true
        },
        {
          "id": "1515467e-5f11-4397-a50f-0ff74aadabd4",
          "translations": {
            "es": {
              "name": "Nuggets 8",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 560,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/1515467e-5f11-4397-a50f-0ff74aadabd4/oO2vns_original_arturos_nuggets_8_.png",
          "available": true
        },
        {
          "id": "457adc55-75a5-46a8-83b0-80b392c027c1",
          "translations": {
            "es": {
              "name": "Tenders 4",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 400,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/457adc55-75a5-46a8-83b0-80b392c027c1/kgbkWP_original_arturos_tender4_1_.png",
          "available": true
        },
        {
          "id": "169899f0-5392-48ab-9201-d835f86e0701",
          "translations": {
            "es": {
              "name": "Tenders Combo",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 899,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/169899f0-5392-48ab-9201-d835f86e0701/CLsNAR_original_arturos_promo_combotenders_.png",
          "available": true
        },
        {
          "id": "a1207aa0-4e73-49d1-aee0-cd18ab6af133",
          "translations": {
            "es": {
              "name": "Mayo Crunch Combo",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 599,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/a1207aa0-4e73-49d1-aee0-cd18ab6af133/nQX2j1_original_arturos_11023_.png",
          "available": true
        },
        {
          "id": "d8399246-f217-44d5-aea6-715f41c804fd",
          "translations": {
            "es": {
              "name": "Pana Crunch",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 399,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/d8399246-f217-44d5-aea6-715f41c804fd/IHmOb9_original_arturos_sku_crunch_0001_1_.png",
          "available": true
        },
        {
          "id": "56d21abf-1679-46d6-af5b-8464ee848013",
          "translations": {
            "es": {
              "name": "Pana Crunch Combo",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 499,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/56d21abf-1679-46d6-af5b-8464ee848013/Yf-uFv_original_arturos_11402_.png",
          "available": true
        }
      ]
    },
    {
      "id": "b797ee91-0ae0-4c64-b479-de730f64eebc",
      "translations": {
        "es": {
          "name": "Chamo Packs"
        }
      },
      "items": [
        {
          "id": "89c774c4-f84b-4025-95e6-611998d73dab",
          "translations": {
            "es": {
              "name": "Chamo Pack Tradicional",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 699,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/89c774c4-f84b-4025-95e6-611998d73dab/YUmvcT_original_arturos_10420_.png",
          "available": true
        },
        {
          "id": "ca93a752-475b-402e-9165-32c09becd6fa",
          "translations": {
            "es": {
              "name": "Chamo Pack Queso Crunch",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 599,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/ca93a752-475b-402e-9165-32c09becd6fa/26mV0n_original_arturos_10425_.png",
          "available": true
        },
        {
          "id": "a31741b2-33ba-4e53-ab92-0c501c2caa3e",
          "translations": {
            "es": {
              "name": "Chamo Pack Tenders",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 649,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/a31741b2-33ba-4e53-ab92-0c501c2caa3e/k6Y8kR_original_arturos_sku_art_chpack_tenders_.png",
          "available": true
        },
        {
          "id": "48712da9-c67f-4fde-9805-f9c1e4f31430",
          "translations": {
            "es": {
              "name": "Chamo Pack Nuggets",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 599,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/48712da9-c67f-4fde-9805-f9c1e4f31430/dAzl-b_original_arturos_10400_.png",
          "available": true
        }
      ]
    },
    {
      "id": "af6792bc-ec6c-40a6-be53-bef69132f6d3",
      "translations": {
        "es": {
          "name": "Bebidas"
        }
      },
      "items": [
        {
          "id": "0d3253c8-04bd-4218-acec-1a051710fca8",
          "translations": {
            "es": {
              "name": "1 Pepsi 1 Lt",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 399,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/0d3253c8-04bd-4218-acec-1a051710fca8/DooA8N_original_arturos_13048_.webp",
          "available": true
        },
        {
          "id": "817c6cf9-5eb3-4adf-b8f1-ef7391c8e912",
          "translations": {
            "es": {
              "name": "1 Pepsi Lata",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 299,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/817c6cf9-5eb3-4adf-b8f1-ef7391c8e912/4R3dsu_original_arturos_13042_.webp",
          "available": true
        }
      ]
    },
    {
      "id": "a54c0ff0-da45-4bc6-b51e-afe122f5aedb",
      "translations": {
        "es": {
          "name": "Acompañantes"
        }
      },
      "items": [
        {
          "id": "c5ab4547-9f43-4b57-b493-107c4fd2c6ae",
          "translations": {
            "es": {
              "name": "Papas",
              "description": "Desde 2,79 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 279,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/c5ab4547-9f43-4b57-b493-107c4fd2c6ae/xHozM0_original_arturos_1412_.png",
          "available": true
        },
        {
          "id": "c573f881-de9d-4d5c-b30d-05a33977df8c",
          "translations": {
            "es": {
              "name": "Pan",
              "description": "Desde 0,89 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 89,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/c573f881-de9d-4d5c-b30d-05a33977df8c/HoBwdM_original_arturos_1450_.png",
          "available": true
        },
        {
          "id": "9946deb7-c732-4561-a784-716e418ec991",
          "translations": {
            "es": {
              "name": "Arepitas",
              "description": "Acompañante. Presentaciones regular, grande y familiar. Desde 0,89 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 89,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/9946deb7-c732-4561-a784-716e418ec991/2eEU_H_original_arturos_1462_.png",
          "available": true
        },
        {
          "id": "db7a4ceb-49df-4990-9daf-06a5ede31a8f",
          "translations": {
            "es": {
              "name": "Ensalada",
              "description": "Desde 2,59 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 259,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/db7a4ceb-49df-4990-9daf-06a5ede31a8f/6YAu4r_original_arturos_1402_.png",
          "available": true
        },
        {
          "id": "8f295083-467c-48d8-ad3b-45b1a30deee7",
          "translations": {
            "es": {
              "name": "Salsa Mayo Candela",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 99,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/8f295083-467c-48d8-ad3b-45b1a30deee7/q3F7A7_original_arturos_1511_.png",
          "available": true
        },
        {
          "id": "b8e707f1-ffb3-4cda-9c99-2a5a821c7e1a",
          "translations": {
            "es": {
              "name": "Salsa Extra",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 79,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/b8e707f1-ffb3-4cda-9c99-2a5a821c7e1a/bmfoEP_original_arturos_1500_.webp",
          "available": true
        },
        {
          "id": "6c222060-5b1c-4ce5-83c9-fd1ee0f946ce",
          "translations": {
            "es": {
              "name": "Salsa Suprema",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 99,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/6c222060-5b1c-4ce5-83c9-fd1ee0f946ce/fwDIhg_original_arturos_1512_.jpg",
          "available": true
        }
      ]
    },
    {
      "id": "b0f8dfcf-83ed-4b51-909a-e4313a33145e",
      "translations": {
        "es": {
          "name": "Postres"
        }
      },
      "items": [
        {
          "id": "4111921b-5130-4d17-85e7-c54c2888e0b8",
          "translations": {
            "es": {
              "name": "Helado Familiar",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 699,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/4111921b-5130-4d17-85e7-c54c2888e0b8/25gIjI_original_arturos_14300_.jpg",
          "available": true
        },
        {
          "id": "84afc39c-8d6e-4b1b-b55f-96093d32109c",
          "translations": {
            "es": {
              "name": "Merengada",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 499,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/84afc39c-8d6e-4b1b-b55f-96093d32109c/0zsE9l_original_arturos_14100_.jpg",
          "available": true
        },
        {
          "id": "383421ce-4644-4f57-8296-35172b6538de",
          "translations": {
            "es": {
              "name": "Helado Mantecado 700 ml",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 1099,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/383421ce-4644-4f57-8296-35172b6538de/eoTUUI_original_arturos_sku_art_posthelado700mlm_.jpeg",
          "available": true
        },
        {
          "id": "23604cd6-fc61-4c5a-86db-dc638d25fa98",
          "translations": {
            "es": {
              "name": "Sundae",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 499,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/23604cd6-fc61-4c5a-86db-dc638d25fa98/JnzBeS_original_arturos_14200_.jpg",
          "available": true
        },
        {
          "id": "6743ea03-6bcb-449a-9a7d-58a287a7b7c8",
          "translations": {
            "es": {
              "name": "Torta de Queso con Helado",
              "description": "Oferta observada el 18/12/2026: 3,07 REF (precio habitual 4,39 REF). Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 307,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/6743ea03-6bcb-449a-9a7d-58a287a7b7c8/hifzJi_original_arturos_14400s_.jpg",
          "available": true
        },
        {
          "id": "a3a8811b-1218-4eb5-90d2-7ff2a459f19e",
          "translations": {
            "es": {
              "name": "Helado Fresa 700 ml",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 1099,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/a3a8811b-1218-4eb5-90d2-7ff2a459f19e/LJikzF_original_arturos_sku_art_posthelado700mlf_.jpeg",
          "available": true
        },
        {
          "id": "05ca6eb7-18e3-4cbe-a459-21c59ac91ed5",
          "translations": {
            "es": {
              "name": "Torta de Queso",
              "description": "Desde 3,29 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 329,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/05ca6eb7-18e3-4cbe-a459-21c59ac91ed5/tBso3N_original_arturos_14400_.jpg",
          "available": true
        },
        {
          "id": "ca1c3d43-4df9-4ed8-978f-2a5099e493ff",
          "translations": {
            "es": {
              "name": "Helado Chocolate 700 ml",
              "description": "Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 1099,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/ca1c3d43-4df9-4ed8-978f-2a5099e493ff/CE7TsQ_original_arturos_sku_art_posthelado700mlc_.jpeg",
          "available": true
        },
        {
          "id": "8ea3ee02-626c-46fb-a3dd-5eaba6f0bc96",
          "translations": {
            "es": {
              "name": "Tina",
              "description": "Desde 1,99 REF; las presentaciones pueden tener precios distintos. Canje de la presentación base. Precio de referencia del delivery oficial de Arturo’s Altamira; puede variar según sede y disponibilidad."
            }
          },
          "price_cents": 199,
          "image_url": "https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/8ea3ee02-626c-46fb-a3dd-5eaba6f0bc96/rJd4VJ_original_arturos_14020_.webp",
          "available": true
        }
      ]
    }
  ]
}$official_menu$::jsonb;
 r record;
 existing_id uuid;
 previously_active uuid[];
BEGIN
 SELECT b.id INTO bid FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id
 WHERE b.slug='showcase-arturos' AND b.shared_locations AND b.currency='USD' AND p.type='points';
 IF bid IS NULL THEN RETURN; END IF;

 UPDATE public.business_menus SET document=menu WHERE business_id=bid;
 IF NOT FOUND THEN RAISE EXCEPTION 'Arturos: expected existing shared menu'; END IF;

 -- Replace active choices rather than deleting previous options or history.
 -- Old QR requests cannot redeem a discontinued reward.
 SELECT coalesce(array_agg(id),'{}'::uuid[]) INTO previously_active
 FROM public.reward_options WHERE business_id=bid AND active;
 UPDATE public.reward_vouchers SET status='cancelled' WHERE business_id=bid AND status='issued';
 UPDATE public.reward_options SET active=false WHERE business_id=bid AND active;

 FOR r IN
  WITH menu_items AS (
   SELECT i.item#>>'{translations,es,name}' AS label,(i.item->>'price_cents')::integer AS retail,
          i.item->>'image_url' AS image_url,c.category_pos,i.item_pos
   FROM jsonb_array_elements(menu->'categories') WITH ORDINALITY c(category,category_pos)
   CROSS JOIN LATERAL jsonb_array_elements(c.category->'items') WITH ORDINALITY i(item,item_pos)
   WHERE c.category->>'id'<>'0a0cd07a-5b7f-4ed1-92bc-3f08d58e7804'
     AND (i.item->>'available')::boolean AND (i.item->>'price_cents')::integer>0
  ), priced AS (
   SELECT *,CASE WHEN retail<=200 THEN 200 WHEN retail<=300 THEN 300
    WHEN retail<=450 THEN 450 WHEN retail<=600 THEN 600 WHEN retail<=900 THEN 900
    WHEN retail<=1300 THEN 1300 WHEN retail<=2000 THEN 2000 WHEN retail<=3000 THEN 3000
    ELSE (ceil(retail::numeric/100)*100)::integer END AS points
   FROM menu_items
  )
  SELECT label,retail,image_url,points,(row_number() OVER (ORDER BY points,category_pos,item_pos))::integer AS pos
  FROM priced
 LOOP
  SELECT o.id INTO existing_id FROM public.reward_options o WHERE o.business_id=bid AND o.label=r.label
  ORDER BY (o.id=ANY(previously_active)) DESC,o.position,o.id LIMIT 1;
  IF existing_id IS NULL THEN
   INSERT INTO public.reward_options(business_id,label,retail_cents,cost_cents,active,position,points_cost,image_url)
   VALUES(bid,r.label,r.retail,NULL,true,r.pos,r.points,r.image_url);
  ELSE
   UPDATE public.reward_options SET retail_cents=r.retail,active=true,position=r.pos,points_cost=r.points,image_url=r.image_url
   WHERE id=existing_id;
  END IF;
 END LOOP;

 IF (SELECT count(*) FROM public.reward_options WHERE business_id=bid AND active)<>40 THEN
  RAISE EXCEPTION 'Arturos: expected 40 current non-promotion rewards';
 END IF;
 -- Retain current 10 points/USD, 200-point opening tier and all previously earned points.
END $arturos_menu$;
