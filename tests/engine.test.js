const E = require('../web/engine.js'), C = require('../web/content.js'), assert = require('assert');
function mk(n, bots, set) {
  let T = 0; const out = {}, says = {};
  const r = new E.Room({ now: () => T, send: (c, o) => { const s = JSON.parse(JSON.stringify(o)); if (s.t === 'v') out[c] = s; else (says[c] = says[c] || []).push(s); } });
  for (let i = 0; i < n; i++) r.msg(i, { t: 'hi', v: E.PROTO, token: 'tok' + i, name: 'P' + i, av: { skin: 1 } });
  for (let i = 0; i < (bots || 0); i++) r.msg(0, { t: 'bot', add: 1 });
  return { r, out, says, adv: ms => { for (let e = T + ms; T < e;) { T += 200; r.tick(); } }, get T() { return T; } };
}
const act = (x, c, o) => x.r.msg(c, Object.assign({ t: 'act', key: x.out[c].key }, o));
let games = 0;
/* secrecy + completion for random play */
for (let trial = 0; trial < 700; trial++) {
  const n = 3 + (trial / 7 | 0) % 6, game = ['beh', 'gap', 'chor', 'cha', 'han', 'hilo', 'kaun'][trial % 7], x = mk(n);
  x.r.msg(0, { t: 'set', game }); if (game === 'beh') x.r.msg(0, { t: 'set', game, k: 'twin', v: trial % 2 });
  if (trial % 4 === 0) { x.r.msg(0, { t: 'set', k: 'cheeky', v: 1 }); x.r.msg(0, { t: 'set', k: 'theme', v: E.THEMES[trial / 4 % 5] }); }
  x.r.msg(0, { t: 'start' }); let guard = 0; const imps = [];
  while (x.r.phase !== 'results' && guard++ < 4000) {
    const ph = x.r.phase, g = x.r.g;
    if (ph === 'deal' && x.lastDeal !== x.r.key) { x.lastDeal = x.r.key; imps.push(g.imp); }
    for (let c = 0; c < n; c++) {
      const v = x.out[c], me = v.you, s = JSON.stringify(v.g);
      if (['deal', 'clue', 'talk', 'vote'].includes(ph)) {
        assert(!('imp' in v.g), 'impostor id leaked in ' + ph);
        if (me === g.imp && !g.twin) assert(!s.includes(JSON.stringify(g.word)), 'word leaked to behrupiya');
        if (me === g.imp && g.twin) assert(v.g.card.w === g.alt && !v.g.card.imp);
        if (me !== g.imp) assert(v.g.card.w === g.word);
        assert(!v.g.votes);
      }
      if (ph === 'write') assert(!s.includes('"ans"') && !v.g.opts);
      if (ph === 'pick') assert(!s.includes('"truth"') && !s.includes('"by"') && !s.includes('"dec"'));
      if (['ready', 'mime'].includes(ph) && v.ph === ph) { assert.equal(v.g.word, me === g.actor ? g.word : undefined, 'charades word leaked'); if (me !== g.actor) assert(!s.includes(JSON.stringify(g.word).slice(1, -1))); }
      if (ph === 'spell' && v.ph === ph) { assert(!('word' in v.g) && !s.includes(g.word)); assert.equal([...v.g.mask].filter(l => l !== '_' && /[A-Z]/.test(l) && !v.g.tried.includes(l)).length, 0, 'hangman letter leaked'); }
      if (['call', 'held'].includes(ph) && v.ph === ph) { assert(!('num' in v.g) && !('who' in v.g), 'number leaked'); assert(g.num >= v.g.lo && g.num <= v.g.hi, 'number left the range'); }
      if (ph === 'bid') { assert(v.g.lot.val === undefined && v.g.lot.real === undefined && !v.g.bids); assert(!!v.g.tip === (g.tip === me)); }
      if (Math.random() < 0.5) continue;
      if (ph === 'intro' || ph === 'deal' || ph === 'talk') act(x, c, { a: 'ok' });
      if (ph === 'clue') act(x, c, { a: 'done' });
      if (ph === 'vote') act(x, c, { a: 'vote', id: E.pick(g.ids) });
      if (ph === 'guess') act(x, c, { a: 'guess', w: E.pick(g.opts) });
      if (ph === 'write') act(x, c, { a: 'ans', s: E.pick(['jhooth ' + c, 'same thing', g.q.a, g.q.alt[0] || 'x', '  ', '<b>x</b>']) });
      if (ph === 'pick') act(x, c, { a: 'pick', i: E.rnd(8) });
      if (ph === 'ready') act(x, c, { a: E.pick(['go', 'swap', 'swap', 'x']) });
      if (ph === 'mime') act(x, c, { a: E.pick(['got', 'got', 'give']), id: E.pick(g.ids) });
      if (ph === 'spell') for (let k = 0; k < 4; k++) act(x, c, { a: 'let', l: E.pick([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'a', '1', '', 'AB', null]) });
      if (ph === 'mimed' || ph === 'spelt') act(x, c, { a: 'ok' });
      if (ph === 'call') act(x, c, { a: 'call', n: E.pick([g.lo, g.hi, g.lo - 1, g.hi + 1, 50, '50', 1.5, NaN, null, E.rnd(101)]) });
      if (ph === 'hit') act(x, c, { a: 'ok' });
      if (ph === 'bid') act(x, c, { a: 'bid', b: E.pick([0, 100, 100, 5000, -5, NaN, E.rnd(1000)]) });
    }
    x.adv(400);
  }
  assert.equal(x.r.phase, 'results', game + ' never finished'); games++;
  if (n > 4) for (let i = 1; i < imps.length; i++) assert.notEqual(imps[i], imps[i - 1], 'same behrupiya twice running');
  const g = x.r.g;
  if (game === 'chor') { g.ids.forEach(i => { assert(g.cash[i] >= 0); const spent = g.bag[i].reduce((s, b) => s + b.paid, 0); assert.equal(g.cash[i] + spent, 1000); }); }
  assert(g.ids.some(i => g.award[i] === 5));
}
/* truth is refused as a bluff */
{ const x = mk(3); x.r.msg(0, { t: 'set', game: 'gap' }); x.r.msg(0, { t: 'start' }); x.adv(15000); assert.equal(x.r.phase, 'write'); act(x, 1, { a: 'ans', s: x.r.g.q.a.toUpperCase() + '!' }); assert.equal(x.says[1].at(-1).k, 'istruth'); assert(!x.r.g.ans[x.out[1].you]); }
/* behrupiya spread is fair over many rounds */
{ const cnt = {}; const x = mk(3); for (let k = 0; k < 6000; k++) { if (!x.r.g) { x.r.msg(0, { t: 'start', game: 'beh' }); } x.r.r_beh(); cnt[x.r.g.imp] = (cnt[x.r.g.imp] || 0) + 1; } console.log('behrupiya spread over 6000 rounds', cnt); Object.values(cnt).forEach(v => assert(Math.abs(v - 2000) < 150)); }
/* no innocent player can work out the behrupiya from public facts, at any size */
for (const n of [3, 4, 5, 8]) { const x = mk(n); x.r.msg(0, { t: 'start', game: 'beh' }); let last = null; const first = {}, again = [0, 0]; for (let k = 0; k < 4000; k++) { x.r.r_beh(); const g = x.r.g; if (g.order[0] === g.imp) first.y = 1; if (last === g.imp) again[1]++; last = g.imp; }
  assert.equal(!!first.y, n === 3, 'speaks first ' + n); assert.equal(again[1] > 0, n < 5, 'repeats ' + n); if (n < 5) assert(Math.abs(again[1] / 4000 - 1 / n) < .04); }
