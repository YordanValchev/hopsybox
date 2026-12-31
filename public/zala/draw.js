// Неонова зала: рисуване на помещението и на всичко по трасето
import * as T from '../varh/three.js';
import { HALL, LOW, TILE, ZONES, propAt, ballAt, gateAt } from './hall.js';
import { parkDraw } from './parkdraw.js';

export const HUE = ['#ff9d2e', '#ff5fd2', '#ffe14a', '#4dff9d', '#45c8ff', '#b07bff', '#5affea', '#3f8bff'];
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const glow = (c, k = .4) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k });
export const flat = (c, o) => new T.MeshBasicMaterial({ color: c, ...o });
export const WHITE = flat('#ffffff'), RED = flat('#ff0022', { fog: false }), PINK = flat('#ff8078', { fog: false }), HALO = flat('#ffffff', { transparent: true, opacity: .2, blending: 2, depthWrite: false }), RHALO = flat('#ff0022', { transparent: true, opacity: .4, blending: 2, depthWrite: false, fog: false });
// Лазер по оста x: горещо ядро, червен лъч и няколко пласта сияние; искрите прескачат по него
const GLOW = [[.115, .72], [.2, .5], [.33, .32], [.52, .2], [.8, .12], [1.25, .09]].map(([k, o], i) => [k, flat('#ff0018', { transparent: true, opacity: o, blending: i < 4 ? 1 : 2, depthWrite: false, fog: false }), o]);
const SPARKM = [new T.PointsMaterial({ color: '#ff1030', size: .17, transparent: true, depthWrite: false, fog: false }), new T.PointsMaterial({ color: '#fff0e0', size: .12, transparent: true, depthWrite: false, fog: false })];
const rod = (r, L) => new T.CylinderGeometry(r, r, L, 10).rotateZ(Math.PI / 2);
export function laser(L, k = 1, x = 0) {
  const g = new T.Group(); g.position.x = x; g.add(new T.Mesh(rod(.055 * k, L), PINK)); for (const [w, m] of GLOW) g.add(new T.Mesh(rod(w * k, L), m));
  g.sp = SPARKM.map((m, i) => { const n = Math.ceil(L * (i ? 2.2 : 3)), b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const p = new T.Points(b, m); p.frustumCulled = false; g.add(p); return p; });
  g.flick = () => { for (const p of g.sp) { const a = p.geometry.attributes.position, v = a.array; for (let i = 0; i < v.length; i += 3) if (Math.random() < .3 || !v[i]) { const q = Math.random() * 6.283, d = (.1 + Math.random() * Math.random() * .75) * k; v[i] = (Math.random() - .5) * L; v[i + 1] = Math.cos(q) * d; v[i + 2] = Math.sin(q) * d; } a.needsUpdate = true; } };
  return g;
}
const dark = glow('#2c2466', .25);
// Много кутии в една форма: [x, y, z, ширина, височина, дълбочина]
export function boxes(L) {
  const v = [], ix = [], F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  for (const [x, y, z, w, h, d] of L) for (const f of F) { const b = v.length / 3; for (const k of f) v.push(x + (k & 4 ? .5 : -.5) * w, y + (k & 2 ? .5 : -.5) * h, z + (k & 1 ? .5 : -.5) * d); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export const frame = (w, d, t, h) => boxes([[0, 0, -d / 2, w + t, h, t], [0, 0, d / 2, w + t, h, t], [-w / 2, 0, 0, t, h, d], [w / 2, 0, 0, t, h, d]]);
export const ring = (r, t) => new T.TorusGeometry(r, t, 8, 44).rotateX(Math.PI / 2);
export function sign(lines, c, w = 1024, h = 256) {
  const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, s, y, col]) => { g.font = `900 ${s}px Rubik,system-ui,sans-serif`; while (g.measureText(t).width > w - 50) { s -= 4; g.font = `900 ${s}px Rubik,system-ui,sans-serif`; } g.shadowColor = c; g.shadowBlur = 34; g.fillStyle = col || '#fff'; g.fillText(t, w / 2, y); g.fillText(t, w / 2, y); });
  const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; return x;
}
const NOISE = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}vec3 pal(float t){return .55+.45*cos(6.2832*(t+vec3(0.,.33,.67)));}';
export const uT = { value: 0 };

// Лазерите трептят
export function pulse(t, k = 1) { const f = .82 + .13 * Math.sin(t * 31) + .09 * Math.sin(t * 53 + 1); for (const [, m, o] of GLOW) m.opacity = o * f * k; RHALO.opacity = .4 * f * k; }
export { RED as HOT };

