/* Masti Mela engine. Runs only on the host phone. No DOM in here, so it can be tested on its own. */
(function (root) {
'use strict';
const C = typeof module !== 'undefined' && typeof require !== 'undefined' ? require('./themes.js') : root.MELA_CONTENT;
const KQ = typeof module !== 'undefined' && typeof require !== 'undefined' ? require('./kaun.js') : root.MELA_KAUN;
const GAMES = ['beh', 'gap', 'chor', 'cha', 'han', 'hilo', 'kaun'], TALK = ['beh', 'cha', 'kaun']; // TALK games need real people
const ROUNDS = { beh: [2, 3, 5], gap: [3, 5, 8], chor: [4, 6, 8], cha: [1, 2, 3], han: [3, 5, 8], hilo: [3, 5, 8], kaun: [5, 8, 12] };
const THEMES = ['mela', ...Object.keys(C.WORDS).filter(k => C.WORDS[k].theme)];
const topics = g => Object.keys(C.WORDS).filter(k => !C.WORDS[k].theme && (!C.WORDS[k].only || C.WORDS[k].only === g));
const plain = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const LIVES = 7;
const HILO = { turn: 15, hold: 1.8, hit: 12 }; // seconds, the test tool can change them on the host
const KAUN = { vote: 20, step: .6, hold: 10 }; // seconds to vote, between faces in the reveal, and to argue afterwards
const PROTO = 6, MAXP = 8, MINP = 3;
const cr = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto : null;
function rnd(n) { // unbiased integer in [0,n)
  if (n <= 1) return 0;
  if (!cr) return Math.floor(Math.random() * n);
  const lim = Math.floor(4294967296 / n) * n, b = new Uint32Array(1);
  do { cr.getRandomValues(b); } while (b[0] >= lim);
  return b[0] % n;
}
const pick = a => a[rnd(a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const norm = s => clean(s, 80).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/^(a|an|the|their|his|her|its) /, '').replace(/\s+/g, ' ').trim();
const BOTN = ['Chintu', 'Bunty', 'Pinky', 'Golu', 'Babli', 'Tinku', 'Guddi', 'Montu'];

class Room {
  /* opt: now() ms, send(cid,obj), used {q:[],w:[],i:[]}, saveUsed(used), botAv(i) */
  constructor(opt) {
    this.now = opt.now || (() => Date.now()); this.sendRaw = opt.send; this.botAv = opt.botAv || (() => ({}));
    this.used = Object.assign({ q: [], w: [], i: [], c: [], h: [], k: [] }, opt.used || {}); this.saveUsed = opt.saveUsed || (() => {});
    this.P = []; this.conn = {}; this.phase = 'lobby'; this.game = null; this.g = null; this.n = 0; this.end = 0; this.dur = 0; this.jobs = [];
    this.set = { game: 'beh', beh: { rounds: 3, twin: 0, cat: 'all' }, gap: { rounds: 5 }, chor: { rounds: 6 }, cha: { rounds: 1, cat: 'all' }, han: { rounds: 5, cat: 'all' }, hilo: { rounds: 5 }, kaun: { rounds: 8, spicy: 0 }, theme: 'mela', cheeky: 0 };
    this.lastImp = null; this.seq = 0; this.paused = 0;
  }
  p(id) { return this.P.find(x => x.id === id); }
  hostId() { const h = this.P.find(x => x.host); return h && h.id; }

  /* ---- connections ---- */
  msg(cid, m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hi') return this.hi(cid, m);
    const p = this.p(this.conn[cid]); if (!p) return;
    if (m.t === 'me') { p.name = this.uniq(clean(m.name, 12) || p.name, p.id); if (m.av && typeof m.av === 'object') p.av = this.av(m.av); return this.push(); }
    if (m.t === 'fx') return this.fx(p, m);
    if (m.t === 'set') return p.host && this.phase === 'lobby' && this.setting(m);
    if (m.t === 'bot') { if (p.host && this.phase === 'lobby') { m.add ? this.addBot() : this.rmBot(m.id); } return; }
    if (m.t === 'start') { if (p.host && (this.phase === 'lobby' || this.phase === 'results')) this.start(m.game); return; }
    if (m.t === 'pause') { if (p.host) this.pause(!!m.v); return; }
    if (m.t === 'again') { if (p.host && this.g) this.start(this.game); return; }
    if (m.t === 'lobby') { if (p.host) this.toLobby(); return; }
    if (m.t === 'skip') { if (p.host && this.phase !== 'lobby' && this.phase !== 'results' && !this.paused) this.timeUp(); return; }
    if (m.t === 'act') return this.act(p, m);
  }
  av(a) { const o = {}; let i = 0; for (const k of Object.keys(a)) { if (i++ > 16) break; const v = a[k]; if (/^[a-z]{1,8}$/.test(k) && Number.isInteger(v) && v >= 0 && v < 64) o[k] = v; } return o; }
  uniq(name, id) { let n = name, i = 2; while (this.P.some(x => x.id !== id && x.name.toLowerCase() === n.toLowerCase())) n = name.slice(0, 10) + ' ' + i++; return n; }
  hi(cid, m) {
    if (m.v !== PROTO) return this.sendRaw(cid, { t: 'no', why: 'version' });
    const tok = clean(m.token, 40); if (!tok) return;
    let p = this.P.find(x => x.tok === tok);
    if (!p) {
      if (this.P.length >= MAXP) { const b = this.phase === 'lobby' && this.P.find(x => x.bot); if (b) this.rmBot(b.id); else return this.sendRaw(cid, { t: 'no', why: 'full' }); }
      p = { id: 'p' + (++this.seq), tok, name: '', av: {}, lad: 0, on: true, host: cid === 0, seen: 0, wins: 0 };
      this.P.push(p);
    } else for (const c in this.conn) if (this.conn[c] === p.id && +c !== cid) delete this.conn[c];
    p.name = this.uniq(clean(m.name, 12) || 'Mehmaan', p.id); if (m.av && typeof m.av === 'object') p.av = this.av(m.av);
    p.on = true; p.off = 0; this.conn[cid] = p.id; this.push(); this.check();
  }
  gone(cid) {
    const id = this.conn[cid]; delete this.conn[cid]; if (!id) return;
    if (Object.values(this.conn).includes(id)) return;
    const p = this.p(id); if (!p) return; p.on = false; p.off = this.now(); this.push(); this.check();
  }
  leave(cid) { const id = this.conn[cid]; this.gone(cid); const p = this.p(id); if (p && this.phase === 'lobby') { this.P = this.P.filter(x => x !== p); this.push(); } }
  addBot() { if (this.P.length >= MAXP) return; const i = this.P.filter(x => x.bot).length; this.P.push({ id: 'b' + (++this.seq), tok: 'bot' + this.seq, name: this.uniq(BOTN[(this.seq) % BOTN.length], ''), av: this.av(this.botAv(i)), lad: 0, on: true, bot: true, wins: 0 }); this.push(); }
  rmBot(id) { this.P = this.P.filter(x => !(x.bot && x.id === id)); this.push(); }
  setting(m) {
    if (GAMES.includes(m.game)) this.set.game = m.game;
    if (m.k === 'rounds' && ROUNDS[this.set.game].includes(m.v)) this.set[this.set.game].rounds = m.v;
    if (m.k === 'twin') this.set.beh.twin = m.v ? 1 : 0;
    if (m.k === 'spicy') this.set.kaun.spicy = m.v ? 1 : 0;
    if (m.k === 'cat' && this.set[this.set.game].cat && (m.v === 'all' || topics(this.set.game).includes(m.v))) this.set[this.set.game].cat = m.v;
    if (m.k === 'cheeky') { this.set.cheeky = m.v ? 1 : 0; if (!m.v && (C.WORDS[this.set.theme] || {}).cheeky) this.set.theme = 'mela'; }
    if (m.k === 'theme' && THEMES.includes(m.v) && (m.v === 'mela' || !C.WORDS[m.v].cheeky || this.set.cheeky)) this.set.theme = m.v;
    this.push();
  }
  fx(p, m) {
    const t = this.now(); p.fxT = (p.fxT || []).filter(x => t - x < 3000); if (p.fxT.length >= 8) return; p.fxT.push(t);
    const k = String(m.k); if (!/^[a-z0-9]{1,10}$/.test(k)) return;
    this.all({ t: 'fx', from: p.id, to: this.p(m.to) ? m.to : null, k });
  }

  /* ---- sending ---- */
  all(o) { for (const c in this.conn) this.sendRaw(+c, o); }
  push() { this.n++; for (const c in this.conn) this.sendRaw(+c, this.view(this.conn[c])); }
  view(pid) {
    const v = { t: 'v', n: this.n, you: pid, host: this.hostId(), ph: this.phase, key: this.key || 'lobby', left: this.end ? Math.max(0, this.end - (this.paused || this.now())) : 0, paused: this.paused ? 1 : 0, dur: this.dur, set: this.set, game: this.game,
      ps: this.P.map(p => ({ id: p.id, name: p.name, av: p.av, lad: p.lad, on: p.on, bot: !!p.bot, wins: p.wins })) };
    if (this.g) { v.play = this.g.ids.includes(pid); v.ids = this.g.ids; v.g = this['v_' + this.game](pid, v.play); }
    return v;
  }

  /* ---- phase machinery ---- */
  go(phase, ms, tag) { this.phase = phase; this.dur = ms || 0; this.end = ms ? this.now() + ms : 0; this.key = phase + ':' + (++this.seq) + ':' + (tag || ''); this.jobs = []; this.done = {}; this.entered = this.now(); if (this.g) this.bots(); this.push(); }
  /** Freezes the clock and the practice players. paused holds the moment it stopped. */
  pause(on) {
    if (on === !!this.paused || (on && (!this.g || this.phase === 'results'))) return; const t = this.now();
    if (on) this.paused = t || 1; else { const d = t - this.paused; this.paused = 0; if (this.end) this.end += d; this.entered += d; this.jobs.forEach(j => j.at += d); this.check(); }
    this.push();
  }
  tick() {
    const t = this.now(); if (this.paused) return;
    if (this.jobs.length) { const due = this.jobs.filter(j => j.at <= t); if (due.length) { this.jobs = this.jobs.filter(j => j.at > t); due.forEach(j => j.fn()); } }
    if (this.end && t >= this.end) this.timeUp();
    if (this.phase === 'lobby') { const b = this.P.length; this.P = this.P.filter(p => p.on || p.host || t - p.off < 20000); if (this.P.length !== b) this.push(); }
  }
  live() { return this.g.ids.filter(id => { const p = this.p(id); return p && p.on; }); }
  start(game) {
    if (!GAMES.includes(game)) game = this.set.game; this.set.game = game;
    const ids = this.P.filter(p => p.on && !(TALK.includes(game) && p.bot)).map(p => p.id);
    if (ids.length < MINP) return this.sendHost({ t: 'say', k: TALK.includes(game) && this.P.some(p => p.bot) ? 'need3real' : 'need3' });
    this.paused = 0; this.game = game; const S = this.set[game];
    this.g = { ids, r: 0, rounds: S.rounds, pts: {}, st: {} }; ids.forEach(i => { this.g.pts[i] = 0; this.g.st[i] = 0; });
    if (S.cat) this.g.cats = this.set.theme !== 'mela' ? [this.set.theme] : S.cat === 'all' ? topics(game) : [S.cat];
    if (game === 'beh') this.g.twin = S.twin;
    if (game === 'cha') { const o = shuf(ids); this.g.order = o; this.g.rounds = o.length * S.rounds; }
    if (game === 'chor') { this.g.cash = {}; this.g.bag = {}; ids.forEach(i => { this.g.cash[i] = 1000; this.g.bag[i] = []; }); this.g.lots = this.lots(S.rounds); this.g.tipOrder = this.tips(ids, S.rounds); }
    if (game === 'hilo') { this.g.order = shuf(ids); this.g.turn = 0; }
    if (game === 'kaun') { this.g.got = {}; ids.forEach(i => this.g.got[i] = {}); this.g.qs = this.asks(S.rounds, S.spicy); }
    if (game === 'gap') this.g.qs = this.draw('q', C.QS.map(q => q.id), S.rounds);
    this.go('intro', 14000);
  }
  sendHost(o) { for (const c in this.conn) if (this.conn[c] === this.hostId()) this.sendRaw(+c, o); }
  draw(kind, all, n) { // never repeat until the whole bank is used up
    let left = all.filter(x => !this.used[kind].includes(x)), out = shuf(left).slice(0, n);
    if (out.length < n) { this.used[kind] = this.used[kind].filter(x => !all.includes(x)); out = out.concat(shuf(all.filter(x => !out.includes(x))).slice(0, n - out.length)); }
    this.used[kind].push(...out); this.saveUsed(this.used); return out;
  }
  toLobby() { this.paused = 0; this.g = null; this.game = null; this.phase = 'lobby'; this.key = 'lobby'; this.end = 0; this.dur = 0; this.jobs = []; this.P = this.P.filter(p => p.on || p.host); this.push(); }
  finish() {
    const g = this.g, rank = g.ids.slice().sort((a, b) => g.pts[b] - g.pts[a]), aw = [5, 3, 2]; g.award = {}; g.place = {};
    rank.forEach((id, i) => { const pl = rank.findIndex(x => g.pts[x] === g.pts[id]); g.place[id] = pl; g.award[id] = pl < 3 ? aw[pl] : 1; const p = this.p(id); if (p) { p.lad += g.award[id]; if (pl === 0) p.wins++; } });
    g.rank = rank; const m = Math.max(...g.ids.map(i => g.st[i])); g.title = m > 0 ? g.ids.filter(i => g.st[i] === m).slice(0, 2) : []; g.titleN = m;
    this.go('results', 0);
  }
  job(ms, fn) { this.jobs.push({ at: this.now() + ms, fn }); }
  bots() { for (const id of this.g.ids) { const p = this.p(id); if (p && p.bot) this.botPlan(id); } }
  allDone() { const l = this.live(); return l.length > 0 && l.every(i => this.done[i]); }
  mark(id) { this.done[id] = 1; if (this.allDone()) { if (this.end - this.now() > 700) { this.end = this.now() + 700; } } this.push(); }
  check() { if (this.g && !this.paused && this.phase !== 'results' && this.waitAll && this.allDone() && this.end - this.now() > 700) this.end = this.now() + 700; }
  get waitAll() { return ['intro', 'deal', 'talk', 'vote', 'write', 'pick', 'bid', 'spell', 'point'].includes(this.phase); }
  act(p, m) {
    if (!this.g || this.paused || !this.g.ids.includes(p.id)) return;
    if (m.key !== this.key) return; // late tap from the previous screen
    if (this.phase === 'intro' && m.a === 'ok') return this.mark(p.id);
    this['a_' + this.game](p.id, m);
  }
  timeUp() {
    this.end = 0;
    if (this.phase === 'intro') return this['r_' + this.game]();
    this['t_' + this.game]();
  }
  botPlan(id) {
    if (this.phase === 'intro') return this.job(800 + rnd(1500), () => this.mark(id));
    const f = this['b_' + this.game]; if (f) f.call(this, id);
  }

  /* ================= BEHRUPIYA ================= */
  r_beh() {
    const g = this.g; g.r++;
    const all = []; g.cats.forEach(c => C.WORDS[c].pairs.forEach((_, i) => all.push(c + ':' + i)));
    const [c, i] = this.draw('w', all, 1)[0].split(':'), pr = shuf(C.WORDS[c].pairs[+i]);
    g.c = c; g.word = pr[0]; g.alt = pr[1];
    let pool = this.live(); if (pool.length < 2) pool = g.ids;
    const few = pool.length, fair = few > 4 ? pool.filter(x => x !== this.lastImp) : pool; g.imp = pick(fair.length ? fair : pool); this.lastImp = g.imp;
    let o = shuf(g.ids); if (few > 3 && o[0] === g.imp) o = o.slice(1).concat(o[0]); // spared a cold start, but with 3 or 4 players these courtesies would give them away
    g.order = o; g.laps = g.ids.length <= 4 ? 2 : 1; g.lap = 1; g.turn = 0; g.votes = {}; g.top = null; g.caught = false; g.guess = null; g.gain = {};
    const same = C.WORDS[c].pairs.flat().filter(w => w !== g.word && w !== g.alt);
    g.opts = shuf([g.word, g.alt].concat(shuf([...new Set(same)]).slice(0, 4)));
    this.go('deal', 40000);
  }
  t_beh() {
    const g = this.g, ph = this.phase;
    if (ph === 'deal') return this.turn();
    if (ph === 'clue') { this.nextTurn(); return; }
    if (ph === 'talk') return this.go('vote', 45000);
    if (ph === 'vote') return this.count();
    if (ph === 'unmask') return g.caught ? this.go('guess', 25000) : this.endBeh();
    if (ph === 'guess') return this.endBeh();
    if (ph === 'end') return g.r >= g.rounds ? this.finish() : this.r_beh();
  }
  turn() {
    const g = this.g; let n = 0; while (n++ < g.order.length * 2 && !(this.p(g.order[g.turn]) || {}).on) { if (!this.step()) return this.go('talk', 90000); }
    this.go('clue', 30000, g.lap + '.' + g.turn);
  }
  step() { const g = this.g; g.turn++; if (g.turn >= g.order.length) { g.turn = 0; g.lap++; } return g.lap <= g.laps; }
  nextTurn() { if (this.step()) this.turn(); else this.go('talk', 90000); }
  a_beh(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'deal' && m.a === 'ok') return this.mark(id);
    if (ph === 'clue' && m.a === 'done' && g.order[g.turn] === id && this.now() - this.entered > 600) return this.timeUp();
    if (ph === 'talk' && m.a === 'ok') return this.mark(id);
    if (ph === 'vote' && m.a === 'vote' && g.ids.includes(m.id) && m.id !== id) { g.votes[id] = m.id; return this.mark(id); }
    if (ph === 'guess' && m.a === 'guess' && id === g.imp && g.guess == null && g.opts.includes(m.w)) { g.guess = m.w; return this.timeUp(); }
    if (ph === 'end' && m.a === 'ok' && id === this.hostId()) return this.timeUp();
  }
  count() {
    const g = this.g, n = {}; Object.values(g.votes).forEach(v => n[v] = (n[v] || 0) + 1); const mx = Math.max(0, ...Object.values(n)), top = Object.keys(n).filter(k => n[k] === mx);
    for (const k in n) g.st[k] = (g.st[k] || 0) + n[k];
    g.top = top.length === 1 ? top[0] : null; g.caught = g.top === g.imp; this.go('unmask', 9500);
  }
  endBeh() {
    const g = this.g; g.right = g.caught && g.guess === g.word; const add = (i, x) => { g.gain[i] = (g.gain[i] || 0) + x; g.pts[i] += x; };
    g.ids.forEach(i => { if (i === g.imp) { if (!g.caught) add(i, 300); else if (g.right) add(i, 200); } else { if (g.votes[i] === g.imp) add(i, g.caught && !g.right ? 200 : 100); else if (g.caught && !g.right) add(i, 100); } });
    this.go('end', 14000);
  }
  v_beh(pid, play) {
    const g = this.g, ph = this.phase, me = pid === g.imp, o = { r: g.r, rounds: g.rounds, pts: g.pts, twin: g.twin, done: Object.keys(this.done), order: g.order, turn: g.turn, lap: g.lap, laps: g.laps, cat: g.c };
    if (ph === 'intro') return o;
    if (play) o.card = me ? (g.twin ? { w: g.alt } : { imp: 1 }) : { w: g.word };
    if (ph === 'vote') { o.mine = g.votes[pid] || null; }
    if (ph === 'unmask' || ph === 'guess' || ph === 'end') { o.votes = g.votes; o.top = g.top; o.caught = g.caught; o.imp = (g.top || ph === 'end' || !g.caught) ? g.imp : null; }
    if (ph === 'guess' && me) o.opts = g.opts;
    if (ph === 'end') Object.assign(o, { word: g.word, alt: g.alt, guess: g.guess, right: g.right, gain: g.gain });
    if (ph === 'results') Object.assign(o, this.v_res());
    return o;
  }
  v_res() { const g = this.g; return { rank: g.rank, award: g.award, place: g.place, title: g.title, titleN: g.titleN }; }

  /* ================= GAPPEBAAZ ================= */
  r_gap() { const g = this.g; g.r++; g.q = C.QS.find(q => q.id === g.qs[g.r - 1]); g.ans = {}; g.picks = {}; g.idea = {}; g.gain = {}; g.dec = shuf(g.q.d); this.go('write', 75000); }
  isTruth(s) { const n = norm(s), t = [g => g.a].map(f => f(this.g.q)).concat(this.g.q.alt).map(norm); return t.includes(n) || t.includes(n.replace(/s$/, '')) || t.includes(n + 's'); }
  a_gap(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'write') {
      if (m.a === 'idea' && !this.done[id]) { const free = g.dec.filter(d => !Object.values(g.idea).includes(d)); if (!g.idea[id] && free.length) { g.idea[id] = free[0]; this.push(); } return; }
      if (m.a === 'ans') { const s = clean(m.s, 40); if (!norm(s)) return; if (this.isTruth(s)) return this.to(id, { t: 'say', k: 'istruth' }); g.ans[id] = s; return this.mark(id); }
    }
    if (ph === 'pick' && m.a === 'pick') { const o = g.opts[m.i]; if (!o || o.by.includes(id)) return; g.picks[id] = m.i; return this.mark(id); }
    if (ph === 'reveal' && m.a === 'ok' && id === this.hostId() && this.now() - this.entered > this.showMs) return this.timeUp();
  }
  to(id, o) { for (const c in this.conn) if (this.conn[c] === id) this.sendRaw(+c, o); }
  t_gap() {
    const g = this.g, ph = this.phase;
    if (ph === 'write') {
      const o = []; for (const id of g.ids) { const s = g.ans[id]; if (!s) continue; const e = o.find(x => norm(x.x) === norm(s)); if (e) e.by.push(id); else o.push({ x: s, by: [id] }); }
      const used = o.map(x => norm(x.x)), want = Math.max(4, g.ids.length + 1); for (const d of g.dec) { if (o.length + 1 >= Math.max(want, 4)) break; if (!used.includes(norm(d))) o.push({ x: d, by: [], dec: 1 }); }
      o.push({ x: g.q.a, by: [], truth: 1 }); g.opts = shuf(o); return this.go('pick', 45000);
    }
    if (ph === 'pick') {
      const add = (i, x) => { g.gain[i] = (g.gain[i] || 0) + x; g.pts[i] += x; };
      g.opts.forEach((o, i) => { o.who = g.ids.filter(p => g.picks[p] === i); if (o.truth) o.who.forEach(p => add(p, 200)); else o.by.forEach(a => { o.who.forEach(() => add(a, 100)); g.st[a] += o.who.length; }); });
      g.seq = g.opts.map((o, i) => i).filter(i => !g.opts[i].truth && g.opts[i].who.length).sort((a, b) => g.opts[a].who.length - g.opts[b].who.length); g.seq.push(g.opts.findIndex(o => o.truth));
      this.showMs = 1200 + g.seq.length * 3400; return this.go('reveal', this.showMs + 9000);
    }
    if (ph === 'reveal') return g.r >= g.rounds ? this.finish() : this.r_gap();
  }
  b_gap(id) {
    const g = this.g;
    if (this.phase === 'write') this.job(4000 + rnd(9000), () => { const taken = Object.values(g.ans).concat(Object.values(g.idea)); const d = g.dec.slice().reverse().find(x => !taken.includes(x)) || g.dec[0]; g.ans[id] = d; this.mark(id); });
    if (this.phase === 'pick') this.job(3000 + rnd(7000), () => { const o = g.opts.map((x, i) => i).filter(i => !g.opts[i].by.includes(id)); g.picks[id] = pick(o); this.mark(id); });
  }
  v_gap(pid, play) {
    const g = this.g, ph = this.phase, o = { r: g.r, rounds: g.rounds, pts: g.pts, done: Object.keys(this.done) };
    if (ph === 'intro') return o; o.q = g.q.q;
    if (ph === 'write') { o.mine = g.ans[pid] || null; o.idea = g.idea[pid] || null; }
    if (ph === 'pick') { o.opts = g.opts.map(x => ({ x: x.x, me: x.by.includes(pid) ? 1 : 0 })); o.mine = g.picks[pid] != null ? g.picks[pid] : null; }
    if (ph === 'reveal') { o.opts = g.opts; o.seq = g.seq; o.gain = g.gain; o.mine = g.picks[pid] != null ? g.picks[pid] : null; o.showMs = this.showMs; }
    if (ph === 'results') Object.assign(o, this.v_res());
    return o;
  }

  /* ================= CHOR BAZAAR ================= */
  lots(n) {
    const ids = this.draw('i', C.ITEMS.map(i => i.id), n), real = Math.ceil(n * 0.55), flags = shuf(ids.map((_, i) => i < real));
    return ids.map((id, i) => { const it = C.ITEMS.find(x => x.id === id), real = flags[i], r = real ? it.a : it.n; return { id, real, val: Math.round((r[0] + rnd(r[1] - r[0] + 1)) / 10) * 10 }; });
  }
  tips(ids, n) { let o = []; while (o.length < n) { let s = shuf(ids); if (o.length && s[0] === o[o.length - 1]) s = s.slice(1).concat(s[0]); o = o.concat(s); } return o.slice(0, n); }
  r_chor() { const g = this.g; g.r++; g.lot = g.lots[g.r - 1]; g.bids = {}; g.tip = g.tipOrder[g.r - 1]; this.go('bid', 50000); }
  a_chor(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'bid' && m.a === 'bid') { const b = Math.round(+m.b / 10) * 10; if (!(b >= 0) || b > g.cash[id]) return; g.bids[id] = b; return this.mark(id); }
    if (ph === 'sold' && m.a === 'ok' && id === this.hostId() && this.now() - this.entered > this.showMs) return this.timeUp();
  }
  t_chor() {
    const g = this.g, ph = this.phase;
    if (ph === 'bid') {
      g.ids.forEach(i => { if (g.bids[i] == null) g.bids[i] = 0; }); const mx = Math.max(...g.ids.map(i => g.bids[i])), top = g.ids.filter(i => g.bids[i] === mx);
      g.win = mx > 0 && top.length === 1 ? top[0] : null; g.why = mx <= 0 ? 'none' : top.length > 1 ? 'raid' : null; g.jodi = null;
      if (g.win) { g.cash[g.win] -= mx; const tag = C.ITEMS.find(x => x.id === g.lot.id).tag, same = g.bag[g.win].filter(b => b.tag === tag).length; g.bag[g.win].push({ id: g.lot.id, tag, real: g.lot.real, val: g.lot.val, paid: mx }); if ((same + 1) % 2 === 0) { g.jodi = tag; g.jb = g.jb || {}; g.jb[g.win] = (g.jb[g.win] || 0) + 200; } if (!g.lot.real) g.st[g.win]++; }
      this.total(); this.showMs = 2600 + g.ids.length * 500; return this.go('sold', this.showMs + 9500);
    }
    if (ph === 'sold') { if (g.r >= g.rounds) { this.total(); return this.finish(); } return this.r_chor(); }
  }
  total() { const g = this.g; g.ids.forEach(i => { g.pts[i] = g.cash[i] + g.bag[i].reduce((s, b) => s + b.val, 0) + ((g.jb || {})[i] || 0); }); }
  b_chor(id) {
    if (this.phase !== 'bid') return; const g = this.g;
    this.job(4000 + rnd(9000), () => { const c = g.cash[id], left = g.rounds - g.r + 1; let b; if (g.tip === id) b = g.lot.real ? Math.min(c, g.lot.val * 0.6 + rnd(120)) : rnd(4) * 10; else b = Math.min(c, c / left * (0.3 + rnd(130) / 100)); g.bids[id] = Math.max(0, Math.floor(b / 10) * 10); this.mark(id); });
  }
  v_chor(pid, play) {
    const g = this.g, ph = this.phase, o = { r: g.r, rounds: g.rounds, cash: g.cash, bag: g.bag, done: Object.keys(this.done), pts: ph === 'results' ? g.pts : undefined };
    if (ph === 'intro') return o; o.lot = { id: g.lot.id };
    if (ph === 'bid') { o.mine = g.bids[pid] != null ? g.bids[pid] : null; o.tip = g.tip === pid ? { real: g.lot.real, about: Math.round(g.lot.val / 50) * 50 } : null; }
    if (ph === 'sold') Object.assign(o, { bids: g.bids, win: g.win, why: g.why, lot: g.lot, jodi: g.jodi, showMs: this.showMs });
    if (ph === 'results') Object.assign(o, this.v_res());
    return o;
  }

  /* ================= ISHAARE (dumb charades) ================= */
  words(kind, ok) { const o = []; this.g.cats.forEach(c => C.WORDS[c].pairs.flat().concat(C.WORDS[c].words || []).forEach(w => { if (!o.some(x => x.w === w) && ok(w)) o.push({ w, c }); })); const w = this.draw(kind, o.map(x => x.w), 1)[0]; return o.find(x => x.w === w); }
  r_cha() {
    const g = this.g; while (g.r < g.rounds) { g.r++; g.actor = g.order[(g.r - 1) % g.order.length]; if ((this.p(g.actor) || {}).on) { g.gain = {}; g.got = null; g.swaps = 1; this.deal_cha(); return this.go('ready', 20000); } }
    this.finish();
  }
  deal_cha() { const x = this.words('c', () => true); this.g.word = x.w; this.g.c = x.c; }
  a_cha(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'ready' && id === g.actor) { if (m.a === 'go') return this.timeUp(); if (m.a === 'swap' && g.swaps) { g.swaps--; this.deal_cha(); return this.push(); } }
    if (ph === 'mime' && id === g.actor && this.now() - this.entered > 600) {
      if (m.a === 'got' && g.ids.includes(m.id) && m.id !== id) { g.got = m.id; g.gain = { [m.id]: 200, [id]: 150 }; for (const i in g.gain) g.pts[i] += g.gain[i]; g.st[id]++; return this.timeUp(); }
      if (m.a === 'give') return this.timeUp();
    }
    if (ph === 'mimed' && m.a === 'ok' && id === this.hostId()) return this.timeUp();
  }
  t_cha() { const g = this.g, ph = this.phase; if (ph === 'ready') return this.go((this.p(g.actor) || {}).on ? 'mime' : 'mimed', (this.p(g.actor) || {}).on ? 90000 : 12000); if (ph === 'mime') return this.go('mimed', 12000); return this.r_cha(); }
  v_cha(pid) {
    const g = this.g, ph = this.phase, o = { r: g.r, rounds: g.rounds, pts: g.pts, done: Object.keys(this.done), actor: g.actor, cat: g.c };
    if (ph === 'intro') return o;
    if ((ph === 'ready' || ph === 'mime') && pid === g.actor) { o.word = g.word; o.swaps = g.swaps; }
    if (ph === 'mimed') Object.assign(o, { word: g.word, got: g.got, gain: g.gain });
    if (ph === 'results') Object.assign(o, this.v_res());
    return o;
  }

  /* ================= HAWA TIGHT (hangman) ================= */
  r_han() {
    const g = this.g; g.r++; const x = this.words('h', w => { const p = plain(w); return /^[A-Z0-9 '.!&-]{3,24}$/.test(p) && new Set(p.replace(/[^A-Z]/g, '')).size >= 4 && p.split(' ').every(q => q.length <= 12); });
    g.word = x.w; g.c = x.c; g.up = plain(x.w); g.tried = {}; g.fin = []; g.gain = {}; g.out = {}; g.ids.forEach(i => g.tried[i] = ''); this.go('spell', 100000);
  }
  miss(id) { return [...this.g.tried[id]].filter(l => !this.g.up.includes(l)).length; }
  mask(id) { return [...this.g.up].map(l => !/[A-Z]/.test(l) || this.g.tried[id].includes(l) ? l : '_').join(''); }
  a_han(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'spell' && m.a === 'let' && !this.done[id]) {
      const l = String(m.l); if (!/^[A-Z]$/.test(l) || g.tried[id].includes(l)) return; g.tried[id] += l;
      const left = LIVES - this.miss(id);
      if (left <= 0) { g.out[id] = 1; return this.mark(id); }
      if (!this.mask(id).includes('_')) { g.fin.push(id); g.gain[id] = 100 + left * 20 + ([100, 60, 30][g.fin.length - 1] || 0); g.pts[id] += g.gain[id]; g.st[id] += left; return this.mark(id); }
      return this.push();
    }
    if (ph === 'spelt' && m.a === 'ok' && id === this.hostId()) return this.timeUp();
  }
  t_han() { const g = this.g; if (this.phase === 'spell') return this.go('spelt', 15000); return g.r >= g.rounds ? this.finish() : this.r_han(); }
  b_han(id) {
    if (this.phase !== 'spell') return; const g = this.g, turn = () => { if (this.done[id]) return; const left = [...'ETAOINSRHLDUMCPKBGYWVFJZQX'].filter(l => !g.tried[id].includes(l)), good = left.filter(l => g.up.includes(l)); this.a_han(id, { a: 'let', l: rnd(100) < 62 && good.length ? pick(good) : pick(left) }); if (!this.done[id]) this.job(1800 + rnd(3500), turn); }; this.job(2500 + rnd(3000), turn);
  }
  v_han(pid, play) {
    const g = this.g, ph = this.phase, o = { r: g.r, rounds: g.rounds, pts: g.pts, done: Object.keys(this.done), cat: g.c };
    if (ph === 'intro') return o;
    if (ph === 'spell' || ph === 'spelt') { o.lives = {}; g.ids.forEach(i => o.lives[i] = Math.max(0, LIVES - this.miss(i))); o.fin = g.fin; }
    if (ph === 'spell') { o.mask = play ? this.mask(pid) : g.up.replace(/[A-Z]/g, '_'); o.tried = play ? g.tried[pid] : ''; }
    if (ph === 'spelt') Object.assign(o, { word: g.word, gain: g.gain });
    if (ph === 'results') Object.assign(o, this.v_res());
    return o;
  }

  /* ================= HIGH LOW (0 to 100, whoever finds the number wins the round) ================= */
  r_hilo() { const g = this.g; g.r++; g.num = rnd(101); g.lo = 0; g.hi = 100; g.calls = []; g.say = null; g.who = null; g.gain = {}; this.call_hilo(); }
  call_hilo() { // skips anyone who has dropped off
    const g = this.g; let n = 0; while (n++ < g.order.length && !(this.p(g.order[g.turn]) || {}).on) g.turn = (g.turn + 1) % g.order.length;
    this.go('call', HILO.turn * 1000);
  }
  say_hilo(n, auto) { const g = this.g; g.say = { id: g.order[g.turn], n, auto: auto ? 1 : 0 }; this.go('held', HILO.hold * 1000); }
  a_hilo(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'call' && m.a === 'call' && id === g.order[g.turn] && Number.isInteger(m.n) && m.n >= g.lo && m.n <= g.hi) return this.say_hilo(m.n);
    if (ph === 'hit' && m.a === 'ok' && id === this.hostId()) return this.timeUp();
  }
  t_hilo() {
    const g = this.g, ph = this.phase, next = () => { g.turn = (g.turn + 1) % g.order.length; };
    if (ph === 'call') { if ((this.p(g.order[g.turn]) || {}).on) return this.say_hilo(g.lo + rnd(g.hi - g.lo + 1), 1); next(); return this.call_hilo(); }
    if (ph === 'held') {
      const s = g.say; if (s.n === g.num) { g.who = s.id; g.gain[s.id] = 1; g.pts[s.id]++; return this.go('hit', HILO.hit * 1000); } // the winner opens the next round, which is the least likely seat to win
      if (s.n < g.num) g.lo = s.n + 1; else g.hi = s.n - 1; g.calls.push({ ...s, up: s.n < g.num ? 1 : 0 }); next(); return this.call_hilo();
    }
    return g.r >= g.rounds ? this.finish() : this.r_hilo();
  }
  b_hilo(id) { const g = this.g; if (this.phase === 'call' && g.order[g.turn] === id) this.job(1800 + rnd(3200), () => this.say_hilo(g.lo + rnd(g.hi - g.lo + 1))); }
  v_hilo() {
    const g = this.g, ph = this.phase, o = { r: g.r, rounds: g.rounds, pts: g.pts, done: [], order: g.order };
    if (ph === 'intro') { o.done = Object.keys(this.done); return o; }
    if (ph === 'results') return Object.assign(o, this.v_res());
    Object.assign(o, { lo: g.lo, hi: g.hi, calls: g.calls, turn: g.turn });
    if (ph === 'held') o.say = g.say;
    if (ph === 'hit') Object.assign(o, { say: g.say, num: g.num, who: g.who, gain: g.gain });
    return o;
  }

  /* ================= SABSE ZYADA KAUN (who's most likely to) ================= */
  asks(n, spicy) { // the spicy switch makes half the questions spicy
    const ids = s => KQ.QS.filter(q => !!q.spicy === s).map(q => q.id), k = spicy ? Math.ceil(n / 2) : 0;
    return shuf(this.draw('k', ids(false), n - k).concat(k ? this.draw('k', ids(true), k) : []));
  }
  r_kaun() { const g = this.g; g.r++; g.q = g.qs[g.r - 1]; g.votes = {}; g.gain = {}; g.top = []; this.go('point', KAUN.vote * 1000); }
  a_kaun(id, m) {
    const g = this.g, ph = this.phase;
    if (ph === 'point' && m.a === 'vote' && g.ids.includes(m.id)) { g.votes[id] = m.id; return this.mark(id); } // you can change your mind until time is up
    if (ph === 'shown' && m.a === 'ok' && id === this.hostId() && this.now() - this.entered > this.showMs) return this.timeUp();
  }
  t_kaun() {
    const g = this.g;
    if (this.phase === 'shown') { if (g.r < g.rounds) return this.r_kaun(); g.names = this.titles(); return this.finish(); }
    const n = {}, tag = KQ.QS.find(q => q.id === g.q).t; Object.values(g.votes).forEach(v => { n[v] = (n[v] || 0) + 1; g.got[v][tag] = (g.got[v][tag] || 0) + 1; });
    const mx = Math.max(0, ...Object.values(n)); g.top = mx > 1 ? Object.keys(n).filter(k => n[k] === mx) : []; // one vote each is not agreement
    for (const i in g.votes) if (g.top.includes(g.votes[i])) { g.gain[i] = 1; g.pts[i]++; }
    this.showMs = 900 + Object.keys(g.votes).length * KAUN.step * 1000 + 900; this.go('shown', this.showMs + KAUN.hold * 1000);
  }
  /** One award each. The most votes in a subject takes its award, everyone else gets a consolation one. */
  titles() {
    const g = this.g, o = {}, used = {}, all = [], ex = shuf(KQ.EXTRA.map((_, i) => i)), cl = shuf(KQ.CLEAN.map((_, i) => i));
    shuf(g.ids).forEach(id => { for (const t in g.got[id]) all.push({ id, t, n: g.got[id][t] }); }); all.sort((a, b) => b.n - a.n);
    all.forEach(x => { if (!o[x.id] && !used[x.t]) { used[x.t] = 1; o[x.id] = ['t', x.t, x.n]; } });
    g.ids.forEach(id => { if (o[id]) return; const any = Object.keys(g.got[id]).length, l = any ? ex : cl; o[id] = [any ? 'e' : 'c', l.push(l.shift()) && l[l.length - 1]]; });
    return o;
  }
  v_kaun(pid) {
    const g = this.g, ph = this.phase, o = { r: g.r, rounds: g.rounds, pts: g.pts, done: Object.keys(this.done) };
    if (ph === 'intro') return o;
    if (ph === 'results') return Object.assign(o, this.v_res(), { names: g.names });
    o.q = g.q; if (ph === 'point') o.mine = g.votes[pid] || null;
    if (ph === 'shown') Object.assign(o, { votes: g.votes, top: g.top, gain: g.gain, showMs: this.showMs, step: KAUN.step * 1000 });
    return o;
  }
}
root.MelaEngine = { Room, KAUN, HILO, PROTO, MAXP, MINP, ROUNDS, THEMES, LIVES, topics, rnd, shuf, pick, norm };
if (typeof module !== 'undefined') module.exports = root.MelaEngine;
})(typeof window !== 'undefined' ? window : globalThis);
