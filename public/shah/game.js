import * as R from './rules.js';
import { piece } from './pieces.js';
import { NAME, HOW, cap, why, stuck, lessons } from './words.js';

const $ = id => document.getElementById(id);
const KEY = 'hopsy-shah', board = $('board'), msg = $('msg');
const SQ = s => 'abcdefgh'[s & 7] + (8 - (s >> 3));
const pal = t => t === 'w' ? 'белите' : 'черните';
const calm = matchMedia('(prefers-reduced-motion:reduce)');

let games, moves, opt = { beg: true, face: false };
let sel = -1, wait = null, bad = [], arrow = null, note = null; // note: { h, p, c, warn, ask }
const g = () => games[games.length - 1];

function load() {
  games = [R.start()]; moves = [];
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (!d) return;
    opt = { beg: d.beg !== false, face: !!d.face };
    for (const [from, to, promo] of d.moves) {
      const m = R.legalFrom(g(), from).find(m => m.to === to && (m.promo || '') === (promo || ''));
      if (!m) break;
      games.push(R.apply(g(), m)); moves.push(m);
    }
  } catch { }
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...opt, moves: moves.map(m => [m.from, m.to, m.promo || '']) })); } catch { } };
const over = () => R.result(g(), games.map(R.key));

/* Дъската */
for (let s = 0; s < 64; s++) {
  const b = document.createElement('button');
  if ((s >> 3) + s & 1) b.className = 'k';
  board.append(b);
}
const cells = [...board.children];
board.insertAdjacentHTML('beforeend', '<svg id="arrow" viewBox="0 0 80 80" aria-hidden="true"></svg>');
const mid = s => [(s & 7) * 10 + 5, (s >> 3) * 10 + 5];

function draw() {
  const now = g(), end = over(), shown = wait ? R.apply(now, wait) : now, t = now.turn;
  const last = wait || moves[moves.length - 1], check = !wait && R.inCheck(now);
  const can = sel >= 0 && opt.beg ? R.legalFrom(now, sel) : [];
  const afraid = new Set();
  if (opt.beg && !end && !wait) {
    R.threats(now).forEach(x => afraid.add(x.victim));
    if (check) afraid.add(R.kingAt(now.b, t));
    else R.threats({ ...now, turn: R.other(t), ep: -1 }).forEach(x => afraid.add(x.victim));
  } else if (wait) R.threats(shown).forEach(x => afraid.add(x.victim));
  const rescue = opt.beg && check && !end && sel < 0 ? new Set(R.legal(now).map(m => m.from)) : new Set();
  cells.forEach((c, s) => {
    const p = shown.b[s], hit = can.find(m => m.to === s);
    c.className = [(s >> 3) + s & 1 ? 'k' : '', last && (last.from === s || last.to === s) ? 'last' : '', s === sel ? 'sel' : '',
      check && s === R.kingAt(now.b, t) ? 'chk' : '', bad.includes(s) ? 'bad' : '', hit ? 'can' : '',
      hit && R.taken(now, hit) >= 0 ? 'eat' : '', rescue.has(s) ? 'help' : ''].filter(Boolean).join(' ');
    c.innerHTML = ((s & 7) === 0 ? `<i class="n">${8 - (s >> 3)}</i>` : '') + (s > 55 ? `<i class="l">${'abcdefgh'[s & 7]}</i>` : '') + (p === '.' ? '' : piece(p, afraid.has(s)));
    const [adj] = p === '.' ? [''] : [NAME[R.kind(p)].f ? (R.side(p) === 'w' ? 'бяла' : 'черна') : (R.side(p) === 'w' ? 'бял' : 'черен')];
    c.setAttribute('aria-label', SQ(s) + (p === '.' ? '' : `, ${adj} ${NAME[R.kind(p)].n}`) + (hit ? ', може да се ходи тук' : ''));
  });
  board.className = (opt.face ? 'face' : '') + (end ? ' no' : '');
  if (end === 'mate') { const k = cells[R.kingAt(now.b, t)].querySelector('.pc'); k.getBoundingClientRect(); k.classList.add('down'); }
  $('arrow').innerHTML = '';
  if (arrow) {
    const [[x, y], [u, v]] = arrow.map(mid), n = Math.hypot(u - x, v - y), i = (u - x) / n, j = (v - y) / n, a = u - i * 3, b = v - j * 3;
    const line = `M${x + i * 3} ${y + j * 3}L${a - i * 2} ${b - j * 2}`, head = `M${a} ${b}l${-i * 3.5 - j * 2.2} ${-j * 3.5 + i * 2.2}l${j * 4.4} ${-i * 4.4}z`;
    $('arrow').innerHTML = `<g stroke="#fff" stroke-width="2.600" stroke-linejoin="round" fill="none"><path d="${line}"/><path d="${head}"/></g><path d="${line}" stroke="#d92f3a" stroke-width="1.400"/><path d="${head}" fill="#d92f3a"/>`;
  }
  for (const [id, c] of [['top', 'b'], ['bot', 'w']]) {
    $(id).className = `who ${c}${!end && t === c ? ' on' : ''}${end === 'mate' && t !== c || end && end !== 'mate' ? ' on' : ''}${c === 'b' && opt.face ? ' turned' : ''}`;
    const lost = games.slice(1).flatMap((_, i) => { const x = R.taken(games[i], moves[i]); return x >= 0 && R.side(games[i].b[x]) !== c ? [games[i].b[x]] : []; });
    lost.sort((a, b) => R.VALUE[R.kind(b)] - R.VALUE[R.kind(a)]);
    $(id).lastElementChild.innerHTML = lost.map(p => piece(p)).join('');
  }
  $('beg').setAttribute('aria-checked', opt.beg); $('face').setAttribute('aria-checked', opt.face);
  $('undo').disabled = !moves.length;
  say(end, check);
}

