import type {ReactNode} from "react";
import {Brand} from "@/components/Brand";
import {CustomerInboxBell} from "@/components/CustomerInboxBell";

/** Persistent customer chrome: Next keeps this layout mounted on /app navigation.
 * Authorization and offline recovery stay in AppFrame and on the API. */
export default function CustomerLayout({children}:{children:ReactNode}){
 return <div className="kreyvi-customer-shell">
  <div className="kreyvi-customer-canvas" aria-hidden="true"/>
  <header className="kreyvi-persistent-header">
   <div className="customer-native-header"><Brand href="/app"/><CustomerInboxBell/></div>
  </header>
  <div className="kreyvi-customer-content">{children}</div>
 </div>;
}
