// Building blocks. Everything static is merged into one mesh with colours baked into the points.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const c1 = new T.Color(), c2 = new T.Color(), c3 = new T.Color(), v = new T.Vector3(), e = new T.Euler(), q = new T.Quaternion(), m4 = new T.Matrix4(), one = new T.Vector3();
export const solid = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
export const bright = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
export const U = { scale: { value: 800 } };
const spark = new T.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float scale;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*scale/-p.z,256.);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c*(a*a+smoothstep(.45,.0,d)*.6),1.);}',
});

/** Collects shapes, then turns them into one mesh. A colour can be '#hex' or ['#bottom', '#top']. */
export class Build {
  constructor() { this.l = []; }
  add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    g.deleteAttribute('uv'); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), two = Array.isArray(col);
    c1.set(two ? col[0] : col); if (two) { c2.set(col[1]); g.computeBoundingBox(); }
    for (let i = 0; i < n; i++) { let c = c1; if (two) { const b = g.boundingBox; c = c3.copy(c1).lerp(c2, (p.getY(i) - b.min.y) / (b.max.y - b.min.y || 1)); } a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.applyMatrix4(m4.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one.set(sx, sy, sz))); this.l.push(g); return this;
  }
  box(w, h, d, c, x, y, z, rx, ry, rz) { return this.add(new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
  cyl(a, b, h, c, x, y, z, rx, ry, rz, s = 12) { return this.add(new T.CylinderGeometry(a, b, h, s), c, x, y, z, rx, ry, rz); }
  cone(r, h, c, x, y, z, rx, ry, rz, s = 12) { return this.add(new T.ConeGeometry(r, h, s), c, x, y, z, rx, ry, rz); }
  sph(r, c, x, y, z, sx, sy, sz, s = 12) { return this.add(new T.SphereGeometry(r, s, Math.ceil(s * .7)), c, x, y, z, 0, 0, 0, sx, sy, sz); }
  tor(r, t, c, x, y, z, rx, ry, rz, arc = Math.PI * 2, s = 24) { return this.add(new T.TorusGeometry(r, t, 6, s, arc), c, x, y, z, rx, ry, rz); }
  disc(r, c, x, y, z, s = 28) { return this.add(new T.CircleGeometry(r, s), c, x, y, z, -Math.PI / 2); }
  flat(pts, c, x, y, z, rx, ry, rz, depth) { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); return this.add(depth ? new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }) : new T.ShapeGeometry(s), c, x, y, z, rx, ry, rz); }
  /** Striped tent roof or awning made of coloured wedges. */
  stripes(top, bottom, h, n, a, b, x, y, z) { for (let i = 0; i < n; i++) this.add(new T.CylinderGeometry(top, bottom, h, 2, 1, true, i / n * Math.PI * 2, Math.PI * 2 / n), i % 2 ? a : b, x, y, z); return this; }
  /** Warm light baked into nearby points, so bulbs look as if they light things without real lights. */
  lit(lamps) {
    for (const g of this.l) { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) for (const L of lamps) { const d = Math.hypot(p.getX(i) - L[0], p.getY(i) - L[1], p.getZ(i) - L[2]) / L[3]; if (d < 1) { const k = (1 - d) * (1 - d) * (L[5] || 2.4); c1.set(L[4]); c.setXYZ(i, c.getX(i) * (1 + k * c1.r), c.getY(i) * (1 + k * c1.g), c.getZ(i) * (1 + k * c1.b)); } } }
    return this;
  }
  mesh(mat = solid) { const g = mergeGeometries(this.l); this.l.forEach(x => x.dispose()); this.l = []; const m = new T.Mesh(g, mat); m.receiveShadow = mat === solid; return m; }
}
export const build = f => { const b = new Build(); f(b); return b.mesh(); };
export const glowing = f => { const b = new Build(); f(b); return b.mesh(bright); };

/** A cloud of soft lights. Used for bulbs, flames, snow and fireworks, one draw call each. */
export class Sparks extends T.Points {
  constructor(n) {
    const g = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['color', 3], ['size', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage));
    super(g, spark); this.n = n; this.frustumCulled = false; this.p = g.attributes.position; this.c = g.attributes.color; this.s = g.attributes.size; this.renderOrder = 5;
  }
  put(i, x, y, z, col, k, size) { this.p.setXYZ(i, x, y, z); this.c.setXYZ(i, col.r * k, col.g * k, col.b * k); this.s.setX(i, size); }
  push() { this.p.needsUpdate = this.c.needsUpdate = this.s.needsUpdate = true; }
}