/* Картата с обяснението */
function say(end, check) {
  const now = g(), t = now.turn, king = t === 'w' ? 'K' : 'k';
  let n = note;
  if (!n && end) {
    const again = [['Нова игра', reset, 1]];
    n = end === 'mate' ? { h: `Мат! Печелят ${pal(R.other(t))}.`, p: `Царят на ${pal(t)} е в шах и няма как да се спаси.`, c: t === 'w' ? 'k' : 'K', ask: again }
      : { h: 'Равенство!', p: { stalemate: `Това е пат: ${pal(t)} не са в шах, но нямат нито един позволен ход.`, material: 'Останалите фигури не стигат, за да направи някой мат.', fifty: 'Вече 50 хода никой не е взел фигура и не е местил пешка.', repeat: 'Едно и също положение се повтори три пъти.' }[end], c: king, ask: again };
  } else if (!n && sel >= 0 && opt.beg) {
    const k = R.kind(now.b[sel]), ms = R.legalFrom(now, sel), eats = [...new Set(ms.filter(m => R.taken(now, m) >= 0).map(m => NAME[R.kind(now.b[R.taken(now, m)])].o))];
    let p = HOW[k];
    if (ms.some(m => m.castle)) p += ' Сега може и рокада: две полета настрани, а топът застава до него.';
    if (ms.some(m => m.ep !== undefined)) p += ' Може да вземе и пешката, която току-що мина покрай нея с две полета.';
    else if (eats.length) p += ` Сега може да вземе ${eats.join(' или ')}.`;
    n = { h: cap(NAME[k].n), p, c: now.b[sel] };
  } else if (!n && check) {
    const a = R.attackers(now.b, R.kingAt(now.b, t), R.other(t));
    n = { h: `Шах на ${pal(t)}!`, c: king, p: !opt.beg ? 'Спасете царя.' : `${cap(NAME[R.kind(now.b[a[0]])].s)} напада царя ти. ` + (a.length > 1 ? 'Нападат го две фигури, затова трябва да го преместиш.' : 'Оградените фигури могат да го спасят.') };
  } else if (!n) {
    const x = opt.beg && R.threats({ ...now, turn: R.other(t), ep: -1 })[0];
    n = { h: `На ход са ${pal(t)}`, c: x ? now.b[x.victim] : king, p: !opt.beg ? '' : x ? `Пази ${NAME[R.kind(now.b[x.victim])].o}! ${cap(NAME[R.kind(now.b[x.m.from])].s)} може да ${NAME[R.kind(now.b[x.victim])].f ? 'я' : 'го'} вземе.` : 'Докосни фигура и ще видиш накъде може да ходи.' };
  }
  msg.className = (n.warn ? 'warn' : '') + (opt.face && t === 'b' && !end ? ' turned' : '');
  msg.innerHTML = `${piece(n.c, !!n.warn || check && !end)}<div><h2>${n.h}</h2>${n.p ? `<p>${n.p}</p>` : ''}</div>${n.ask ? '<div id="ask"></div>' : ''}`;
  n.ask?.forEach(([label, fn, main]) => {
    const b = document.createElement('button');
    b.className = 'btn' + (main ? ' main' : ''); b.innerHTML = label.svg || label; if (label.svg) b.setAttribute('aria-label', label.n);
    b.onclick = fn; $('ask').append(b);
  });
}
const clear = () => { sel = -1; wait = null; bad = []; arrow = null; note = null; };

