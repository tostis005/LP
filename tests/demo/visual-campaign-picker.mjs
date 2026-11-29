import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const picker=read("components/CampaignTypePicker.tsx"),owner=read("components/GrowthCampaigns.tsx"),editor=read("components/CampaignIncentiveEditor.tsx"),css=read("components/growth-campaigns.css");
for(const k of ["coupon","multiplier","wheel","scratch","surprise","birthday","referral","challenge"])assert.match(picker,new RegExp(k+":"));
assert.match(picker,/type="button".*aria-pressed=/);assert.match(picker,/kind==="wheel".*<svg/);assert.match(picker,/kind==="scratch".*<svg/);
assert.match(owner,/<CampaignTypePicker/);assert.match(editor,/<CampaignTypePicker/);assert.match(editor,/<PrizeTypePicker/);
assert.match(owner,/<CampaignPreview/);assert.match(editor,/<CampaignPreview/);assert.doesNotMatch(owner,/<select value=\{kind\}/);assert.doesNotMatch(editor,/<select value=\{value.kind\}/);
assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);assert.match(css,/prefers-reduced-motion/);
console.log("Visual campaign picker and accessible responsive preview");
