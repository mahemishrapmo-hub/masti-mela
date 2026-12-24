package uk.co.mahemishra.mela;

import java.net.*;
import java.util.*;

/** Local network helpers. Plain Java so it can be tested off the phone. */
final class Lan {
    static final int TCP = 47475, UDP = 47476;
    static final String ASK = "MELA1?", ANS = "MELA1!";

    /** Lets Android pin a socket to Wi-Fi, which matters when the Wi-Fi has no internet. */
    interface Pin { void udp(DatagramSocket s) throws Exception; void tcp(Socket s) throws Exception; }

    static final class Me { String ip; int[] q; InetAddress bcast; int rank; }

    static List<Me> mine() {
        List<Me> out = new ArrayList<Me>();
        try {
            Enumeration<NetworkInterface> e = NetworkInterface.getNetworkInterfaces();
            while (e != null && e.hasMoreElements()) {
                NetworkInterface n = e.nextElement();
                String nm = n.getName() == null ? "" : n.getName().toLowerCase(Locale.ROOT);
                if (!n.isUp() || n.isLoopback() || nm.matches("^(rmnet|ccmni|pdp|wwan|tun|ppp|clat|v4-|dummy|seth|cdma|usb_rmnet).*")) continue;
                for (InterfaceAddress a : n.getInterfaceAddresses()) {
                    if (!(a.getAddress() instanceof Inet4Address) || a.getAddress().isLinkLocalAddress()) continue;
                    Me m = new Me(); m.ip = a.getAddress().getHostAddress(); byte[] b = a.getAddress().getAddress();
                    m.q = new int[]{b[0] & 255, b[1] & 255, b[2] & 255, b[3] & 255}; m.bcast = a.getBroadcast();
                    m.rank = nm.matches("^(ap|swlan|softap|wlan[1-9]).*") ? 0 : nm.startsWith("wlan") ? 1 : 2; out.add(m);
                }
            }
        } catch (Exception ignored) { }
        Collections.sort(out, new Comparator<Me>() { public int compare(Me x, Me y) { return x.rank - y.rank; } });
        return out;
    }

    static String code() { List<Me> m = mine(); return m.isEmpty() ? "" : m.get(0).q[2] + "-" + m.get(0).q[3]; }

    /** "12-34" is the last two parts of the host's address. The first two are the same as ours. */
    static String toIp(String code) {
        String[] p = code.replaceAll("^-+|-+$", "").split("-+");
        try {
            int[] v = new int[p.length]; for (int i = 0; i < p.length; i++) { v[i] = Integer.parseInt(p[i]); if (v[i] < 0 || v[i] > 255) return null; }
            if (v.length == 4) return v[0] + "." + v[1] + "." + v[2] + "." + v[3];
            List<Me> m = mine(); if (v.length != 2 || m.isEmpty()) return null;
            return m.get(0).q[0] + "." + m.get(0).q[1] + "." + v[0] + "." + v[1];
        } catch (NumberFormatException e) { return null; }
    }
}
