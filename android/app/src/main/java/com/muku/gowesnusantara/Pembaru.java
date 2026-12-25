package com.muku.gowesnusantara;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;

/** Pembaruan di dalam aplikasi: unduh APK rilis (bisa dilanjutkan), cocokkan sidik SHA-256 & nama paket, lalu buka pemasang Android. */
final class Pembaru {
    /** alamat unduhan yang diterima; harus sama dengan UNDUH di src/ui/update.js (diperiksa scripts/postbuild.mjs saat build) */
    static final String UNDUH = "https://gowes-nusantara.vercel.app/api/unduh";
    private final Context c;
    private volatile String s = "diam", e = "";
    private volatile long n, t;
    private volatile int giliran;
    private volatile File apk;

    Pembaru(Context c) { this.c = c; }

    String status() { return "{\"s\":\"" + s + "\",\"n\":" + n + ",\"t\":" + t + ",\"e\":\"" + e + "\"}"; }

    void batal() { giliran++; s = "diam"; }

    synchronized void mulai(final String url, final long besar, final String sidik, final String versi) {
        if (url == null || !(url.equals(UNDUH) || url.startsWith(UNDUH + "?"))) { e = "alamat"; s = "gagal"; return; }
        final int g = ++giliran;
        final String nama = "gowes-" + String.valueOf(versi).replaceAll("[^0-9.]", "") + ".apk";
        n = 0; t = besar; e = ""; s = "jalan";
        new Thread(() -> kerja(g, url, besar, sidik == null ? "" : sidik.trim().toLowerCase(Locale.ROOT), nama), "pembaru").start();
    }

    private void kerja(int g, String url, long besar, String sidik, String nama) {
        File dir = new File(c.getCacheDir(), "pembaruan"), jadi = new File(dir, nama), sebagian = new File(dir, nama + ".sebagian");
        try {
            if (!dir.isDirectory() && !dir.mkdirs()) { gagal(g, "ruang"); return; }
            File[] lama = dir.listFiles();
            if (lama != null) for (File f : lama) if (!f.equals(jadi) && !f.equals(sebagian)) f.delete();
            if (jadi.isFile()) { if (sah(jadi, besar, sidik)) { selesai(g, jadi); return; } jadi.delete(); }
            if (besar > 0 && dir.getUsableSpace() < besar - sebagian.length() + 8L * 1048576) { gagal(g, "ruang"); return; }
            for (int coba = 0; ; coba++) {
                try { ambil(g, url, besar, sebagian); break; }
                catch (java.io.IOException x) { if (g != giliran) return; if (coba >= 3) { gagal(g, String.valueOf(x.getMessage()).startsWith("kode ") ? "server" : "jaringan"); return; } Thread.sleep(1200L * (coba + 1)); }
            }
            if (g != giliran) return;
            if (!sah(sebagian, besar, sidik)) { sebagian.delete(); gagal(g, "rusak"); return; }
            if (!sebagian.renameTo(jadi)) { gagal(g, "ruang"); return; }
            selesai(g, jadi);
        } catch (Exception x) { gagal(g, "jaringan"); }
    }

    private void ambil(int g, String url, long besar, File f) throws java.io.IOException {
        long mulai = f.isFile() ? f.length() : 0;
        if (besar > 0 && mulai > besar) { f.delete(); mulai = 0; }
        if (besar > 0 && mulai == besar) { n = mulai; return; }
        HttpURLConnection h = buka(url, mulai);
        try {
            int kode = h.getResponseCode();
            if (kode != 200 && kode != 206) throw new java.io.IOException("kode " + kode);
            boolean lanjut = kode == 206 && mulai > 0;
            if (!lanjut) mulai = 0;
            long sisa = h.getContentLengthLong();
            if (sisa > 0) t = mulai + sisa;
            n = mulai;
            try (InputStream i = h.getInputStream(); FileOutputStream o = new FileOutputStream(f, lanjut)) {
                byte[] b = new byte[65536]; int k;
                while ((k = i.read(b)) > 0) { if (g != giliran) return; o.write(b, 0, k); n += k; }
            }
            if (t > 0 && n < t) throw new java.io.IOException("terputus");
        } finally { h.disconnect(); }
    }

    /** ikuti pengalihannya sendiri supaya tujuan tetap diperiksa: harus HTTPS, dari situs game atau penyimpanan rilisnya */
    private static HttpURLConnection buka(String url, long mulai) throws java.io.IOException {
        URL u = new URL(url);
        for (int i = 0; i < 6; i++) {
            String h = u.getHost();
            if (!"https".equals(u.getProtocol()) || !(h.equals("gowes-nusantara.vercel.app") || h.equals("github.com") || h.endsWith(".githubusercontent.com"))) throw new java.io.IOException("alamat");
            HttpURLConnection c = (HttpURLConnection) u.openConnection();
            c.setInstanceFollowRedirects(false); c.setConnectTimeout(15000); c.setReadTimeout(20000);
            c.setRequestProperty("User-Agent", "GowesNusantara"); c.setRequestProperty("Accept-Encoding", "identity");
            if (mulai > 0) c.setRequestProperty("Range", "bytes=" + mulai + "-");
            int k = c.getResponseCode();
            if (k == 301 || k == 302 || k == 303 || k == 307 || k == 308) { String l = c.getHeaderField("Location"); c.disconnect(); if (l == null) throw new java.io.IOException("alih"); u = new URL(u, l); continue; }
            return c;
        }
        throw new java.io.IOException("alih");
    }

    private boolean sah(File f, long besar, String sidik) {
        if (besar > 0 && f.length() != besar) return false;
        if (sidik.length() == 64) {
            try (InputStream i = new FileInputStream(f)) {
                MessageDigest m = MessageDigest.getInstance("SHA-256"); byte[] b = new byte[65536]; int k; while ((k = i.read(b)) > 0) m.update(b, 0, k);
                StringBuilder q = new StringBuilder(); for (byte x : m.digest()) q.append(String.format("%02x", x));
                if (!q.toString().equals(sidik)) return false;
            } catch (Exception x) { return false; }
        }
        PackageInfo p = c.getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
        return p != null && c.getPackageName().equals(p.packageName);
    }

    private void selesai(int g, File f) { if (g != giliran) return; apk = f; n = t = f.length(); s = "siap"; }
    private void gagal(int g, String sebab) { if (g != giliran) return; e = sebab; s = "gagal"; }

    /** jalan cadangan: unduh lewat browser HP */
    void browser(Activity a) { try { a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(UNDUH)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { } }

    boolean boleh() { return c.getPackageManager().canRequestPackageInstalls(); }

    void mintaIzin(Activity a) {
        try { a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()))); }
        catch (Exception x) { try { a.startActivity(new Intent(Settings.ACTION_SECURITY_SETTINGS)); } catch (Exception ignored) { } }
    }

    String pasang(final Activity a) {
        final File f = apk;
        if (f == null || !f.isFile()) return "gagal";
        if (!boleh()) return "izin";
        try {
            Uri u = FileProvider.getUriForFile(c, c.getPackageName() + ".berkas", f);
            final Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            a.runOnUiThread(() -> { try { a.startActivity(i); } catch (Exception ignored) { } });
            return "ok";
        } catch (Exception x) { return "gagal"; }
    }
}
