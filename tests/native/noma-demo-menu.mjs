import assert from "node:assert/strict";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a);
try{
 await q("BEGIN");
 const b=(await q("SELECT id FROM public.businesses WHERE slug='interno-cafe-noma'")).rows[0].id;
 const owner=(await q("SELECT user_id FROM auth.qa_profile_accounts WHERE role='BUSINESS'")).rows[0].user_id;
 const menu=(await q("SELECT public.public_business_menu('interno-cafe-noma') AS v")).rows[0].v;
 assert.deepEqual(menu.languages,["es","en","fr"]);assert.equal(menu.currency,"MXN");assert.equal(menu.categories.length,5);
 assert.equal(menu.categories.flatMap(c=>c.items).length,20);
 for(const dish of menu.categories.flatMap(c=>c.items))assert.match(dish.image_url,/^\/api\/assets\/business-assets\/[a-f0-9-]{36}\/menu-f97ca001-5de0-4b8a-8ca1-0000000000(?:0[1-9]|1[0-9]|2[0-2])\.webp$/);
 for(const cat of menu.categories)for(const dish of cat.items){assert.ok(dish.price_cents>0);for(const lang of menu.languages){assert.ok(dish.translations[lang].name);assert.ok(dish.translations[lang].description)}}
 assert.equal((await q("SELECT public.seed_noma_demo_menu() AS v")).rows[0].v,0);
 await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[owner]);await q("SET LOCAL ROLE authenticated");
 const stored=(await q("SELECT public.owner_business_menu($1) AS v",[b])).rows[0].v;
 assert.equal(stored.document.published,true);assert.equal(stored.document.categories.length,5);
 const edited=structuredClone(stored.document);edited.categories[0].items[0].price_cents=4900;
 await q("SELECT public.save_business_menu($1,$2,$3::jsonb)",[b,stored.version,JSON.stringify(edited)]);
 await q("RESET ROLE");assert.equal((await q("SELECT public.seed_noma_demo_menu() AS v")).rows[0].v,0);
 assert.equal((await q("SELECT public.public_business_menu('interno-cafe-noma') AS v")).rows[0].v.categories[0].items[0].price_cents,4900);
 // The repair also supports the older internal owner identity and EUR demo data.
 await q("DELETE FROM public.business_menus WHERE business_id=$1",[b]);
 await q("DELETE FROM auth.qa_profile_accounts WHERE role='BUSINESS'");
 // The legacy owner can recover the original menu without a QA-account mapping.
 assert.equal((await q("SELECT public.seed_noma_demo_menu() AS v")).rows[0].v,1);
 const repaired=(await q("SELECT public.public_business_menu('interno-cafe-noma') AS v")).rows[0].v;
 assert.equal(repaired.currency,"MXN");assert.equal(repaired.categories.flatMap(c=>c.items).length,20);assert.equal(repaired.categories[0].items[0].price_cents,4000);
 // Test a different currency on a separate, unused business, not on historical purchases.
 const admin=(await q("SELECT user_id FROM public.platform_admins LIMIT 1")).rows[0].user_id;
 await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[admin]);
 await q("UPDATE public.businesses SET slug='interno-cafe-noma-original-test' WHERE id=$1",[b]);
 const fresh=(await q("INSERT INTO public.businesses(name,slug,category,currency,active,public_listing) VALUES('Café Noma','interno-cafe-noma','Cafetería','EUR',true,true) RETURNING id")).rows[0].id;
 await q("INSERT INTO public.business_members(business_id,user_id,role,active) VALUES($1,$2,'owner',true)",[fresh,owner]);
 await q("INSERT INTO public.loyalty_programs(business_id,type,reward_label,reward_cost) VALUES($1,'stamps','Un café gratis',8)",[fresh]);
 assert.equal((await q("SELECT public.seed_noma_demo_menu() AS v")).rows[0].v,1);
 const european=(await q("SELECT public.public_business_menu('interno-cafe-noma') AS v")).rows[0].v;
 assert.equal(european.currency,"EUR");assert.equal(european.categories.flatMap(c=>c.items).length,20);assert.equal(european.categories[0].items[0].price_cents,200);
 assert.equal((await q("SELECT public.seed_noma_demo_menu() AS v")).rows[0].v,0);
 // Actual production can use a different slug and unaccented display name.
 await q("DELETE FROM public.business_menus WHERE business_id=$1",[fresh]);
 await q("UPDATE public.businesses SET name='Cafe Noma',slug='cafe-noma-qa-alternate' WHERE id=$1",[fresh]);
 assert.equal((await q("SELECT public.seed_noma_demo_menu() AS v")).rows[0].v,1);
 assert.equal((await q("SELECT public.public_business_menu('cafe-noma-qa-alternate') AS v")).rows[0].v.categories.flatMap(c=>c.items).length,20);
 await q("DELETE FROM public.business_menus WHERE business_id=$1",[fresh]);
 await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[owner]);await q("SET LOCAL ROLE authenticated");
 await q("SAVEPOINT forbidden_demo");await assert.rejects(()=>q("SELECT public.admin_load_noma_bilingual_menu($1,0)",[fresh]));await q("ROLLBACK TO SAVEPOINT forbidden_demo");
 await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[admin]);await q("SET LOCAL ROLE authenticated");
 const bilingual=(await q("SELECT public.admin_load_noma_bilingual_menu($1,0) AS v",[fresh])).rows[0].v;
 assert.deepEqual(bilingual.document.languages,["es","en"]);assert.equal(bilingual.document.categories.length,5);
 assert.equal(bilingual.document.categories.flatMap(c=>c.items).length,22);
 for(const cat of bilingual.document.categories)for(const dish of cat.items)for(const lang of ["es","en"]){assert.ok(dish.translations[lang].name);assert.ok(dish.translations[lang].description);assert.ok(dish.price_cents>0)}
 assert.equal((await q("SELECT public.public_business_menu('cafe-noma-qa-alternate') AS v")).rows[0].v.categories.flatMap(c=>c.items).length,22);
 await q("SAVEPOINT existing_demo");await assert.rejects(()=>q("SELECT public.admin_load_noma_bilingual_menu($1,1)",[fresh]));await q("ROLLBACK TO SAVEPOINT existing_demo");
 await q("RESET ROLE");
 await q("ROLLBACK");console.log("OK: Café Noma seeded published demo menu, 20 items, three translations, owner editing, legacy owner repair and non-destructive reseed");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
