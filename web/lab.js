/* Test tool. Five quick taps on the version number open it. It only shows picture settings and speeds, never game secrets. */
(function () {
'use strict';
const G = window.Mela3D, $ = (q, r) => (r || document).querySelector(q);
const SL = [['camX', -3, 3, .05, 'Camera left right'], ['camY', .8, 6, .05, 'Camera height'], ['camZ', 5, 16, .1, 'Camera distance'], ['lookY', 0, 4, .05, 'Look height'], ['fov', 35, 75, 1, 'Zoom angle'], ['hemi', 0, 4, .05, 'Sky light'], ['moon', 0, 4, .05, 'Moon light'], ['fog', 0, 2, .05, 'Fog'], ['glow', 0, 3, .05, 'Bulb glow'], ['speed', 0, 3, .05, 'Animation speed'], ['drift', 0, 4, .1, 'Camera drift']];
const PH = { beh: ['intro', 'deal', 'clue', 'talk', 'vote', 'unmask', 'end'], gap: ['intro', 'write', 'pick', 'reveal'], chor: ['intro', 'bid', 'sold'], cha: ['intro', 'ready', 'mime', 'mimed'], han: ['intro', 'spell', 'spelt'], hilo: ['intro', 'call', 'held', 'hit'], kaun: ['intro', 'point', 'shown'] };
const B = window.MelaEngine.HILO, BL = [['turn', 5, 40, 1, 'High Low seconds per turn'], ['hold', .5, 5, .1, 'High Low suspense seconds'], ['hit', 4, 25, 1, 'High Low seconds after a win']], K = window.MelaEngine.KAUN, KL = [['vote', 5, 60, 1, 'Sabse Zyada Kaun seconds to vote'], ['step', .1, 2, .1, 'Sabse Zyada Kaun seconds between votes'], ['hold', 3, 40, 1, 'Sabse Zyada Kaun seconds to argue']];
let box = null, iv = 0, rep = '';
const model = () => (navigator.userAgent.match(/Android [^;]+; ([^;)]+?)(?: Build|\)|;)/) || [, 'browser'])[1], web = () => (navigator.userAgent.match(/Chrome\/(\d+)/) || [, '?'])[1];
const about = () => { const s = G.stats(); return `Masti Mela ${MelaLab.ver}, ${model()}, WebView ${web()}\n${G.gpu()}\nscreen ${s.w}x${s.h} at ${devicePixelRatio}, quality ${s.level}`; };
function copy(t) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(a); a.focus(); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } a.remove(); if (!ok && navigator.clipboard) navigator.clipboard.writeText(t).catch(() => { }); }
function close() { clearInterval(iv); if (box) box.remove(); box = null; }
/** c is supplied by the screens: { inRoom, home, theme(name), jump(game, phase) }. */
function open(c) {
  close(); box = document.createElement('div'); box.id = 'lab'; const room = c.inRoom();
  box.innerHTML = `<div class="lh"><b>TEST TOOL</b><span id="ls1"></span><button data-a="min">_</button><button data-a="x">X</button></div><div class="lb"><div class="lr"><button data-a="bench" class="big">Speed test, 30 seconds</button><button data-a="copy">Copy report</button></div><pre id="lrep">${rep || 'Run the speed test, then copy the report or take a screenshot.'}</pre>
  ${room ? '' : `<div class="lr">${G.names.map(n => `<button data-p="${n}">${n}</button>`).join('')}</div>`}<div class="lr"><button data-q="low">Low</button><button data-q="high">High</button><button data-q="auto">Auto</button><label>Sharpness <input type="range" id="lrat" min=".5" max="3" step=".25" value="${G.stats().ratio}"></label></div>
  ${SL.map(s => `<label><span>${s[4]} <i id="v_${s[0]}">${G.CFG[s[0]]}</i></span><input type="range" data-s="${s[0]}" min="${s[1]}" max="${s[2]}" step="${s[3]}" value="${G.CFG[s[0]]}"></label>`).join('')}${BL.map(s => `<label><span>${s[4]} <i id="b_${s[0]}">${B[s[0]]}</i></span><input type="range" data-b="${s[0]}" min="${s[1]}" max="${s[2]}" step="${s[3]}" value="${B[s[0]]}"></label>`).join('')}${KL.map(s => `<label><span>${s[4]} <i id="k_${s[0]}">${K[s[0]]}</i></span><input type="range" data-n="${s[0]}" min="${s[1]}" max="${s[2]}" step="${s[3]}" value="${K[s[0]]}"></label>`).join('')}<div class="lr"><button data-a="set">Copy settings</button></div>
  ${room ? '' : `<p>Jump into a game with fake players</p>${Object.keys(PH).map(g => `<div class="lr">${PH[g].concat('results').map(p => `<button data-g="${g}" data-ph="${p}">${g} ${p}</button>`).join('')}</div>`).join('')}`}</div>`;
  document.body.append(box); const stat = () => { const s = G.stats(); $('#ls1').textContent = G.on ? `${s.fps} fps, ${s.calls} draws, ${(s.tris / 1000).toFixed(0)}k tris, ${s.level}` : '2D screen, no 3D running'; }; stat(); iv = setInterval(stat, 500);
  box.oninput = e => { const k = e.target.dataset.s; if (k) { G.CFG[k] = +e.target.value; $('#v_' + k).textContent = e.target.value; G.refresh(); } const q = e.target.dataset.b; if (q) { B[q] = +e.target.value; $('#b_' + q).textContent = e.target.value; } const n = e.target.dataset.n; if (n) { K[n] = +e.target.value; $('#k_' + n).textContent = e.target.value; } if (e.target.id === 'lrat') G.ratio(+e.target.value); };
  box.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.a === 'x') return close(); if (d.a === 'min') return box.classList.toggle('min'); if (d.p) { c.theme(d.p); return; } if (d.q) return G.quality(d.q);
    if (d.g) { box.classList.add('min'); return c.jump(d.g, d.ph); }
    if (d.a === 'copy') { copy(rep || about()); b.textContent = 'Copied'; } if (d.a === 'set') { copy(JSON.stringify({ ...G.CFG, highLow: B, mostLikely: K })); b.textContent = 'Copied'; }
    if (d.a === 'bench') { if (!G.on || room) { $('#lrep').textContent = 'Open this from the home screen to run the speed test.'; return; } b.disabled = true; box.classList.add('min'); const r = await G.bench((n, l) => { if (box) $('#ls1').textContent = `Testing ${n}, ${l}`; }); rep = about() + '\n' + r.map(x => `${x.place.padEnd(10)}${x.level.padEnd(5)}${String(x.fps).padStart(3)} fps  worst ${x.worst} ms  ${x.calls} draws  ${(x.tris / 1000).toFixed(0)}k`).join('\n'); if (!box) return; b.disabled = false; box.classList.remove('min'); $('#lrep').textContent = rep; }
  };
}
window.MelaLab = { open, close, ver: '' };
})();
