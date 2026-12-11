import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import pg from "pg";
const pool=new pg.Pool({host:process.env.PGHOST||"127.0.0.1",port:Number(process.env.PGPORT||5432),database:process.env.POSTGRES_DB,user:process.env.POSTGRES_USER,password:process.env.POSTGRES_PASSWORD,max:1});
const c=await pool.connect(),q=(s,a=[])=>c.query(s,a);
const [owner,manager,staff,customer,foreignOwner,business,other,category,dish,hidden]=Array.from({length:10},()=>randomUUID());
const slug="menu-"+business,foreignSlug="menu-"+other;
const read=async id=>(await q("SELECT public.owner_business_menu($1) AS v",[id])).rows[0].v;
const save=async(version,doc,id=business)=>(await q("SELECT public.save_business_menu($1,$2,$3::jsonb) AS v",[id,version,JSON.stringify(doc)])).rows[0].v;
const publicMenu=async(s=slug)=>(await q("SELECT public.public_business_menu($1) AS v",[s])).rows[0].v;
async function actor(id){await q("RESET ROLE");await q("SELECT set_config('request.jwt.claim.sub',$1,true)",[id||""]);await q(id?"SET LOCAL ROLE authenticated":"SET LOCAL ROLE anon")}
async function deny(fn){await q("SAVEPOINT denied");try{await assert.rejects(fn)}finally{await q("ROLLBACK TO SAVEPOINT denied");await q("RELEASE SAVEPOINT denied")}}
const menu={languages:["es","en","fr"],default_language:"es",published:false,categories:[{id:category,translations:{es:{name:"Entrantes"},en:{name:"Starters"}},items:[{id:dish,translations:{es:{name:"Tacos",description:"Pescado fresco"},en:{name:"Fish tacos",description:"Fresh fish"}},price_cents:12550,image_url:null,available:true},{id:hidden,translations:{es:{name:"Plato oculto"}},price_cents:9000,image_url:null,available:false}]}]};
try{
 await q("BEGIN");
 for(const id of [owner,manager,staff,customer,foreignOwner])await q("INSERT INTO auth.users(id,email,password_hash,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,'test',jsonb_build_object('full_name','Menu QA'),now())",[id,id+"@example.test"]);
 for(const [id,s] of [[business,slug],[other,foreignSlug]]){
  await q("INSERT INTO public.businesses(id,name,slug,active,public_listing,currency) VALUES($1,'Menu QA',$2,true,false,'EUR')",[id,s]);
  await q("INSERT INTO public.loyalty_programs(business_id,type,reward_cost,max_stamps_per_action,min_seconds_between_awards) VALUES($1,'stamps',6,10,0)",[id]);
 }
 for(const [id,u,role] of [[business,owner,"owner"],[business,manager,"manager"],[business,staff,"employee"],[other,foreignOwner,"owner"]])await q("INSERT INTO public.business_members(business_id,user_id,role) VALUES($1,$2,$3)",[id,u,role]);
 await actor(null);assert.equal(await publicMenu(),null);await deny(()=>read(business));await deny(()=>save(0,menu));
 for(const id of [manager,staff,customer,foreignOwner]){await actor(id);await deny(()=>read(business));await deny(()=>save(0,menu));await deny(()=>q("SELECT * FROM public.business_menus"));}
 await actor(owner);assert.equal((await read(business)).version,0);await deny(()=>read(other));
 await deny(()=>save(0,{...menu,default_language:"fr"}));
 await deny(()=>save(0,{...menu,published:true,categories:[]}));
 const bad=structuredClone(menu);bad.categories[0].items[0].price_cents=-1;await deny(()=>save(0,bad));
 const photo=structuredClone(menu);photo.categories[0].items[0].image_url="/api/assets/business-assets/"+other+"/menu-"+randomUUID()+".jpg";await deny(()=>save(0,photo));
 assert.equal((await save(0,menu)).version,1);
 await actor(null);assert.equal(await publicMenu(),null);
 await actor(owner);const stored=await read(business);assert.equal(stored.document.categories[0].items.length,2);assert.equal(stored.currency,"EUR");
 const published={...menu,published:true};assert.equal((await save(1,published)).version,2);
 await deny(()=>save(1,menu)); // optimistic version protects the live menu
 await actor(null);const pub=await publicMenu();assert.equal(pub.currency,"EUR");assert.equal(pub.default_language,"es");assert.deepEqual(pub.languages,["es","en","fr"]);assert.equal(pub.categories.length,1);assert.equal(pub.categories[0].items.length,1);assert.equal(pub.categories[0].items[0].price_cents,12550);assert.equal(pub.categories[0].items[0].translations.en.name,"Fish tacos");assert.equal(pub.categories[0].items[0].available,undefined);assert.equal(await publicMenu(foreignSlug),null);
 await actor(customer);assert.equal((await publicMenu()).categories[0].items.length,1);await deny(()=>save(2,menu));
 await actor(owner);await save(2,{...menu,published:false});await actor(null);assert.equal(await publicMenu(),null);
 await actor(owner);await save(3,published);await q("RESET ROLE");await q("INSERT INTO public.platform_admins(user_id) VALUES($1)",[foreignOwner]);
 await actor(foreignOwner);assert.equal((await read(business)).version,4);
 const edited=structuredClone(published);edited.categories[0].items[0].translations.es.name="Tacos del administrador";
 assert.equal((await save(4,edited)).version,5);
 assert.equal((await q("SELECT count(*)::int AS n FROM public.admin_business_actions WHERE business_id=$1 AND entity='business_menus' AND actor_id=$2",[business,foreignOwner])).rows[0].n,1);
 const asset=(await q("SELECT public.register_business_asset($1,$2) AS path",[business,"menu-"+randomUUID()+".webp"])).rows[0].path;
 assert.ok(asset.startsWith(business+"/menu-"));
 const hours={timezone:"Europe/Madrid",weekly:Array.from({length:7},()=>[{start:540,end:1080}]),exceptions:{}};
 assert.equal((await q("SELECT public.business_hours_save($1,0,$2::jsonb) AS v",[business,JSON.stringify(hours)])).rows[0].v.version,1);
 await q("SELECT public.admin_set_business_location($1,$2,$3,$4,$5,$6,$7)",[business,"Menu QA","Calle de prueba 12","Madrid","España",40.42,-3.70]);
 assert.equal((await q("SELECT count(*)::int AS n FROM public.business_locations WHERE business_id=$1",[business])).rows[0].n,1);
 await actor(null);assert.equal((await publicMenu()).categories[0].items[0].translations.es.name,"Tacos del administrador");
 await actor(owner);assert.equal((await read(business)).document.categories[0].items[0].translations.es.name,"Tacos del administrador");
 await deny(()=>save(4,published));assert.equal((await save(5,published)).version,6);
 await actor(foreignOwner);await q("UPDATE public.businesses SET active=false WHERE id=$1",[business]);await actor(null);assert.equal(await publicMenu(),null);
 const join=readFileSync("components/PublicJoinCard.tsx","utf8"),card=readFileSync("components/LoyaltyCard.tsx","utf8"),editor=readFileSync("components/BusinessWorkspace.tsx","utf8");
 assert.match(join,/<CustomerBusinessInfo key=\{business.id\} business=\{business\} program=\{program\|\|undefined\} publicLocations=\{locations\}/);assert.match(join,/<ShareBusinessButton slug=\{business.slug\}/);assert.match(card,/<BusinessMenu slug=\{business.slug\}/);assert.match(editor,/const canEditMenu=adminMode\|\|account.businesses.some/);assert.match(editor,/visitedInfo.includes\("menu"\)&&<BusinessMenuEditor/);assert.match(editor,/business-information-hub/);assert.match(editor,/id="ubicacion"/);
 await q("ROLLBACK");console.log("OK: multilingual menu, owner permissions, unpublished/hidden content, stable prices, QR integration and concurrent editing");
}finally{await q("ROLLBACK").catch(()=>{});c.release();await pool.end()}
