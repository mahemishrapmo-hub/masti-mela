package uk.co.mahemishra.mela;

import java.net.*;
import java.util.*;

/** A guest phone's connection to the host. Tries every route at once and keeps the first that answers. */
final class Link implements Wire.Ear {
    interface Ear { void open(); void line(String s); void shut(); }
    private final Ear ear; private Wire won; private int left; private boolean dead;
    Link(Ear ear) { this.ear = ear; }

    void go(final String ip, final int port, List<Lan.Pin> pins) {
        final List<Lan.Pin> all = new ArrayList<Lan.Pin>(pins); all.add(null); left = all.size();
        for (final Lan.Pin p : all) {
            Thread t = new Thread("mela-join") { public void run() {
                Socket s = new Socket();
                try {
                    if (p != null) p.tcp(s); s.connect(new InetSocketAddress(InetAddress.getByName(ip), port), 4000);
                    Wire w = new Wire(s, Link.this); boolean mine; synchronized (Link.this) { mine = won == null && !dead; if (mine) won = w; }
                    if (!mine) { s.close(); return; }
                    w.start(); ear.open();
                } catch (Exception e) { try { s.close(); } catch (Exception ignored) { } boolean lost; synchronized (Link.this) { lost = --left == 0 && won == null && !dead; if (lost) dead = true; } if (lost) ear.shut(); }
            } };
            t.setDaemon(true); t.start();
        }
    }
    void send(String t) { Wire w; synchronized (this) { w = won; } if (w != null) w.send(t); }
    public void line(Wire w, String s) { boolean d; synchronized (this) { d = dead; } if (!d) ear.line(s); }
    public void shut(Wire w) { boolean tell; synchronized (this) { tell = !dead; dead = true; } if (tell) ear.shut(); }
    void close() { Wire w; synchronized (this) { dead = true; w = won; } if (w != null) w.closeSoon(); }
}
