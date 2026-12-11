import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {milestoneAt,availableMilestonePositions,experiencePositions,orderedExperienceGroups} from "../../lib/milestones.ts";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const rules=[{position:2,label:"Galleta"},{position:4,label:"Café"},{position:6,label:"Final"}];
assert.equal(milestoneAt(rules,2,6).label,"Galleta");
assert.equal(milestoneAt(rules,1,6),undefined);
assert.equal(milestoneAt(rules,6,6),undefined);
assert.deepEqual(availableMilestonePositions(6,[{position:2,active:true},{position:4,active:false}]),[1,3,4,5]);
assert.match(read("components/StampMarks.tsx"),/earnedStamp&&\(imageUrl/);
assert.match(read("components/StampMarks.tsx"),/stamp-milestone-mark/);
assert.match(read("components/CustomerCardDeck.tsx"),/<WalletCardFace[^>]+milestones=\{details\(card\).rules\}/);
assert.match(read("components/WalletCardFace.tsx"),/p.reward_cost<=30&&milestones.length>0/);
assert.match(read("components/BusinessWorkspace.tsx"),/milestones=\{previewMilestones\}/);
assert.match(read("components/PublicJoinCard.tsx"),/public_stamp_milestones/);
assert.match(read("components/StampMilestoneSettings.tsx"),/freePositions.includes\(p\)/);
assert.equal(milestoneAt([{position:6,label:"Ruleta",kind:"wheel"}],6,6).label,"Ruleta");
assert.deepEqual(availableMilestonePositions(6,[{position:2,active:true}],true),[1,3,4,5,6]);
console.log("Intermediate stamp markers preserve earned icons, prevent duplicate positions and retain compact card proportions.");

const groupRows=new Map([["later",[{position:7,active:true}]],["edited",[{position:1,active:false},{position:5,active:true},{position:3,active:true}]],["first",[{position:2,active:true}]],["retired",[{position:4,active:false}]]]);
assert.deepEqual(experiencePositions(groupRows.get("edited")),[3,5]);assert.deepEqual(orderedExperienceGroups(groupRows).map(([key])=>key),["first","edited","retired","later"]);
const settings=read("components/StampMilestoneSettings.tsx");assert.match(settings,/orderedExperienceGroups\(groups\)/);assert.match(settings,/className="stamp-position-grid"/);assert.match(settings,/aria-pressed=\{checked\}/);assert.doesNotMatch(settings,/type="checkbox"/);
assert.match(read("components/growth-campaigns.css"),/\.stamp-position-grid\{display:grid/);

const monochrome=read("components/StampMilestoneIcon.tsx");assert.match(monochrome,/stroke="currentColor"/);assert.doesNotMatch(monochrome,/#(?:[0-9a-f]{3}|[0-9a-f]{6})\b/i);assert.match(read("components/StampMarks.tsx"),/<StampMilestoneIcon/);assert.doesNotMatch(read("components/StampMarks.tsx"),/<CampaignArt/);

const marks=read("components/StampMarks.tsx"),milestoneCss=read("components/stamp-milestones.css");
assert.match(marks,/readableCardText\(color\|\|"#76283E",undefined\)/);assert.match(marks,/earnedStamp&&color\?\{color\}/);assert.doesNotMatch(marks,/earnedStamp&&!milestone/);
assert.match(milestoneCss,/has-milestone:not\(\.is-filled\)\{[^}]*color-mix\(in srgb,var\(--milestone-paper\) 56%,transparent\)/);
assert.match(milestoneCss,/stamp-milestone-mark\{[^}]*inset:0;[^}]*background:none/);
assert.match(marks,/showMilestone=!!milestone&&!earnedStamp/);assert.match(marks,/\{showMilestone&&<span className="stamp-milestone-mark"/);assert.doesNotMatch(milestoneCss,/is-filled \.stamp-milestone-mark/);
assert.match(marks,/earnedStamp&&\(imageUrl/);
assert.match(milestoneCss,/has-milestone\{[^}]*overflow:hidden/);
const wheel=monochrome.slice(monochrome.indexOf('kind==="wheel"'),monochrome.indexOf('kind==="scratch"'));
assert.match(wheel,/<circle cx="12" cy="12" r="9.5"/);assert.doesNotMatch(wheel,/fill="currentColor"|M9 1h6/);
