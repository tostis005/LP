import UserNotifications
import Foundation
import SwiftUI
import WebKit
import CryptoKit
import FirebaseMessaging
import FirebaseCore

let site = URL(string:"https://kreyviapp.com")!
struct Member: Decodable { let id:String }
struct Auth: Decodable { struct Payload:Decodable {let user:Member?}; let data:Payload }
struct Card: Decodable, Identifiable {
 struct Business:Decodable {let name:String}
 let id:String
 let businesses:Business?
 let customer_hidden:Bool?
}
struct Wallet:Decodable {let data:[Card]}
struct Offer:Decodable, Identifiable {let id:String; let title:String; let business_name:String; let preview:String?}
struct Inbox:Decodable {let items:[Offer]}
struct Page:Identifiable {let id=UUID();let path:String}
struct Failure:LocalizedError {let message:String;var errorDescription:String? {message}}
@MainActor final class Session:ObservableObject {
 static let shared=Session()
 @Published var user:String?
 @Published var cards=[Card]()
 @Published var offers=[Offer]()
 @Published var error:String?
 @Published var page:Page?
 @Published var busy=false
 @Published var token:String?
 var pending:String?
 var endpoint:String { "https://fcm.googleapis.com/kreyvi-ios/v1/"+(token ?? "") }
 var cookie:HTTPCookie? {HTTPCookieStorage.shared.cookies(for:site)?.first{$0.name=="lp_session"}}
 func digest(_ s:String)->String {
 Data(SHA256.hash(data:Data(s.utf8))).base64EncodedString().replacingOccurrences(of:"+",with:"-").replacingOccurrences(of:"/",with:"_").replacingOccurrences(of:"=",with:"")
 }
 var binding:String {guard let c=cookie else{return ""};return digest("kreyvi-ios:"+c.value)}
 @discardableResult func request(_ route:String,_ body:[String:Any]?=nil) async throws ->Data {
 var r=URLRequest(url:site.appendingPathComponent("api/local/"+route),cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:20)
 if let body {
 r.httpMethod="POST";r.setValue(site.absoluteString,forHTTPHeaderField:"Origin")
 r.setValue("application/json",forHTTPHeaderField:"Content-Type")
 r.httpBody=try JSONSerialization.data(withJSONObject:body)
 }
 let (data,response)=try await URLSession.shared.data(for:r)
 guard let http=response as? HTTPURLResponse,(200...299).contains(http.statusCode) else{
 let info=try? JSONSerialization.jsonObject(with:data) as? [String:Any]
 throw Failure(message:info?["error"] as? String ?? "No se pudo completar la solicitud.")
 }
 return data
 }
 func login(_ email:String?=nil,_ password:String="") async {
 guard !busy else{return};busy=true;defer{busy=false}
 do{
 var input=["action":"getUser"]
 if let email {input=["action":"signInWithPassword","email":email,"password":password]}
 let result=try await request("auth",input)
 user=try JSONDecoder().decode(Auth.self,from:result).data.user?.id
 guard user != nil else{return}
 if let path=pending {page=Page(path:path);pending=nil}
 await reload()
 await register()
 }catch{self.error=error.localizedDescription}
 }
 func reload() async {
 guard let id=user else{return}
 do{
 let data=try await request("query",["table":"loyalty_memberships","operation":"select","fields":"*,businesses(*)","filters":[["op":"eq","field":"customer_id","value":id]],"limit":500])
 let rows=try JSONDecoder().decode(Wallet.self,from:data).data
 guard id==user else{return}
 cards=rows.filter{$0.customer_hidden != true && $0.businesses != nil}
 let inbox=try await request("offers")
 if id==user {offers=try JSONDecoder().decode(Inbox.self,from:inbox).items}
 }catch{self.error=error.localizedDescription}
 }
 func show(_ path:String) {
 guard path=="/app" || path.hasPrefix("/app/") || path.hasPrefix("/app?") else{return}
 if user==nil {pending=path} else {page=Page(path:path)}
 }
 func register(test:Bool=false) async {
 guard user != nil,let token,!token.isEmpty,!binding.isEmpty else{
 if test {error="Activa los avisos y espera a que el iPhone quede registrado."};return}
 do{
 let address=endpoint
 try await request("push/preferences",["action":"ios","endpoint":address,"keys":["p256dh":digest(token),"auth":binding]])
 if test {try await request("push/test",["endpoint":address]);error="Prueba enviada. Comprueba tus avisos."}
 }catch{if test {self.error=error.localizedDescription}}
 }
 func logout() async {
 do{
 try await request("auth",["action":"signOut","push_endpoint":endpoint])
 user=nil;cards=[];offers=[];page=nil;pending=nil
 if let cookie {HTTPCookieStorage.shared.deleteCookie(cookie)}
 await WKWebsiteDataStore.default().removeData(ofTypes:WKWebsiteDataStore.allWebsiteDataTypes(),modifiedSince:.distantPast)
 UNUserNotificationCenter.current().removeAllDeliveredNotifications()
 if FirebaseApp.app() != nil {try? await Messaging.messaging().deleteToken();token=nil}
 }catch{self.error=error.localizedDescription}
 }
}