/* themes, cheeky switch and topics */
{ const x = mk(3), S = x.r.set, set = o => x.r.msg(0, Object.assign({ t: 'set' }, o)); set({ k: 'theme', v: 'shameless' }); assert.equal(S.theme, 'mela'); set({ k: 'cheeky', v: 1 }); set({ k: 'theme', v: 'shameless' }); assert.equal(S.theme, 'shameless'); set({ k: 'cheeky', v: 0 }); assert.equal(S.theme, 'mela'); set({ k: 'theme', v: 'nonsense' }); assert.equal(S.theme, 'mela');
  set({ game: 'beh', k: 'cat', v: 'potter' }); assert.equal(S.beh.cat, 'all'); set({ k: 'cat', v: 'acts' }); assert.equal(S.beh.cat, 'all'); set({ game: 'cha', k: 'cat', v: 'acts' }); assert.equal(S.cha.cat, 'acts'); set({ game: 'gap', k: 'cat', v: 'acts' }); assert.equal(S.gap.cat, undefined); x.r.msg(1, { t: 'set', k: 'theme', v: 'got' }); assert.equal(S.theme, 'mela');
  set({ k: 'theme', v: 'potter' }); for (const game of ['beh', 'cha', 'han']) { x.r.msg(0, { t: 'start', game }); x.adv(15000); assert.equal(x.r.g.c, 'potter'); assert(C.WORDS.potter.pairs.flat().includes(x.r.g.word)); x.r.msg(0, { t: 'lobby' }); } }
