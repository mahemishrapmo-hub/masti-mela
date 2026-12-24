package uk.co.mahemishra.mela;

import java.net.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** The host phone. Accepts players and answers "is there a mela here?" broadcasts. */
final class Hub implements Wire.Ear {
    interface Ear { void in(int id, String line); void gone(int id); }
    static final int MAXC = 24;
    private final Ear ear; private final List<Lan.Pin> pins; private final Map<Integer, Wire> ws = new ConcurrentHashMap<Integer, Wire>();
    private ServerSocket ss; private DatagramSocket us; private volatile boolean on; private int next = 1; volatile String meta = "{}"; int port;

    Hub(Ear ear, List<Lan.Pin> pins) { this.ear = ear; this.pins = pins; }

    void start(int want) throws Exception {
        ServerSocket s = new ServerSocket(); s.setReuseAddress(true);
        try { s.bind(new InetSocketAddress(want), 20); } catch (BindException e) { s.close(); s = new ServerSocket(0, 20); }
        ss = s; port = s.getLocalPort(); on = true;
        Thread a = new Thread("mela-hub") { public void run() {
            while (on) { try { Socket c = ss.accept(); if (ws.size() >= MAXC) { c.close(); continue; } Wire w = new Wire(c, Hub.this); synchronized (Hub.this) { w.id = next++; } ws.put(w.id, w); w.start(); } catch (Exception e) { if (!on || ss.isClosed()) return; try { sleep(100); } catch (InterruptedException x) { return; } } }
        } };
        a.setDaemon(true); a.start();
        try {
            DatagramSocket d = new DatagramSocket(null); d.setReuseAddress(true); d.setBroadcast(true); d.bind(new InetSocketAddress(Lan.UDP)); us = d;
            final List<DatagramSocket> back = new ArrayList<DatagramSocket>(); back.add(d);
            for (Lan.Pin p : pins) { DatagramSocket x = null; try { x = new DatagramSocket(); p.udp(x); back.add(x); } catch (Exception e) { if (x != null) x.close(); } }
            Thread u = new Thread("mela-udp") { public void run() {
                byte[] b = new byte[256];
                while (on) { try { DatagramPacket k = new DatagramPacket(b, b.length); us.receive(k); if (!new String(b, 0, k.getLength(), "UTF-8").startsWith(Lan.ASK)) continue; byte[] r = (Lan.ANS + port + " " + meta).getBytes("UTF-8"); for (DatagramSocket x : back) try { x.send(new DatagramPacket(r, r.length, k.getSocketAddress())); } catch (Exception ignored) { } } catch (Exception e) { if (!on || us.isClosed()) break; } }
                for (DatagramSocket x : back) x.close();
            } };
            u.setDaemon(true); u.start();
        } catch (Exception ignored) { } // players can still use the code
    }

    void send(int id, String t) { Wire w = ws.get(id); if (w != null) w.send(t); }
    public void line(Wire w, String s) { if (on) ear.in(w.id, s); }
    public void shut(Wire w) { ws.remove(w.id); if (on) ear.gone(w.id); }
    void stop() { on = false; try { if (ss != null) ss.close(); } catch (Exception ignored) { } if (us != null) us.close(); for (Wire w : ws.values()) w.closeSoon(); ws.clear(); }
}
