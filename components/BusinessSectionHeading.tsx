import type {ReactNode} from "react";
export function BusinessSectionHeading({icon,title,description}:{icon:ReactNode;title:string;description?:string}){
 return <header className="business-section-heading"><span className="panel-icon">{icon}</span><div><h2>{title}</h2>{description&&<p className="muted">{description}</p>}</div></header>;
}
