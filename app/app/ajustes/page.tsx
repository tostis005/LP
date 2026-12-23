"use client";
import {BellRing} from "lucide-react";
import {AppFrame} from "@/components/AppFrame";
import {CustomerNotificationSettings} from "@/components/CustomerNotificationSettings";
import {NativeLocationPreferences} from "@/components/NativeLocationPreferences";
import {PushPreferences} from "@/components/PushPreferences";
export default function CustomerSettingsPage(){
 return <AppFrame area="customer" title="Ajustes" subtitle="Gestiona tus preferencias comerciales.">
  {account=><div className="customer-notification-settings">
   <div className="customer-settings-header"><BellRing size={25}/><div><h2>Notificaciones</h2><p>Elige qué promociones quieres recibir.</p></div></div>
   <CustomerNotificationSettings account={account}/>
   <PushPreferences showBusinesses={false}/>
   <NativeLocationPreferences user={account.user.id}/>
  </div>}
 </AppFrame>;
}
