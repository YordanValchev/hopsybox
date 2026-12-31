// Паркур парк: една игра с две площадки. Тук се избира къде се играе; героят е общ
import { run as tower } from './game.js';
import { run as hall } from '../zala/game.js';

const KEY = 'park-1', app = document.getElementById('app'), PLACES = {
  kula: ['Кулата', tower, `<svg viewBox="0 0 200 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#3a2f9c" d="M0 0h200v92H0z"/><path fill="#ff9ec4" opacity=".55" d="M0 58h200v34H0z"/><path fill="#5b49c9" d="M78 14h44v78H78z"/><g fill="#ffe27a"><rect x="86" y="24" width="8" height="13" rx="4"/><rect x="106" y="24" width="8" height="13" rx="4"/><rect x="96" y="56" width="8" height="13" rx="4"/></g><g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M76 46h48M76 78h48"/></g><g stroke="#fff" stroke-width="2.500"><rect x="26" y="70" width="38" height="10" rx="3" fill="#4dff9d"/><rect x="132" y="56" width="38" height="10" rx="3" fill="#ffe14a"/><rect x="38" y="36" width="32" height="10" rx="3" fill="#ff5fd2"/></g><path fill="#ffd23f" stroke="#fff" stroke-width="2" d="m100 0 4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z"/></svg>`],
  zala: ['Неоновата зала', hall, `<svg viewBox="0 0 200 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#150d3b" d="M0 0h200v92H0z"/><g fill="none" stroke-width="2"><path stroke="#b07bff" d="M0 18h200M30 0 0 30M170 0l30 30"/><path stroke="#45c8ff" d="M0 8h200"/></g><g stroke="#fff" stroke-width="1.500"><path fill="#7a50c0" d="M-4 76h52v20H-4z"/><path fill="#2f7f9a" d="M48 76h52v20H48z"/><path fill="#a8407f" d="M100 76h52v20h-52z"/><path fill="#2f8a5c" d="M152 76h52v20h-52z"/></g><g stroke="#fff" stroke-width="2.500"><rect x="16" y="56" width="40" height="10" rx="3" fill="#ff5fd2"/><rect x="82" y="48" width="38" height="10" rx="3" fill="#45c8ff"/><rect x="146" y="36" width="40" height="10" rx="3" fill="#ffe14a"/></g><path stroke="#ff0022" stroke-width="7" stroke-linecap="round" d="m66 40 70-24"/><path stroke="#ffb0a8" stroke-width="2" stroke-linecap="round" d="m66 40 70-24"/><path fill="#5ff4ff" stroke="#fff" stroke-width="2" d="m166 12 7 9-7 9-7-9z"/></svg>`],
};
const page = zala => `<div id="stage">
<canvas id="cv" aria-label="Героят на светеща площадка"></canvas>
<h1 id="ttl">Паркур парк</h1>
<div id="hud" class="p">${zala ? `<span><svg width="17" height="20" viewBox="0 0 17 20" aria-label="Чекпойнт"><path d="M2 1v18" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><path fill="#4dffb0" d="M4 2h12l-3 4 3 4H4z"/></svg> <b id="hs"></b></span><span id="hg"></span>` : '<span id="hs"></span>'}<span id="ht"></span>${zala ? `<button id="pod" aria-label="Към пода"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2v11M6 9l5 5 5-5M3 20h16"/></svg><i>Към пода</i></button>` : ''}<button id="pz" aria-label="Пауза"><svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg></button></div>
<div id="prog" class="p"><i></i><b></b></div>
${zala ? '<button id="map" class="p" aria-label="Отвори картата"><canvas id="mini"></canvas></button>' : ''}
<div id="fl" class="p"></div>
<p id="tip" class="p" role="status"></p>
<div id="joy" class="p"><i></i></div>
<button id="jmp" class="p" aria-label="Скок"><svg viewBox="0 0 24 24" fill="none" stroke="#150d3b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 11l7-7 7 7"/></svg></button>
<div id="end" class="p" hidden><div><div id="es" hidden></div><h2 id="eh"></h2><p id="ep"></p><button id="e1" class="big"></button><button id="e2" class="soft"></button><button id="e3" class="soft">Към началото</button></div></div>
${zala ? '<div id="mapb" class="p" role="dialog" aria-labelledby="mh" hidden><div><h2 id="mh"></h2><canvas id="mbig" aria-hidden="true"></canvas><ul id="ml"></ul><button id="mx" class="big">Обратно в играта</button></div></div>' : ''}
</div>
<section id="home" class="sheet"><div>
<div id="pl"></div>
<button id="dress" class="soft">Облечи героя</button>
${zala ? `<div class="tw w1"><span class="num"><svg width="26" height="26" viewBox="-15 -15 30 30" aria-hidden="true"><path fill="#ffb000" stroke="#150d3b" stroke-width="2" d="m0-13 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z"/></svg></span><div><b>Цялата зала</b><small id="info"></small></div><button id="go" class="big"></button><button id="re" class="soft re" hidden>Започни отначало</button></div>` : ''}
<div id="tw"></div>
<div id="foot">${zala ? '' : '<label for="day"><input type="checkbox" id="day">Дневен режим</label>'}<label for="snd"><input type="checkbox" id="snd" checked>Звук</label><a id="all" href="/">Всички игри</a></div>
</div></section>
<section id="hero" class="sheet"><div>
<div id="tabs"></div>
<div id="opt"></div>
<div id="hb"><button id="rnd" class="soft">Изненадай ме</button><button id="ok" class="big">Готово</button></div>
</div></section>`;

let stop = null, now = '';
function go(p) {
  if (p == now) return; const again = !!stop; if (stop) stop(); now = p;
  try { localStorage.setItem(KEY, p); } catch (e) { }
  app.innerHTML = page(p == 'zala'); delete document.body.dataset.k;
  document.getElementById('pl').innerHTML = Object.keys(PLACES).map(k => `<button id="pl-${k}" data-p="${k}" aria-pressed="${k == p}">${PLACES[k][2]}${PLACES[k][0]}</button>`).join('');
  document.getElementById('pl').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.p); };
  stop = PLACES[p][1](); if (again) document.getElementById('pl-' + p).focus({ preventScroll: true });
}
let first = location.hash.includes('zala') ? 'zala' : location.hash.includes('kula') ? 'kula' : ''; try { first = first || localStorage.getItem(KEY); } catch (e) { }
go(PLACES[first] ? first : 'kula');
