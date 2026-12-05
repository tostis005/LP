import {Brand} from "@/components/Brand";
import {CustomerNativeHeader} from "@/components/CustomerNativeHeader";
import {KreyviLoading} from "@/components/KreyviLoading";

/** Route suspense keeps the same visual structure as AppFrame's loading state. */
export default function Loading(){
 return <div className="workspace workspace-customer customer-loading-shell">
  <aside className="sidebar"><div className="sidebar-brand"><Brand href="/entrar"/></div></aside>
  <div className="workspace-main">
   <CustomerNativeHeader/>
   <header className="workspace-header"><div className="workspace-header-label">Mi cuenta</div><div className="customer-loading-account" aria-hidden="true"/></header>
   <div className="workspace-content"><KreyviLoading compact/></div>
  </div>
 </div>;
}
