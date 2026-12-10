import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const src=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const actions=src("components/WalletActions.tsx");
const card=src("components/LoyaltyCard.tsx");
const style=src("app/workspace.css");
const backend=src("lib/server/wallet.ts");
assert.match(actions,/onClick=\{\(\)=>onUnavailable\(p.id\)\}/,"Unavailable Wallet choices must react to a tap");
assert.match(actions,/onUnavailable:\(provider:Provider\)=>void/);
assert.match(actions,/href=\{"\/api\/local\/wallet\/"\+p.id/,"Available Wallet providers retain real links");
assert.match(actions,/lp-wallet-disabled/);
assert.doesNotMatch(card,/WalletActions|walletNotice|unavailableWallet|\/api\/local\/wallet|wallet\/status/,"Wallet integrations must stay hidden until launch");
assert.doesNotMatch(card,/Apple Wallet|Google Wallet/,"No Wallet setup warnings in the customer card");
assert.match(card,/setOpen\(true\)/);
assert.match(card,/Guardar imagen con QR/);
assert.match(card,/onClick=\{\(\)=>setExpandedQr\("card"\)\}/);
assert.match(card,/<PrizeQr value=\{rewardQrUrl\} title=\{voucher.reward_label\}/,"Reward QR uses the shared expandable component");
assert.match(card,/aria-modal="true"/);
const scanDialog=src("components/ScanCodeDialog.tsx");
assert.match(card,/<ScanCodeDialog/);assert.match(scanDialog,/qr-fullscreen-image/);assert.match(scanDialog,/<ExpandableQr value=\{value\} title=\{title\} heading="TU PREMIO" size=\{160\} hideHint/);assert.match(scanDialog,/onClick=\{e=>\{e.stopPropagation\(\);setExpanded\(true\)\}\}/);
assert.match(card,/event.key==="Escape"/);
assert.match(scanDialog,/document.body.style.overflow="hidden"/);
assert.match(card,/data-card-qr=\{membership.id\}/,"PNG download keeps a discoverable QR");
assert.match(style,/\.qr-fullscreen-overlay\{position:fixed;inset:0/);
assert.match(style,/\.qr-fullscreen-image\{[\s\S]*?width:min\(88vw,66dvh,488px\)/);
assert.match(backend,/APPLE_WALLET_CERT_PEM_B64/);
assert.match(backend,/GOOGLE_WALLET_ISSUER_ID/);
console.log("OK: Wallet controls are hidden; QR download and card/reward fullscreen still work.");

assert.match(style,/\.loyalty-global-bottom-nav\{z-index:150\}/,"Find existing bottom navigation stacking order");
assert.match(style,/\.qr-modal-backdrop\{z-index:500/,"Card modal must always render over the fixed bottom navigation");
assert.match(style,/\.qr-modal\{padding-bottom:calc\(42px \+ env\(safe-area-inset-bottom,0px\)\)/,"Modal must have room to reach the last action");
assert.doesNotMatch(card,/KREYVI active la emisión de tarjetas/,"Wallet configuration notice must not appear in the UI");
console.log("OK: card modal sits above fixed navigation and its final actions stay scrollable.");

assert.match(card,/marginSize=\{4\}/,"QRs retain the four-module quiet zone");
assert.match(card,/ctx.drawImage\(image,249,438,582,582\)/,"Export does not add a second white frame");

assert.match(card,/size=\{200\} level="M" marginSize=\{2\}/,"Compact on-screen preview");
assert.match(card,/hidden data-card-qr=\{membership.id\}><QRCodeSVG[^>]+marginSize=\{4\}/,"Full quiet zone in exported QR");
assert.match(card,/size=\{480\} level="M" marginSize=\{4\}/,"Full quiet zone in dedicated scan view");

assert.doesNotMatch(card,/className="customer-card-detail-stats"/,"Do not repeat reward, balance and target below the card");
assert.match(card,/const detailVisual=<MerchantCard[^;]+milestones=/);
assert.doesNotMatch(card,/const detailVisual=<MerchantCard[^;]+qrValue=/,"Show only one on-screen personal QR");
const motion=src("lib/client/card-detail-transition.ts");
assert.match(motion,/preview\.animate\(/,"Animate actual card geometry on open and close");
assert.match(card,/animateCardDetail\(preview,from\)/);
assert.match(card,/prefers-reduced-motion/);
assert.match(card,/customer_card_history/);
const deck=src("components/CustomerCardDeck.tsx");
assert.match(deck,/setTransitionFrom\(element\.getBoundingClientRect\(\)\)/);
assert.match(deck,/transitionTarget=\{\(\)=>transitionTarget\(selected\.id\)\}/);
console.log("OK: compact card detail and reversible transition from the selected wheel card.");

const personal=src("components/ExternalCardModal.tsx"),customerCss=src("app/customer-app.css");
assert.match(personal,/animateCardDetail\(preview,from\)/);assert.match(personal,/animateCardDetail\(preview,target,true\)/);assert.match(personal,/customer-card-detail-backdrop/);assert.match(personal,/<ScanCodeDialog title=\{card.name\} linear=\{linear\}/);assert.match(personal,/onClick=\{\(\)=>setExpanded\(true\)\}/);assert.match(personal,/<ExternalCodeView code=\{card\}/);assert.match(deck,/transitionTarget=\{\(\)=>transitionTarget\(selectedExternal\.id\)\}/);assert.match(deck,/<ExternalCardFace card=\{c\} compact/);assert.match(customerCss,/external-fullscreen-content\.is-linear \.external-fullscreen-image/);
console.log("External cards share the reversible transition, card face and enlarged scan view.");

const growth=src("components/GrowthCampaigns.tsx"),stamp=src("components/StampCard.tsx"),join=src("app/unirse/[slug]/page.tsx"),discover=src("components/DiscoverDirectory.tsx");
const game=src("components/GameExperience.tsx");assert.match(game,/<ExpandableQr value=\{preview\?"kreyvi:preview:no-valido":"kreyvi:coupon:"\+entry.token\}/);assert.match(growth,/<GameReward/);assert.doesNotMatch(game,/<QRCodeSVG/);assert.doesNotMatch(growth,/<QRCodeSVG/);assert.match(scanDialog,/dialog.showModal\(\)/);assert.match(scanDialog,/onKeyDown=\{e=>\{if\(e.key==="Escape"\)/);assert.match(scanDialog,/size=\{480\} level="M" marginSize=\{4\}/);assert.match(stamp,/expandableQr\?<ExpandableQr/);assert.match(discover,/expandableQr=\{!showcase\} qrValue=\{showcase\?undefined:cardId&&membersById\[cardId\]\?\.card_token/);assert.match(join,/<ExpandableQr value=\{publicJoinUrl\(params.slug\)\}/);assert.match(card,/integrated-address-heading/);assert.match(join,/<CustomerBusinessInfo/);assert.match(style,/\.integrated-address-heading\{display:flex;align-items:center/);
console.log("All customer scan codes share the top-layer fullscreen dialog, and location headings are compact.");
