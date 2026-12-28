# zakhargarmash.com

Personal site of [Zakhar Garmash](https://github.com/zakhargarmash), indie games/apps developer — live at **https://zakhargarmash.com**.

A pixel-art hut with my apps and games, a blog, guests at the door, and a small admin panel to edit everything.

**Stack:** vanilla JS/HTML/CSS · Cloudflare Workers + D1 (SQLite) · auto-deploy from `main` · Node 24 for local runs and tests (`node --test server/`).

Secrets (admin setup key, rate-limit salt, translation key) live only in Cloudflare settings, never in this repo.

---

## Что где лежит

- `server/v2.mjs` рисует все страницы. `v2.js`, `v2.css` оживляют их в браузере.
- `server/content.mjs` читает и сохраняет профиль, гостей и проекты. `server/api.mjs` обслуживает админку, записи и счётчик посещений.
- `guests.*` гости у двери, `viktor.*` Виктор, `oak.*` Мудрый дуб, `zaperto.*` демо «Заперто».
- `v2-admin.*` управление сайтом, адрес `/admin`.
- `tools/mirror.mjs` собирает копию для России (ru.zakhargarmash.com).
- `legacy/` юродивые, старые анимации Виктора и дуба. `stash/` картинки в запасе. На сайт эти папки не попадают.
- Старый сайт целиком: ветка `claude/archive-v1-steam-profile`.

Тексты живого сайта лежат в базе Cloudflare D1 и правятся в `/admin`.

## Локальный запуск

Нужен Node.js 24+, пакеты ставить не надо. Запусти `START.cmd` (или `node server/local.mjs`) и открой http://127.0.0.1:4173. Управление: http://127.0.0.1:4173/admin, при первом входе создаётся администратор. Данные лежат в `.runtime/site.sqlite`.

## Cloudflare: выкладка

После слияния в `main` Cloudflare сам собирает и выкладывает новую версию за пару минут.

Первичная настройка (уже сделана, повторять не нужно): `npx wrangler d1 create`, `node cloudflare/prepare.mjs DATABASE_ID`, `npx wrangler d1 migrations apply DB --remote`, секреты `SETUP_KEY` и `RATE_SECRET`.

### Правила, чтобы выкладка не ломалась

- В `_headers` не больше 100 правил — иначе Cloudflare молча отклоняет выкладку (так было с 13:33 до 14:50 25.11.2026). Картинки кешируются одним правилом `/assets/*`; правила для отдельных файлов не добавлять.
- Новая или изменённая картинка — новое имя с хешем содержимого: `name-0123456789.png` (10 знаков sha256). Старый файл удалить, если на него больше ничего не ссылается.
- В `assets/` не держать файлов, на которые ничего не ссылается. Отложенное — в `stash/`, оно на сайт не попадает.
- Всё это проверяет `server/deploy.test.mjs` — `npm test` падает раньше, чем живой сайт.

## Управление из Логова

Логово ходит в `/api/admin/*` с заголовком `Authorization: Bearer <LOGOVO_TOKEN>`. Ключ (от 32 символов) хранится в секретах Cloudflare. Переменная `LOGOVO_ORIGIN` разрешает Логову показывать сайт в предпросмотре. Доступны профиль, проекты, записи и документы. Юродивых, грамот и комментариев на сайте больше нет.
