-- Published example only for authenticated QA fixtures; never overwrite a restaurant's menu.
CREATE OR REPLACE FUNCTION public.seed_noma_demo_menu() RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b record; doc jsonb:=$menu${
  "languages": [
    "es",
    "en",
    "fr"
  ],
  "default_language": "es",
  "published": true,
  "categories": [
    {
      "id": "ca9e0000-0000-4000-8000-000000000001",
      "translations": {
        "es": {
          "name": "Cafés calientes"
        },
        "en": {
          "name": "Hot coffee"
        },
        "fr": {
          "name": "Cafés chauds"
        }
      },
      "items": [
        {
          "id": "ca9e0000-0000-4000-8000-000000000002",
          "translations": {
            "es": {
              "name": "Espresso",
              "description": "Café intenso de extracción corta."
            },
            "en": {
              "name": "Espresso",
              "description": "Rich, short coffee extraction."
            },
            "fr": {
              "name": "Espresso",
              "description": "Café intense à extraction courte."
            }
          },
          "price_cents": 4000,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000003",
          "translations": {
            "es": {
              "name": "Americano",
              "description": "Espresso con agua caliente."
            },
            "en": {
              "name": "Americano",
              "description": "Espresso with hot water."
            },
            "fr": {
              "name": "Américain",
              "description": "Espresso avec de l’eau chaude."
            }
          },
          "price_cents": 4500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000004",
          "translations": {
            "es": {
              "name": "Cappuccino",
              "description": "Espresso, leche y espuma cremosa."
            },
            "en": {
              "name": "Cappuccino",
              "description": "Espresso, milk and creamy foam."
            },
            "fr": {
              "name": "Cappuccino",
              "description": "Espresso, lait et mousse onctueuse."
            }
          },
          "price_cents": 6500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000005",
          "translations": {
            "es": {
              "name": "Latte de vainilla",
              "description": "Espresso con leche y vainilla."
            },
            "en": {
              "name": "Vanilla latte",
              "description": "Espresso with milk and vanilla."
            },
            "fr": {
              "name": "Latte à la vanille",
              "description": "Espresso au lait et à la vanille."
            }
          },
          "price_cents": 7500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000006",
          "translations": {
            "es": {
              "name": "Flat white",
              "description": "Doble espresso con leche microespumada."
            },
            "en": {
              "name": "Flat white",
              "description": "Double espresso with silky milk."
            },
            "fr": {
              "name": "Flat white",
              "description": "Double espresso au lait finement moussé."
            }
          },
          "price_cents": 7000,
          "image_url": null,
          "available": true
        }
      ]
    },
    {
      "id": "ca9e0000-0000-4000-8000-000000000007",
      "translations": {
        "es": {
          "name": "Bebidas frías"
        },
        "en": {
          "name": "Cold drinks"
        },
        "fr": {
          "name": "Boissons fraîches"
        }
      },
      "items": [
        {
          "id": "ca9e0000-0000-4000-8000-000000000008",
          "translations": {
            "es": {
              "name": "Cold brew",
              "description": "Café de extracción en frío, servido con hielo."
            },
            "en": {
              "name": "Cold brew",
              "description": "Cold-steeped coffee served over ice."
            },
            "fr": {
              "name": "Cold brew",
              "description": "Café infusé à froid, servi sur glace."
            }
          },
          "price_cents": 7500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000009",
          "translations": {
            "es": {
              "name": "Latte helado",
              "description": "Espresso con leche fría y hielo."
            },
            "en": {
              "name": "Iced latte",
              "description": "Espresso with cold milk and ice."
            },
            "fr": {
              "name": "Latte glacé",
              "description": "Espresso au lait froid et aux glaçons."
            }
          },
          "price_cents": 7000,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000010",
          "translations": {
            "es": {
              "name": "Matcha helado",
              "description": "Té verde matcha con leche y hielo."
            },
            "en": {
              "name": "Iced matcha",
              "description": "Matcha green tea with milk and ice."
            },
            "fr": {
              "name": "Matcha glacé",
              "description": "Thé vert matcha avec lait et glaçons."
            }
          },
          "price_cents": 8500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000011",
          "translations": {
            "es": {
              "name": "Limonada de frutos rojos",
              "description": "Limón, frutos rojos y agua mineral."
            },
            "en": {
              "name": "Berry lemonade",
              "description": "Lemon, berries and sparkling water."
            },
            "fr": {
              "name": "Limonade aux fruits rouges",
              "description": "Citron, fruits rouges et eau pétillante."
            }
          },
          "price_cents": 6500,
          "image_url": null,
          "available": true
        }
      ]
    },
    {
      "id": "ca9e0000-0000-4000-8000-000000000012",
      "translations": {
        "es": {
          "name": "Desayunos y brunch"
        },
        "en": {
          "name": "Breakfast & brunch"
        },
        "fr": {
          "name": "Petits-déjeuners et brunch"
        }
      },
      "items": [
        {
          "id": "ca9e0000-0000-4000-8000-000000000013",
          "translations": {
            "es": {
              "name": "Tostada de aguacate",
              "description": "Pan de masa madre, aguacate, limón y semillas."
            },
            "en": {
              "name": "Avocado toast",
              "description": "Sourdough, avocado, lemon and seeds."
            },
            "fr": {
              "name": "Tartine à l’avocat",
              "description": "Pain au levain, avocat, citron et graines."
            }
          },
          "price_cents": 12500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000014",
          "translations": {
            "es": {
              "name": "Chilaquiles verdes",
              "description": "Totopos, salsa verde, crema y queso fresco."
            },
            "en": {
              "name": "Green chilaquiles",
              "description": "Tortilla chips, green salsa, cream and fresh cheese."
            },
            "fr": {
              "name": "Chilaquiles verts",
              "description": "Chips de tortilla, sauce verte, crème et fromage frais."
            }
          },
          "price_cents": 14500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000015",
          "translations": {
            "es": {
              "name": "Huevos revueltos Noma",
              "description": "Huevos cremosos, pan tostado y ensalada."
            },
            "en": {
              "name": "Noma scrambled eggs",
              "description": "Creamy scrambled eggs, toast and salad."
            },
            "fr": {
              "name": "Œufs brouillés Noma",
              "description": "Œufs brouillés crémeux, pain grillé et salade."
            }
          },
          "price_cents": 13500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000016",
          "translations": {
            "es": {
              "name": "Bowl de yogur y granola",
              "description": "Yogur natural, granola casera y fruta de temporada."
            },
            "en": {
              "name": "Yogurt & granola bowl",
              "description": "Plain yogurt, house granola and seasonal fruit."
            },
            "fr": {
              "name": "Bol de yaourt et granola",
              "description": "Yaourt nature, granola maison et fruits de saison."
            }
          },
          "price_cents": 10500,
          "image_url": null,
          "available": true
        }
      ]
    },
    {
      "id": "ca9e0000-0000-4000-8000-000000000017",
      "translations": {
        "es": {
          "name": "Sándwiches y salados"
        },
        "en": {
          "name": "Sandwiches & savoury"
        },
        "fr": {
          "name": "Sandwichs et salé"
        }
      },
      "items": [
        {
          "id": "ca9e0000-0000-4000-8000-000000000018",
          "translations": {
            "es": {
              "name": "Croissant de jamón y queso",
              "description": "Croissant de mantequilla con jamón y queso."
            },
            "en": {
              "name": "Ham & cheese croissant",
              "description": "Butter croissant with ham and cheese."
            },
            "fr": {
              "name": "Croissant jambon-fromage",
              "description": "Croissant au beurre, jambon et fromage."
            }
          },
          "price_cents": 9500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000019",
          "translations": {
            "es": {
              "name": "Sándwich de pollo al pesto",
              "description": "Pollo, pesto, tomate y pan artesanal."
            },
            "en": {
              "name": "Chicken pesto sandwich",
              "description": "Chicken, pesto, tomato and artisan bread."
            },
            "fr": {
              "name": "Sandwich poulet-pesto",
              "description": "Poulet, pesto, tomate et pain artisanal."
            }
          },
          "price_cents": 13500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000020",
          "translations": {
            "es": {
              "name": "Ensalada mediterránea",
              "description": "Hojas verdes, tomate, pepino, aceitunas y queso."
            },
            "en": {
              "name": "Mediterranean salad",
              "description": "Greens, tomato, cucumber, olives and cheese."
            },
            "fr": {
              "name": "Salade méditerranéenne",
              "description": "Salade verte, tomate, concombre, olives et fromage."
            }
          },
          "price_cents": 12000,
          "image_url": null,
          "available": true
        }
      ]
    },
    {
      "id": "ca9e0000-0000-4000-8000-000000000021",
      "translations": {
        "es": {
          "name": "Repostería y postres"
        },
        "en": {
          "name": "Pastries & desserts"
        },
        "fr": {
          "name": "Pâtisseries et desserts"
        }
      },
      "items": [
        {
          "id": "ca9e0000-0000-4000-8000-000000000022",
          "translations": {
            "es": {
              "name": "Croissant de mantequilla",
              "description": "Hojaldre dorado y crujiente."
            },
            "en": {
              "name": "Butter croissant",
              "description": "Golden, flaky pastry."
            },
            "fr": {
              "name": "Croissant au beurre",
              "description": "Pâte feuilletée dorée et croustillante."
            }
          },
          "price_cents": 5000,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000023",
          "translations": {
            "es": {
              "name": "Galleta de chocolate",
              "description": "Galleta artesanal con trozos de chocolate."
            },
            "en": {
              "name": "Chocolate chip cookie",
              "description": "House-made cookie with chocolate chunks."
            },
            "fr": {
              "name": "Cookie aux pépites de chocolat",
              "description": "Cookie maison aux morceaux de chocolat."
            }
          },
          "price_cents": 4500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000024",
          "translations": {
            "es": {
              "name": "Tarta de queso",
              "description": "Tarta cremosa con base de galleta."
            },
            "en": {
              "name": "Cheesecake",
              "description": "Creamy cheesecake with a biscuit crust."
            },
            "fr": {
              "name": "Gâteau au fromage",
              "description": "Gâteau crémeux sur fond de biscuit."
            }
          },
          "price_cents": 9500,
          "image_url": null,
          "available": true
        },
        {
          "id": "ca9e0000-0000-4000-8000-000000000025",
          "translations": {
            "es": {
              "name": "Panqué de limón",
              "description": "Bizcocho de limón con glaseado ligero."
            },
            "en": {
              "name": "Lemon loaf",
              "description": "Lemon cake with a light glaze."
            },
            "fr": {
              "name": "Cake au citron",
              "description": "Cake au citron avec glaçage léger."
            }
          },
          "price_cents": 6500,
          "image_url": null,
          "available": true
        }
      ]
    }
  ]
}$menu$::jsonb; inserted integer:=0; n integer; original_doc jsonb;
BEGIN
 original_doc:=doc;
 FOR b IN
  WITH candidates AS (
   SELECT x.id,x.slug,coalesce(x.currency,'MXN') AS currency,
    owner.user_id,
    (x.slug='interno-cafe-noma' OR coalesce(owner.demo_owner,false)) AS known_demo
   FROM public.businesses x
   LEFT JOIN LATERAL (
    SELECT m.user_id,
     (lower(u.email) IN ('owner@kreyvi.com','gestor@loyally.local','gestor@demo.loyally.test')
      OR EXISTS(SELECT 1 FROM auth.qa_profile_accounts qa WHERE qa.role='BUSINESS' AND qa.user_id=m.user_id)) AS demo_owner
    FROM public.business_members m JOIN auth.users u ON u.id=m.user_id
    WHERE m.business_id=x.id AND m.active AND m.role='owner'
    ORDER BY (lower(u.email) IN ('owner@kreyvi.com','gestor@loyally.local','gestor@demo.loyally.test')
      OR EXISTS(SELECT 1 FROM auth.qa_profile_accounts qa WHERE qa.role='BUSINESS' AND qa.user_id=m.user_id)) DESC,m.user_id
    LIMIT 1
   ) owner ON true
   WHERE x.active AND regexp_replace(translate(lower(x.name),'éèêë','eeee'),'[^a-z0-9]','','g')='cafenoma'
     AND EXISTS(SELECT 1 FROM public.loyalty_programs p WHERE p.business_id=x.id)
  )
  SELECT id,user_id,currency FROM candidates
  WHERE known_demo OR (SELECT count(*) FROM candidates)=1
  ORDER BY id
 LOOP
  -- Match the existing demo by its display name, not by a guessed slug.
  -- Keep sample prices appropriate to the configured currency. Never alter an edited menu.
  doc:=original_doc;
  IF b.currency IN ('EUR','USD','GBP') THEN
   SELECT jsonb_set(doc,'{categories}',jsonb_agg(jsonb_set(c.value,'{items}',(
    SELECT jsonb_agg(jsonb_set(i.value,'{price_cents}',to_jsonb(greatest(100,round((i.value->>'price_cents')::numeric/20/25)*25)::integer)) ORDER BY i.ord)
    FROM jsonb_array_elements(c.value->'items') WITH ORDINALITY i(value,ord)
   )) ORDER BY c.ord)) INTO doc FROM jsonb_array_elements(doc->'categories') WITH ORDINALITY c(value,ord);
  END IF;
  PERFORM public.validate_business_menu(b.id,doc);
  INSERT INTO public.business_menus(business_id,document,updated_by)
   VALUES(b.id,doc,b.user_id) ON CONFLICT(business_id) DO NOTHING;
  GET DIAGNOSTICS n=ROW_COUNT; inserted:=inserted+n;
 END LOOP;
 RETURN inserted;
END $$;
REVOKE ALL ON FUNCTION public.seed_noma_demo_menu() FROM PUBLIC,anon,authenticated,lp_api,lp_auth;
SELECT public.seed_noma_demo_menu();
