package uk.co.mahemishra.mela;

import java.net.*;
import java.util.*;

/** Looks for a mela nearby. Shouts on every local network, then knocks on each address in case the router blocks shouting. */
final class Finder {
    interface Ear { void found(String json, String ip, int port); }
    private volatile boolean on = true; private final List<DatagramSocket> socks = new ArrayList<DatagramSocket>(); private final Ear ear;

    Finder(Ear ear, List<Lan.Pin> pins) {
        this.ear = ear;
        try { socks.add(new DatagramSocket()); } catch (Exception ignored) { }
        for (Lan.Pin p : pins) { DatagramSocket x = null; try { x = new DatagramSocket(); p.udp(x); socks.add(x); } catch (Exception e) { if (x != null) x.close(); } }
    }

    void start() {
        for (final DatagramSocket s : socks) {
            Thread r = new Thread("mela-find") { public void run() {
                byte[] b = new byte[1500];
                while (on) try { DatagramPacket k = new DatagramPacket(b, b.length); s.receive(k); String t = new String(b, 0, k.getLength(), "UTF-8"); if (!t.startsWith(Lan.ANS)) continue; int sp = t.indexOf(' '); if (sp < 0) continue; int port = Integer.parseInt(t.substring(Lan.ANS.length(), sp)); if (on && port > 0 && port < 65536) ear.found(t.substring(sp + 1), k.getAddress().getHostAddress(), port); } catch (Exception e) { if (!on || s.isClosed()) return; }
            } };
            r.setDaemon(true); r.start();
        }
        Thread w = new Thread("mela-shout") { public void run() {
            int n = 0;
            while (on) {
                try {
                    byte[] a = Lan.ASK.getBytes("UTF-8"); List<Lan.Me> me = Lan.mine(); boolean knock = n % 4 == 1;
                    for (DatagramSocket s : socks) {
                        try { s.setBroadcast(true); s.send(new DatagramPacket(a, a.length, InetAddress.getByAddress(new byte[]{-1, -1, -1, -1}), Lan.UDP)); } catch (Exception ignored) { }
                        for (Lan.Me m : me) {
                            if (m.bcast != null) try { s.send(new DatagramPacket(a, a.length, m.bcast, Lan.UDP)); } catch (Exception ignored) { }
                            if (knock) for (int i = 1; i < 255 && on; i++) { if (i == m.q[3]) continue; try { s.send(new DatagramPacket(a, a.length, InetAddress.getByAddress(new byte[]{(byte) m.q[0], (byte) m.q[1], (byte) m.q[2], (byte) i}), Lan.UDP)); } catch (Exception ignored) { } if (i % 32 == 0) sleep(12); }
                        }
                    }
                    n++; sleep(1100);
                } catch (InterruptedException e) { return; } catch (Exception e) { try { sleep(1000); } catch (InterruptedException x) { return; } }
            }
        } };
        w.setDaemon(true); w.start();
    }
    void stop() { on = false; for (DatagramSocket s : socks) s.close(); }
}
