import type {Location} from "./types";
import type {MembershipLevel} from "./membership-levels";
const dayMs=86400000;
const rewards=[["Arepas (2 unidades)",200,179],["Mayo Crunch",300,299],["Combo Nuggets",600,499],["Alitas BBQ",900,699]] as const;
const hours=[11,12,12,13,13,13,14,14,14,15,15,16,17,18,18,19,19,19,20,20,21];
const empty=()=>({customers:0,visits:0,stamps:0,redemptions:0,sales_cents:0});
export function arturosSample(locations:Location[],chosen:string[]|null,days:number,end:string,levels:MembershipLevel[],base:number,today:string){
 const branches=locations.slice().sort((a,b)=>a.id.localeCompare(b.id));
 const limit=Math.round((Date.parse(today)-Date.parse(end))/dayMs);
 function period(offset:number){
  const from=offset+days-1;
  const totals=empty(),stores=[],tiers=levels.map(l=>({...l,count:0}));
  const ranking=rewards.map(([reward_label,,retail])=>({reward_label,redemptions:0,retail_cents:0,cost_cents:0,unpriced:0}));
  const activity=[],hourCounts=Array<number>(24).fill(0);
  const growth=Array.from({length:days},(_,i)=>({bucket_start:new Date(Date.parse(today)-(from-i)*dayMs).toISOString().slice(0,10),new_customers:0,habitual_customers:0,awarded_units:0,average_units:0,verified_visits:0}));
  let repeat=0,habitual=0,units=0,visits=0,spent=0,cost=0,registered=0;
  const recent:{date:string;hour:number;branch:string;customer:string;amount:number;points:number;redeemed:number;balance:number}[]=[];
  const clients:{id:string;level:string;balance:number;earned:number;visits:number}[]=[];
  for(const [b,location] of branches.entries()){
   if(chosen&&!chosen.includes(location.id))continue;
   const store={...empty(),id:location.id,name:location.name,city:location.city};
   const staff=Array.from({length:3},(_,k)=>({user_id:location.id+"-"+k,employee_name:"Caja "+(k+1)+" · "+location.name,operations:0,awarded_units:0,redemptions:0,sales_cents:0,priced_operations:0}));
   for(let i=0;i<160+(b*47)%120;i++){
    let seed=(b+1)*93199+i*719+17;
    const rand=(n:number)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    const joined=rand(730),interval=[5,11,20,35,60,95,900,900][rand(8)];
    if(joined<offset)continue;
    registered++;
    if(joined<=from)growth[from-joined].new_customers++;
    const id="A-"+(b+1)+"-"+(i+1);
    let earned=0,balance=0,tier=0,count=0,all=0,points=0;
    for(let age=joined;age>=offset;age-=interval+rand(8)){
     const amount=499+rand(2601),hour=hours[rand(hours.length)],cashier=staff[rand(3)];
     const gain=Math.floor(amount*(levels[tier]?.rate??base)/100);
     earned+=gain;balance+=gain;all++;
     while(tier+1<levels.length&&earned>=levels[tier+1].threshold)tier++;
     const index=rand(rewards.length),[,price,retail]=rewards[index];
     const redeemed=balance>=price&&rand(100)<32?price:0;
     balance-=redeemed;
     if(age>from)continue;
     count++;points+=gain;hourCounts[hour]++;
     const g=growth[from-age];g.verified_visits++;g.awarded_units+=gain;
     if(count===2)g.habitual_customers++;
     for(const row of [store,totals]){
      row.visits++;row.stamps+=gain;row.sales_cents+=amount;
      if(count===1)row.customers++;
      if(redeemed)row.redemptions++;
     }
     cashier.operations++;cashier.priced_operations++;cashier.sales_cents+=amount;cashier.awarded_units+=gain;
     if(redeemed){
      const r=ranking[index],expense=Math.round(retail*.35);
      r.redemptions++;r.retail_cents+=retail;r.cost_cents+=expense;
      cashier.redemptions++;spent+=redeemed;cost+=expense;
     }
     recent.push({date:g.bucket_start,hour,branch:location.name,customer:id,amount,points:gain,redeemed,balance});
    }
    if(all>=2)repeat++;
    if(count>=2){habitual++;units+=points;visits+=count}
    if(tiers[tier])tiers[tier].count++;
    clients.push({id,level:tiers[tier]?.name??"Base",balance,earned,visits:all});
   }
   stores.push(store);activity.push(...staff);
  }
  for(const g of growth)g.average_units=g.awarded_units/(g.verified_visits||1);
  const values={...totals,awarded_units:totals.stamps,reward_cost_cents:cost,new_customers:growth.reduce((n,g)=>n+g.new_customers,0),habitual_customers:habitual,avg_units_habitual:units/(habitual||1),avg_visits_habitual:visits/(habitual||1)};
  return {values,totals,stores,activity,ranking,growth,registered,repeat,tiers,spent,hourCounts,recent,clients};
 }
 const now=period(limit),prev=period(limit+days);
 const metrics=(Object.keys(now.values) as (keyof typeof now.values)[]).map(metric=>({metric,current_value:now.values[metric],previous_value:prev.values[metric]}));
 now.recent.sort((a,b)=>b.date.localeCompare(a.date)||b.hour-a.hour);
 now.ranking.sort((a,b)=>b.redemptions-a.redemptions);
 now.stores.sort((a,b)=>b.visits-a.visits);
 return {...now,metrics,branch:{totals:now.totals,previous:prev.totals,stores:now.stores,unassigned:0}};
}
