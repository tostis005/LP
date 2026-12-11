import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
const directory=read("components/DiscoverDirectory.tsx"),owner=read("components/BusinessWorkspace.tsx"),personal=read("components/LoyaltyCard.tsx");
assert.doesNotMatch(directory,/qrValue=|expandableQr/);assert.doesNotMatch(owner,/<MerchantCard[^>]*qrValue=/);assert.match(personal,/aria-label="QR personal"/);assert.match(directory,/25\.6866,-100\.3161/);assert.match(directory,/zoom=\{searchAcross\?11:undefined\}/);assert.match(owner,/Nueva ubicación/);assert.match(owner,/from\("business_locations"\)\.insert/);console.log("OK: QR-free previews, Monterrey map and admin branch creation.");

const face=read("components/WalletCardFace.tsx");assert.match(read("components/CustomerCardDeck.tsx"),/<WalletCardFace/);assert.match(read("components/StampCard.tsx"),/<WalletCardPreview/);assert.match(face,/wallet-card-static/);

assert.match(read("components/PublicBusinessProfile.tsx"),/return Youtube/);assert.match(read("components/BranchWifi.tsx"),/public_location_wifi_password/);

const reports=read("components/FranchiseReports.tsx");assert.match(reports,/showModal\(\)/);assert.match(reports,/Aplicar filtros/);assert.match(reports,/business_franchise_dashboard/);assert.match(owner,/<ReportLocationFilter/);assert.match(owner,/franchiseReport.data.metrics/);assert.match(owner,/Informes generales de la franquicia/);assert.match(owner,/<BusinessActivityHeatmap[^>]+locations=\{reportLocations\}/);

assert.match(reports,/Periodo personalizado/);assert.match(reports,/Aplicar periodo/);assert.match(reports,/business_franchise_dashboard_range/);assert.doesNotMatch(owner,/<AutomaticExternalReport/);
