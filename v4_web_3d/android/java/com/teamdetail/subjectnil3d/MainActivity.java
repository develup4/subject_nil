package com.teamdetail.subjectnil3d;

import android.app.Activity;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Shows the same web build that is on the site. A whole version is inside the app, so it opens with no connection; newer files come from the site while it runs, the title shows how far that is, and they are used from the next start or as soon as the player asks. */
public class MainActivity extends Activity {
    // a made-up https address: files opened from it may be fetched and played, which file:// does not allow
    private static final String HOST = "game.subjectnil.invalid";
    private static final String SITE = "https://develup4.github.io/subject_nil/";
    private WebView web;
    private volatile Store store;
    // what the page may ask: check | get | ready | latest | error, and how many hundredths are here
    private volatile String state = "check";
    private volatile int percent = 0;
    private volatile boolean busy = false;
    private long checked = 0;

    /** the only things the page can do outside itself */
    private final class Bridge {
        @JavascriptInterface public String state() { return state + " " + percent; }
        @JavascriptInterface public void retry() { runOnUiThread(new Runnable() { @Override public void run() { if (!state.equals("ready")) check(); } }); }
        @JavascriptInterface public void restart() { runOnUiThread(new Runnable() { @Override public void run() { if (state.equals("ready") && !busy) { open(); state = "latest"; web.loadUrl("https://" + HOST + "/index.html"); } } }); }
    }

    private void open() {
        try {
            store = new Store(new File(getFilesDir(), "www"), new Store.Bundled() {
                @Override public InputStream open(String p) throws IOException { return getAssets().open("www/" + p); }
            });
        } catch (IOException e) { store = null; }
    }

    private void check() {
        final Store s = store;
        if (s == null || busy) return;
        busy = true; state = "check"; percent = 0; checked = System.currentTimeMillis();
        Thread t = new Thread() { @Override public void run() {
            String end;
            try {
                end = s.update(SITE, new Store.Progress() {
                    @Override public void at(long got, long all) { percent = all <= 0 ? 0 : (int) Math.min(99, got * 100 / all); state = "get"; }
                }) ? "ready" : "latest";
            } catch (Exception e) { end = state.equals("get") ? "error" : "offline"; }
            busy = false; state = end;
        } };
        t.setPriority(Thread.MIN_PRIORITY); t.start();
    }

    private static String type(String p) {
        return p.endsWith(".html") ? "text/html" : p.endsWith(".mp3") ? "audio/mpeg" : "application/octet-stream";
    }

    private static final class Slice extends FilterInputStream {
        private long left;
        Slice(InputStream in, long n) { super(in); left = n; }
        @Override public int read() throws IOException { if (left <= 0) return -1; int b = super.read(); if (b >= 0) left--; return b; }
        @Override public int read(byte[] b, int o, int n) throws IOException { if (left <= 0) return -1; int r = super.read(b, o, (int) Math.min(n, left)); if (r > 0) left -= r; return r; }
        @Override public int available() throws IOException { return (int) Math.min(super.available(), left); }
    }

    private WebResourceResponse serve(WebResourceRequest q) {
        Uri u = q.getUrl();
        if (!HOST.equals(u.getHost())) return none();
        String p = u.getPath() == null || u.getPath().length() < 2 ? "index.html" : u.getPath().substring(1);
        if (store != null ? !store.has(p) : p.contains("..")) return none();
        File own = store == null ? null : store.file(p);
        try {
            Map<String, String> h = new HashMap<String, String>();
            h.put("Cache-Control", "no-store");
            String range = null;
            for (Map.Entry<String, String> e : q.getRequestHeaders().entrySet()) if ("range".equalsIgnoreCase(e.getKey())) range = e.getValue();
            if (p.endsWith(".mp3")) { // stored as they are, so their length is known and a player may seek
                AssetFileDescriptor fd = own == null ? getAssets().openFd("www/" + p) : null;
                long len = own == null ? fd.getLength() : own.length(), a = 0, b = len - 1;
                InputStream in = own == null ? fd.createInputStream() : new FileInputStream(own);
                h.put("Accept-Ranges", "bytes");
                boolean part = range != null && range.startsWith("bytes=") && range.indexOf(',') < 0;
                if (part) {
                    String[] r = range.substring(6).split("-", -1);
                    if (r[0].isEmpty()) a = Math.max(0, len - Long.parseLong(r[1]));
                    else { a = Long.parseLong(r[0]); if (r.length > 1 && !r[1].isEmpty()) b = Math.min(b, Long.parseLong(r[1])); }
                    if (a > b) { in.close(); return none(); }
                    for (long s = a; s > 0; ) { long k = in.skip(s); if (k <= 0) break; s -= k; }
                    h.put("Content-Range", "bytes " + a + "-" + b + "/" + len);
                }
                h.put("Content-Length", String.valueOf(b - a + 1));
                return new WebResourceResponse(type(p), null, part ? 206 : 200, part ? "Partial Content" : "OK", h, new Slice(in, b - a + 1));
            }
            return new WebResourceResponse(type(p), p.endsWith(".html") ? "utf-8" : null, 200, "OK", h, own == null ? getAssets().open("www/" + p) : new FileInputStream(own));
        } catch (Exception e) { return none(); }
    }

    private static WebResourceResponse none() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= 28) {
            try { // draw into the display cutout area
                WindowManager.LayoutParams p = getWindow().getAttributes();
                p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
                getWindow().setAttributes(p);
            } catch (Exception ignored) { }
        }
        open();
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return serve(q); }
        });
        setContentView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.addJavascriptInterface(new Bridge(), "NilApp");
        web.loadUrl("https://" + HOST + "/index.html");
        immersive();
        check();
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); immersive(); if (checked > 0 && !state.equals("ready") && System.currentTimeMillis() - checked > 600000L) check(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    // the game closes what is open, or opens its menu; only the title lets go
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onBack?window.onBack():'exit'", new ValueCallback<String>() {
            @Override public void onReceiveValue(String r) { if (r == null || r.contains("exit") || r.equals("null")) finish(); }
        });
    }
}