/* Ходене */
function pick(s) {
  const now = g(), p = now.b[s];
  clear();
  if (p === '.') return draw();
  if (R.side(p) !== now.turn) {
    if (opt.beg) { bad = [s]; note = { h: `Сега са на ход ${pal(now.turn)}`, p: `Това е фигура на ${pal(R.other(now.turn))}. Избери своя.`, c: p }; }
    return draw();
  }
  if (opt.beg && !R.legalFrom(now, s).length) { const x = stuck(now, s); bad = [s]; arrow = x.arrow; note = { ...x, c: p }; return draw(); }
  sel = s; draw();
}
function go(from, to, slid) {
  const now = g(), ms = R.legalFrom(now, from).filter(m => m.to === to);
  clear();
  if (!ms.length) {
    if (opt.beg) { const x = why(now, from, to); bad = [to]; arrow = x.arrow; note = { ...x, c: now.b[from], warn: 1 }; }
    else note = { h: 'Този ход не е позволен', p: '', c: now.b[from] };
    sel = from; draw();
    cells[from].querySelector('.pc')?.classList.add('shake');
    return;
  }
  if (ms.length > 1) {
    sel = from;
    note = { h: 'Пешката стигна до края!', p: 'В какво да се превърне?', c: now.b[from], ask: ms.map(m => { const c = now.turn === 'w' ? m.promo.toUpperCase() : m.promo; return [{ svg: piece(c), n: NAME[m.promo].n }, () => { clear(); check(m); }]; }) };
    return draw();
  }
  check(ms[0], slid);
}
function check(m, slid) {
  const d = opt.beg && R.danger(g(), m);
  if (!d) return commit(m, slid);
  const now = g(), after = R.apply(now, m), a = d.mate || d.m;
  wait = m;
  const foe = cap(NAME[R.kind(after.b[a.from])].s);
  if (d.mate) { arrow = [a.from, a.to]; note = { h: 'Внимавай, ще ти направят мат!', p: `${foe} може да дойде тук и играта свършва.` }; }
  else { const v = NAME[R.kind(after.b[d.victim])]; arrow = [a.from, d.victim]; note = { h: 'Сигурен ли си?', p: `След този ход ${foe.toLowerCase()} може да вземе ${v.o} ти.` }; }
  Object.assign(note, { c: now.b[m.from], warn: 1, ask: [['Избирам друг ход', () => { clear(); draw(); }, 1], ['Играя така', () => commit(m, 1)]] });
  draw(); if (!slid) slide(m);
}
function commit(m, slid) {
  clear(); games.push(R.apply(g(), m)); moves.push(m); save(); draw();
  if (!slid) slide(m);
  if (m.castle) slide(m.castle === 'k' ? { from: m.to + 1, to: m.to - 1 } : { from: m.to - 2, to: m.to + 1 });
}
function slide({ from, to }) {
  const el = cells[to].querySelector('.pc'), w = cells[0].offsetWidth;
  if (!el || calm.matches) return;
  cells[to].style.zIndex = 4;
  el.animate([{ translate: `${((from & 7) - (to & 7)) * w}px ${((from >> 3) - (to >> 3)) * w}px` }, { translate: '0 0' }], { duration: 190, easing: 'ease-out' }).onfinish = () => cells[to].style.zIndex = '';
}
function tap(s) {
  if (over()) return;
  const now = g(), from = sel;
  if (wait) { clear(); return pick(s); }
  if (from < 0) return pick(s);
  if (s === from) { clear(); return draw(); }
  if (R.side(now.b[s]) === now.turn) return pick(s);
  go(from, s);
}
function reset() { clear(); games = [R.start()]; moves = []; save(); draw(); }

/* Пръст, мишка и клавиатура */
let drag = null;
const at = e => cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)?.closest('#board button'));
board.addEventListener('pointerdown', e => {
  const s = cells.indexOf(e.target.closest('button'));
  if (s < 0 || e.button || drag || over()) return;
  drag = { s, id: e.pointerId, x: e.clientX, y: e.clientY, was: sel === s };
  if (!wait && R.side(g().b[s]) === g().turn && sel !== s) { pick(s); drag.fresh = true; }
  board.setPointerCapture?.(e.pointerId);
});
board.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || sel !== drag.s) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on && Math.hypot(dx, dy) < 9) return;
  drag.on = true;
  const el = cells[drag.s].querySelector('.pc');
  el.classList.add('held'); cells[drag.s].style.zIndex = 6; el.style.translate = `${dx}px ${dy}px`;
});
board.addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag, s = at(e); drag = null; cells[d.s].style.zIndex = '';
  if (d.on) { if (s >= 0 && s !== d.s) go(d.s, s, 1); else draw(); } else if (!d.fresh) tap(d.s);
});
board.addEventListener('pointercancel', () => { if (drag) { cells[drag.s].style.zIndex = ''; drag = null; draw(); } });
board.addEventListener('click', e => { if (!e.detail) { const s = cells.indexOf(e.target.closest('button')); if (s >= 0) tap(s); } });
board.addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key], s = cells.indexOf(document.activeElement);
  if (!d || s < 0) return;
  e.preventDefault(); if (Math.abs(d) === 8 || (s >> 3) === (s + d >> 3)) cells[s + d]?.focus();
});

$('undo').onclick = () => { if (wait) clear(); else { clear(); if (moves.length) { games.pop(); moves.pop(); save(); } } draw(); };
$('new').onclick = () => {
  if (!moves.length || over()) return reset();
  clear(); note = { h: 'Започвате нова игра?', p: 'Сегашната ще се изтрие.', c: g().turn === 'w' ? 'K' : 'k', ask: [['Да, нова игра', reset, 1], ['Не, продължаваме', () => { clear(); draw(); }]] }; draw();
};
for (const k of ['beg', 'face']) $(k).onclick = () => { opt[k] = !opt[k]; clear(); save(); draw(); };
$('learn').onclick = () => { const b = $('book'); if (!b.innerHTML) { b.innerHTML = lessons(); b.querySelector('button').onclick = () => b.close(); } b.showModal(); b.scrollTop = 0; };

load(); draw();
