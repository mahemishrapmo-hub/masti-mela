// The 3D view. The screens call window.Mela3D and never touch three.js themselves.
import * as T from 'three';
import { CFG, QUALITY } from './config.js';
import { U, Parts, Sparks, drop, solid } from './kit.js';
import { SETS, reseed } from './sets.js';
import { Person } from './people.js';

let cv, R, scene, cam, hemi, moon, cur = null, name = '', mode = '', people = [], blobs = null, avs = [], on = false, lost = false, raf = 0, last = 0, now = 0, W = 0, H = 0, level = 'low', want = 'auto', ratio = 0, onBad = null, boomer = null, booms = [], party = 0, still = false;
const fps = { n: 0, t: 0, v: 0, probe: 0, slow: 0, bad: 0, raw: false }, V = new T.Vector3();

function init(canvas, bad) {
  cv = canvas; onBad = bad;
  try { const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false; R = new T.WebGLRenderer({ canvas: cv, context: gl, antialias: true }); } catch (e) { return false; }
  R.shadowMap.type = T.PCFShadowMap; R.info.autoReset = true; scene = new T.Scene(); cam = new T.PerspectiveCamera(CFG.fov, 1, .1, 160);
  hemi = new T.HemisphereLight('#c9b8ff', '#7a4a3a', CFG.hemi); moon = new T.DirectionalLight('#dfe4ff', CFG.moon); moon.position.set(3.5, 8, 7); moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -5, right: 5, top: 5, bottom: -4, near: 1, far: 22 }); moon.shadow.bias = -.002; moon.shadow.normalBias = .03; scene.add(hemi, moon, moon.target);
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => { lost = false; const n = name; name = ''; set(n, mode, avs); });
  document.addEventListener('visibilitychange', () => { last = 0; fps.n = fps.t = 0; if (!document.hidden) wake(); }); addEventListener('resize', size); size(); quality('auto'); return true;
}
function size() {
  if (!R) return; const w = innerWidth, h = Math.max(innerHeight, W === innerWidth ? H : 0); W = w; H = h; // the keyboard must not squash the scene
  const r = Math.min(ratio || QUALITY[level].ratio, devicePixelRatio || 1); R.setPixelRatio(r); R.setSize(W, H); cam.aspect = W / H; lens();
}
function lens() { const v = CFG.fov * Math.PI / 360, need = 21 * Math.PI / 360; cam.fov = Math.max(CFG.fov, Math.atan(Math.tan(need) / cam.aspect) * 360 / Math.PI); cam.updateProjectionMatrix(); U.scale.value = H * R.getPixelRatio() / 2 / Math.tan(cam.fov * Math.PI / 360) * (v ? 1 : 1); }
function setLevel(l) { if (l === level && cur) return; level = l; const q = QUALITY[l]; moon.castShadow = q.shadow; R.shadowMap.enabled = q.shadow; solid.needsUpdate = true; ratio = 0; if (R) size(); fps.n = fps.t = fps.slow = 0; if (name) { const n = name; name = ''; set(n, mode, avs); } }
function quality(q) { want = q; fps.probe = q === 'auto' ? 3 : 0; setLevel(q === 'high' ? 'high' : 'low'); }

