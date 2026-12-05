import {Brand} from "@/components/Brand";
import {CustomerInboxBell} from "@/components/CustomerInboxBell";

/** The same header is rendered by the page and its loading state. */
export function CustomerNativeHeader(){
 return <div className="customer-native-header"><Brand href="/app"/><CustomerInboxBell/></div>;
}
