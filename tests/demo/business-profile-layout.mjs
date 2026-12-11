import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
const editor=read("components/BusinessProfileEditor.tsx"),reports=read("components/BusinessProfileReports.tsx"),workspace=read("components/BusinessWorkspace.tsx"),css=read("components/business-profile.css");
assert.match(editor,/<KreyviSwitch id="profile-wifi-enabled"/);
assert.match(editor,/<KreyviSwitch id=\{"profile-link-visible-"\+l.id\}/);
assert.doesNotMatch(editor,/profile_stats|ProfileStats|Estadísticas de la ficha|&days=/);
assert.match(workspace,/<BusinessProfileReports key=\{selected\} business=\{selected\} days=\{effectiveDays\} range=\{reportRange\}/);
assert.match(reports,/&days="\+days/);
assert.match(reports,/Evolución diaria/);
assert.match(css,/grid-template-columns:minmax\(0,1fr\)/);
assert.match(read("components/PublicBusinessProfile.tsx"),/customer-card-accordion customer-card-profile/);
console.log("OK: shared switches, responsive profile controls and reporting separation");

assert.match(workspace,/id:"fotos",label:"Fotos del local"/);
assert.match(workspace,/id:"fotos",label:"Fotos del local"/);
assert.match(workspace,/section=\{infoArea==="fotos"\?"fotos":"enlaces"\}/);
assert.equal((workspace.match(/<BusinessProfileEditor\b/g)||[]).length,1,"Gallery and links share the versioned profile draft");
assert.match(editor,/section==="fotos"&&<section/);
assert.match(editor,/Añade fotos de tu establecimiento/);
assert.match(editor,/Subir foto/);
assert.match(read("components/PublicBusinessProfile.tsx"),/gallery\?\.length&&<PhotoSection/);

assert.match(read("components/LoyaltyCard.tsx"),/className="customer-business-about"/);assert.match(read("app/public-pages.css"),/\.customer-card-detail-body \.customer-business-about\{/);

const gallery=read("components/VenueGallery.tsx"),galleryCss=read("components/venue-gallery-viewer.css");
assert.match(editor,/className="profile-gallery-preview"/);
assert.match(editor,/<VenueGallery photos=\{doc.gallery\} embedded\/>/);
assert.match(editor,/Portada/);
assert.match(editor,/className="profile-gallery-upload"/);
assert.match(gallery,/className="venue-gallery-thumbs"/);
assert.match(gallery,/aria-current=\{selected===i\}/);
assert.match(gallery,/showModal\(\)/);
assert.match(galleryCss,/object-fit:contain/);
assert.match(galleryCss,/height:100dvh/);
assert.match(galleryCss,/scroll-snap-type:x mandatory/);
assert.match(galleryCss,/prefers-reduced-motion/);
assert.match(read("components/PublicBusinessProfile.tsx"),/aria-label="Fotografías" open/);
console.log("OK: shared photo-first carousel, full-screen viewer and merchant gallery preview");
