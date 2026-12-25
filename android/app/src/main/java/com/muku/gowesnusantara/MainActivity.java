package com.muku.gowesnusantara;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;

/** Pembungkus WebView Gowes Nusantara: layar penuh, potret/lanskap, tombol Back, getar. Main offline; internet hanya utk mengecek dan mengunduh versi baru. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private Pembaru baru;
    private Joystick joy;
    private static final int EKSPOR = 71, IMPOR = 72, MAKS_IMPOR = 24000000;
    private static String isiEkspor, isiImpor;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        baru = new Pembaru(getApplicationContext());
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B5A3C);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return loader.shouldInterceptRequest(req.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !HOST.equals(req.getUrl().getHost());
            }
        });
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        setContentView(web);
        joy = new Joystick(this, web);
        pantauKetik();
        hideBars();
        web.loadUrl("https://" + HOST + "/assets/www/index.html");
    }

    // tinggi papan ketik layar dikirim ke halaman (satuan px CSS), supaya kotak obrolan selalu terlihat di atasnya
    private int ketik = -1;
    private void kabariKetik(int px) {
        int css = Math.round(px / getResources().getDisplayMetrics().density);
        if (css == ketik) return;
        ketik = css;
        web.evaluateJavascript("window.__onKetik&&window.__onKetik(" + css + ")", null);
    }
    private int bawahWeb() {
        int[] p = new int[2];
        web.getLocationInWindow(p);
        return p[1] + web.getHeight();
    }
    private void pantauKetik() {
        if (Build.VERSION.SDK_INT >= 30) {
            web.setOnApplyWindowInsetsListener((v, ins) -> {
                int k = ins.getInsets(WindowInsets.Type.ime()).bottom;
                kabariKetik(k == 0 ? 0 : Math.max(0, k - (v.getRootView().getHeight() - bawahWeb())));
                return v.onApplyWindowInsets(ins);
            });
        } else {
            web.getViewTreeObserver().addOnGlobalLayoutListener(() -> {
                android.graphics.Rect r = new android.graphics.Rect();
                web.getWindowVisibleDisplayFrame(r);
                int k = bawahWeb() - r.bottom;
                kabariKetik(k > web.getHeight() / 6 ? k : 0);
            });
        }
    }

    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    // joystick dibaca di sini, bukan oleh WebView, supaya tombol B tidak berubah jadi tombol Kembali
    @Override public boolean dispatchKeyEvent(KeyEvent e) { return (joy != null && joy.tombol(e)) || super.dispatchKeyEvent(e); }
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) { return (joy != null && joy.gerak(e)) || super.dispatchGenericMotionEvent(e); }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // game yang memutuskan (tutup menu / jeda). Kalau tidak ditangani, konfirmasi keluar.
        web.evaluateJavascript("(function(){try{return window.__onBack?!!window.__onBack():false}catch(e){return false}})()",
                v -> { if (!"true".equals(v)) confirmExit(); });
    }

    // ---- simpanan game: pemilih berkas bawaan Android, tanpa izin penyimpanan ----
    @Override
    protected void onActivityResult(int kode, int hasil, Intent data) {
        super.onActivityResult(kode, hasil, data);
        if (kode != EKSPOR && kode != IMPOR) return;
        final Uri u = hasil == RESULT_OK && data != null ? data.getData() : null;
        if (u == null) { isiEkspor = null; kabari(kode == EKSPOR ? "Ekspor" : "Impor", "batal"); return; }
        new Thread(() -> {
            String k = "gagal";
            try {
                if (kode == EKSPOR) {
                    String isi = isiEkspor;
                    if (isi != null) {
                        try (java.io.OutputStream o = getContentResolver().openOutputStream(u, "w")) { o.write(isi.getBytes("UTF-8")); }
                        k = "ok";
                    }
                } else {
                    java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
                    try (java.io.InputStream in = getContentResolver().openInputStream(u)) {
                        byte[] p = new byte[65536];
                        for (int n; (n = in.read(p)) > 0; ) { b.write(p, 0, n); if (b.size() > MAKS_IMPOR) throw new java.io.IOException("besar"); }
                    }
                    isiImpor = b.toString("UTF-8");
                    k = "ok";
                }
            } catch (Exception e) { k = "besar".equals(e.getMessage()) ? "besar" : "gagal"; }
            isiEkspor = null;
            kabari(kode == EKSPOR ? "Ekspor" : "Impor", k);
        }).start();
    }

    private void kabari(final String apa, final String hasil) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.__on" + apa + "&&window.__on" + apa + "('" + hasil + "')", null); });
    }

    private void confirmExit() {
        new AlertDialog.Builder(this)
                .setMessage("Keluar dari Gowes Nusantara?")
                .setPositiveButton("Keluar", (d, w) -> finish())
                .setNegativeButton("Batal", null)
                .show();
    }

    @Override protected void onPause() {
        if (web != null) { web.evaluateJavascript("window.__onAppPause&&window.__onAppPause()", null); web.onPause(); }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) { web.onResume(); web.evaluateJavascript("window.__onAppResume&&window.__onAppResume()", null); }
        hideBars();
    }
    @Override protected void onDestroy() { if (joy != null) joy.selesai(); if (web != null) web.destroy(); super.onDestroy(); }

    private class Bridge {
        /** mode: auto | portrait | landscape */
        @JavascriptInterface public void orientasi(final String mode) {
            runOnUiThread(() -> setRequestedOrientation(
                    "portrait".equals(mode) ? ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT
                            : "landscape".equals(mode) ? ActivityInfo.SCREEN_ORIENTATION_USER_LANDSCAPE
                            : ActivityInfo.SCREEN_ORIENTATION_FULL_USER));
        }
        /** nomor versi APK yang terpasang, mis. "1.3" */
        @JavascriptInterface public String versi() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }
        /** unduh pembaruan di dalam aplikasi; hanya APK rilis game ini yang diterima */
        @JavascriptInterface public void unduhMulai(final String url, final double besar, final String sidik, final String versi) { baru.mulai(url, (long) besar, sidik, versi); }
        @JavascriptInterface public String unduhStatus() { return baru.status(); }
        @JavascriptInterface public void unduhBatal() { baru.batal(); }
        @JavascriptInterface public void unduhBrowser() { runOnUiThread(() -> baru.browser(MainActivity.this)); }
        @JavascriptInterface public boolean bolehPasang() { return baru.boleh(); }
        @JavascriptInterface public void mintaIzinPasang() { runOnUiThread(() -> baru.mintaIzin(MainActivity.this)); }
        /** "ok" = pemasang Android dibuka, "izin" = izin memasang belum diberikan, "gagal" = berkas tidak sah */
        @JavascriptInterface public String pasang() { return baru.pasang(MainActivity.this); }
        /** simpan foto kamera game (JPEG base64) ke Galeri: Pictures/Gowes Nusantara */
        @JavascriptInterface public String simpanFoto(final String b64, final String nama) {
            try {
                if (b64 == null || b64.length() > 12000000) return "besar";
                byte[] d = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                if (d.length < 4 || (d[0] & 0xff) != 0xff || (d[1] & 0xff) != 0xd8) return "bukan";
                String n = (nama == null ? "Gowes" : nama.replaceAll("[^A-Za-z0-9 _-]", "")).trim() + ".jpg";
                if (Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, n);
                    v.put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    v.put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Gowes Nusantara");
                    v.put(android.provider.MediaStore.Images.Media.IS_PENDING, 1);
                    Uri u = getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return "gagal";
                    try (java.io.OutputStream o = getContentResolver().openOutputStream(u)) { o.write(d); }
                    v.clear();
                    v.put(android.provider.MediaStore.Images.Media.IS_PENDING, 0);
                    getContentResolver().update(u, v, null, null);
                } else {
                    java.io.File f = new java.io.File(getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES), n);
                    try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(d); }
                }
                return "ok";
            } catch (Exception e) { return "gagal"; }
        }
        /** simpan berkas simpanan game ke tempat yang dipilih pemain; hasilnya dikabarkan lewat window.__onEkspor */
        @JavascriptInterface public void eksporBerkas(final String nama, final String isi) {
            if (isi == null || isi.isEmpty() || isi.length() > MAKS_IMPOR) { kabari("Ekspor", "besar"); return; }
            isiEkspor = isi;
            final String n = nama == null ? "gowes-nusantara.json" : nama.replaceAll("[^A-Za-z0-9._ -]", "");
            runOnUiThread(() -> {
                try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, n), EKSPOR); }
                catch (Exception e) { isiEkspor = null; kabari("Ekspor", "gagal"); }
            });
        }
        /** pilih berkas simpanan; setelah window.__onImpor('ok') isinya diambil lewat ambilImpor() */
        @JavascriptInterface public void imporBerkas() {
            runOnUiThread(() -> {
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPOR); }
                catch (Exception e) { kabari("Impor", "gagal"); }
            });
        }
        @JavascriptInterface public String ambilImpor() { String s = isiImpor; isiImpor = null; return s == null ? "" : s; }
        /** dipanggil dari menu Keluar (sudah dikonfirmasi di dalam game) */
        /** bagikan undangan main bareng lewat menu berbagi Android */
        @JavascriptInterface public void bagikan(final String teks) {
            if (teks == null || teks.isEmpty() || teks.length() > 500) return;
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, teks), "Undang teman")); } catch (Exception ignored) { }
            });
        }
        @JavascriptInterface public void keluar() { runOnUiThread(() -> finishAndRemoveTask()); }
        @JavascriptInterface public void vibrate(long ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v != null) v.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(ms, 600)), VibrationEffect.DEFAULT_AMPLITUDE));
            } catch (Exception ignored) { }
        }
    }
}
