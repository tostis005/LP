import type {ReactNode} from "react";
export function BusinessSectionHeading({icon,title,description,eyebrow,iconTone}:{icon:ReactNode;title:string;description?:string;eyebrow?:string;iconTone?:"peach"}){
 return <header className="business-section-heading business-section-heading--icon"><span className={"panel-icon"+(iconTone?" "+iconTone:"")} aria-hidden="true">{icon}</span><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{description&&<p className="muted">{description}</p>}</div></header>;
}
