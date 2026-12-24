/* Joins the screens to either the local engine (host) or the host phone (guest). */
(function (root) {
'use strict';
const J = root.MelaNative || null, E = root.MelaEngine;
const N = { role: null, room: null, on: {}, found: {}, J };
const emit = (k, a) => N.on[k] && N.on[k](a);
let tick = null, hello = null, target = null, tries = 0, retryT = null, joinedOnce = false, joinT = null;
N.host = (me, av) => {
  N.role = 'host'; hello = me; let used = {}; try { used = JSON.parse(localStorage.getItem('mela.used') || '{}'); } catch (e) { }
  N.room = new E.Room({ now: () => Math.round(performance.now()), used, saveUsed: u => { try { localStorage.setItem('mela.used', JSON.stringify(u)); } catch (e) { } }, botAv: () => root.MelaAvatar.randomAv(), send: (cid, o) => { const s = JSON.stringify(o); if (cid === 0) setTimeout(() => N.role === 'host' && emit('msg', JSON.parse(s)), 0); else if (J) J.send(cid, s); } });
  if (J && !J.host(meta())) { N.role = null; N.room = null; return false; }
  N.room.msg(0, me); clearInterval(tick); let c = 0; tick = setInterval(() => { N.room.tick(); if (++c % 10 === 0 && J) J.setMeta(meta()); }, 150); return true;
};
const meta = () => JSON.stringify({ v: E.PROTO, id: hello.token.slice(0, 8), name: hello.name, n: Math.max(1, N.room ? N.room.P.filter(p => p.on).length : 1), busy: N.room && N.room.phase !== 'lobby' ? 1 : 0 });
N.find = () => { N.found = {}; if (J) J.find(); }; N.stopFind = () => { if (J) J.stopFind(); };
N.join = (me, ip, port) => { N.role = 'guest'; hello = me; target = { ip, port }; tries = 0; joinedOnce = false; go(); };
const go = () => { clearTimeout(joinT); joinT = setTimeout(() => fail(), 6000); if (J) J.join(target.ip, target.port); };
function fail() { clearTimeout(joinT); if (N.role !== 'guest') return; if (!joinedOnce && tries >= 1) { N.quit(); return emit('fail'); } tries++; if (joinedOnce) { emit('lost'); if (tries > 25) { N.quit(); return emit('closed'); } } clearTimeout(retryT); retryT = setTimeout(() => N.role === 'guest' && go(), joinedOnce ? 1400 : 300); }
N.send = o => { if (N.role === 'host') N.room.msg(0, JSON.parse(JSON.stringify(o))); else if (N.role === 'guest' && J) J.toHost(JSON.stringify(o)); };
N.me = me => { hello = me; if (N.role) N.send({ t: 'me', name: me.name, av: me.av }); };
N.quit = () => { clearTimeout(joinT); clearTimeout(retryT); clearInterval(tick); if (N.role === 'host') { for (const c in N.room.conn) if (+c && J) J.send(+c, '{"t":"bye"}'); if (J) setTimeout(() => N.role !== 'host' && J.stopHost(), 250); } if (N.role === 'guest' && J) { J.toHost('{"t":"leave"}'); const g = target; setTimeout(() => { if (N.role !== 'guest') J.leave(); }, 150); } N.role = null; N.room = null; };
/* events pushed up by the Android side */
root.__mela = (k, a, b, c) => {
  if (k === 'in' && N.role === 'host') { let m; try { m = JSON.parse(b); } catch (e) { return; } if (m && m.t === 'leave') return N.room.leave(a); N.room.msg(a, m); }
  else if (k === 'gone' && N.role === 'host') N.room.gone(a);
  else if (k === 'found') { let m; try { m = JSON.parse(a); } catch (e) { return; } if (!m || typeof m.id !== 'string') return; N.found[m.id] = { id: m.id, v: m.v, name: String(m.name || '').slice(0, 12), n: m.n | 0, busy: !!m.busy, ip: b, port: c, at: performance.now() }; emit('found'); }
  else if (k === 'open' && N.role === 'guest') { clearTimeout(joinT); J.toHost(JSON.stringify(hello)); }
  else if (k === 'line' && N.role === 'guest') { let m; try { m = JSON.parse(a); } catch (e) { return; } if (m.t === 'v') { if (tries && joinedOnce) emit('back'); joinedOnce = true; tries = 0; } if (m.t === 'bye') { N.quit(); return emit('closed'); } if (m.t === 'no') { N.quit(); return emit('no', m.why); } emit('msg', m); }
  else if (k === 'shut' && N.role === 'guest') fail();
  else if (k === 'inset') { document.documentElement.style.setProperty('--st', a + 'px'); document.documentElement.style.setProperty('--sb', b + 'px'); }
  else if (k === 'pause') root.MelaAudio.pause(); else if (k === 'resume') root.MelaAudio.resume();
  else if (k === 'back') emit('hw');
};
root.MelaNet = N;
})(window);
