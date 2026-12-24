package uk.co.mahemishra.mela;

import android.app.Activity;
import android.content.*;
import android.graphics.*;
import android.net.*;
import android.net.wifi.WifiManager;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.net.DatagramSocket;
import java.net.Socket;
import java.util.*;
import org.json.*;

public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/";
    private WebView web; private FrameLayout box; private boolean ready; private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile Hub hub; private Finder finder; private volatile Link link; private WifiManager.MulticastLock mlock; private WifiManager.WifiLock wlock; private int insTop, insBot;

    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow(); w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS); w.setStatusBarColor(Color.TRANSPARENT); w.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 28) try { WindowManager.LayoutParams p = w.getAttributes(); p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1); w.setAttributes(p); } catch (Exception ignored) { }
        box = new FrameLayout(this); box.setBackgroundColor(0xFF140A38);
        web = new WebView(this); web.setBackgroundColor(0xFF140A38); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false); s.setGeolocationEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE; } });
        web.addJavascriptInterface(new Bridge(), "MelaNative");
        web.setWebViewClient(new WebViewClient() {
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return asset(r.getUrl()); }
            public boolean shouldOverrideUrlLoading(WebView v, String u) { return !u.startsWith(HOME); }
        });
        box.addView(web, new FrameLayout.LayoutParams(-1, -1)); setContentView(box); bars();
        w.getDecorView().setOnSystemUiVisibilityChangeListener(new View.OnSystemUiVisibilityChangeListener() { public void onSystemUiVisibilityChange(int v) { if ((v & View.SYSTEM_UI_FLAG_FULLSCREEN) == 0) ui.postDelayed(new Runnable() { public void run() { bars(); } }, 1200); } });
        box.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
            int t = 0, bt = 0;
            if (Build.VERSION.SDK_INT >= 28) try { Object c = WindowInsets.class.getMethod("getDisplayCutout").invoke(in); if (c != null) { t = (Integer) c.getClass().getMethod("getSafeInsetTop").invoke(c); bt = (Integer) c.getClass().getMethod("getSafeInsetBottom").invoke(c); } } catch (Exception ignored) { }
            insTop = t; insBot = bt; insets(); return in;
        } });
        // Full screen windows do not shrink for the keyboard by themselves, so do it here.
        box.getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() { public void onGlobalLayout() {
            Rect r = new Rect(); box.getWindowVisibleDisplayFrame(r); int[] at = new int[2]; box.getLocationOnScreen(at); int over = at[1] + box.getHeight() - r.bottom, pad = over > box.getHeight() * 0.15 ? over : 0;
            if (box.getPaddingBottom() != pad) box.setPadding(0, 0, 0, pad);
        } });
        web.loadUrl(HOME + "index.html");
    }

    private void bars() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY); }
    private void insets() { float d = getResources().getDisplayMetrics().density; js("inset", Math.round(insTop / d), Math.round(insBot / d)); }

    private WebResourceResponse asset(Uri u) {
        String p = u.getPath(); if (p == null || p.equals("/")) p = "/index.html"; p = p.substring(1);
        String m = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "application/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".woff2") ? "font/woff2" : p.endsWith(".ogg") ? "audio/ogg" : "application/octet-stream";
        try { if (!u.toString().startsWith(HOME) || p.contains("..")) throw new IOException(); return new WebResourceResponse(m, m.startsWith("text") || m.endsWith("script") ? "utf-8" : null, getAssets().open("www/" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0])); }
    }

    /** Calls window.__mela(kind, ...) on the page. */
    private void js(String k, Object... a) {
        final StringBuilder b = new StringBuilder("window.__mela&&__mela(").append(JSONObject.quote(k)); for (Object o : a) b.append(',').append(o instanceof String ? JSONObject.quote((String) o) : String.valueOf(o)); b.append(')');
        ui.post(new Runnable() { public void run() { if (web != null && ready) web.evaluateJavascript(b.toString(), null); } });
    }

    private List<Lan.Pin> pins() {
        List<Lan.Pin> l = new ArrayList<Lan.Pin>();
        try { ConnectivityManager c = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE); for (final Network n : c.getAllNetworks()) { NetworkCapabilities k = c.getNetworkCapabilities(n); if (k == null || !(k.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || k.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) || k.hasTransport(NetworkCapabilities.TRANSPORT_VPN)) continue; l.add(new Lan.Pin() { public void udp(DatagramSocket s) throws Exception { n.bindSocket(s); } public void tcp(Socket s) throws Exception { n.bindSocket(s); } }); } } catch (Exception ignored) { }
        return l;
    }
    private void hold(boolean on) {
        try { WifiManager w = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE); if (mlock == null) { mlock = w.createMulticastLock("mela"); mlock.setReferenceCounted(false); wlock = w.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "mela"); wlock.setReferenceCounted(false); } if (on) { mlock.acquire(); wlock.acquire(); } else { if (mlock.isHeld()) mlock.release(); if (wlock.isHeld()) wlock.release(); } } catch (Exception ignored) { }
    }

    private final class Bridge {
        @JavascriptInterface public void ready() { ui.post(new Runnable() { public void run() { ready = true; insets(); } }); }
        @JavascriptInterface public synchronized boolean host(String meta) {
            stopHost(); try { final Hub[] me = new Hub[1]; me[0] = new Hub(new Hub.Ear() { public void in(int id, String t) { if (hub == me[0]) js("in", id, t); } public void gone(int id) { if (hub == me[0]) js("gone", id); } }, pins()); me[0].meta = meta; hub = me[0]; hub.start(Lan.TCP); hold(true); return true; } catch (Exception e) { stopHost(); return false; }
        }
        @JavascriptInterface public void setMeta(String m) { Hub h = hub; if (h != null) h.meta = m; }
        @JavascriptInterface public synchronized void stopHost() { if (hub != null) { hub.stop(); hub = null; hold(false); } }
        @JavascriptInterface public void send(int id, String t) { Hub h = hub; if (h != null) h.send(id, t); }
        @JavascriptInterface public synchronized void find() { stopFind(); hold(true); finder = new Finder(new Finder.Ear() { public void found(String j, String ip, int port) { js("found", j, ip, port); } }, pins()); finder.start(); }
        @JavascriptInterface public synchronized void stopFind() { if (finder != null) { finder.stop(); finder = null; hold(false); } }
        @JavascriptInterface public synchronized void join(String ip, int port) {
            leave(); final Link[] me = new Link[1]; me[0] = new Link(new Link.Ear() { public void open() { if (link == me[0]) js("open"); } public void line(String t) { if (link == me[0]) js("line", t); } public void shut() { if (link == me[0]) js("shut"); } }); link = me[0]; hold(true); link.go(ip, port, pins());
        }
        @JavascriptInterface public synchronized void leave() { if (link != null) { Link l = link; link = null; l.close(); hold(false); } }
        @JavascriptInterface public void toHost(String t) { Link l = link; if (l != null) l.send(t); }
        @JavascriptInterface public String code() { Hub h = hub; return h != null && h.port == Lan.TCP ? Lan.code() : ""; }
        @JavascriptInterface public String codeToIp(String c) { String r = Lan.toIp(c); return r == null ? "" : r; }
        @JavascriptInterface public boolean hasNet() { return !Lan.mine().isEmpty(); }
        @JavascriptInterface public void vibrate(String j) { try { JSONArray a = new JSONArray(j); long[] p = new long[a.length() + 1]; for (int i = 0; i < a.length(); i++) p[i + 1] = Math.min(400, a.getLong(i)); ((Vibrator) getSystemService(VIBRATOR_SERVICE)).vibrate(p, -1); } catch (Exception ignored) { } }
        @JavascriptInterface public void shareApk() { ui.post(new Runnable() { public void run() { try { Uri u = Uri.parse("content://" + getPackageName() + ".apk/" + ApkProvider.NAME); Intent i = new Intent(Intent.ACTION_SEND).setType(ApkProvider.MIME).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("Masti Mela", u)); startActivity(Intent.createChooser(i, "Masti Mela").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); } catch (Exception ignored) { } } }); }
        @JavascriptInterface public void openWifi() { ui.post(new Runnable() { public void run() { try { startActivity(new Intent(Settings.ACTION_WIFI_SETTINGS)); } catch (Exception ignored) { } } }); }
        @JavascriptInterface public void exit() { ui.post(new Runnable() { public void run() { finish(); } }); }
    }

    public void onBackPressed() { js("back"); }
    public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) bars(); }
    protected void onStop() { js("pause"); super.onStop(); }
    protected void onStart() { super.onStart(); js("resume"); }
    protected void onDestroy() { if (hub != null) hub.stop(); if (finder != null) finder.stop(); if (link != null) link.close(); hub = null; finder = null; link = null; hold(false); if (web != null) { box.removeView(web); web.destroy(); web = null; } super.onDestroy(); }
}