/** n is a place, m is 'home' with characters or 'back' as a backdrop, a is the list of saved looks. */
function set(n, m, a) {
  if (!R || !SETS[n]) return; const chars = m === 'home'; if (a) avs = a;
  if (n !== name) { if (cur) { scene.remove(cur.group); drop(cur.group); clearPeople(); } reseed(); cur = SETS[n](QUALITY[level]); name = n; scene.add(cur.group); scene.background = new T.Color(cur.bg); fogOn(); hemi.color.set((cur.hemi || ['#d9ccff'])[0]); hemi.groundColor.set((cur.hemi || [0, '#8a5a48'])[1]); cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); }
  else if (chars) clearPeople(); mode = m;
  if (chars) { people = avs.slice(0, 8).map((v, i) => new Person(v, name, i, cur.spots[i])); people.forEach(p => scene.add(p)); if (cur.people) { if (people.length === 8) cur.people(people); cur.people = null; } shade(); } else clearPeople();
  show(true);
}
function fogOn() { scene.fog = CFG.fog && cur ? new T.Fog(cur.fog[0], cur.fog[1] / CFG.fog, cur.fog[2] / CFG.fog) : null; }
function clearPeople() { people.forEach(p => { scene.remove(p); drop(p); }); people = []; if (blobs) { scene.remove(blobs); blobs.geometry.dispose(); blobs.dispose(); blobs = null; } }
const blobMat = new T.MeshBasicMaterial({ color: '#12061c', transparent: true, opacity: .42, depthWrite: false });
function shade() { const l = people.filter(p => p.pose === 'stand'); blobs = new T.InstancedMesh(new T.CircleGeometry(.34, 18), blobMat, l.length); const m = new T.Matrix4(); l.forEach((p, i) => blobs.setMatrixAt(i, m.makeRotationX(-Math.PI / 2).setPosition(p.position.x, p.position.y + .07, p.position.z))); blobs.renderOrder = 3; scene.add(blobs); }
function show(v) { if (!R) return; on = v; cv.style.display = v ? 'block' : 'none'; if (v) wake(); }
function wake() { if (!raf && on && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } }
function boom() { if (!boomer) { boomer = new Sparks(160); scene.add(boomer); } if (booms.length > 3) booms.shift(); const c = new T.Color(['#ffd76a', '#ff6b9d', '#5fe3d2', '#c58bff', '#ff9a4a'][Math.floor(Math.random() * 5)]); booms.push({ t: 0, x: (Math.random() - .5) * 7, y: 7 + Math.random() * 3, z: -14, c, r: 2 + Math.random() }); }
function sparks(dt) {
  if (((cur.fireworks && Math.random() < dt * .16) || (party && Math.random() < dt * 1.1))) boom(); if (!boomer) return; boomer.visible = booms.length > 0; if (!booms.length) return; booms = booms.filter(b => (b.t += dt) < 1.5);
  for (let i = 0; i < 160; i++) { const b = booms[i / 40 | 0]; if (!b) { boomer.s.setX(i, 0); continue; } const k = i % 40, a = k * 2.4, f = 1 - Math.pow(1 - Math.min(1, b.t / 1.1), 3), y = 1 - (k + .5) / 20, s = Math.sqrt(Math.max(0, 1 - y * y)) * b.r * f; boomer.put(i, b.x + Math.cos(a) * s, b.y + y * b.r * f - b.t * b.t * .6, b.z + Math.sin(a) * s * .5, b.c, Math.max(0, 1.3 - b.t), .7); } boomer.push();
}
function pose() { const d = still ? 0 : CFG.drift; cam.position.set(CFG.camX + Math.sin(now * .21) * .22 * d, CFG.camY + Math.sin(now * .17) * .08 * d, CFG.camZ); cam.lookAt(CFG.camX * .5, CFG.lookY + (mode === 'back' ? .5 : 0), -2); }
function step(dt) { now += dt * CFG.speed; cur.tick(now, dt * CFG.speed); for (const p of people) p.tick(now, dt); hemi.intensity = CFG.hemi; moon.intensity = CFG.moon; sparks(dt); pose(); R.render(scene, cam); }
function loop(t) {
  raf = 0; if (!on || document.hidden) return; raf = requestAnimationFrame(loop); if (!cur || lost) return; if (!last) { last = t; return; }
  const cap = fps.raw || fps.probe > 0 ? 0 : 1000 / QUALITY[level].fps - 4, d = t - last; if (d < cap) return; last = t; if (d < 400) judge(d / 1000); step(Math.min(.1, d / 1000));
}
/** Auto quality. Starts low, measures the menu for three seconds, moves up only with plenty of room, steps down quietly. */
function judge(d) {
  fps.n++; fps.t += d; if (fps.t < 1) return; const v = fps.v = fps.n / fps.t; fps.n = fps.t = 0; if (fps.raw) return;
  if (fps.probe > 0 && mode === 'home') { fps.best = fps.probe === 3 ? v : Math.min(fps.best, v); if (--fps.probe === 0 && fps.best > 52) setLevel('high'); return; }
  if (level === 'high' && want === 'auto') { fps.slow = v < 40 ? fps.slow + 1 : 0; if (fps.slow >= 3) setLevel('low'); }
  if (level === 'low') { fps.bad = v < 11 && !window.Mela3D.slowOk ? fps.bad + 1 : 0; if (fps.bad >= 6) { fps.bad = 0; onBad && onBad(); } }
}
/** Where a character's feet are on the screen, for its 2D name tag. */
function where(i) { const p = people[i]; if (!p) return null; pose(); cam.updateMatrixWorld(); const f = y => { V.set(p.position.x, p.position.y + y, p.position.z).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; }; return { foot: f(0), top: f(1.35) }; }
/** Times every place at both settings. Returns rows for the report. */
async function bench(say) {
  const keep = { name, mode, level, want }, rows = []; fps.raw = true;
  for (const l of ['low', 'high']) { setLevel(l); for (const n of Object.keys(SETS)) { set(n, 'home', avs); say && say(n, l); await new Promise(r => setTimeout(r, 700)); let c = 0, w = 0, t0 = performance.now(), a = t0; await new Promise(r => { const f = t => { if (c) w = Math.max(w, t - a); a = t; c++; t - t0 < 2300 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); rows.push({ place: n, level: l, fps: Math.round((c - 1) / ((a - t0) / 1000)), worst: Math.round(w), calls: R.info.render.calls, tris: R.info.render.triangles }); } }
  fps.raw = false; want = keep.want; setLevel(keep.level); set(keep.name, keep.mode, avs); return rows;
}
const gpu = () => { try { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); } catch (e) { return '?'; } };
window.Mela3D = { init, set, show, boom, quality, where, bench, gpu, CFG, refresh() { lens(); fogOn(); }, party: v => { party = v ? 1 : 0; }, ratio: v => { ratio = v; size(); }, hop: i => { if (people[i]) people[i].hop = 1.35; }, stats: () => ({ fps: Math.round(fps.v), calls: R.info.render.calls, tris: R.info.render.triangles, level, ratio: R.getPixelRatio(), w: W, h: H, geos: R.info.memory.geometries, tex: R.info.memory.textures }), get names() { return Object.keys(SETS); }, get on() { return on; }, still(n = 1, t) { on = false; if (t != null) now = t; for (let i = 0; i < n; i++) step(.033); } };
