package com.kreyviapp.preview;
import android.app.*;
import android.app.job.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import android.widget.Toast;
import org.json.*;
import java.util.*;
import java.io.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import static android.Manifest.permission.*;
public class Main extends Activity {
 static final String BASE="https://kreyviapp.com";
 static final int V=Build.VERSION.SDK_INT;
 static NotificationManager manager(Context c){return c.getSystemService(NotificationManager.class);}
 static boolean active(Context c){
 NotificationManager m=manager(c);NotificationChannel ch=m.getNotificationChannel("news");
 return m.areNotificationsEnabled()&&(ch==null||ch.getImportance()!=0);}
 static void notifyUser(Context c,String id,String title,String body,String path){
 Intent open=new Intent(c,Main.class).setAction("openNews").putExtra("path",path).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
 Notification n=new Notification.Builder(c,"news").setSmallIcon(c.getResources().getIdentifier("notice","drawable",c.getPackageName())).setContentTitle(title).setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body)).setVisibility(Notification.VISIBILITY_PRIVATE).setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c,id.hashCode(),open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT)).build();
 manager(c).notify(id,1,n);}
 static String session(){
 String all=CookieManager.getInstance().getCookie(BASE+"/");
 if(all!=null)for(String s:all.split(";"))if(s.trim().startsWith("lp_session="))return s.trim();
 return "";}
 static String binding(String cookie)throws Exception{
 return android.util.Base64.encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(("kreyvi-fcm-v1:"+cookie).getBytes("UTF-8")),11);}
 static final String PREFIX="https://fcm.googleapis.com/kreyvi-native/v1/";
 static int post(String path,String cookie,JSONObject json)throws Exception{
 HttpsURLConnection conn=(HttpsURLConnection)new URL(BASE+"/api/local/push/"+path).openConnection();
 conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(10000);conn.setReadTimeout(18000);conn.setDoOutput(true);
 conn.setRequestProperty("Cookie",cookie);conn.setRequestProperty("Origin",BASE);conn.setRequestProperty("Content-Type","application/json");
 try{try(OutputStream os=conn.getOutputStream()){os.write(json.toString().getBytes("UTF-8"));}
 return conn.getResponseCode();}finally{conn.disconnect();}}
 static String last="";
 static synchronized String register(String token,boolean test){
 try{
 String cookie=session();if(cookie.isEmpty())return "Inicia sesión para recibir avisos.";
 String endpoint=PREFIX+token,auth=binding(cookie);
 if(!test&&last.equals(endpoint+auth))return "";
 JSONObject payload=new JSONObject().put("action","android").put("endpoint",endpoint).put("keys",new JSONObject().put("p256dh",binding(token)).put("auth",auth));
 int status=post("preferences",cookie,payload);
 if(status==503)return "Falta activar Firebase en el servidor de Kreyvi.";if(status!=200)return "No se pudo vincular el dispositivo ("+status+").";
 last=endpoint+auth;
 if(!test)return "";
 status=post("test",cookie,new JSONObject().put("endpoint",endpoint));
 if(status==429)return "Espera antes de repetir la prueba.";
 return status==200?"Firebase aceptó el envío. Comprueba tus avisos.":"No se pudo enviar la prueba desde el servidor ("+status+").";
 }catch(Exception e){return "No se pudo conectar con Kreyvi.";}}
 void sync(boolean test){
 if(!active(this))return;
 com.google.firebase.messaging.FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task->{
 if(!task.isSuccessful()){if(test)msg("Firebase no pudo registrar este teléfono. Comprueba Google Play Services.");return;}
 new Thread(()->{String result=register(task.getResult(),test);if(test)runOnUiThread(()->msg(result));}).start();});}
 public static class Push extends com.google.firebase.messaging.FirebaseMessagingService{
 public void onNewToken(String token){if(active(this))register(token,false);}
 public void onMessageReceived(com.google.firebase.messaging.RemoteMessage message){
 try{
 Map<String,String> d=message.getData();String cookie=session();
 if(!active(this)||cookie.isEmpty()||!binding(cookie).equals(d.get("binding")))return;
 notifyUser(this,d.get("id"),d.get("title"),d.get("body"),d.get("path"));
 }catch(Exception ignored){}}
 }
 static String target(Intent i){
 String path=i.getStringExtra("path");
 return path!=null&&path.matches("/app(?:/novedades(?:/[a-zA-Z0-9-]+)?|/premios[?]premio=[a-zA-Z0-9%._~-]+|[?]card=[a-zA-Z0-9-]+)?")?path:"/app/novedades";}
 WebView web; GeolocationPermissions.Callback geo;String origin; PermissionRequest camera;
 ValueCallback<Uri[]> chooser;
 boolean valid(String url){return url!=null&&(url.equals(BASE)||url.startsWith(BASE+"/"));}
 void msg(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
 void test(){
 if(!active(this)){startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));return;}
 msg("Solicitando una prueba a Kreyvi…");sync(true);}
 public void onCreate(Bundle b){super.onCreate(b);
 manager(this).createNotificationChannel(new NotificationChannel("news","Avisos de Kreyvi",4));
 SharedPreferences sp=getSharedPreferences("news",0);
 getSystemService(JobScheduler.class).cancel(42);
 web=new WebView(this);setContentView(web);
 WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setGeolocationEnabled(true);
 web.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
 if(!r.isForMainFrame()||valid(r.getUrl().toString()))return false;
 if(Arrays.asList("https","tel","mailto","geo").contains(r.getUrl().getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,r.getUrl()));}catch(Exception ignored){}return true;}
 });
 web.setWebChromeClient(new WebChromeClient(){
 public boolean onJsPrompt(WebView w,String url,String message,String def,JsPromptResult result){
 if(!valid(url)||!valid(w.getUrl())||!"kreyvi-native-test".equals(message))return false;
 result.confirm("");w.post(()->test());return true;}
 public void onGeolocationPermissionsShowPrompt(String o,GeolocationPermissions.Callback cb){
 if(!valid(o)){cb.invoke(o,false,false);return;}
 if(checkSelfPermission(ACCESS_COARSE_LOCATION)==0)cb.invoke(o,true,false);
 else{geo=cb;origin=o;requestPermissions(new String[]{ACCESS_COARSE_LOCATION,ACCESS_FINE_LOCATION},1);}}
 public void onPermissionRequest(PermissionRequest r){
 if(!valid(r.getOrigin().toString())||!Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){r.deny();return;}
 camera=r;if(checkSelfPermission(CAMERA)==0)grantCamera();else requestPermissions(new String[]{CAMERA},2);}
 public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams f){
 try{chooser=cb;startActivityForResult(f.createIntent(),7);return true;}catch(Exception e){chooser=null;return false;}}
 });
 web.loadUrl(BASE+("openNews".equals(getIntent().getAction())?target(getIntent()):"/entrar"));
 if(V>=33&&!active(this)&&!sp.getBoolean("asked",false)){sp.edit().putBoolean("asked",true).apply();requestPermissions(new String[]{POST_NOTIFICATIONS},3);}
 }
 protected void onNewIntent(Intent intent){super.onNewIntent(intent);if("openNews".equals(intent.getAction()))web.loadUrl(BASE+target(intent));}
 void grantCamera(){if(camera!=null){if(checkSelfPermission(CAMERA)==0)camera.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else camera.deny();camera=null;}}
 protected void onActivityResult(int code,int result,Intent i){if(code==7&&chooser!=null){chooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,i));chooser=null;}}
 public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 public void onRequestPermissionsResult(int code,String[] p,int[] g){
 if(code==1){if(geo!=null)geo.invoke(origin,checkSelfPermission(ACCESS_COARSE_LOCATION)==0,false);geo=null;}
 else if(code==2)grantCamera();else if(code==3)sync(false);}
 long next;
 Runnable tick=new Runnable(){public void run(){
 String url=web.getUrl();
 if(valid(url)){
 if(url.startsWith(BASE+"/app/ajustes")){
 String label=active(Main.this)?"Probar notificación":"Permitir notificaciones";
 web.evaluateJavascript("(()=>{let root=document.querySelector('.customer-notification-settings');if(!root)return;let panel=root.querySelector('.customer-channel-settings ~ section.panel-card');if(!panel)return;panel.style.setProperty('display','none','important');let box=root.querySelector('#androidTest');if(!box){box=document.createElement('div');box.id='androidTest';box.className='panel-card';box.style.marginTop='22px';box.innerHTML='<h2>Avisos en Android</h2><p class=muted>Kreyvi enviará una notificación a este teléfono desde el servidor.</p><button type=button></button>';box.querySelector('button').className='button button-dark button-sm';box.querySelector('button').onclick=()=>prompt('kreyvi-native-test');panel.after(box)}box.querySelector('button').textContent='"+label+"'})()",null);}
 if(SystemClock.elapsedRealtime()>=next&&url.startsWith(BASE+"/app")){
 next=SystemClock.elapsedRealtime()+60000;CookieManager.getInstance().flush();sync(false);}
 }
 web.postDelayed(this,750);}};
 protected void onResume(){super.onResume();next=0;web.post(tick);}
 protected void onPause(){web.removeCallbacks(tick);super.onPause();}
}
