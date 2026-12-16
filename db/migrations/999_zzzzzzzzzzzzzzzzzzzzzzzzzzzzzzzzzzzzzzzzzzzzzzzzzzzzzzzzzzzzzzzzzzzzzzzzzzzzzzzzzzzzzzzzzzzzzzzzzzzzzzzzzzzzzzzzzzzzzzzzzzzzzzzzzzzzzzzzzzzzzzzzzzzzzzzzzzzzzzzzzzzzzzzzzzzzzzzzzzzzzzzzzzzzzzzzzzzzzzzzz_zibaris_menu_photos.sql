-- Update existing installations without replaying previously applied migrations.
-- Photos for Mantequilla and Saketori-Ya: corresponding products on the brands' published Rappi menus.
-- Ziba: dish-specific illustrative references, not photographs of the restaurant's own preparations.
UPDATE public.businesses SET description='Cocina japonesa contemporánea que combina sushi, ramen y donburi con una cuidada selección musical y un ambiente de inspiración japonesa.' WHERE slug='showcase-tijuana-saketori-ya';
DO $zibaris_photos$
DECLARE b record; category jsonb; dish jsonb; entry jsonb; categories jsonb; items jsonb; changed boolean; doc jsonb;
DECLARE photos jsonb := $photos$[
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "id": "f6000000-0000-4000-8000-000000000008",
    "name": "Brioche de Chilaquiles",
    "url": "https://images.rappi.com.mx/products/2854f4fb-070d-47e9-8a1b-4639e2a8e029.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "id": "f6000000-0000-4000-8000-000000000011",
    "name": "Egg Sandwich",
    "url": "https://images.rappi.com.mx/products/fb87f665-9aa6-4b13-a803-038a527f1fe3.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "id": "f6000000-0000-4000-8000-000000000012",
    "name": "Salmon Toast",
    "url": "https://images.rappi.com.mx/products/945898e5-181c-4e9b-b10a-af708ab67a0e.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "id": "f6000000-0000-4000-8000-000000000014",
    "name": "Taco de Birria",
    "url": "https://images.rappi.com.mx/products/5ed7bce1-5b76-4daa-a2e4-998b246d7a4e.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-mantequilla-cacho",
    "id": "f6000000-0000-4000-8000-000000000015",
    "name": "Fruta de Temporada",
    "url": "https://images.rappi.com.mx/products/ca4362b6-0b9c-4382-9bac-05a36fde33bd.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "id": "f6000000-0000-4000-8000-00000000001e",
    "name": "Edamames",
    "url": "https://images.rappi.com.mx/products/43f265e6-c27b-493c-bdfb-8e946ac7bfe6.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "id": "f6000000-0000-4000-8000-000000000020",
    "name": "Camarones Roca",
    "url": "https://images.rappi.com.mx/products/580ae4af-ec43-4074-b03a-aa2c39ac6f06.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "id": "f6000000-0000-4000-8000-000000000021",
    "name": "Sopa Miso",
    "url": "https://images.rappi.com.mx/products/b79146d1-7430-4929-bd2f-41b01028f00d.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "id": "f6000000-0000-4000-8000-000000000039",
    "name": "Donburi Camarones Roca",
    "url": "https://images.rappi.com.mx/products/34174857-caf1-4603-ba7e-83c5214b1bb4.png?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-saketori-ya",
    "id": "f6000000-0000-4000-8000-00000000003b",
    "name": "Donburi KFC",
    "url": "https://images.rappi.com.mx/products/be1b3bcf-ba12-48cb-ad8a-490ae4fc3964.jpeg?d=640x640&e=webp&q=85",
    "reference": false
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000040",
    "name": "Hummus Fries",
    "url": "https://restaurants-static.skipthedishes.com/images/resized/item-8a37d38c22507436adf9.jpg",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000041",
    "name": "Pan pita (3 piezas)",
    "url": "https://biddimarket.ps/_next/image?q=75&url=https%3A%2F%2Fstorage.googleapis.com%2Fdownload%2Fstorage%2Fv1%2Fb%2Fbiddimarket-assets%2Fo%2F130001-130001-ai-optimized.png%3Fgeneration%3D1768045906904114%26alt%3Dmedia&w=768",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000043",
    "name": "Gyro Clásico",
    "url": "https://tarbooshgyrogrill.com/assets/images/gyro.jpeg",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000044",
    "name": "Gyro Pollo Asado",
    "url": "https://greenolivecranbury.com/pluto-images/5ca8e34f-758f-4732-a030-0d0063b2176c.png?fit=cover&h=960&w=960",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000046",
    "name": "Pechuga Asada Bowl",
    "url": "https://tb-static.uber.com/prod/image-proc/processed_images/f58ea187f571fb0d37727e7ef81e3df1/58f691da9eaef86b0b51f9b2c483fe63.jpeg",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000047",
    "name": "Gyro Bowl",
    "url": "https://georgesgreekcuisine.com/__l5e/assets-v1/0763b22e-81e1-4174-91cf-3ab435a19daa/gallery-34.jpg",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-000000000048",
    "name": "Salmón a las Brasas Bowl",
    "url": "https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/luna_grill_salmon_santorini_bowl.jpg",
    "reference": true
  },
  {
    "slug": "showcase-tijuana-ziba-mediterraneo",
    "id": "f6000000-0000-4000-8000-00000000004a",
    "name": "Coliflor Frita Asada",
    "url": "https://maldonsalt.com/wp-content/uploads/2025/10/ROMY_CAULIFLOWER-2636-681x1024.jpg",
    "reference": true
  }
]$photos$::jsonb;
BEGIN
 FOR b IN SELECT m.business_id,m.document,bs.slug FROM public.business_menus m JOIN public.businesses bs ON bs.id=m.business_id WHERE bs.slug IN ('showcase-tijuana-mantequilla-cacho','showcase-tijuana-saketori-ya','showcase-tijuana-ziba-mediterraneo') LOOP
  categories:='[]'::jsonb; changed:=false;
  FOR category IN SELECT value FROM jsonb_array_elements(b.document->'categories') LOOP
   items:='[]'::jsonb;
   FOR dish IN SELECT value FROM jsonb_array_elements(category->'items') LOOP
    SELECT value INTO entry FROM jsonb_array_elements(photos) WHERE value->>'slug'=b.slug AND (value->>'id'=dish->>'id' OR value->>'name'=dish#>>'{translations,es,name}') LIMIT 1;
    IF entry IS NOT NULL AND nullif(dish->>'image_url','') IS NULL THEN
     dish:=jsonb_set(dish,'{image_url}',entry->'url');
     IF (entry->>'reference')::boolean THEN
      dish:=jsonb_set(dish,'{translations,es,description}',to_jsonb(concat_ws(' ',nullif(dish#>>'{translations,es,description}',''),'Fotografía ilustrativa del tipo de plato; no corresponde a una fotografía oficial del restaurante.')),true);
     END IF;
     changed:=true;
    END IF;
    items:=items||jsonb_build_array(dish);
   END LOOP;
   categories:=categories||jsonb_build_array(jsonb_set(category,'{items}',items));
  END LOOP;
  IF changed THEN
   UPDATE public.business_menus SET document=jsonb_set(b.document,'{categories}',categories),version=version+1 WHERE business_id=b.business_id;
  END IF;
 END LOOP;
END $zibaris_photos$;
