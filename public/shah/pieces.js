// Фигурите са рисувани за Hopsy Box. Поле 100x100, цветовете идват от CSS (.pc.w и .pc.b).
const BASE = '<rect class="o" x="21" y="79" width="58" height="14" rx="6"/>';
const BODY = {
  p: '<path class="o" d="M39 50q2 18-10 30h42Q59 68 61 50z"/><circle class="o" cx="50" cy="37" r="20"/>',
  r: '<path class="o" d="M24 13h14v10h6V13h12v10h6V13h14v24l-9 9 4 34H29l4-34-9-9z"/><path class="l" d="M34 45h32"/>',
  b: '<path class="o" d="M39 60h22l8 20H31z"/><path class="o" d="M50 14c24 17 25 37 13 49H37C25 51 26 31 50 14z"/><circle class="o" cx="50" cy="11" r="6"/><path class="l" d="m62 22-9 13"/>',
  q: '<path class="o" d="m17 30 15 18 3-28 15 24 15-24 3 28 15-18-10 50H27z"/><g class="g"><circle cx="16" cy="27" r="6"/><circle cx="35" cy="17" r="6"/><circle cx="65" cy="17" r="6"/><circle cx="84" cy="27" r="6"/></g>',
  k: '<path class="x" d="M50 5v24M40 14h20"/><path class="o" d="M50 32c9-11 35-8 33 12-1 14-11 19-13 36H30c-2-17-12-22-13-36-2-20 24-23 33-12z"/>',
  n: '<path class="o" d="M32 80c0-17 15-21 15-32-9 3-13 13-22 12-10-1-11-12-6-18l15-18 2-15 12 9c26 1 34 28 30 62z"/><path class="l" d="M58 25c12 7 16 21 15 38M24 50h1"/>',
};
const AT = { p: [50, 37], r: [50, 60], b: [50, 50], q: [50, 61], k: [50, 55] };

/** c: буквата на фигурата; afraid: може да бъде взета. */
export function piece(c, afraid = false, cls = '') {
  const k = c.toLowerCase(), t = c < 'a' ? 'w' : 'b';
  let face;
  if (k === 'n') face = `<circle class="e" cx="41" cy="34" r="4.500"/>${afraid ? '<path class="l" d="m35 28 9-5"/>' : ''}`;
  else {
    const [x, y] = AT[k];
    face = `<circle class="e" cx="${x - 9}" cy="${y - 2}" r="4"/><circle class="e" cx="${x + 9}" cy="${y - 2}" r="4"/>` + (afraid
      ? `<path class="l" d="m${x - 15} ${y - 9} 8-4M${x + 15} ${y - 9}l-8-4"/><ellipse class="e" cx="${x}" cy="${y + 9}" rx="4" ry="5"/>`
      : `<path class="l" d="M${x - 6} ${y + 6}q6 6 12 0"/>`);
  }
  const drop = afraid ? '<path class="d" d="M84 40q11 15 0 19-11-4 0-19z"/>' : '';
  return `<svg class="pc ${t} ${cls}" viewBox="0 0 100 100" aria-hidden="true">${BODY[k]}${BASE}${face}${drop}</svg>`;
}
