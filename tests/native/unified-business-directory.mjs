import assert from "node:assert/strict";
import pg from "pg";
const db=new pg.Client({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),user:process.env.POSTGRES_USER,database:process.env.POSTGRES_DB,password:process.env.POSTGRES_PASSWORD});
await db.connect();
try{
 await db.query("BEGIN");
 const counts=(await db.query("SELECT count(DISTINCT b.id)::int AS businesses,count(DISTINCT l.id)::int AS locations FROM public.businesses b JOIN public.business_slug_aliases a ON a.business_id=b.id LEFT JOIN public.business_locations l ON l.business_id=b.id WHERE a.alias LIKE 'showcase-%'")).rows[0];
 assert.equal(counts.businesses,103);assert.equal(counts.locations,174);
 const zibaris=(await db.query(`SELECT b.slug,b.active,b.public_listing,b.shared_locations,
   (SELECT count(*)::int FROM public.business_locations l WHERE l.business_id=b.id AND l.visible AND l.city='Tijuana') locations,
   (SELECT count(*)::int FROM public.business_locations l WHERE l.business_id=b.id AND l.visible AND l.lat IS NOT NULL AND l.lng IS NOT NULL) pins,
   (SELECT count(*)::int FROM public.business_menus m CROSS JOIN LATERAL jsonb_array_elements(m.document->'categories') c CROSS JOIN LATERAL jsonb_array_elements(c->'items') i WHERE m.business_id=b.id AND (i->>'price_cents')::int>0) dishes,
   (SELECT jsonb_array_length(e.document->'gallery') FROM public.business_profile_extras e WHERE e.business_id=b.id) photos
   FROM public.businesses b WHERE b.slug IN ('showcase-tijuana-mantequilla-cacho','showcase-tijuana-saketori-ya','showcase-tijuana-ziba-mediterraneo') ORDER BY b.slug`)).rows;
 assert.equal(zibaris.length,3);
 const zibarisPhotoAudit=(await db.query(`SELECT count(*)::int AS total,count(*) FILTER(WHERE nullif(i->>'image_url','') IS NULL)::int AS missing
   FROM public.businesses b JOIN public.business_menus m ON m.business_id=b.id
   CROSS JOIN LATERAL jsonb_array_elements(m.document->'categories') c CROSS JOIN LATERAL jsonb_array_elements(c->'items') i
   WHERE b.slug IN ('showcase-tijuana-mantequilla-cacho','showcase-tijuana-saketori-ya','showcase-tijuana-ziba-mediterraneo')`)).rows[0];
 assert.equal(zibarisPhotoAudit.total,66);assert.equal(zibarisPhotoAudit.missing,0);
 const saketoriDescription=(await db.query("SELECT description FROM public.businesses WHERE slug='showcase-tijuana-saketori-ya'")).rows[0].description;
 assert.match(saketoriDescription,/Cocina japonesa contemporánea/);assert.doesNotMatch(saketoriDescription,/pub del barrio/i);

 for(const [i,expected] of [[0,[4,4,23,3]],[1,[3,3,32,4]],[2,[2,2,11,4]]]){const b=zibaris[i];assert.ok(b.active&&b.public_listing&&b.shared_locations);assert.deepEqual([b.locations,b.pins,b.dishes,b.photos],expected);}
 const chain=(await db.query("SELECT b.id,b.shared_locations,p.type,p.reward_cost,(SELECT count(*)::int FROM public.business_locations l WHERE l.business_id=b.id) locations FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id WHERE b.slug='showcase-el-pollo-loco'")).rows[0];
 assert.equal(chain.shared_locations,true);assert.equal(chain.locations,46);assert.equal(chain.type,"points");assert.equal(chain.reward_cost,300);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM public.business_slug_aliases WHERE business_id=$1",[chain.id])).rows[0].n,47);
 const missing=await db.query("SELECT count(*)::int AS n FROM public.business_slug_aliases a JOIN public.businesses b ON b.id=a.business_id WHERE NOT EXISTS(SELECT 1 FROM public.loyalty_programs p WHERE p.business_id=b.id) OR NOT EXISTS(SELECT 1 FROM public.business_menus m WHERE m.business_id=b.id) OR NOT EXISTS(SELECT 1 FROM public.business_profile_extras e WHERE e.business_id=b.id)");
 assert.equal(missing.rows[0].n,0);
 const caracas=(await db.query(`SELECT count(DISTINCT b.id)::int AS businesses,
   count(DISTINCT b.id) FILTER(WHERE b.card_photo_url LIKE '/%webp')::int AS covered,
   count(DISTINCT b.id) FILTER(WHERE (SELECT count(DISTINCT g->>'url') FROM jsonb_array_elements(e.document->'gallery') g WHERE g->>'url' LIKE '/%webp')>=2)::int AS galleries
   FROM public.businesses b JOIN public.business_profile_extras e ON e.business_id=b.id
   WHERE b.slug LIKE 'showcase-caracas-%'`)).rows[0];
 assert.equal(caracas.businesses,50);assert.equal(caracas.covered,50);assert.equal(caracas.galleries,50);
 const caracasMenu=(await db.query(`SELECT count(*)::int AS dishes,
   count(*) FILTER(WHERE (i->>'price_cents')::int>0 AND i->>'image_url' LIKE '/%webp')::int AS complete,
   count(*) FILTER(WHERE i#>>'{translations,es,description}' LIKE '%Precio orientativo en USD%')::int AS estimated
   FROM public.businesses b JOIN public.business_menus m ON m.business_id=b.id
   CROSS JOIN LATERAL jsonb_array_elements(m.document->'categories') c
   CROSS JOIN LATERAL jsonb_array_elements(c->'items') i WHERE b.slug LIKE 'showcase-caracas-%'`)).rows[0];
 assert.equal(caracasMenu.dishes,484);assert.equal(caracasMenu.complete,484);assert.equal(caracasMenu.estimated,222);
 const arturos=(await db.query("SELECT b.id,b.shared_locations,p.type,p.reward_cost,p.points_per_euro,p.require_purchase_amount,b.currency,b.active,b.public_listing,(SELECT count(*)::int FROM public.business_locations l WHERE l.business_id=b.id AND l.visible AND l.lat IS NOT NULL AND l.lng IS NOT NULL AND l.city='Caracas') locations FROM public.businesses b JOIN public.loyalty_programs p ON p.business_id=b.id WHERE b.slug='showcase-arturos'")).rows[0];
 assert.equal(arturos.active,true);assert.equal(arturos.public_listing,true);assert.equal(arturos.shared_locations,true);assert.equal(arturos.locations,21);assert.equal(arturos.type,"points");assert.equal(arturos.reward_cost,200);assert.equal(Number(arturos.points_per_euro),10);assert.equal(arturos.require_purchase_amount,true);assert.equal(arturos.currency,"USD");
 assert.equal((await db.query("SELECT count(*)::int n FROM public.business_slug_aliases WHERE business_id=$1",[arturos.id])).rows[0].n,22);
 assert.equal((await db.query("SELECT count(*)::int n FROM public.business_menus m CROSS JOIN LATERAL jsonb_array_elements(m.document->'categories') c CROSS JOIN LATERAL jsonb_array_elements(c->'items') i WHERE m.business_id=$1 AND i->>'image_url' LIKE 'https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/%' AND (i->>'price_cents')::int>0",[arturos.id])).rows[0].n,43);
 const arturoMenu=(await db.query("SELECT document FROM public.business_menus WHERE business_id=$1",[arturos.id])).rows[0].document;
 assert.equal(arturoMenu.categories.length,8);
 const arturoProducts=arturoMenu.categories.flatMap(c=>c.items);
 assert.equal(arturoProducts.length,43);assert.equal(new Set(arturoProducts.map(i=>i.id)).size,43);
 assert.equal(new Set(arturoProducts.map(i=>i.image_url)).size,43,"Each actual Arturo's product must retain its own official photo");
 const arturoByName=new Map(arturoProducts.map(i=>[i.translations.es.name,i]));
 for(const [name,price] of [["Arepitas",89],["Mayo Crunch",399],["Tenders 4",400],["1 Pepsi Lata",299],["Tina",199],["Banquetazo",3299]])assert.equal(arturoByName.get(name)?.price_cents,price);
 assert.match(arturoByName.get("Arepitas").translations.es.description,/regular, grande y familiar/);
 assert.match(arturoByName.get("Mayo Crunch").translations.es.description,/doble de pollo/);
 assert.ok(arturoProducts.every(i=>i.available&&i.image_url.startsWith("https://nyc3.digitaloceanspaces.com/armi-ecommerce/armi/dev/products/facf63d3-f40b-47cb-9aa2-1851cead3ae4/"+i.id+"/")));
 assert.ok(!arturoByName.has("Arepas (2 unidades)")&&!arturoByName.has("Pana 4")&&!arturoByName.has("Combo Barquisimeto"));
 const noPromoReward=(await db.query("SELECT count(*)::int n FROM public.reward_options WHERE business_id=$1 AND active AND label=ANY($2::text[])",[arturos.id,arturoMenu.categories[0].items.map(i=>i.translations.es.name)])).rows[0].n;
 assert.equal(noPromoReward,0);
 const arturoRewards=(await db.query(`SELECT points_cost,count(*)::int AS n FROM public.reward_options WHERE business_id=$1 AND active GROUP BY points_cost ORDER BY points_cost`,[arturos.id])).rows;
 assert.deepEqual(arturoRewards,[[200,6],[300,3],[450,6],[600,10],[900,7],[1300,5],[2000,1],[3000,1],[3300,1]].map(([points_cost,n])=>({points_cost,n})));
 const arturoRewardMenu=(await db.query(`SELECT count(*)::int AS n FROM public.reward_options o
   JOIN public.business_menus m ON m.business_id=o.business_id
   CROSS JOIN LATERAL jsonb_array_elements(m.document->'categories') c
   CROSS JOIN LATERAL jsonb_array_elements(c->'items') i
   WHERE o.business_id=$1 AND o.active AND o.label=i#>>'{translations,es,name}'
   AND o.retail_cents=(i->>'price_cents')::int AND o.image_url=i->>'image_url'`,[arturos.id])).rows[0].n;
 assert.equal(arturoRewardMenu,40);
 const user=(await db.query("INSERT INTO auth.users(email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES('unify-test@example.invalid','test','{}',now()) RETURNING id")).rows[0].id;
 await db.query("SET LOCAL ROLE authenticated");await db.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[user]);
 const oldAlias=(await db.query("SELECT public.resolve_business_slug('showcase-el-pollo-loco-nl033') AS slug")).rows[0].slug;assert.equal(oldAlias,"showcase-el-pollo-loco");
 const card=JSON.stringify([{id:"showcase-el-pollo-loco",favorite:true},{id:"showcase-el-pollo-loco-nl033",favorite:true}]);
 assert.equal((await db.query("SELECT public.import_legacy_saved_cards($1::jsonb) n",[card])).rows[0].n,1);
 assert.equal((await db.query("SELECT public.import_legacy_saved_cards($1::jsonb) n",[card])).rows[0].n,0);
 const member=(await db.query("SELECT business_id,customer_favorite,balance FROM public.loyalty_memberships WHERE customer_id=$1",[user])).rows;
 assert.equal(member.length,1);assert.equal(member[0].business_id,chain.id);assert.equal(member[0].customer_favorite,true);assert.equal(member[0].balance,0);
 const arturoAlias=(await db.query("SELECT public.resolve_business_slug('showcase-arturos-sambil') AS slug")).rows[0].slug;assert.equal(arturoAlias,"showcase-arturos");
 const arturoCards=JSON.stringify([{id:"showcase-arturos",favorite:true},{id:"showcase-arturos-sambil",favorite:true}]);
 assert.equal((await db.query("SELECT public.import_legacy_saved_cards($1::jsonb) n",[arturoCards])).rows[0].n,1);
 assert.equal((await db.query("SELECT public.import_legacy_saved_cards($1::jsonb) n",[arturoCards])).rows[0].n,0);
 const arturoMember=(await db.query("SELECT business_id,customer_favorite,balance FROM public.loyalty_memberships WHERE customer_id=$1 AND business_id=$2",[user,arturos.id])).rows;
 assert.equal(arturoMember.length,1);assert.equal(arturoMember[0].customer_favorite,true);assert.equal(arturoMember[0].balance,0);
 const arturoChoices=(await db.query("SELECT * FROM public.reward_catalog_choices($1)",[arturos.id])).rows;
 assert.equal(arturoChoices.length,40);assert.ok(arturoChoices.every(o=>o.tiered&&o.points_cost>=200&&o.image_url));
 await db.query("RESET ROLE");await db.query("ROLLBACK");
 console.log("OK: 103 PostgreSQL businesses, 174 locations, shared franchise programs, and idempotent wallet migration.");
}finally{await db.end()}
