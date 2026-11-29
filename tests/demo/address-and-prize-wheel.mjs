import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {wheelSegments,wheelResultSegment,wheelStopAngle} from "../../lib/campaign-wheel.ts";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
for(let n=1;n<=8;n++){
 const seg=wheelSegments(Array.from({length:n},(_,i)=>({label:"Prize "+i,chance:Math.floor(100/n)})),100);
 for(const s of seg){const idx=wheelResultSegment(seg,{won:s.index>=0,prize_index:s.index});const angle=wheelStopAngle(idx,seg.length);assert.ok(angle>=2160);const underPointer=(360-angle%360)%360;assert.equal(Math.floor(underPointer/(360/seg.length)),idx);}
 assert.equal(wheelResultSegment(seg,{won:false}),n);
}
assert.equal(wheelResultSegment(wheelSegments([],50),{won:true}),0);
const card=read("components/LoyaltyCard.tsx"),owner=read("components/BusinessWorkspace.tsx"),pub=read("app/unirse/[slug]/page.tsx"),picker=read("components/AddressPicker.tsx"),growth=read("components/GrowthCampaigns.tsx"),editor=read("components/CampaignIncentiveEditor.tsx");
assert.doesNotMatch(card,/Así funciona su programa|join-reward-large/);
assert.ok(card.indexOf("<CustomerBusinessInfo key=")<card.indexOf("Historial de movimientos"));
assert.ok(card.indexOf("Gestionar notificaciones de esta tarjeta")>card.indexOf("customer-card-visibility"));
for(const src of [card,pub]){const section=src.slice(src.indexOf("integrated-address-card"));assert.ok(section.indexOf("join-mini-map")<section.indexOf('className="join-address"'));}
assert.match(owner,/<AddressPicker mapFirst/);assert.match(picker,/\{mapFirst&&mapPanel\}/);
for(const src of [growth,editor])assert.match(src,/value=\{o.chance\|\|""\}/);
assert.match(growth,/await reveal\(entry\)/);assert.match(growth,/duration:5200,easing:"cubic-bezier/);assert.match(growth,/wheelResultSegment\(segments,result\)/);
console.log("Integrated address, customer priority, editable percentages and deterministic wheel landing.");

assert.match(card,/integrated-address-heading/);assert.match(owner,/integrated-address-heading/);assert.match(pub,/integrated-address-heading/);
assert.match(card,/<GrowthCustomer[^>]+rewardItems=/);assert.match(card,/currentMilestones.grants.filter\(g=>g.available&&!g.redeemed\)/);assert.match(growth,/const rewards=displayed.filter\(c=>c.entry\?\.won&&!c.entry.redeemed_at&&!c.entry.bonus_transaction_id/);assert.match(growth,/const opportunities=displayed.filter\(c=>!c.entry/);assert.match(growth,/aria-label="Premios disponibles"/);assert.match(growth,/setOutcome\(null\)/);assert.doesNotMatch(growth,/Participación gratuita · un intento · \{chance\}/);
console.log("Unified rewards, completed games removed and compact address header.");
