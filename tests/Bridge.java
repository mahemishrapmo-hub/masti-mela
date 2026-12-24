package uk.co.mahemishra.mela;
import java.io.*; import java.util.*;
/* Runs the app's real networking for several pretend phones. stdin/stdout, tab separated. */
public class Bridge {
  static final Object L = new Object(); static PrintStream out;
  static void say(String... a) { synchronized (L) { out.println(String.join("\t", a)); out.flush(); } }
  public static void main(String[] x) throws Exception {
    out = new PrintStream(new FileOutputStream(FileDescriptor.out), true, "UTF-8"); BufferedReader r = new BufferedReader(new InputStreamReader(System.in, "UTF-8"));
    final Map<String, Hub> hubs = new HashMap<>(); final Map<String, Finder> fs = new HashMap<>(); final Map<String, Link> ls = new HashMap<>(); List<Lan.Pin> none = new ArrayList<>(); String s;
    while ((s = r.readLine()) != null) { final String[] a = s.split("\t", -1); final String p = a[0];
      switch (a[1]) {
        case "host": { Hub h = new Hub(new Hub.Ear() { public void in(int i, String t) { say(p, "in", "" + i, t); } public void gone(int i) { say(p, "gone", "" + i); } }, none); h.meta = a[2]; h.start(Lan.TCP); hubs.put(p, h); break; }
        case "setMeta": if (hubs.get(p) != null) hubs.get(p).meta = a[2]; break;
        case "stopHost": if (hubs.get(p) != null) hubs.remove(p).stop(); break;
        case "send": if (hubs.get(p) != null) hubs.get(p).send(Integer.parseInt(a[2]), a[3]); break;
        case "find": { Finder f = new Finder(new Finder.Ear() { public void found(String j, String ip, int port) { say(p, "found", j, ip, "" + port); } }, none); fs.put(p, f); f.start(); break; }
        case "stopFind": if (fs.get(p) != null) fs.remove(p).stop(); break;
        case "join": { final Link[] me = new Link[1]; if (ls.get(p) != null) ls.get(p).close(); me[0] = new Link(new Link.Ear() { public void open() { if (ls.get(p) == me[0]) say(p, "open"); } public void line(String t) { if (ls.get(p) == me[0]) say(p, "line", t); } public void shut() { if (ls.get(p) == me[0]) say(p, "shut"); } }); ls.put(p, me[0]); me[0].go(a[2], Integer.parseInt(a[3]), none); break; }
        case "leave": if (ls.get(p) != null) ls.remove(p).close(); break;
        case "toHost": if (ls.get(p) != null) ls.get(p).send(a[2]); break;
        case "cut": if (ls.get(p) != null) { Link l = ls.get(p); l.close(); say(p, "shut"); } break;
      } } } }
