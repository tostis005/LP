import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const sql=read("db/migrations/999_zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz_growth_campaigns.sql"),ui=read("components/GrowthCampaigns.tsx"),staff=read("app/empleado/page.tsx");
for(const k of ["coupon","multiplier","wheel","scratch","surprise","birthday","referral","challenge"])assert.ok(sql.includes("'"+k+"'"));
assert.match(sql,/PRIMARY KEY\(campaign_id,membership_id\)/);
assert.match(sql,/FOR UPDATE/);assert.match(sql,/public.is_business_staff/);assert.match(sql,/public.is_business_manager/);
assert.match(sql,/coalesce\(p_captured_at,now\(\)\)/);
assert.match(sql,/marketing_consents/);assert.match(ui,/GrowthReports/);assert.match(staff,/kreyvi:coupon:/);
console.log("Growth campaigns: scoped functions, claims, coupon scanner and offline promotion time.");

assert.match(ui,/className="campaign-weekday-buttons"/);
assert.match(ui,/aria-pressed=\{days.includes\(i\+1\)\}/);
assert.doesNotMatch(ui,/type="checkbox" checked=\{days.includes/);
