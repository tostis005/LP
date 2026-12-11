import "./game-preview.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {wheelSegments,wheelResultSegment,wheelStopAngle} from "../../lib/campaign-wheel.ts";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const expected=[[],[4,4],[2,4],[2,2],[1,4],[1,5],[1,6],[1,5],[1,4]];
for(let n=1;n<=8;n++){
 const options=Array.from({length:n},(_,i)=>({label:"Prize "+i,chance:5}));
 const seg=wheelSegments(options,n*5);
 assert.equal(seg.length,n*expected[n][0]+expected[n][1]);
 for(let i=0;i<n;i++)assert.equal(seg.filter(s=>s.index===i).length,expected[n][0]);
 assert.equal(seg.filter(s=>s.index===-1).length,expected[n][1]);
 const different=wheelSegments(options.map(o=>({...o,chance:1})),n);
 assert.deepEqual(different.map(s=>s.index),seg.map(s=>s.index));
 for(const s of seg){const result={won:s.index>=0,prize_index:s.index,token:"entry-"+s.index};const idx=wheelResultSegment(seg,result);assert.equal(seg[idx].index,s.index);assert.equal(wheelResultSegment(seg,result),idx);const angle=wheelStopAngle(idx,seg.length);assert.ok(angle>=2160);const underPointer=(360-angle%360)%360;assert.equal(Math.floor(underPointer/(360/seg.length)),idx);}
 const guaranteed=options.map((o,i)=>({...o,chance:i===0?100-5*(n-1):5}));
 const noLoss=wheelSegments(guaranteed,100);
 assert.ok(noLoss.length>=6&&noLoss.length<=12);
 assert.ok(noLoss.every(s=>s.index>=0));
 const exhausted=wheelSegments(guaranteed,100,true);
 assert.equal(exhausted[wheelResultSegment(exhausted,{won:false})].index,-1);
}
assert.deepEqual(wheelSegments([{label:"Café",chance:5}],5).map(s=>s.index),[0,-1,0,-1,0,-1,0,-1]);
assert.equal(wheelSegments([{label:"Disabled",chance:0},{label:"Active",chance:5}],5).filter(s=>s.index===0).length,0);
assert.equal(wheelSegments([{label:"Disabled",chance:0},{label:"Active",chance:5}],5)[0].index,1);
assert.equal(wheelResultSegment(wheelSegments([],50),{won:true}),0);
assert.equal(wheelSegments([],50,false,"Café")[0].label,"Café");
assert.ok(wheelSegments([],0).every(s=>s.index===-1));
const card=read("components/LoyaltyCard.tsx"),owner=read("components/BusinessWorkspace.tsx"),pub=read("components/PublicJoinCard.tsx"),picker=read("components/AddressPicker.tsx"),growth=read("components/GrowthCampaigns.tsx"),editor=read("components/CampaignIncentiveEditor.tsx");
assert.doesNotMatch(card,/Así funciona su programa|join-reward-large/);
assert.ok(card.indexOf("<CustomerBusinessInfo key=")<card.indexOf("Historial de movimientos"));
assert.ok(card.indexOf("Gestionar notificaciones de esta tarjeta")>card.indexOf("customer-card-visibility"));
assert.match(pub,/<CustomerBusinessInfo key=\{business.id\} business=\{business\} program=\{program\|\|undefined\} publicLocations=\{locations\}/);
const section=card.slice(card.indexOf("integrated-address-card"));
assert.ok(section.indexOf("join-mini-map")>=0&&section.indexOf('className="join-address"')>=0&&section.indexOf("join-mini-map")<section.indexOf('className="join-address"'));
assert.match(owner,/<AddressPicker mapFirst/);assert.match(picker,/\{mapFirst&&mapPanel\}/);
assert.match(editor,/value=\{o.chance\|\|""\}/);assert.match(editor,/<GamePrizeFields/);assert.match(growth,/<ExperienceConfigurator/);assert.match(read("components/StampMilestoneSettings.tsx"),/<ExperienceConfigurator/);
const game=read("components/GameExperience.tsx");assert.match(game,/await reveal\(result\)/);assert.match(game,/duration:5200,easing:"cubic-bezier/);assert.match(game,/wheelResultSegment\(landing,result\)/);assert.match(game,/key=\{i\} className="prize-wheel-number"/);assert.doesNotMatch(game,/Condiciones y probabilidades|sectores son ilustrativos|probabilidades reales|% inicial|Premios sujetos a disponibilidad/);assert.match(game,/s.index<0\?"—":s.index\+1\}\. \{s.label\}/);
console.log("Integrated address, customer priority, editable percentages and deterministic wheel landing.");
