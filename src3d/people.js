// Stage 1 placeholder characters. They wear the saved colours, plus one thing from the show. Full looks come in stage 2.
import * as T from 'three';
import { Build } from './kit.js';
const O = '#2b1038', A = window.MelaAvatar, H = Math.PI / 2;
const HOUSE = [['#8d1f2b', '#e9b93a'], ['#1f6b45', '#cfd6d8'], ['#e2b83a', '#2a2320'], ['#2a4f94', '#b9793e']];

function head(b, av, th, i) {
  const skin = A.OPT.skin.sw[av.skin | 0], hair = A.OPT.hc.sw[av.hc | 0], hat = A.OPT.hcol.sw[av.hcol | 0];
  b.sph(.3, skin, 0, .27, 0, 1, .96, .94, 18); b.sph(.05, skin, -.3, .25, 0, .7, 1.2, 1, 8); b.sph(.05, skin, .3, .25, 0, .7, 1.2, 1, 8); b.sph(.042, A.sh(skin, -.12), 0, .22, .285, 1.1, .9, .8, 8);
  for (const s of [-1, 1]) { b.sph(.072, '#ffffff', s * .115, .29, .238, 1, 1.18, .55, 10); b.sph(.038, O, s * .11, .285, .278, 1, 1.15, .5, 8); b.sph(.012, '#ffffff', s * .1, .305, .297, 1, 1, .5, 6); b.box(.12, .028, .03, hair === '#f0ecf2' ? '#b9b2bd' : hair, s * .12, .405, .262, 0, 0, -s * .12); }
  b.tor(.085, .017, '#7a1f2c', 0, .165, .262, 0, 0, Math.PI, Math.PI, 10);
  if (av.mooch) for (const s of [-1, 1]) b.sph(.075, hair, s * .06, .175, .283, 1.1, .42, .5, 8);
  const cap = (c, r = .325, y = .31, a = .52) => b.add(new T.SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI * a), c, 0, y, -.03, -.22);
  const long = [3, 5, 6, 8, 9].includes(av.hair);
  if (av.hair) { cap(hair); if (long) b.sph(.27, hair, 0, .08, -.15, 1.12, 1.25, .6, 10); if (av.hair === 7) b.sph(.13, hair, 0, .66, -.05); if (av.hair === 4) for (let k = 0; k < 9; k++) b.sph(.11, hair, Math.cos(k * .7) * .27, .42 + Math.sin(k * 1.9) * .1, Math.sin(k * .7) * .2 - .08, 1, 1, 1, 8); }
  if (th === 'potter' && i % 3 !== 1) { b.cyl(.5, .5, .035, '#231a2e', 0, .47, -.03, -.12, 0, 0, 20); b.cone(.31, .42, '#2c2140', 0, .68, -.06, -.12, 0, 0, 14); b.cone(.13, .34, '#2c2140', .05, .97, -.13, -.5, 0, -.45, 10); b.cyl(.315, .325, .08, HOUSE[i % 4][0], 0, .52, -.04, -.12, 0, 0, 18); }
  else if (th === 'shameless' && i % 2 === 0) { cap(['#c33d2e', '#2f3a4d', '#3b7d8c', '#d9822b'][i / 2 % 4], .345, .32, .5); b.tor(.335, .045, ['#8d2a20', '#1d2636', '#28596a', '#a85f1a'][i / 2 % 4], 0, .36, -.05, H - .22); b.sph(.08, '#f6efe2', 0, .7, -.1, 1, 1, 1, 8); }
  else if (th === 'got' && i === 0) { b.cyl(.29, .27, .1, '#e0b64c', 0, .52, -.05, -.15, 0, 0, 18); for (let k = 0; k < 8; k++) b.cone(.05, .16, '#e0b64c', Math.sin(k * .785) * .28, .62, Math.cos(k * .785) * .28 - .06, 0, 0, 0, 4); b.sph(.035, '#c2262e', 0, .53, .23, 1, 1, 1, 6); }
  else if (av.head) { cap(hat, .35, .32, .5); b.tor(.32, .07, hat, 0, .37, -.05, H - .2); b.tor(.3, .055, A.sh(hat, .22), 0, .48, -.06, H - .35); b.sph(.05, '#F9C22E', 0, .44, .27, 1, 1, .6, 8); }
  if (th === 'potter' && i % 3 === 1 || av.spec === 1 || av.spec === 2) { for (const s of [-1, 1]) b.tor(.092, .014, O, s * .115, .285, .285, 0, 0, 0, Math.PI * 2, 14); b.box(.05, .014, .014, O, 0, .29, .3); }
}
function torso(b, av, th, i) {
  const col = A.OPT.col.sw[av.col | 0], trim = av.col === 0 ? '#C2185B' : '#F9C22E', skirt = [2, 3, 6].includes(av.fit);
  if (th === 'potter') { b.cyl(.15, .33, .56, '#2a2236', 0, .3, 0, 0, 0, 0, 14); const h = HOUSE[i % 4]; for (let k = 0; k < 3; k++) b.tor(.15, .045, h[k % 2], 0, .56 - k * .05, 0, H); for (let k = 0; k < 6; k++) b.box(.1, .062, .045, h[k % 2], .1, .5 - k * .06, .19 + k * .018, -.25); return; }
  const c = th === 'shameless' ? ['#5b6a86', '#7f3b32', '#4f6b52', '#8a7a55'][i % 4] : col;
  b.cyl(.16, skirt ? .34 : .25, .56, c, 0, .3, 0, 0, 0, 0, 14); b.sph(.17, c, 0, .56, 0, 1.15, .55, .95, 12);
  if (th === 'got') { b.add(new T.CylinderGeometry(.2, .42, .68, 14, 1, true, H, Math.PI), ['#1d2430', '#3a3f4a'], 0, .26, -.05); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; b.sph(.095, k % 2 ? '#6d6259' : '#857a6f', Math.sin(a) * .2, .57, Math.cos(a) * .15, 1, .8, 1, 6); } }
  else if (th === 'shameless') { b.tor(.16, .06, A.sh(c, -.2), 0, .57, -.03, H - .3); b.box(.24, .12, .04, A.sh(c, -.18), 0, .2, .215, -.16); }
  else { b.tor(skirt ? .335 : .25, .025, trim, 0, .045, 0, H); b.box(.05, .34, .03, trim, 0, .38, .195, -.14); }
}
function arm(b, av, th, side, i) {
  const c = th === 'potter' ? '#2a2236' : th === 'shameless' ? ['#5b6a86', '#7f3b32', '#4f6b52', '#8a7a55'][i % 4] : th === 'got' ? '#39404c' : A.OPT.col.sw[av.col | 0], skin = A.OPT.skin.sw[av.skin | 0];
  b.cyl(.065, .078, .28, c, 0, -.13, 0, 0, 0, 0, 8); b.sph(.075, skin, 0, -.31, 0, 1, 1, 1, 8); if (side < 0) return;
  if (th === 'potter') { b.cyl(.012, .02, .34, '#6b4424', 0, -.33, .16, H); }
  else if (th === 'friends') { const m = ['#f4f0e6', '#d9482b', '#2d8f86', '#ffcf4a'][i % 4]; b.cyl(.1, .085, .15, m, 0, -.32, .13, 0, 0, 0, 12); b.cyl(.085, .085, .01, '#4a2814', 0, -.243, .13, 0, 0, 0, 12); b.tor(.05, .016, m, .12, -.32, .13); }
  else if (th === 'shameless') { b.cyl(.085, .06, .18, '#d32f2f', 0, -.3, .1, 0, 0, 0, 10); b.cyl(.08, .08, .01, '#e8b94a', 0, -.215, .1, 0, 0, 0, 10); }
  else if (th === 'got' && i % 2) { b.box(.05, .95, .015, '#cfd9e2', 0, .16, .05); b.box(.24, .04, .05, '#b08d3c', 0, -.3, .05); b.cyl(.02, .02, .14, '#4a2c18', 0, -.38, .05, 0, 0, 0, 6); }
}
const G = f => { const b = new Build(); f(b); const m = b.mesh(); m.castShadow = true; m.receiveShadow = false; return m; };