export function hall() {
  const g = new T.Group(), { cx, cz, x, z, y } = HALL;
  // Стени и таван: панели, бели светещи линии и цветни ленти
  g.add(at(new T.Mesh(new T.BoxGeometry(x * 2, y, z * 2), new T.ShaderMaterial({ side: T.BackSide, fog: false, uniforms: { t: uT },
    vertexShader: 'varying vec3 p,n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `uniform float t;varying vec3 p,n;${NOISE}
float ln(float v,float w){float f=abs(fract(v)-.5);return smoothstep(w,0.,.5-f);}
void main(){vec3 c;float top=step(.5,abs(n.y));vec2 q=abs(n.x)>.5?p.zy:p.xy;
 if(top>.5){vec2 r=p.xz;c=vec3(.02,.014,.07);float a=ln(r.x/18.,.022)*step(.12,fract(r.y/14.));c+=pal(floor(r.x/18.)*.13+.1)*a*1.1+a*.5;c+=vec3(.12,.1,.3)*ln(r.y/14.,.02);}
 else{float h=q.y/${y.toFixed(1)};c=mix(vec3(.075,.03,.2),vec3(.018,.018,.085),h);vec2 k=q/12.;c+=vec3(.012,.01,.035)*step(.5,fract((floor(k.x)+floor(k.y))*.5));
  c+=vec3(.55,.5,.95)*ln(k.x,.012)*.55;float b=floor(q.y/21.);float s=ln(q.y/21.,.013);c+=(pal(b*.23+q.x*.004+t*.03)+.35)*s*1.2;c+=pal(b*.23+q.x*.004+t*.03)*ln(q.y/21.,.07)*.28;
  float d=ln((q.x+q.y*.8)/70.,.02)*smoothstep(.04,.2,h);c+=pal(floor((q.x+q.y*.8)/70.+.5)*.31)*d*.75;}
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })), cx, y / 2 - 3, cz));
  // Подът: светещи цветни плочки
  g.add(at(new T.Mesh(new T.PlaneGeometry(x * 2, z * 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ fog: false, uniforms: { t: uT },
    vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `uniform float t;varying vec3 p;${NOISE}
void main(){vec3 c;vec2 r=p.xz,k=r/6.,i=floor(k),f=abs(fract(k)-.5);float m=max(f.x,f.y);float s=.5+.5*sin(t*1.1+h2(i)*20.);c=pal(h2(i+3.)*.9)*(.13+.3*s*s*s);c+=vec3(.75,.7,1.)*smoothstep(.465,.49,m)*.55;c+=vec3(.02,.012,.06);
 float d=distance(p,cameraPosition);c=mix(c,vec3(.05,.025,.14),smoothstep(45.,170.,d)*.85);
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })), cx, 0, cz));
  // Големи светещи фигури, които висят из залата
  const deco = []; for (let i = 0; i < 16; i++) { const c = HUE[i % 7], o = new T.Group(), k = i % 3, R = 4 + i % 4 * 1.6, m = flat(c, { transparent: true, opacity: .9 }); if (k == 0) o.add(new T.Mesh(new T.TorusGeometry(R, .28, 8, 44), m), new T.Mesh(new T.TorusGeometry(R * .7, .12, 6, 40), WHITE)); else if (k == 1) o.add(new T.Mesh(new T.OctahedronGeometry(R * .55), glow(c, .55)), new T.Mesh(new T.TorusGeometry(R * .85, .12, 6, 40), WHITE)); else o.add(new T.Mesh(new T.SphereGeometry(R * .5, 22, 16), glow(c, .5)), new T.Mesh(new T.TorusGeometry(R * .7, .16, 6, 40).rotateX(1.2), m), new T.Mesh(new T.TorusGeometry(R * .9, .1, 6, 40).rotateX(1.2), WHITE)); at(o, cx + ((i * 61 % 100) / 50 - 1) * x * .88, 18 + i * 37 % 60, cz + (i % 2 ? 1 : -1) * z * (.86 - i % 3 * .03)); g.add(o); deco.push(o); }
  g.userData.tick = t => { uT.value = t; deco.forEach((o, i) => { o.rotation.y = t * (.2 + i % 3 * .1); o.rotation.x = Math.sin(t * .3 + i) * .3; }); }; return g;
}

const SLIDE_R = 1.75;
export function slideMesh(c) {
  const g = new T.Group(), N = Math.ceil(c.len / .8), v = [], col = [], ix = [], M = 14, A = c.tube ? 1.45 : 1.75, rim = [[], []], q = new T.Color(), up = new T.Vector3(), R = new T.Vector3(), D = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  const cross = i => { const F = c.from || 0, s = F + i / N * (c.len - F), p = c.pos(s); D.set(...c.dir(s)); R.crossVectors(D, Y).normalize(); up.crossVectors(R, D); return p; };
  for (let i = 0; i <= N; i++) { const p = cross(i); q.setStyle(`hsl(${i * 6 % 360},95%,60%)`); for (let k = 0; k <= M; k++) { const a = (k / M * 2 - 1) * A, x = Math.sin(a) * SLIDE_R, y = (1 - Math.cos(a)) * SLIDE_R; v.push(p[0] + R.x * x + up.x * y, p[1] + R.y * x + up.y * y, p[2] + R.z * x + up.z * y); const w = k % 7 == 0 ? 1 : 0, e = Math.abs(k - 7) > 4 ? 1 : .62 + (i % 4 < 2 ? .1 : 0); col.push(w || q.r * e, w || q.g * e, w || q.b * e); if (i < N && k < M) { const b = i * (M + 1) + k; ix.push(b, b + 1, b + M + 1, b + 1, b + M + 2, b + M + 1); } if (k == 0 || k == M) rim[k ? 1 : 0].push(v.slice(-3)); } }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); b.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3)); b.setIndex(ix); b.computeVertexNormals();
  g.add(new T.Mesh(b, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  const pipe = (L, r, m) => { const v = [], ix = [], n = 6; L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], e = L[Math.min(L.length - 1, i + 1)]; D.set(e[0] - a[0], e[1] - a[1], e[2] - a[2]).normalize(); R.crossVectors(D, Y).normalize(); up.crossVectors(R, D); for (let k = 0; k <= n; k++) { const t = k / n * 6.2832, x = Math.cos(t) * r, y = Math.sin(t) * r; v.push(p[0] + R.x * x + up.x * y, p[1] + R.y * x + up.y * y, p[2] + R.z * x + up.z * y); if (i < L.length - 1 && k < n) { const b = i * (n + 1) + k; ix.push(b, b + 1, b + n + 1, b + 1, b + n + 2, b + n + 1); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); return new T.Mesh(g, m); };
  for (const L of rim) g.add(pipe(L, .11, flat('#ffffff', { side: 2 })), pipe(L, .3, flat('#ffffff', { transparent: true, opacity: .18, blending: 2, depthWrite: false, side: 2 })));
  if (c.tube) for (let s = 4; s < c.len - 3; s += 3.2) { const p = c.pos(s), d = c.dir(s), i = s / 3.2 | 0, o = at(new T.Mesh(new T.TorusGeometry(SLIDE_R + .25, i % 2 ? .1 : .2, 8, 30), i % 2 ? WHITE : flat(`hsl(${i * 24 % 360},100%,64%)`)), p[0], p[1] + SLIDE_R * .95, p[2]); o.lookAt(p[0] + d[0], p[1] + SLIDE_R * .95 + d[1], p[2] + d[2]); g.add(o); }
  // Стрелки надолу по средата
  for (let s = 5; s < c.len - 3; s += 6) { const p = c.pos(s), d = c.dir(s), o = at(new T.Mesh(boxes([[-.22, 0, 0, .7, .03, .16]]), WHITE), p[0], p[1] + .07, p[2]); const G = new T.Group(); for (const k of [-1, 1]) { const m = o.clone(); m.position.set(0, .07, 0); m.rotation.y = k * .75; m.position.z = k * .2; G.add(m); } at(G, ...p); G.rotation.order = 'YZX'; G.rotation.y = -Math.atan2(d[2], d[0]); G.rotation.z = Math.asin(d[1]); g.add(G); }
  return g;
}

export function course(W) {
  const g = new T.Group(), views = [], flags = [], lasers = [];
  for (const p of W.P) {
    if (p.kind == 'floor' || p.kind == 'own') continue;
    const o = new T.Group(), v = { p, o }, z = p.zone; o.rotation.y = -p.h; at(o, p.x, p.y, p.z);
    const c = p.hue && p.kind != 'base' ? p.hue : p.kind == 'launch' ? '#ffcf3d' : p.kind == 'cp' ? '#3b2f86' : p.kind == 'arena' ? '#4a2fb0' : p.kind == 'tile' ? TILE[p.col][1] : p.kind == 'base' ? '#1f3fa8' : p.kind == 'up' ? '#3f8bff' : p.kind == 'top' ? '#ffcf3d' : p.kind == 'spring' ? '#ff5fd2' : p.kind == 'glass' ? '#7fe9ff' : p.kind == 'ghost' ? '#c9b6ff' : p.kind == 'doors' ? '#4a3aa8' : p.kind == 'bridge' ? '#ff7ac8' : `hsl(${25 + p.i * 23 % 310},95%,60%)`;
    const m = v.m = glow(c, p.kind == 'cp' || p.kind == 'doors' ? .35 : .3); let rim = WHITE, halo = HALO;
    if (p.kind == 'glass' || p.kind == 'ghost' || p.kind == 'vanish') { m.transparent = true; m.opacity = p.kind == 'glass' ? .38 : p.kind == 'ghost' ? 0 : 1; if (p.kind != 'vanish') m.depthWrite = false; rim = v.rim = flat('#ffffff', { transparent: true }); halo = v.halo = HALO.clone(); }
    if (p.kind == 'ball') {
      const k = document.createElement('canvas'); k.width = 256; k.height = 128; const x = k.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : c; x.fillRect(i * 32, 0, 33, 128); } x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 13); x.fillRect(0, 115, 256, 13);
      const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; const r = p.w * .64; v.ball = at(new T.Mesh(new T.SphereGeometry(r, 30, 22), new T.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .28 })), 0, -r + .02, 0);
      o.add(v.ball, at(new T.Mesh(ring(r * 1.02, .06), WHITE), 0, -r, 0), at(new T.Mesh(ring(r * 1.06, .22), HALO), 0, -r, 0));
    } else if (p.round) {
      const r = p.w / 2; o.add(at(new T.Mesh(new T.CylinderGeometry(r, r * .92, p.th, r > 3 ? 48 : 28), m), 0, -p.th / 2, 0), at(new T.Mesh(ring(r, .075), rim), 0, -.03, 0), at(new T.Mesh(ring(r, .24), halo), 0, -.03, 0));
      if (r > 3) o.add(at(new T.Mesh(ring(r * .55, .05), WHITE), 0, .01, 0));
    } else o.add(at(new T.Mesh(new T.RoundedBoxGeometry(p.w, p.th, p.d, 1, Math.min(.1, p.th * .3)), m), 0, -p.th / 2, 0), at(new T.Mesh(frame(p.w, p.d, .12, .12), rim), 0, -.05, 0), at(new T.Mesh(frame(p.w, p.d, .46, .4), halo), 0, -.05, 0));
    if (p.kind == 'cp') {
      const on = v.on = glow('#6a5fc0', .3); o.add(at(new T.Mesh(new T.CylinderGeometry(2.1, 2.1, .05, 40), on), 0, .02, 0), at(new T.Mesh(ring(2.1, .07), WHITE), 0, .05, 0)); flags[p.cp] = on;
      o.add(at(new T.Mesh(new T.CylinderGeometry(.6, .15, 5, 12), dark), 0, -3.5, 0), at(new T.Mesh(new T.SphereGeometry(.4, 14, 10), glow(HUE[z], .8)), 0, -6.1, 0), at(new T.Mesh(ring(.6, .08), flat(HUE[z])), 0, -3, 0));
      for (const s of [-1, 1]) o.add(at(new T.Mesh(new T.CylinderGeometry(.07, .07, 2.2, 8), WHITE), -p.w / 2 + .5, 1.1, s * (p.d / 2 - .5)), at(new T.Mesh(new T.SphereGeometry(.24, 14, 10), on), -p.w / 2 + .5, 2.3, s * (p.d / 2 - .5)));
      const first = W.lv ? p.sign : W.cps.findIndex(i => W.P[i].zone == z) == p.cp; if (first) {   // портал с името на зоната
        const a = new T.Group(), hd = (p.dir == null ? p.h : p.dir) - p.h, C = HUE[z], D = p.d / 2 + .2; a.rotation.y = -hd; a.add(at(new T.Mesh(boxes([[0, 2.9, -D, .3, 5.8, .3], [0, 2.9, D, .3, 5.8, .3], [0, 5.8, 0, .3, .3, D * 2 + .3]]), flat(C)), p.w / 2 - .7, 0, 0), at(new T.Mesh(boxes([[0, 2.9, -D, .8, 5.8, .8], [0, 2.9, D, .8, 5.8, .8], [0, 5.8, 0, .8, .8, D * 2]]), flat(C, { transparent: true, opacity: .22, blending: 2, depthWrite: false })), p.w / 2 - .7, 0, 0));
        const b = at(new T.Mesh(new T.PlaneGeometry(8.4, 2.1), flat('#ffffff', { map: sign([[p.sign || `${z + 1}. ${ZONES[z][0]}`, 150, 128]], C), transparent: true, depthWrite: false, side: 2 })), p.w / 2 - .75, 7.1, 0); b.rotation.y = -Math.PI / 2; if (!p.cp) v.sign = b; a.add(b); o.add(a);
      }
    }
    if (p.kind == 'link') o.clear();   // само стълбата, площадката е чекпойнтът
    if (p.lad) {
      const C = HUE[(p.i) % 7], L = p.lad + .1, x = -p.w / 2 - .17, cw = p.cw, back = glow('#33287a', .3); o.add(at(new T.Mesh(new T.BoxGeometry(.3, L, cw * 2 + .8), back), x + .34, -L / 2 - .1, 0));
      const b = []; for (const s of [-1, 1]) b.push([0, -L / 2, s * (cw + .1), .18, L, .18]); const r = []; for (let y = .35; y < L; y += p.net ? .85 : .6) r.push([0, -y, 0, .1, .1, cw * 2 + .1]); if (p.net) for (let k = -cw + .8; k < cw; k += .85) r.push([0, -L / 2, k, .09, L, .09]);
      o.add(at(new T.Mesh(boxes(b), flat(C)), x, 0, 0), at(new T.Mesh(boxes(r), WHITE), x, 0, 0));
      v.zap = []; for (const [zv, zy] of p.zap || []) { const q = at(new T.Group(), x - .12, zy - p.lad, zv); q.add(new T.Mesh(new T.RoundedBoxGeometry(.16, 1.15, 1.45, 1, .06), RED), new T.Mesh(boxes([[-.02, .6, 0, .22, .1, 1.6], [-.02, -.6, 0, .22, .1, 1.6], [-.02, 0, -.76, .22, 1.3, .1], [-.02, 0, .76, .22, 1.3, .1]]), WHITE)); const w = at(new T.Mesh(boxes([[0, .24, .1, .05, .5, .16], [0, -.24, -.1, .05, .5, .16], [0, 0, 0, .05, .14, .36]]), WHITE), -.1, 0, 0); q.add(w, new T.Mesh(new T.BoxGeometry(.5, 1.9, 2.2), RHALO)); o.add(q); v.zap.push(q); }
    }
    v.hz = []; v.ls = []; for (const q of p.haz) {
      const b = at(new T.Group(), q.u, 0, 0); o.add(b);
      if (q.k == 'line') { const l = at(laser(p.d), 0, .4, 0); l.rotation.y = Math.PI / 2; v.ls.push(l); b.add(l, new T.Mesh(boxes([[0, .35, -p.d / 2, .4, .9, .32], [0, .35, p.d / 2, .4, .9, .32]]), dark), new T.Mesh(boxes([[0, .4, -p.d / 2, .46, .2, .38], [0, .4, p.d / 2, .46, .2, .38]]), RED), at(new T.Mesh(new T.PlaneGeometry(1.7, p.d).rotateX(-Math.PI / 2), flat('#ff0022', { transparent: true, opacity: .45, depthWrite: false })), 0, .025, 0)); }
      if (q.k == 'gate') { const on = new T.Group(), em = glow('#3b2f86', .2); em.emissive.set('#ff2040'); for (const s of [-1, 1]) b.add(at(new T.Mesh(new T.RoundedBoxGeometry(.5, 3.2, .5, 2, .1), em), 0, 1.6, s * (p.d / 2 + .1))); b.add(at(new T.Mesh(new T.BoxGeometry(.4, .3, p.d + .7), em), 0, 3.3, 0)); for (const y of [.5, 1.3, 2.1, 2.8]) { const l = at(laser(p.d, .85), 0, y, 0); l.rotation.y = Math.PI / 2; on.add(l); v.ls.push(l); } b.add(on, at(new T.Mesh(new T.PlaneGeometry(1.2, p.d).rotateX(-Math.PI / 2), flat('#ff0022', { transparent: true, opacity: .35, depthWrite: false })), 0, .025, 0)); v.hz.push([q, on, em]); }
      if (q.k == 'swing') { for (const s of [-1, 1]) b.add(at(new T.Mesh(new T.CylinderGeometry(.1, .1, 8.5, 8), WHITE), 0, 1, s * 4.6)); b.add(at(new T.Mesh(new T.CylinderGeometry(.12, .12, 9.2, 8).rotateX(Math.PI / 2), WHITE), 0, 5.1, 0)); const s = at(new T.Group(), 0, 5.1, 0); s.add(at(new T.Mesh(new T.CylinderGeometry(.05, .05, 4, 6), WHITE), 0, -2, 0), at(new T.Mesh(new T.SphereGeometry(.66, 22, 16), RED), 0, -4.3, 0), at(new T.Mesh(new T.SphereGeometry(.95, 18, 12), RHALO), 0, -4.3, 0), at(new T.Mesh(ring(.67, .07), WHITE), 0, -4.3, 0)); b.add(s); v.hz.push([q, s]); }
      if (q.k == 'prop') { b.add(at(new T.Mesh(new T.TorusGeometry(3.9, .1, 8, 50).rotateY(Math.PI / 2), WHITE), 0, 3.4, 0), at(new T.Mesh(new T.TorusGeometry(3.9, .3, 8, 50).rotateY(Math.PI / 2), HALO), 0, 3.4, 0)); const s = at(new T.Group(), 0, 3.4, 0); { const l = laser(7, 1.9); l.rotation.z = Math.PI / 2; v.ls.push(l); s.add(l); } s.add( new T.Mesh(new T.SphereGeometry(.5, 18, 12), WHITE)); b.add(s); v.hz.push([q, s]); }
    }
    if (p.walls) { const DC = ['#ff5fd2', '#45c8ff', '#ffe14a']; v.w = p.walls.map(w => {
      const b = at(new T.Group(), w.u, 0, 0), H = 4.7, E = p.d / 2; o.add(b); b.add(new T.Mesh(boxes([[0, H / 2, -E + .5, .4, H, 1.1], [0, H / 2, E - .5, .4, H, 1.1], [0, H / 2, -1.8, .4, H, .8], [0, H / 2, 1.8, .4, H, .8], [0, H - .55, 0, .4, 1.1, p.d]]), glow('#6b54e0', .35)), new T.Mesh(boxes([[0, H, 0, .5, .14, p.d], [0, 0, 0, .5, .1, p.d]]), WHITE));
      const lf = [0, 1, 2].map(i => { const h = at(new T.Group(), 0, 0, (i - 1) * 3.6 - 1.38), d = at(new T.Mesh(new T.RoundedBoxGeometry(.18, 3.5, 2.72, 1, .06), glow(DC[i], .5)), 0, 1.78, 1.38); h.add(d, at(new T.Mesh(new T.SphereGeometry(.13, 12, 8), WHITE), -.16, 1.7, 2.4), at(new T.Mesh(boxes([[-.11, 1.6, 0, .03, .1, 2.3], [-.11, -1.5, 0, .03, .1, 2.3], [-.11, 0, -1.12, .03, 3.1, .1], [-.11, 0, 1.12, .03, 3.1, .1]]), WHITE), 0, 1.78, 1.38)); b.add(h); return h; }); return [w, lf]; }); }
    if (p.kind == 'bridge') for (const s of [-1, 1]) o.add(at(new T.Mesh(boxes([[0, 1, 0, p.w, .1, .1], ...[0, 1, 2, 3, 4, 5, 6].map(i => [(i / 6 - .5) * (p.w - .2), .5, 0, .1, 1, .1])]), WHITE), 0, 0, s * p.d / 2));
    if (p.donut) { o.add(at(new T.Mesh(new T.TorusGeometry(p.w * .34, p.w * .15, 12, 34).rotateX(Math.PI / 2), m), 0, -.35, 0)); const S = []; for (let i = 0; i < 16; i++) { const a = i * 2.4; S.push([Math.cos(a) * p.w * (.22 + i % 3 * .1), .03, Math.sin(a) * p.w * (.22 + i % 3 * .1), .28, .08, .1]); } o.add(new T.Mesh(boxes(S), WHITE)); }
    if (p.gond) for (const s of [-1, 1]) o.add(at(new T.Mesh(boxes([[0, .9, 0, p.w, .1, .1], [-1.4, .45, 0, .1, .9, .1], [1.4, .45, 0, .1, .9, .1]]), WHITE), 0, 0, s * p.d / 2));
    if (p.kind == 'arena') { const L = []; if (!p.round) for (let i = -2; i <= 2; i++) L.push([i * 3.6, .01, 0, .08, .02, p.d - .6], [0, .01, i * 3.6, p.w - .6, .02, .08]); if (L.length) o.add(new T.Mesh(boxes(L), flat('#8f7bff'))); }
    if (p.post) o.add(at(new T.Mesh(new T.CylinderGeometry(1.05, 1.25, 2.4, 28), glow('#ff5fd2', .4)), 0, 1.2, 0), at(new T.Mesh(ring(1.08, .08), WHITE), 0, 2.4, 0), at(new T.Mesh(ring(1.25, .08), WHITE), 0, .06, 0));
    if (p.title) { const b = at(new T.Mesh(new T.PlaneGeometry(8.8, 2.2), flat('#ffffff', { map: sign([[p.title, 140, 128]], p.hue), transparent: true, depthWrite: false, side: 2 })), 3.6, 5.6, 0); b.rotation.y = -Math.PI / 2; o.add(b); }
    else if (p.kind == 'base') { o.add(at(new T.Mesh(ring(3.4, .09), WHITE), 0, .03, 0), at(new T.Mesh(ring(3.4, .3), HALO), 0, .03, 0)); const b = at(new T.Mesh(new T.PlaneGeometry(9.6, 2.4), flat('#ffffff', { map: sign([[p.prize ? 'Край! Нагоре по стълбата' : 'Сладкият парк', 130, 128]], '#3f8bff'), transparent: true, depthWrite: false, side: 2 })), 4.5, 6.4, 0); b.rotation.y = -Math.PI / 2; o.add(b);
      if (p.prize) { const q = v.star = at(new T.Group(), -1, 2, 0); q.add(new T.Mesh(new T.RoundedBoxGeometry(1.7, 1.5, 1.7, 2, .12), glow('#ff5fd2', .45)), new T.Mesh(boxes([[0, 0, 0, 1.76, 1.56, .34], [0, 0, 0, .34, 1.56, 1.76], [0, .86, 0, .9, .16, .3], [0, .86, 0, .3, .16, .9]]), WHITE)); q.base = 1.9; o.add(q); } }
    if (p.kind == 'up') for (const y of [.8, 1.8, 2.8]) o.add(at(new T.Mesh(ring(1.5 + y * .25, .06), WHITE), 0, y, 0), at(new T.Mesh(ring(1.5 + y * .25, .22), HALO), 0, y, 0));
    if (p.kind == 'vanish') o.add(v.ar = at(new T.Mesh(boxes([[.2, 0, 0, 1.1, .02, .16], [.62, 0, .16, .16, .02, .5], [.62, 0, -.16, .16, .02, .5]]), WHITE), 0, .02, 0));
    if (p.hub) o.add(at(new T.Mesh(new T.CylinderGeometry(.34, .42, .8, 20), WHITE), 0, .4, 0));
    if (p.kind == 'top') { const s = v.star = at(new T.Group(), 0, 4.2, 0), pt = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + Math.PI / 2, r = i % 2 ? .95 : 2.1; pt.push([Math.cos(a) * r, Math.sin(a) * r, 0]); } const q = []; for (let i = 0; i < 10; i++) { q.push(0, 0, .65, ...pt[i], ...pt[(i + 1) % 10]); q.push(0, 0, -.65, ...pt[(i + 1) % 10], ...pt[i]); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(q), 3)); G.computeVertexNormals(); s.add(new T.Mesh(G, glow('#ffcf1f', .5))); o.add(s, at(new T.Mesh(new T.CylinderGeometry(.9, 1.5, 1.3, 30), glow('#ff5fd2', .4)), 0, .65, 0)); for (const [y, r] of [[2.4, 3.2], [4.2, 3.6], [6, 3.2]]) o.add(at(new T.Mesh(ring(r, .07), WHITE), 0, y, 0)); o.add(at(new T.Mesh(new T.CylinderGeometry(2.2, .3, 7, 16), dark), 0, -4.8, 0)); }
    g.add(o); views.push(v);
  }
  // Стрелките на часовниците
  const spins = W.spins.map(q => { const o = at(new T.Group(), q.x, q.y, q.z), H = q.hands.map(b => { const a = new T.Group(), L = b.len, sd = b.two ? [1, -1] : [1]; { const l = laser(b.two ? L * 2 : L, q.big ? 1.7 : 1.15, b.two ? 0 : L / 2); lasers.push([q, l]); a.add(l); } for (const s of sd) { const t = at(new T.Mesh(new T.ConeGeometry(q.big ? .75 : .4, q.big ? 1.6 : .8, 4).rotateZ(-s * Math.PI / 2), RED), s * (L - (q.big ? .5 : .25)), 0, 0); t.scale.y = .35; a.add(t); } o.add(a); return a; });
    if (q.big) { o.add(at(new T.Mesh(new T.CylinderGeometry(.6, .9, q.y, 16), dark), 0, -q.y / 2, 0), new T.Mesh(new T.CylinderGeometry(.9, .9, .9, 24), WHITE)); const f = [], R = q.hands[0].len + 1.5; o.add(at(new T.Mesh(ring(R, .16), WHITE), 0, -4, 0), at(new T.Mesh(ring(R, .55), HALO), 0, -4, 0)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, k = new T.Mesh(boxes([[R - 1.4, -4, 0, i % 3 ? 1.3 : 2.4, .16, i % 3 ? .25 : .5]]), WHITE); k.rotation.y = a; o.add(k); } }
    g.add(o); return [q, H, o]; });
  const orbs = [0, 1, 2].map(() => { const o = new T.Group(); o.add(new T.Mesh(new T.SphereGeometry(.42, 20, 14), flat('#ffffff')), new T.Mesh(new T.SphereGeometry(.75, 18, 12), flat('#5affea', { transparent: true, opacity: .4, blending: 2, depthWrite: false })), at(new T.Mesh(ring(.8, .05), WHITE), 0, -.85, 0)); g.add(o); return o; });
  for (const c of W.slides) g.add(slideMesh(c));
  // Сините кръгове към Долния парк
  const BL = flat('#4fb4ff'), BH = flat('#3f8bff', { transparent: true, opacity: .5, blending: 2, depthWrite: false }), dives = W.dives.map(q => { const o = at(new T.Group(), q.x, q.y, q.z), a = at(new T.Mesh(boxes([[-.16, 0, 0, .5, .05, .13], [.16, 0, 0, .5, .05, .13]]), WHITE), 0, .06, 0); o.add(at(new T.Mesh(new T.CylinderGeometry(.85, .85, .06, 30), glow(q.hue || '#1f5fff', .6)), 0, .03, 0), at(new T.Mesh(ring(.87, .07), WHITE), 0, .06, 0)); const r = [0, 1, 2].map(i => { const m = new T.Mesh(ring(.8, .035), q.hue ? flat(q.hue) : BL); o.add(m); return m; }); const l = at(new T.Mesh(new T.CylinderGeometry(.8, .8, 2.6, 24, 1, true), q.hue ? flat(q.hue, { transparent: true, opacity: .4, blending: 2, depthWrite: false }) : BH), 0, 1.3, 0); o.add(l); if (q.name) { const b = at(new T.Mesh(new T.PlaneGeometry(q.act == 'go' ? 3.8 : 2.8, q.act == 'go' ? .95 : .7), flat('#ffffff', { map: sign([[q.name, 150, 128]], q.hue), transparent: true, depthWrite: false, side: 2 })), 0, 3, 0); o.add(b); o.sg = b; } g.add(o); return [q, o, r, l]; });
  const gg = new T.OctahedronGeometry(.42), gm = glow('#5ff4ff', .7), gh = flat('#7ff6ff', { transparent: true, opacity: .25, blending: 2, depthWrite: false }), gems = W.gems.map(q => { const o = at(new T.Group(), q.x, q.y, q.z); o.add(new T.Mesh(gg, gm), new T.Mesh(new T.SphereGeometry(.7, 14, 10), gh), new T.Mesh(ring(.56, .035), WHITE)); g.add(o); return [q, o]; });
  const pk = parkDraw(W); g.add(pk);
  g.userData.flag = i => { const f = flags[i]; if (f) { f.color.set('#3dff8a'); f.emissive.set('#3dff8a'); f.emissiveIntensity = .75; } };
  g.userData.tick = (t, ti, S, eye) => {
    pulse(t); pk.userData.tick(t, ti, S, eye);
    for (const [q, l] of lasers) { l.visible = Math.hypot(q.x - eye.x, q.z - eye.z) < 130; if (l.visible && Math.hypot(q.x - eye.x, q.z - eye.z) < 55) l.flick(); }
    for (const { p, o, m, rim, halo, ball, zap, hz, w, star, ar, ls, sign: v0 } of views) {
      const d = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z); o.visible = d < (p.w > 12 || p.kind == 'cp' ? 190 : 120) && (p.on || p.tt > 0 && p.tt < 1.3); if (p.kind == 'link' && S && S.zone == LOW && !(S.ride && S.ride.k == 'ladder')) o.visible = false;   // щом слезеш, стълбите изчезват
      if (!o.visible) continue;
      o.position.set(p.x, p.y, p.z); if (d < 45) for (const l of ls) l.flick();
      if (p.kind == 'vanish') { if (p.on) { const k = p.tt / .5; if (p.tt) { o.position.x += Math.sin(t * 70) * .05; m.emissiveIntensity = .3 + k; } else m.emissiveIntensity = .3; m.opacity = rim.opacity = 1; ar.visible = !p.tt; } else { const k = p.tt - .5; o.position.y -= 9 * k * k; m.opacity = rim.opacity = Math.max(0, 1 - k / .7); ar.visible = false; } }
      if (p.kind == 'key') m.emissiveIntensity = .3 + .9 * Math.max(0, 1 - (ti - (p.hit == null ? -9 : p.hit)) * 2);
      if (p.kind == 'tile') { m.color.set(TILE[p.col][1]); m.emissive.copy(m.color); const Q = S && S.game; m.emissiveIntensity = Q && Q.ph && p.col == Q.col ? .55 + .3 * Math.sin(t * 9) : .25; }
      if (p.kind == 'glass') { if (!p.on) { const k = p.tt; o.position.y -= 14 * k * k; o.rotation.z = k * 1.4; m.opacity = Math.max(0, .5 - k * .45); rim.opacity = Math.max(0, 1 - k); } else { m.color.set(p.lit ? '#57ff9d' : '#7fe9ff'); m.opacity = p.lit ? .6 : .38; } }
      if (p.kind == 'ghost') { const k = S ? Math.max(0, Math.min(1, (10 - Math.hypot(p.x - S.x, p.z - S.z)) / 4)) * (Math.abs(p.y - S.y) < 6 ? 1 : 0) : 0; m.opacity += (k * .75 - m.opacity) * .15; rim.opacity = m.opacity; halo.opacity = m.opacity * .25; if (m.opacity < .02) o.visible = false; }
      if (ball && S && S.g == p) { ball.rotation.x += S.vz * .012; ball.rotation.z -= S.vx * .012; }
      if (zap) zap.forEach((q, i) => q.scale.setScalar(1 + Math.sin(t * 9 + i) * .05));
      for (const [q, s, em] of hz) if (em) { const k = gateAt(q, ti); s.visible = k == 2; em.emissiveIntensity = k == 2 ? 1 : k ? .5 + .5 * Math.sin(t * 40) : .05; } else s.rotation.x = q.k == 'prop' ? -propAt(q, ti) : -Math.asin(ballAt(q, ti) / 4.3);
      if (w) for (const [q, L] of w) L.forEach((h, i) => { h.rotation.y = i == q.ok ? q.open * 1.5 : i == q.bad && q.hit < .5 ? Math.sin(q.hit * 50) * .12 * (1 - q.hit * 2) : 0; });
      if (v0 && p.cp === 0) v0.visible = !!S;
      if (star) { star.rotation.y = t * 1.4; star.position.y = (star.base || 4.2) + Math.sin(t * 2) * .2; }
    }
    for (const [q, o, r, l] of dives) { o.visible = Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z) < 70; if (!o.visible) continue; if (q.p.on === 0) { o.visible = false; continue; } if (o.sg) o.sg.rotation.y = Math.atan2(eye.x - q.x, eye.z - q.z); const on = S && S.dive && S.pad == q ? S.dive / .75 : 0; r.forEach((m, i) => { m.position.y = 2.6 - (t * .5 + i / 3) % 1 * 2.5; }); l.scale.set(1 + on * .3, 1 + on, 1 + on * .3); }
    for (const [q, H] of spins) H.forEach((a, i) => a.rotation.y = -(q.ang == null ? ti * q.hands[i].s + q.hands[i].ph : q.ang));
    for (const [q, , o] of spins) o.visible = !q.off;
    const GO = S && S.game && S.game.orbs || []; orbs.forEach((o, i) => { const q = GO[i]; o.visible = !!q; if (!q) return; o.position.set(q.x, q.y + Math.sin(t * 4 + i) * .15, q.z); o.scale.setScalar(q.gold ? 1.5 : 1); o.children[0].material.color.set(q.gold ? '#ffd23f' : '#ffffff'); o.children[1].material.color.set(q.gold ? '#ffb300' : '#5affea'); });
    for (const [q, o] of gems) { o.visible = !(S && S.got.has(q.i)) && Math.hypot(q.x - eye.x, q.y - eye.y, q.z - eye.z) < 90; if (o.visible) { o.rotation.y = t * 2; const k = q.p; o.position.set(q.x + (k ? k.x - k.x0 : 0), q.y + (k ? k.y - k.y0 : 0) + Math.sin(t * 2.4 + q.i) * .14, q.z + (k ? k.z - k.z0 : 0)); } }
  };
  return g;
}
