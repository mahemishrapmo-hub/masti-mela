package uk.co.mahemishra.mela;
import java.util.*; import java.util.concurrent.*;
public class NetTest {
  static void ok(boolean b, String m) { if (!b) { System.out.println("FAIL " + m); System.exit(1); } System.out.println("ok   " + m); }
  public static void main(String[] x) throws Exception {
    final BlockingQueue<String> h = new LinkedBlockingQueue<String>(); List<Lan.Pin> none = new ArrayList<Lan.Pin>(); final Hub[] hub = new Hub[1];
    hub[0] = new Hub(new Hub.Ear() { public void in(int i, String l) { h.add(i + ":" + l); if (l.equals("big")) { StringBuilder b = new StringBuilder(); for (int k = 0; k < 9000; k++) b.append("मेला₹"); hub[0].send(i, b.toString()); } else hub[0].send(i, "echo " + l); } public void gone(int i) { h.add("gone " + i); } }, none);
    hub[0].meta = "{\"id\":\"abc\",\"name\":\"Mahe\"}"; hub[0].start(Lan.TCP); ok(hub[0].port == Lan.TCP, "host opens its fixed port");
    final BlockingQueue<String> f = new LinkedBlockingQueue<String>(); long t = System.currentTimeMillis(); Finder fi = new Finder(new Finder.Ear() { public void found(String j, String ip, int p) { f.add(j + "|" + ip + "|" + p); } }, none); fi.start(); String g = f.poll(6, TimeUnit.SECONDS); ok(g != null && g.contains("Mahe") && g.endsWith("|47475"), "mela found by itself in " + (System.currentTimeMillis() - t) + " ms, " + g); fi.stop();
    String ip = g.split("\\|")[1]; ok(Lan.toIp(Lan.code()) != null, "code " + Lan.code() + " turns back into " + Lan.toIp(Lan.code())); ok(Lan.toIp("999-1") == null && Lan.toIp("") == null && Lan.toIp("7") == null, "bad codes refused");
    final BlockingQueue<String> c = new LinkedBlockingQueue<String>(); Link.Ear e = new Link.Ear() { public void open() { c.add("OPEN"); } public void line(String s) { c.add(s); } public void shut() { c.add("SHUT"); } };
    Link l = new Link(e); l.go(ip, hub[0].port, none); ok("OPEN".equals(c.poll(3, TimeUnit.SECONDS)), "guest connects"); l.send("namaste ₹ मेला"); ok("echo namaste ₹ मेला".equals(c.poll(3, TimeUnit.SECONDS)), "Hindi and rupee signs survive the trip"); l.send("big"); String b = c.poll(3, TimeUnit.SECONDS); ok(b.length() == 9000 * 5, "large message arrives whole");
    Thread.sleep(13000); l.send("still"); ok("echo still".equals(c.poll(3, TimeUnit.SECONDS)), "idle connection stays up for 13 seconds");
    l.close(); String q; do { q = h.poll(4, TimeUnit.SECONDS); } while (q != null && !q.startsWith("gone")); ok(q != null, "host notices a guest leaving");
    c.clear(); Link l2 = new Link(e); l2.go(ip, hub[0].port, none); ok("OPEN".equals(c.poll(3, TimeUnit.SECONDS)), "guest can rejoin"); hub[0].stop(); ok("SHUT".equals(c.poll(4, TimeUnit.SECONDS)), "guest notices the host closing"); c.clear(); Link l3 = new Link(e); l3.go(ip, Lan.TCP, none); ok("SHUT".equals(c.poll(6, TimeUnit.SECONDS)), "joining a closed mela fails cleanly");
    Hub h2 = new Hub(new Hub.Ear() { public void in(int i, String s) { } public void gone(int i) { } }, none); h2.start(Lan.TCP); ok(h2.port == Lan.TCP, "host can reopen straight away"); h2.stop();
  }
}
