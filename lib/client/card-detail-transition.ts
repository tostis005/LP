"use client";
function cardTransform(from:DOMRect,to:DOMRect){
 return "translate("+(from.left-to.left)+"px,"+(from.top-to.top)+"px) scale("+(from.width/to.width)+","+(from.height/to.height)+")";
}
export function reducedCardMotion(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}
export const cardCloseDuration=240;
export function animateCardDetail(preview:HTMLElement,source:DOMRect|undefined,closing=false){
 if(typeof preview.animate!=="function"||reducedCardMotion())return null;
 const target=preview.getBoundingClientRect();
 const transform=source&&source.width>0&&source.height>0&&target.width>0&&target.height>0?cardTransform(source,target):"translateY(24px) scale(.94)";
 const start=closing?"none":transform,end=closing?transform:"none";
 return preview.animate([{transform:start,transformOrigin:"top left"},{transform:end,transformOrigin:"top left"}],closing?{duration:cardCloseDuration,easing:"cubic-bezier(.4,0,.6,1)",fill:"forwards"}:{duration:330,easing:"cubic-bezier(.22,.75,.25,1)"});
}
