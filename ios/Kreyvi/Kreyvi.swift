import SwiftUI
import WebKit
import FirebaseCore
import FirebaseMessaging
import UserNotifications

final class Delegate:NSObject,UIApplicationDelegate,MessagingDelegate,UNUserNotificationCenterDelegate {
 func application(_ application:UIApplication,didFinishLaunchingWithOptions options:[UIApplication.LaunchOptionsKey:Any]?=nil)->Bool {
 guard Bundle.main.url(forResource:"GoogleService-Info",withExtension:"plist") != nil else{return true}
 FirebaseApp.configure()
 UNUserNotificationCenter.current().delegate=self
 Messaging.messaging().delegate=self
 UNUserNotificationCenter.current().getNotificationSettings { settings in
 if settings.authorizationStatus == .authorized {DispatchQueue.main.async {UIApplication.shared.registerForRemoteNotifications()}}
 }
 return true
 }
 func application(_ application:UIApplication,didRegisterForRemoteNotificationsWithDeviceToken deviceToken:Data){
 Messaging.messaging().apnsToken=deviceToken
 Messaging.messaging().token { value,_ in self.received(value) }
 }
 func application(_ application:UIApplication,didFailToRegisterForRemoteNotificationsWithError error:Error){
 Task { @MainActor in Session.shared.error="No se pudo activar el envío. Comprueba la firma y los permisos del iPhone." }
 }
 func messaging(_ messaging:Messaging,didReceiveRegistrationToken fcmToken:String?){
 if messaging.apnsToken != nil {received(fcmToken)}
 }
 func received(_ value:String?){
 Task { @MainActor in let s=Session.shared;s.token=value;await s.register() }
 }
 func userNotificationCenter(_ center:UNUserNotificationCenter,willPresent notification:UNNotification,withCompletionHandler done:@escaping(UNNotificationPresentationOptions)->Void){
 let key=notification.request.content.userInfo["binding"] as? String
 Task { @MainActor in done(key==Session.shared.binding ? [.banner,.sound,.list]:[]) }
 }
 func userNotificationCenter(_ center:UNUserNotificationCenter,didReceive response:UNNotificationResponse,withCompletionHandler done:@escaping()->Void){
 let info=response.notification.request.content.userInfo
 Task { @MainActor in
 let s=Session.shared
 if let key=info["binding"] as? String,key==s.binding,let path=info["path"] as? String {s.show(path)}
 done()
 }
 }
}
struct Detail:UIViewRepresentable {
 let page:Page
 func makeUIView(context:Context)->WKWebView {
 let web=WKWebView()
 Task { @MainActor in
 if let c=Session.shared.cookie {await web.configuration.websiteDataStore.httpCookieStore.setCookie(c)}
 if let url=URL(string:page.path,relativeTo:site)?.absoluteURL,url.host==site.host {web.load(URLRequest(url:url))}
 }
 return web
 }
 func updateUIView(_ web:WKWebView,context:Context){}
}
let wine=Color(red:0.37,green:0.10,blue:0.17)
@main struct Kreyvi:App {
 @UIApplicationDelegateAdaptor(Delegate.self) var delegate
 @StateObject var model=Session.shared
 var body:some Scene {WindowGroup {Home().environmentObject(model).tint(wine).task {await model.login()}}}
}
struct Home:View {
 @EnvironmentObject var s:Session
 @State var email=""
 @State var password=""
 var body:some View {
 Group {
 if s.user==nil {
 VStack(spacing:18){
 Text("Kreyvi").font(.system(size:48,weight:.black,design:.rounded)).foregroundStyle(wine)
 TextField("Correo electrónico",text:$email).textInputAutocapitalization(.never).keyboardType(.emailAddress).textContentType(.username)
 SecureField("Contraseña",text:$password).textContentType(.password)
 Button {Task {await s.login(email,password);password=""}} label:{Text("Entrar").frame(maxWidth:.infinity)}.buttonStyle(.borderedProminent).disabled(s.busy || email.isEmpty || password.isEmpty)
 if s.busy {ProgressView()}
 }.padding(30).textFieldStyle(.roundedBorder).controlSize(.large)
 } else {
 TabView {
 NavigationStack {
 List{
 if s.cards.isEmpty {Text("Todavía no tienes tarjetas visibles.")}
 ForEach(s.cards){card in
 Button {s.show("/app?card="+card.id)} label:{
 HStack{Image(systemName:"creditcard.fill");Text(card.businesses?.name ?? "").bold();Spacer();Image(systemName:"qrcode")}.padding().foregroundStyle(.white).background(wine,in:RoundedRectangle(cornerRadius:16))
 }.listRowBackground(Color.clear).listRowSeparator(.hidden)
 }
 Button("Descubrir negocios"){s.show("/app/descubrir")}
 }.refreshable{await s.reload()}.navigationTitle("Mis tarjetas")
 }.tabItem{Label("Tarjetas",systemImage:"wallet.pass")}
 NavigationStack {
 List{
 if s.offers.isEmpty {Text("Aún no tienes avisos.")}
 ForEach(s.offers){item in
 Button{s.show("/app/novedades/"+item.id)}label:{
 VStack(alignment:.leading,spacing:5){Text(item.business_name).font(.caption.bold());Text(item.title).font(.headline).foregroundStyle(.primary);Text(item.preview ?? "").font(.subheadline).foregroundStyle(.secondary)}
 }
 }
 }.refreshable{await s.reload()}.navigationTitle("Avisos")
 }.tabItem{Label("Avisos",systemImage:"bell")}
 NavigationStack {
 Form {
 Section("Notificaciones"){
 Button("Activar avisos"){Task {await enable()}}
 Button("Enviar prueba"){Task {await s.register(test:true)}}.disabled(s.token==nil)
 Button("Preferencias por negocio"){s.show("/app/ajustes")}
 }
 Button("Cerrar sesión",role:.destructive){Task {await s.logout()}}
 }.navigationTitle("Ajustes")
 }.tabItem{Label("Ajustes",systemImage:"gearshape")}
 }
 }
 }
 .sheet(item:$s.page,onDismiss:{Task {await s.reload()}}){page in
 NavigationStack {Detail(page:page).toolbar{ToolbarItem(placement:.confirmationAction){Button("Cerrar"){s.page=nil}}}}
 }
 .alert("Kreyvi",isPresented:Binding(get:{s.error != nil},set:{if !$0{s.error=nil}})){Button("Aceptar"){s.error=nil}}message:{Text(s.error ?? "")}
 }
 @MainActor func enable() async {
 guard FirebaseApp.app() != nil else{s.error="Los avisos requieren la configuración de iOS.";return}
 do{
 if try await UNUserNotificationCenter.current().requestAuthorization(options:[.alert,.badge,.sound]) {UIApplication.shared.registerForRemoteNotifications()}
 else {s.error="Permite las notificaciones de Kreyvi en Ajustes del iPhone."}
 }catch{s.error=error.localizedDescription}
 }
}