export class Person extends T.Group {
  constructor(av, th, i, spot) {
    super(); this.i = i; this.spot = spot; this.pose = spot[4] || 'stand'; const sit = this.pose !== 'stand';
    this.root = new T.Group(); this.add(this.root); this.position.set(spot[0], spot[1], spot[2]); this.rotation.y = spot[3] || 0;
    this.body = G(b => torso(b, av, th, i)); this.body.position.y = sit ? .06 : .24; this.head = G(b => head(b, av, th, i)); this.head.position.y = .56; this.root.add(this.body); this.body.add(this.head);
    const leg = th === 'potter' ? '#231a2e' : th === 'got' ? '#2d2620' : th === 'shameless' || th === 'friends' ? '#3a4a6b' : '#fff7e8', shoe = th === 'mela' ? '#C98A1B' : '#241a18';
    this.legs = [-1, 1].map(s => { const l = G(b => { b.cyl(.075, .07, .26, leg, 0, -.12, 0, 0, 0, 0, 8); b.sph(.09, shoe, 0, -.25, .05, .9, .6, 1.5, 8); }); l.position.set(s * .11, sit ? .1 : .28, sit ? .12 : 0); if (sit) l.rotation.x = -1.25; this.root.add(l); return l; });
    this.arms = [-1, 1].map(s => { const a = G(b => arm(b, av, th, s, i)); a.position.set(s * .2, .52, 0); this.body.add(a); return a; });
    this.ph = i * 1.37 + 1; this.hop = 0;
  }
  tick(t, dt) {
    const p = t * 1.7 + this.ph, b = Math.sin(p), w = Math.sin(t * .37 + this.ph * 3); this.hop = Math.max(0, this.hop - dt); const j = this.hop > 0 ? Math.abs(Math.sin(this.hop * 7)) : 0;
    this.body.scale.set(1 - b * .012, 1 + b * .022, 1 - b * .012); this.head.rotation.z = Math.sin(p * .6) * .07; this.head.rotation.y = Math.sin(t * .45 + this.ph * 2) * .28; this.root.position.y = j * .28; this.root.rotation.z = Math.sin(p * .5) * .025;
    const [L, R] = this.arms, up = w > .72 && this.pose === 'stand' ? (w - .72) * 9 : j * 2.5; L.rotation.z = -.28 - Math.min(2.4, up) + (up ? Math.sin(t * 9) * .2 : b * .04); R.rotation.z = .28 + (j ? 1.8 * j : 0) - b * .04; R.rotation.x = this.pose === 'broom' ? -1 : -.35 - b * .05; if (this.pose === 'broom') L.rotation.x = -1;
  }
}