/** Real bulbs plus their halos. list items are [x, y, z, colour, size]. They chase by changing colour only. */
export class Bulbs extends T.Group {
  constructor(list) {
    super(); const n = list.length; this.l = list; this.col = list.map(b => new T.Color(b[3])); this.last = -1;
    this.m = new T.InstancedMesh(new T.IcosahedronGeometry(.055, 1), new T.MeshBasicMaterial(), n); this.h = new Sparks(n);
    list.forEach((b, i) => { const s = b[4] || 1; this.m.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(b[0], b[1], b[2])); this.m.setColorAt(i, this.col[i]); }); this.m.frustumCulled = false; this.add(this.m, this.h); this.tick(0, 1);
  }
  tick(t, glow) { const k = Math.floor(t * 5); if (k === this.last) return; this.last = k; for (let i = 0; i < this.l.length; i++) { const b = this.l[i], on = b[5] ? .8 + .2 * Math.sin(t * 7 + i * 1.7) : (i + k) % 4 ? 1 : .35; c1.copy(this.col[i]).multiplyScalar(.45 + on * .75); this.m.setColorAt(i, c1); this.h.put(i, b[0], b[1], b[2], this.col[i], on * .34 * glow, .62 * (b[4] || 1)); } this.m.instanceColor.needsUpdate = true; this.h.push(); }
}
/** Points along a hanging wire, for bulbs. */
export function string(out, a, b, sag, n, cols, size) { for (let i = 0; i < n; i++) { const k = (i + .5) / n; out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k, cols[i % cols.length], size]); } }

/** Loose particles. spec.go(p, first) starts one off, p has x y z vx vy vz life size col. */
export class Parts extends Sparks {
  constructor(n, go) { super(n); this.go = go; this.l = Array.from({ length: n }, (_, i) => { const p = { i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, size: .1, col: new T.Color(), k: 1, sway: 0, g: 0 }; go(p, true); p.t = Math.random() * p.life; return p; }); }
  tick(t, dt) { for (const p of this.l) { p.t += dt; if (p.t > p.life) { p.t = 0; this.go(p); } p.vy -= p.g * dt; p.x += (p.vx + Math.sin(t * 1.3 + p.i) * p.sway) * dt; p.y += p.vy * dt; p.z += p.vz * dt; const f = p.t / p.life; this.put(p.i, p.x, p.y, p.z, p.col, p.k * Math.min(1, f * 6, (1 - f) * 4), p.size); } this.push(); }
}

/** Soft pool of light on the ground. */
let poolTex; export function pool(col, x, y, z, r, k = .5) {
  if (!poolTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(.5, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); poolTex = new T.CanvasTexture(c); }
  const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: poolTex, color: col, transparent: true, opacity: k, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; return m;
}
/** Draws a small picture in code and puts it on a flat board. */
export function board(w, h, px, draw, lit = true) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(w, h), new (lit ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map: t, transparent: true, alphaTest: .05 }));
}
export function sky(stops) {
  const g = new T.SphereGeometry(70, 24, 16), p = g.attributes.position, a = new Float32Array(p.count * 3); g.deleteAttribute('uv');
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 70; let k = 0; while (k < stops.length - 2 && h > stops[k + 1][0]) k++; const A = stops[k], B = stops[k + 1], f = Math.max(0, Math.min(1, (h - A[0]) / (B[0] - A[0]))); c1.set(A[1]).lerp(c2.set(B[1]), f); a.set([c1.r, c1.g, c1.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -9; return m;
}
/** Simple background people in one draw call. spots are [x, y, z, colour]. */
export class Crowd extends T.InstancedMesh {
  constructor(spots, geo) { super(geo || crowdGeo(), solid, spots.length); this.l = spots; const c = new T.Color(); spots.forEach((s, i) => this.setColorAt(i, c.set(s[3]))); this.frustumCulled = false; this.tick(0); }
  tick(t) { for (let i = 0; i < this.l.length; i++) { const s = this.l[i], w = s[4] || 0; this.setMatrixAt(i, m4.makeRotationZ(Math.sin(t * 2 + i) * .06).setPosition(s[0] + Math.sin(t * .25 + i) * w, s[1] + Math.abs(Math.sin(t * 2.4 + i * 2)) * .06, s[2])); } this.instanceMatrix.needsUpdate = true; }
}
const crowdGeo = () => { const b = new Build(); b.cyl(.13, .3, .85, '#ffffff', 0, .43, 0, 0, 0, 0, 8); b.sph(.21, '#8a5a3a', 0, 1.02, 0, 1, 1, 1, 8); b.sph(.22, '#1f1420', 0, 1.07, -.03, 1, .9, 1, 8); return mergeGeometries(b.l); };
export function drop(o) { o.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.isInstancedMesh) x.dispose(); if (x.material && x.material !== solid && x.material !== bright && x.material !== spark) { if (x.material.map && x.material.map !== poolTex) x.material.map.dispose(); x.material.dispose(); } }); }