/* every word has an explanation in both languages */
for (const k in C.WORDS) for (const w of C.WORDS[k].pairs.flat().concat(k === 'acts' ? [] : C.WORDS[k].words || [])) assert(globalThis.MELA_INFO[w] && globalThis.MELA_INFO[w].every(Boolean), 'no explanation for ' + w);
/* charades scoring, hangman scoring, eight player limit */
{ const x = mk(4); x.r.msg(0, { t: 'start', game: 'cha' }); x.adv(15000); const g = x.r.g, by = id => +Object.keys(x.r.conn).find(c => x.r.conn[c] === id), a = g.actor, o = g.ids.find(i => i !== a), w = g.word; act(x, by(o), { a: 'go' }); assert.equal(x.r.phase, 'ready'); act(x, by(a), { a: 'swap' }); assert.notEqual(g.word, w); const w2 = g.word; act(x, by(a), { a: 'swap' }); assert.equal(g.word, w2); act(x, by(a), { a: 'go' }); x.adv(1000); act(x, by(o), { a: 'got', id: o }); assert.equal(x.r.phase, 'mime'); act(x, by(a), { a: 'got', id: a }); assert.equal(x.r.phase, 'mime'); act(x, by(a), { a: 'got', id: o }); assert.equal(g.pts[o], 200); assert.equal(g.pts[a], 150); assert.equal(g.rounds, 4); }
{ const x = mk(4); x.r.msg(0, { t: 'start', game: 'cha' }); x.adv(15000); const g = x.r.g; x.r.gone(+Object.keys(x.r.conn).find(c => x.r.conn[c] === g.actor)); x.adv(20500); assert.equal(x.r.phase, 'mimed', 'an absent actor does not hold everyone up'); }
{ const x = mk(3); x.r.msg(0, { t: 'start', game: 'han' }); x.adv(15000); const g = x.r.g, L = [...new Set(g.up.replace(/[^A-Z]/g, ''))], bad = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(l => !g.up.includes(l)); L.forEach(l => act(x, 0, { a: 'let', l })); act(x, 1, { a: 'let', l: bad[0] }); L.forEach(l => act(x, 1, { a: 'let', l })); bad.slice(0, 9).forEach(l => act(x, 2, { a: 'let', l })); assert.equal(g.pts[x.out[0].you], 340); assert.equal(g.pts[x.out[1].you], 280); assert.equal(g.pts[x.out[2].you], 0); assert.equal(x.out[2].g.lives[x.out[2].you], 0); x.adv(1200); assert.equal(x.r.phase, 'spelt'); assert.equal(x.out[2].g.word, g.word); }
{ const x = mk(9); assert.equal(x.r.P.length, 8); assert.equal(x.says[8].at(-1).why, 'full'); }
/* high low: turn order, range, scoring, timeout, dropped caller */
{ const x = mk(4); x.r.msg(0, { t: 'start', game: 'hilo' }); x.adv(15000); const g = x.r.g, by = id => +Object.keys(x.r.conn).find(c => x.r.conn[c] === id), cur = () => g.order[g.turn]; g.num = 40;
  const a = cur(), b = g.order[1], c = g.order[2], d = g.order[3]; act(x, by(b), { a: 'call', n: 10 }); assert.equal(x.r.phase, 'call', 'only the caller may call');
  act(x, by(a), { a: 'call', n: 10 }); assert.equal(x.r.phase, 'held'); assert.equal(x.out[by(b)].g.lo, 0, 'no result before the suspense ends'); x.adv(2000); assert.deepEqual([g.lo, g.hi, cur()], [11, 100, b]);
  act(x, by(b), { a: 'call', n: 10 }); assert.equal(x.r.phase, 'call', 'ruled out numbers refused'); act(x, by(b), { a: 'call', n: 60 }); x.adv(2000); assert.deepEqual([g.lo, g.hi, cur()], [11, 59, c]);
  g.num = 59; x.adv(15400); assert.equal(g.say.auto, 1); assert(g.say.n >= 11 && g.say.n <= 59); if (x.r.phase === 'held') x.adv(2000);
  if (x.r.phase === 'call') { assert.equal(cur(), d); act(x, by(d), { a: 'call', n: 59 }); x.adv(2000); } assert.equal(x.r.phase, 'hit'); const l = g.who; g.ids.forEach(i => assert.equal(g.pts[i], i === l ? 1 : 0)); assert.equal(x.out[0].g.num, 59);
  act(x, 0, { a: 'ok' }); assert.equal(x.r.phase, 'call'); assert.equal(g.r, 2); assert.equal(cur(), l, 'the winner opens'); g.num = 100; x.r.gone(by(l)); x.adv(15400); assert.notEqual(cur(), l); assert.equal(g.calls.length, 0); }
