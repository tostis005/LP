package com.kreyviapp.kreyvi;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

public final class MainActivity extends Activity {
    private static final String HOME = "https://kreyviapp.com/entrar";
    private static final int GEO = 11, CAMERA = 12, FILE = 13;
    private WebView web;
    private LinearLayout fallback;
    private String failedUrl = HOME;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;
    private PermissionRequest mediaRequest;
    private ValueCallback<Uri[]> fileCallback;
    private boolean trusted(Uri uri) {
        return uri != null && "https".equals(uri.getScheme()) &&
          (uri.getPort() == -1 || uri.getPort() == 443) &&
          ("kreyviapp.com".equalsIgnoreCase(uri.getHost()) || "www.kreyviapp.com".equalsIgnoreCase(uri.getHost()));
    }
    private boolean permitted(String permission) { return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED; }
    private boolean locationGranted() { return permitted(Manifest.permission.ACCESS_COARSE_LOCATION) || permitted(Manifest.permission.ACCESS_FINE_LOCATION); }
    private boolean external(Uri uri) {
        if (uri == null) return true;
        String scheme = uri.getScheme();
        if ("https".equals(scheme) || "mailto".equals(scheme) || "tel".equals(scheme) || "geo".equals(scheme)) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
        }
        return true;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(94,26,43));
        getWindow().setNavigationBarColor(Color.rgb(94,26,43));
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(94,26,43));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom); return insets;
            });
        }
        setContentView(root);
        web = new WebView(this);
        web.setBackgroundColor(Color.WHITE);
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        fallback = new LinearLayout(this);
        fallback.setOrientation(LinearLayout.VERTICAL);
        fallback.setGravity(android.view.Gravity.CENTER);
        fallback.setBackgroundColor(Color.WHITE);
        fallback.setPadding(32,32,32,32);
        TextView label = new TextView(this); label.setText("No hemos podido abrir Kreyvi. Comprueba tu conexión."); label.setTextSize(17); label.setGravity(android.view.Gravity.CENTER);
        Button retry = new Button(this); retry.setText("Reintentar");
        retry.setOnClickListener(v -> { fallback.setVisibility(View.GONE); web.loadUrl(trusted(Uri.parse(failedUrl)) ? failedUrl : HOME); });
        fallback.addView(label); fallback.addView(retry); fallback.setVisibility(View.GONE);
        root.addView(fallback, new FrameLayout.LayoutParams(-1,-1));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setGeolocationEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        web.getSettings().setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.getSettings().setUserAgentString(web.getSettings().getUserAgentString()+" KreyviNative/1.0");
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;
                return !trusted(request.getUrl()) && external(request.getUrl());
            }
            @Override public void onPageStarted(WebView w, String url, android.graphics.Bitmap icon) { fallback.setVisibility(View.GONE); }
            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                if (req.isForMainFrame()) { failedUrl=req.getUrl().toString(); fallback.setVisibility(View.VISIBLE); }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (!trusted(Uri.parse(origin)) || !trusted(Uri.parse(web.getUrl()==null?"":web.getUrl()))) { callback.invoke(origin,false,false); return; }
                if (locationGranted()) { callback.invoke(origin,true,false); return; }
                if (geoCallback != null) { geoCallback.invoke(geoOrigin,false,false); }
                geoOrigin=origin; geoCallback=callback;
                requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION},GEO);
            }
            @Override public void onGeolocationPermissionsHidePrompt() { geoCallback=null; geoOrigin=null; }
            @Override public void onPermissionRequest(PermissionRequest request) {
                if (!trusted(request.getOrigin()) || !trusted(Uri.parse(web.getUrl()==null?"":web.getUrl())) ||
                    request.getResources().length != 1 || !PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(request.getResources()[0])) { request.deny(); return; }
                if (permitted(Manifest.permission.CAMERA)) request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else { if(mediaRequest!=null) mediaRequest.deny(); mediaRequest=request; requestPermissions(new String[]{Manifest.permission.CAMERA},CAMERA); }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request) { if(mediaRequest==request)mediaRequest=null; }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if(fileCallback!=null)fileCallback.onReceiveValue(null);
                fileCallback=callback;
                try { startActivityForResult(params.createIntent(),FILE);return true; }
                catch(Exception e) { fileCallback=null;callback.onReceiveValue(null);return true; }
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results) {
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==GEO && geoCallback!=null) { geoCallback.invoke(geoOrigin,locationGranted() && trusted(Uri.parse(web.getUrl()==null?"":web.getUrl())),false);geoCallback=null;geoOrigin=null; }
        if(code==CAMERA && mediaRequest!=null) { if(permitted(Manifest.permission.CAMERA) && trusted(Uri.parse(web.getUrl()==null?"":web.getUrl()))) mediaRequest.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else mediaRequest.deny(); mediaRequest=null; }
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==FILE && fileCallback!=null){fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode,data));fileCallback=null;}
    }
    @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onSaveInstanceState(Bundle state){web.saveState(state);super.onSaveInstanceState(state);}
    @Override protected void onPause(){CookieManager.getInstance().flush();web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override protected void onDestroy(){if(geoCallback!=null)geoCallback.invoke(geoOrigin,false,false);if(mediaRequest!=null)mediaRequest.deny();if(fileCallback!=null)fileCallback.onReceiveValue(null);if(web!=null){web.stopLoading();web.destroy();}super.onDestroy();}
}
