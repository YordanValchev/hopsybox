# Hopsy Box

Сайт с игри: https://hopsybox.fun

- `public/index.html`: началната страница
- `public/zaek/`: Rabbit Rush
- `public/sudoku/`: Судоку
- `public/varh/`: Паркур парк, една игра с две площадки (`main.js` избор на площадка, `world.js` правила и трасета, `hero.js` герой, животни и награди, `hair.js` коси, `wings.js` крила, `pets.js` животни, `game.js` Кулата, `three.js` библиотека three.js, лиценз MIT)
- `public/zala/`: площадката Неоновата зала с 20 нива, цялата зала и Сладкия парк на пода (`index.html` само препраща към `/varh/#zala`, `hall.js` правила и трасе, `park.js` правила на парка, `star.js` правата пързалка до звездата (обща с Кулата), `draw.js` рисуване на залата, `parkdraw.js` рисуване на парка, `game.js` управление и екрани; героят и `three.js` са общи с `varh/`)
- `public/shah/`: Шах за двама на едно устройство (`rules.js` правила и предупреждения, `words.js` обяснения и обучение, `pieces.js` фигури, `game.js` дъска и управление)
- `public/morski/`: Морски шах за двама или срещу рака
- `public/pat/`: Пресечи пътя (`rules.js` правила и редове, `models.js` животни, коли и дървета, `game.js` екрани и управление; `three.js` е от `varh/`)
- `wrangler.jsonc`: настройки за Cloudflare Workers

Нова игра: сложете я в своя папка в `public/` и добавете още едно `<a class="game">` в началната страница.
Всяка промяна в `main` се качва автоматично.
