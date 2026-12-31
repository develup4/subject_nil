package com.teamdetail.subjectnil3d;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.*;

/**
 * Which copy of each game file to show. The app carries one whole version; when the site has a newer one, only the files that differ
 * are fetched and kept here under their own hash. A version is used only once every file of it is here and matches, so a broken
 * connection never leaves half a game. No Android classes, so it can be tried on a computer.
 */
final class Store {
    /** told how much of a newer version is here; not called when there is nothing newer */
    interface Progress { void at(long got, long all); }
    interface Bundled { InputStream open(String path) throws IOException; }

    /** files.txt: the version number on the first line, then "sha256 size path" for each file */
    static final class Manifest {
        final int code; final Map<String, String> sha = new LinkedHashMap<String, String>(); final Map<String, Long> size = new HashMap<String, Long>(); final String text;
        Manifest(String t) throws IOException {
            text = t; String[] l = t.trim().split("\n");
            try {
                code = Integer.parseInt(l[0].trim());
                for (int i = 1; i < l.length; i++) {
                    String[] p = l[i].trim().split(" ", 3);
                    long n = Long.parseLong(p[1]);
                    if (!p[0].matches("[0-9a-f]{64}") || !p[2].matches("(index\\.html|[am]/[A-Za-z0-9_.-]+)") || p[2].contains("..") || n < 1 || n > 60000000L) throw new IOException("bad line");
                    sha.put(p[2], p[0]); size.put(p[2], n);
                }
            } catch (RuntimeException e) { throw new IOException("bad list"); }
            if (!sha.containsKey("index.html")) throw new IOException("no index");
        }
    }

    private final File dir; private final Manifest own; private volatile Manifest cur;

    Store(File dir, Bundled b) throws IOException {
        this.dir = dir; dir.mkdirs(); own = new Manifest(text(b.open("files.txt"), 1 << 20)); cur = own;
        File f = new File(dir, "files.txt");
        if (f.exists()) try {
            Manifest m = new Manifest(text(new FileInputStream(f), 1 << 20));
            if (m.code > own.code && whole(m)) cur = m;
        } catch (IOException ignored) { }
        sweep(cur);
    }

    int code() { return cur.code; }
    boolean has(String p) { return cur.sha.containsKey(p); }
    /** null: the copy inside the app is the right one */
    File file(String p) { String s = cur.sha.get(p); return s == null || s.equals(own.sha.get(p)) ? null : new File(dir, s); }

    private boolean whole(Manifest m) {
        for (Map.Entry<String, String> e : m.sha.entrySet()) if (!e.getValue().equals(own.sha.get(e.getKey())) && new File(dir, e.getValue()).length() != m.size.get(e.getKey())) return false;
        return true;
    }

    /** files of a version that is still on its way are kept for a week, so closing the app does not start the download over */
    private void sweep(Manifest m) {
        long old = System.currentTimeMillis() - 7L * 86400000L;
        File[] l = dir.listFiles(); if (l == null) return;
        for (File f : l) if (f.getName().endsWith(".part") || f.getName().length() == 64 && !m.sha.containsValue(f.getName()) && f.lastModified() < old) f.delete();
    }

    /** Fetches a newer version for the next start. Returns true when one is ready. */
    boolean update(String base, Progress seen) throws Exception {
        Manifest m = new Manifest(text(get(base + "files.txt"), 1 << 20));
        if (m.code <= cur.code) return false;
        long all = 0, got = 0;
        for (Map.Entry<String, String> e : m.sha.entrySet()) if (!e.getValue().equals(own.sha.get(e.getKey()))) { long z = m.size.get(e.getKey()); all += z; if (new File(dir, e.getValue()).length() == z) got += z; }
        seen.at(got, all);
        for (Map.Entry<String, String> e : m.sha.entrySet()) {
            String p = e.getKey(), s = e.getValue(); File to = new File(dir, s);
            if (s.equals(own.sha.get(p)) || to.length() == m.size.get(p)) continue;
            File part = new File(dir, s + ".part"); MessageDigest d = MessageDigest.getInstance("SHA-256"); long n = 0, max = m.size.get(p);
            InputStream in = get(base + p + "?v=" + s.substring(0, 8));
            try { OutputStream out = new FileOutputStream(part); try { byte[] b = new byte[65536]; int k; while ((k = in.read(b)) > 0 && (n += k) <= max) { out.write(b, 0, k); d.update(b, 0, k); seen.at(got + n, all); } } finally { out.close(); } } finally { in.close(); }
            StringBuilder h = new StringBuilder(); for (byte x : d.digest()) h.append(String.format("%02x", x));
            if (n != max || !h.toString().equals(s) || !part.renameTo(to)) { part.delete(); throw new IOException("does not match: " + p); }
            got += max;
        }
        File t = new File(dir, "files.part"); OutputStream o = new FileOutputStream(t); try { o.write(m.text.getBytes("UTF-8")); } finally { o.close(); }
        return t.renameTo(new File(dir, "files.txt"));
    }

    private static InputStream get(String u) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(10000); c.setReadTimeout(20000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP " + c.getResponseCode()); }
        return c.getInputStream();
    }

    private static String text(InputStream in, int max) throws IOException {
        try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int k; while ((k = in.read(b)) > 0) { o.write(b, 0, k); if (o.size() > max) throw new IOException("too long"); } return o.toString("UTF-8"); } finally { in.close(); }
    }
}
