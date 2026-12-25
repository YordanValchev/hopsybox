# Hopsy Box

Сайт с игри: https://hopsybox.fun

- `public/index.html`: началната страница
- `public/zaek/`: Rabbit Rush
- `public/sudoku/`: Судоку
- `public/varh/`: До върха (`world.js` правила и трасета, `hero.js` герой, животни и награди, `hair.js` коси, `wings.js` крила, `pets.js` животни, `game.js` рисуване и екрани, `three.js` библиотека three.js, лиценз MIT)
- `public/zala/`: Неонова зала (`hall.js` правила и трасе, `draw.js` рисуване на залата, `game.js` управление и екрани; героят и `three.js` са общи с `varh/`)
- `wrangler.jsonc`: настройки за Cloudflare Workers

Нова игра: сложете я в своя папка в `public/` и добавете още едно `<a class="game">` в началната страница.
Всяка промяна в `main` се качва автоматично.
