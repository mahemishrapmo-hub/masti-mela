/* Sound. One music loop at a time, effects preloaded. */
(function (root) {
'use strict';
let ctx, mg, sg, cur = null, want = null, buf = {}, mOn = true, sOn = true, duck = 1;
const SFX = ['tap', 'pop', 'whoosh', 'dhol', 'roll', 'right', 'wrong', 'coin', 'coins', 'splat', 'cheer', 'ladoo', 'tick', 'tock', 'curtain', 'bell', 'horn', 'firework', 'raid', 'jeet'];
const load = n => fetch('audio/' + n + '.ogg').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)));
function init() { if (ctx) return; const A = root.AudioContext || root.webkitAudioContext; if (!A) return; ctx = new A(); const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -10; cp.ratio.value = 5; cp.connect(ctx.destination); mg = ctx.createGain(); sg = ctx.createGain(); mg.connect(cp); sg.connect(cp); lev(); SFX.forEach(n => load(n).then(b => buf[n] = b).catch(() => { })); if (want) music(want); }
function lev() { if (!ctx) return; mg.gain.setTargetAtTime(mOn ? .5 * duck : 0, ctx.currentTime, .12); sg.gain.setTargetAtTime(sOn ? .9 : 0, ctx.currentTime, .02); }
function wake() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
function music(n) {
  want = n; if (!ctx || (cur && cur.n === n)) return; const old = cur; cur = { n }; if (old && old.s) { old.g.gain.setTargetAtTime(0, ctx.currentTime, .25); old.s.stop(ctx.currentTime + 1.2); } if (!n || !mOn) { if (!mOn) cur = null; return; }
  const me = cur; load(n).then(b => { if (cur !== me) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, .4); s.connect(g); g.connect(mg); s.start(); me.s = s; me.g = g; }).catch(() => { if (cur === me) cur = null; });
}
function sfx(n, v, r) { if (!ctx || !sOn || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = r || 1; g.gain.value = v == null ? 1 : v; s.connect(g); g.connect(sg); s.start(); }
root.MelaAudio = { wake, music, sfx, setMusic(v) { mOn = v; lev(); if (v) { const w = want; cur = null; music(w); } else if (cur && cur.s) { cur.s.stop(ctx.currentTime + .6); cur = null; } }, setSfx(v) { sOn = v; lev(); }, duck(v, ms) { duck = v; lev(); clearTimeout(this._d); if (ms) this._d = setTimeout(() => { duck = 1; lev(); }, ms); }, pause() { ctx && ctx.suspend(); }, resume() { ctx && ctx.resume(); }, get state() { return { ctx: ctx && ctx.state, n: cur && cur.n, on: !!(cur && cur.s), sfx: Object.keys(buf).length }; } };
})(window);
