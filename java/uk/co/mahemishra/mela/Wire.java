package uk.co.mahemishra.mela;

import java.io.*;
import java.net.Socket;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/** One TCP connection carrying one JSON message per line. Empty lines are heartbeats. */
final class Wire {
    interface Ear { void line(Wire w, String s); void shut(Wire w); }
    static final int MAX = 200000, BEAT = 2500, DEAD = 11000;
    final Socket s; final Ear ear; private final LinkedBlockingQueue<String> q = new LinkedBlockingQueue<String>(600); private volatile boolean open = true, told; int id;

    Wire(Socket s, Ear ear) { this.s = s; this.ear = ear; }

    void start() throws IOException {
        s.setTcpNoDelay(true); s.setSoTimeout(DEAD); s.setKeepAlive(true);
        final InputStream in = new BufferedInputStream(s.getInputStream(), 16384); final OutputStream out = new BufferedOutputStream(s.getOutputStream(), 16384);
        Thread r = new Thread("mela-in") { public void run() {
            try {
                ByteArrayOutputStream b = new ByteArrayOutputStream(4096); int c;
                while (open && (c = in.read()) >= 0) {
                    if (c == '\n') { if (b.size() > 0) { String t = b.toString("UTF-8"); b.reset(); ear.line(Wire.this, t); } }
                    else { if (b.size() >= MAX) break; b.write(c); }
                }
            } catch (Exception ignored) { }
            close();
        } };
        Thread w = new Thread("mela-out") { public void run() {
            try {
                while (open) {
                    String t = q.poll(BEAT, TimeUnit.MILLISECONDS);
                    if (t != null) out.write(t.getBytes("UTF-8")); out.write('\n');
                    if (q.isEmpty()) out.flush();
                }
            } catch (Exception ignored) { }
            close();
        } };
        r.setDaemon(true); w.setDaemon(true); r.start(); w.start();
    }

    void send(String t) { if (open && !q.offer(t.replace('\n', ' '))) close(); }

    /** Gives queued messages a moment to go out first. */
    void closeSoon() { Thread t = new Thread() { public void run() { try { for (int i = 0; i < 10 && !q.isEmpty(); i++) sleep(30); sleep(60); } catch (InterruptedException ignored) { } close(); } }; t.setDaemon(true); t.start(); }

    void close() { boolean tell; synchronized (this) { open = false; tell = !told; told = true; } try { s.close(); } catch (IOException ignored) { } if (tell) ear.shut(this); }
}
