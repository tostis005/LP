import assert from "node:assert/strict";import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const picker=read("components/CampaignTypePicker.tsx"),owner=read("components/GrowthCampaigns.tsx"),editor=read("components/CampaignIncentiveEditor.tsx"),css=read("components/growth-campaigns.css");
for(const k of ["coupon","multiplier","wheel","scratch","surprise","birthday","referral","challenge"])assert.match(picker,new RegExp(k+":"));
assert.match(picker,/type="button".*aria-pressed=/);assert.match(picker,/kind==="wheel".*kind==="scratch".*kind==="surprise".*<StampMilestoneIcon/);
assert.match(owner,/<CampaignTypePicker/);assert.match(editor,/<CampaignTypePicker/);assert.match(editor,/<PrizeTypePicker/);
assert.match(owner,/<ExperienceConfigurator/);assert.match(editor,/<CampaignPreview/);assert.match(read("components/StampMilestoneSettings.tsx"),/<ExperienceConfigurator/);assert.doesNotMatch(owner,/<select value=\{kind\}/);assert.doesNotMatch(editor,/<select value=\{value.kind\}/);
assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);assert.match(css,/prefers-reduced-motion/);
console.log("Visual campaign picker and accessible responsive preview");

const workspace=read("components/BusinessWorkspace.tsx");
const auto=workspace.slice(workspace.indexOf('{campaignMode==="automatic"?<>'));
assert.ok(auto.indexOf("<GrowthOwner")>=0&&auto.indexOf("<GrowthOwner")<auto.indexOf("<BusinessAutomationPanel"),"Birthday, referral and challenge appear first");
assert.match(owner,/\{automatic&&<CampaignTypePicker kinds=\{automaticKinds\}/,"Automatic choices visible even before opening form");
assert.match(picker,/referral:\{label:"Referidos"/);assert.match(picker,/automaticKinds=\["birthday","referral","challenge"\]/);
console.log("Automatic campaigns directly discoverable");

const management=read("components/ExperienceManagement.tsx"),stamps=read("components/StampMilestoneSettings.tsx");assert.match(management,/Resultados acumulados/);assert.match(management,/experience-summary-metrics/);assert.match(management,/Eliminar/);assert.match(stamps,/manager_edit_experience/);assert.match(owner,/action:editing\?"edit":"create"/);assert.match(stamps,/<ExperienceDialog/);assert.match(owner,/<ExperienceDialog/);assert.match(css,/\.experience-summary\{display:grid/);

assert.match(picker,/review:\{label:"Solicitar reseña"/);assert.match(picker,/follow:\{label:"Seguir en redes"/);assert.match(editor,/action_url/);assert.match(owner,/link_open/);assert.match(owner,/link_dismiss/);assert.match(stamps,/action_url:url/);

assert.doesNotMatch(editor,/Voluntaria, sin premio ni obligación/);assert.match(editor,/action_message:defaultLinkMessage\(kind\)/);assert.match(editor,/value=\{value.action_message\?\?defaultLinkMessage\(value.kind\)\}/);assert.match(owner,/setLinkMessage\(defaultLinkMessage\(k\)\)/);assert.match(stamps,/setLinkMessage\(r.action_message\?\?defaultLinkMessage/);assert.match(editor,/Tu opinión sincera nos ayuda a mejorar/);assert.match(editor,/Síguenos para conocer nuestras novedades/);

const game=read("components/GameExperience.tsx");assert.match(editor,/<GamePreviewButton/);assert.match(owner,/<GameDialog/);assert.match(game,/<GameExperience key=\{attempt\}/);assert.match(game,/simulatedGameResult\(config.options,win,index,validityDays\)/);assert.doesNotMatch(game,/lib\/client\/growth/);assert.match(game,/setPointerCapture/);assert.match(game,/destination-out/);assert.match(game,/game-box-lid/);assert.match(game,/kreyvi:preview:no-valido/);assert.match(css,/\.game-fullscreen-dialog\{[^}]*100dvh/);

// The actual game and owner preview share the same uncluttered player; odds remain editable only in configuration.
assert.doesNotMatch(game,/Condiciones y probabilidades|sectores son ilustrativos|probabilidades reales|% inicial/);
assert.doesNotMatch(editor,/valoraciones positivas|reseña positiva|No se verifica que el cliente/);
assert.doesNotMatch(management,/Los clics no confirman reseñas publicadas/);
assert.match(editor,/Probabilidad \(%\)/);
assert.match(editor,/value=\{value.action_message\?\?defaultLinkMessage\(value.kind\)\}/);

const offers=read("components/BusinessOffersPanel.tsx"),offerApi=read("app/api/local/offers/route.ts");assert.match(offers,/Crear campaña/);assert.match(offers,/send_existing/);assert.match(offerApi,/manager_growth_offer/);assert.match(stamps,/physicalKinds=\["coupon","wheel","scratch","surprise"\]/);assert.doesNotMatch(stamps,/<RewardCatalog/);assert.match(stamps,/stamp_repeat:repeat/);assert.match(workspace,/currency=\{currency\} communication/);

const wallet=read("components/RewardsWallet.tsx"),home=read("app/app/page.tsx"),reminders=read("lib/server/reward-reminders.ts");
assert.match(home,/<RewardsShortcut/);assert.match(wallet,/href="\/app\/premios"/);assert.match(wallet,/<GameDialog/);assert.match(wallet,/<ScanCodeDialog/);assert.match(wallet,/Canjeados y caducados/);assert.match(reminders,/reward_expiry_reminder_allowed/);assert.match(reminders,/reward_token:d.token/);