/* sabse zyada kaun: secrecy, changing a vote, majority, tie, no agreement, awards, spicy mix */
{ const x = mk(5), KQ = require('../web/kaun.js'); x.r.msg(0, { t: 'start', game: 'kaun' }); assert.equal(x.r.g.rounds, 8); assert(x.r.g.qs.every(q => q[0] === 'f')); x.adv(15000); const g = x.r.g, id = g.ids, by = i => +Object.keys(x.r.conn).find(c => x.r.conn[c] === i), vote = l => { l.forEach((v, i) => v != null && act(x, by(id[i]), { a: 'vote', id: id[v] })); for (let k = 0; x.r.phase === 'point' && k < 110; k++) x.adv(200); assert.equal(x.r.phase, 'shown'); }, next = () => { act(x, 0, { a: 'ok' }); assert.equal(x.r.phase, 'shown', 'no skipping the reveal'); x.adv(x.r.showMs + 400); act(x, 0, { a: 'ok' }); };
  act(x, by(id[0]), { a: 'vote', id: id[3] }); act(x, by(id[0]), { a: 'vote', id: id[1] }); assert(!('votes' in x.out[1].g) && !JSON.stringify(x.out[by(id[2])].g).includes('mine":"')); vote([null, 1, 1, 4, 0]); assert.deepEqual(x.out[1].g.top, [id[1]]); assert.deepEqual(id.map(i => g.pts[i]), [1, 1, 1, 0, 0]); next(); assert.equal(g.r, 2);
  vote([0, 0, 3, 3, 4]); assert.equal(g.top.length, 2); assert.deepEqual(id.map(i => g.pts[i]), [2, 2, 2, 1, 0]); next(); vote([0, 1, 2, 3, 4]); assert.deepEqual(g.top, []); assert.deepEqual(id.map(i => g.pts[i]), [2, 2, 2, 1, 0]); next(); vote([null, null, null, null, null]); assert.deepEqual(g.top, []); next();
  while (x.r.phase !== 'results') x.adv(1000); const nm = x.out[2].g.names; assert.equal(Object.keys(nm).length, 5); assert.equal(new Set(Object.values(nm).map(a => a[0] + a[1])).size, 5, 'awards differ'); assert.equal(g.place[id[4]] > 0, true);
  x.r.msg(0, { t: 'lobby' }); x.r.msg(1, { t: 'set', game: 'kaun', k: 'spicy', v: 1 }); assert.equal(x.r.set.kaun.spicy, 0); x.r.msg(0, { t: 'set', game: 'kaun', k: 'spicy', v: 1 }); x.r.msg(0, { t: 'start' }); assert.equal(x.r.g.qs.filter(q => q[0] === 's').length, 4); assert.equal(KQ.QS.length, 150); }
