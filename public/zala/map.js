// Картата: малка горе вдясно, голяма при докосване. На пода показва игрите, а горе трасето и чекпойнтите
import { HUE } from './draw.js';
import { ZONES, GAMES, LOW } from './hall.js';

const X0 = -92, Z0 = -74, MW = 218, MH = 170;   // целият под, с малко поле
export const RATIO = MW / MH;
const ICON = { 'Повтори светлините': '💡', 'Лазерната писта': '⚡', 'Шоколадовото влакче': '🚂', 'Бягай от лавата': '🌋', 'Криеница': '🤖' };
const places = W => W.places = W.places || [
  ...W.park.spots.map(q => ({ i: ICON[q.n] || '⭐', n: q.n, x: q.x, z: q.z, hue: q.hue })),
  { i: '✨', n: GAMES.orbs[0], x: W.arenas.orbs.x, z: W.arenas.orbs.z, hue: GAMES.orbs[1] }, { i: '🪢', n: GAMES.rope[0], x: W.arenas.rope.x, z: W.arenas.rope.z, hue: GAMES.rope[1] },
  { i: '🎁', n: 'Трасе с подарък', x: W.lend.x, z: W.lend.z, hue: '#3f8bff', from: W.base }];
const down = s => s.zone == LOW;
// Най-близкото място до героя
const near = s => places(s.W).map(q => [Math.hypot(q.x - s.x, q.z - s.z), q]).sort((a, b) => a[0] - b[0])[0];

export function drawMap(cv, s, t, big) {
  const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  if (cv.width != Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const c = cv.getContext('2d'), k = w / MW, W = s.W, X = x => (x - X0) * k, Y = z => (z - Z0) * k, u = big ? Math.max(1, w / 420) : 1;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round';
  const dot = (x, z, r, f, e) => { c.beginPath(); c.arc(X(x), Y(z), r, 0, 7); c.fillStyle = f; c.fill(); if (e) { c.strokeStyle = e; c.lineWidth = big ? 2 : 1.5; c.stroke(); } };
  if (down(s)) {
    c.strokeStyle = '#a0643f'; c.lineWidth = big ? 4 : 2; c.beginPath(); for (let i = 0; i <= 90; i++) { const p = W.park.track.pos(i / 90 * W.park.track.len); c.lineTo(X(p[0]), Y(p[2])); } c.stroke();
    c.strokeStyle = '#3f8bff'; c.lineWidth = big ? 5 : 3; c.beginPath(); c.moveTo(X(W.base.x), Y(W.base.z)); c.lineTo(X(W.lend.x), Y(W.lend.z)); c.stroke();
    if (big) for (const g of W.gems) if (g.y < 14 && W.low.some(p => Math.hypot(p.x - g.x, p.z - g.z) < 16 && p.kind != 'floor' && Math.abs(p.y - g.y) < 4) && !s.got.has(g.i)) dot(g.x, g.z, 3, '#5ff4ff');
    for (const q of W.dives) if (q.act == 'up') { const r = big ? 8 * u : 3; dot(q.x, q.z, r, '#1f6bff', '#fff'); if (big) { const x = X(q.x), y = Y(q.z), a = r * .5; c.beginPath(); c.moveTo(x, y + a); c.lineTo(x, y - a); c.moveTo(x - a * .8, y - a * .1); c.lineTo(x, y - a); c.lineTo(x + a * .8, y - a * .1); c.stroke(); } }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const q of places(W)) { const r = big ? 15 * u : 7; dot(q.x, q.z, r, '#150d3b', q.hue); c.font = `${r * 1.25}px system-ui,sans-serif`; c.fillStyle = '#fff'; c.fillText(q.i, X(q.x), Y(q.z) + r * .1); }
  } else {
    const R = W.route; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; c.strokeStyle = HUE[b.zone]; c.globalAlpha = b.i <= W.cps[s.cp] ? 1 : .55; c.lineWidth = big ? 5 : 2.5; c.beginPath(); c.moveTo(X(a.x), Y(a.z)); c.lineTo(X(b.x), Y(b.z)); c.stroke(); } c.globalAlpha = 1;
    W.cps.forEach((i, n) => { const p = W.P[i], next = n == s.cp + 1; dot(p.x, p.z, (big ? 6 * u : 2.6) * (next ? 1.25 + .25 * Math.sin(t * 5) : 1), n <= s.cp ? '#3dff8a' : next ? '#ffd23f' : '#6a5fc0', '#fff'); });
    const r = big ? 13 * u : 6; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 5 * Math.PI - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(X(W.top.x) + Math.cos(a) * q, Y(W.top.z) + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#150d3b'; c.lineWidth = 1.5; c.stroke();
  }
  // Ти: стрелка, която сочи накъде гледаш
  const m = big ? 12 * u : 7; c.save(); c.translate(X(s.x), Y(s.z)); c.globalAlpha = .35; c.fillStyle = '#ff2d8a'; c.beginPath(); c.arc(0, 0, m * (1.5 + .35 * Math.sin(t * 4)), 0, 7); c.fill(); c.globalAlpha = 1; c.rotate(s.face);
  c.beginPath(); c.moveTo(m * 1.15, 0); c.lineTo(-m * .8, m * .8); c.lineTo(-m * .35, 0); c.lineTo(-m * .8, -m * .8); c.closePath(); c.fillStyle = '#ff2d8a'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = big ? 3 : 2; c.stroke(); c.restore();
}
// Какво има наоколо: думите под голямата карта
export function mapInfo(s, best) {
  const W = s.W, li = (i, n, x = '', on) => `<li${on ? ' class="on"' : ''}><i>${i}</i><span>${n}${x ? `<small>${x}</small>` : ''}</span></li>`, sw = c => `<b style="background:${c}"></b>`;
  if (down(s)) { const [far, q] = near(s); return ['Ти си на пода', places(W).map(p => { const g = Object.keys(GAMES).find(k => GAMES[k][0] == p.n); return li(p.i, p.n, p == q && far < 22 ? 'Ти си тук!' : g && best[g] ? 'Рекорд: ' + best[g] : '', p == q && far < 22); }).join('') + li(sw('#1f6bff'), 'Син кръг: нагоре')]; }
  const zs = [...new Set(W.route.map(p => p.zone))];
  return [`Чекпойнт ${s.cp + 1} от ${W.cps.length}`, (W.lv ? '' : zs.map(z => li(sw(HUE[z]), ZONES[z][0], z == s.zone ? 'Ти си тук!' : '', z == s.zone)).join('')) + li(sw('#3dff8a'), 'Минат чекпойнт') + li(sw('#ffd23f'), 'Следващ чекпойнт') + li('⭐', 'Краят')];
}
