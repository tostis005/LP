import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const owner=read("components/BusinessWorkspace.tsx");
const preview=read("components/StampCard.tsx");
const customer=read("components/LoyaltyCard.tsx");
const chart=read("components/BusinessAnalytics.tsx");
const css=read("app/role-app.css");

assert.doesNotMatch(owner,/className="owner-start-actions"/,"Inicio must not duplicate the four bottom navigation destinations");
assert.match(owner,/className="owner-start-card-preview"/,"Inicio displays the merchant's actual card instead");
assert.match(owner,/merchant-subnavigation/);
assert.match(owner,/business-card-tabs/,"Card configuration remains integrated");
assert.match(read("components/AppFrame.tsx"),/href:"\/negocio\/settings",label:"Negocio"/);
assert.match(owner,/workspaceHref\("\/negocio\/customers"\)/,"Clientes is still available as a top tab");
assert.match(owner,/title="Datos comerciales"/);

const logo=preview.indexOf('className="stamp-business-logo"');
const name=preview.indexOf('className="stamp-visual-name"');
const stamps=preview.indexOf('<StampGrid total=');
const message=preview.indexOf('className="stamp-visual-message"');
assert.ok(logo>=0&&logo<name&&name<stamps&&stamps<message,
 "Merchant logo precedes name, stamps follow, and custom message comes after the stamps");
assert.match(preview,/className="stamp-qr-white"/);
assert.match(preview,/size=\{240\} marginSize=\{2\}/,"Card preview has compact two-module margin");
assert.match(css,/\.stamp-visual-card\.stamp-visual-rebalanced[\s\S]*?aspect-ratio:1\.586/);
assert.match(css,/\.stamp-visual-rebalanced \.stamp-business-logo[\s\S]*?14\.5cqw/);
assert.match(css,/\.stamp-visual-rebalanced \.stamp-grid,[\s\S]*?grid-template-columns:repeat\(var\(--stamp-columns\),minmax\(0,clamp\(24px,11cqw,49px\)\)\)/,"Enlarged stamps remain responsive");
assert.match(css,/\.stamp-visual-rebalanced \.stamp-qr-white[\s\S]*?max-width:195px/);
assert.match(customer,/<MerchantCard business=\{business\} program=\{program\} balance=\{membership.balance\} milestones=/);
assert.match(customer,/merchant-card-detail">\{detailVisual\}/,"The expanded card uses the same merchant design without repeating the QR");
assert.match(customer,/const detailVisual=<MerchantCard business=\{business\} program=\{program\} balance=\{membership.balance\} milestones=\{currentMilestones.rules\} animateEarned/);
assert.match(customer,/className="customer-card-qr-section"[\s\S]*?<QRCodeSVG value=\{qrUrl\}/,"The personal QR remains visible in its own scan section");
assert.doesNotMatch(customer,/className="customer-card-detail-stats"/,"Do not duplicate the card's information");
assert.match(owner,/<MerchantCard business=\{biz\} program=\{prog\}/);
assert.match(css,/\.stamp-visual-rebalanced \.stamp-qr-white\{padding:0/);

assert.match(chart,/onClick=\{\(\)=>setSelectedIndex\(i\)\}/,"Touching a bar must select it");
assert.match(chart,/onPointerEnter=\{\(\)=>setSelectedIndex\(i\)\}/,"Hovering a bar must select it");
assert.match(chart,/onFocus=\{\(\)=>setSelectedIndex\(i\)\}/,"Keyboard focus must reveal the value");
assert.match(chart,/aria-pressed=\{selectedIndex===i\}/);
assert.match(chart,/className="owner-growth-bar-tooltip"/);
assert.match(chart,/className="owner-growth-picked"/);
assert.match(chart,/reportDateLabel\(chosen\.bucket_start\)/);
console.log("OK: owner Inicio without duplicate shortcuts, logo-first ID-1 cards, enlarged scannable QR and interactive chart values.");