for (let k = 0; k < 300; k++) { const n = 3 + k % 6, x = mk(n); x.r.msg(0, { t: 'start', game: 'kaun' }); x.r.g.ids.forEach(i => { if (E.rnd(3)) x.r.g.got[i] = { aalsi: 1 + E.rnd(4) }; if (!E.rnd(3)) x.r.g.got[i].late = 2; }); const o = x.r.titles(); assert.equal(new Set(Object.values(o).map(a => a[0] + a[1])).size, n); for (const i in o) assert.equal(o[i][0] === 'c', !Object.keys(x.r.g.got[i]).length); }
/* pause freezes every game, restart starts afresh */
for (const game of ['beh', 'gap', 'chor', 'cha', 'han', 'hilo', 'kaun']) { const x = mk(3); x.r.msg(0, { t: 'pause', v: 1 }); assert(!x.r.paused); x.r.msg(0, { t: 'start', game }); x.adv(16000); const k = x.r.key, l = x.r.end - x.T; x.r.msg(1, { t: 'pause', v: 1 }); assert(!x.r.paused, 'only the host pauses'); x.r.msg(0, { t: 'pause', v: 1 }); assert.equal(x.out[2].paused, 1); x.adv(200000); x.r.msg(0, { t: 'skip' }); assert.equal(x.r.key, k); assert.equal(x.out[1].left, l); x.r.msg(0, { t: 'pause', v: 0 }); assert.equal(x.out[1].left, l); assert.equal(x.r.key, k); x.adv(l + 400); assert.notEqual(x.r.key, k); x.r.msg(0, { t: 'pause', v: 1 }); x.r.msg(1, { t: 'again' }); assert(x.r.paused); x.r.msg(0, { t: 'again' }); assert.equal(x.r.phase, 'intro'); assert(!x.r.paused); assert.equal(x.r.g.r, 0); }
{ const x = mk(1, 2); x.r.msg(0, { t: 'start', game: 'chor' }); x.adv(400); x.r.msg(0, { t: 'pause', v: 1 }); x.adv(60000); x.r.msg(0, { t: 'pause', v: 0 }); let k = 0; while (x.r.phase !== 'results' && k++ < 5000) x.adv(400); assert.equal(x.r.phase, 'results', 'practice players wake up after a pause'); }
/* disconnect mid game, reconnect keeps seat, secrets and score */
{ const x = mk(4); x.r.msg(0, { t: 'start', game: 'beh' }); x.adv(15000); const v = x.out[2]; x.r.gone(2); assert(!x.r.p(v.you).on); x.r.msg(9, { t: 'hi', v: E.PROTO, token: 'tok2', name: 'P2' }); assert.equal(x.out[9].you, v.you); assert.deepEqual(x.out[9].g.card, v.g.card); }
/* the speaker vanishing does not freeze the game */
{ const x = mk(4); x.r.msg(0, { t: 'start', game: 'beh' }); x.adv(56000); assert.equal(x.r.phase, 'clue'); const id = x.r.g.order[0]; x.r.gone(+Object.keys(x.r.conn).find(c => x.r.conn[c] === id)); x.adv(31000); assert.notEqual(x.r.g.order[x.r.g.turn], id); }
/* late joiner watches, sees no secrets */
{ const x = mk(3); x.r.msg(0, { t: 'start', game: 'beh' }); x.adv(15000); x.r.msg(7, { t: 'hi', v: E.PROTO, token: 'late', name: 'P0' }); const v = x.out[7]; assert.equal(v.play, false); assert(!v.g.card); assert.equal(v.ps.at(-1).name, 'P0 2'); }
/* guards */
{ const x = mk(2); x.r.msg(0, { t: 'start', game: 'gap' }); assert.equal(x.says[0].at(-1).k, 'need3'); x.r.msg(0, { t: 'bot', add: 1 }); x.r.msg(0, { t: 'start', game: 'beh' }); assert.equal(x.says[0].at(-1).k, 'need3real'); x.r.msg(1, { t: 'start', game: 'gap' }); assert.equal(x.r.phase, 'lobby'); x.r.msg(5, { t: 'hi', v: 99, token: 'z' }); assert.equal(x.says[5].at(-1).why, 'version'); x.r.msg(1, null); x.r.msg(1, { t: 'act' }); x.r.msg(1, { t: 'fx', k: '<img>' }); }
/* one human with two practice players can finish both games */
for (const game of ['gap', 'chor', 'han', 'hilo']) { const x = mk(1, 2); x.r.msg(0, { t: 'start', game }); let k = 0; while (x.r.phase !== 'results' && k++ < 5000) x.adv(400); assert.equal(x.r.phase, 'results'); }
/* questions do not repeat until the bank runs out */
{ const x = mk(3), seen = []; for (let i = 0; i < 13; i++) seen.push(...x.r.draw('q', C.QS.map(q => q.id), 5)); assert.equal(new Set(seen).size, 65); }
console.log('engine ok,', games, 'full random games played');
