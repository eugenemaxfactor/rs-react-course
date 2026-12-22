# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Router and mode

- **Did:** Подготовил ветку Task 2 `routing_eugenemaxfactor` от `origin/routing` и выбрал router для проекта.
- **Options considered:** React Router или TanStack Router; для React Router — declarative mode или data mode. Критерии: понятность API для nested routes, `Outlet`, params и search params, объём новых концепций, загрузка данных и тестируемость. Чтение: `docs/router.md` и официальная документация React Router.
- **Decision & justification:** Выбран React Router в declarative mode, потому что я только изучаю React и хочу сначала разобраться с базовыми маршрутами, `Outlet`, параметрами URL и навигацией без дополнительной модели loaders/actions.
- **Concepts explained:** Declarative mode использует маршруты и компоненты как основу навигации; data mode добавляет встроенную модель loaders/actions и pending-состояний.
- **TODO:** Определить URL-схему для `page`, `search` и выбранного персонажа; затем создать общий layout и route tree.

## 2026-12-17 — URL schema

- **Did:** Выбрана схема URL для каталога и detail view.
- **Options considered:** Query-параметры (`/characters?page=2&search=rick&details=5`) или path-параметры (`/characters/2/5?search=rick`). Критерии: shareable URL, сохранение page/search при открытии detail, Back/Forward и нормализация неправильных значений.
- **Decision & justification:** Выбрана схема `/characters?page=2&search=rick&details=5`, потому что параметры страницы, поиска и выбранной детали явно видны после `?` и разделены через `&`.
- **Concepts explained:** `/characters` — path маршрута; `?` начинает query string; `&` разделяет query-параметры; host находится до path, например `example.com` в `https://example.com/characters`.
- **TODO:** Спроектировать route tree и общий layout с `Outlet`.

## 2026-12-17 — Detail URL schema

- **Did:** Уточнена схема URL для каталога и detail view.
- **Options considered:** Query-only detail (`/characters?page=2&search=rick&details=5`), nested path с query ID (`/characters/details?page=2&search=rick&details=5`) и path-параметр (`/characters/5?page=2&search=rick`). Критерии: соответствие nested routing и `Outlet`, отсутствие дублирования ID, shareable URL и сохранение page/search.
- **Decision & justification:** Выбран вариант `/characters/5?page=2&search=rick`, потому что это один понятный маршрутный параметр; `id` читается через route params, а `page` и `search` остаются query-параметрами списка.
- **Concepts explained:** Path parameter identifies the nested detail route; query parameters preserve list state and are independent of the selected character.
- **TODO:** Создать route tree: shared layout, catalog index, character detail, About и catch-all 404.

## 2026-12-17 — Nested character detail route

- **Did:** Создан declarative route tree с `RootLayout`, `CharactersLayout`, `/characters/:id`, About и catch-all 404. Список персонажей отображается внутри `CharactersLayout`, а выбранная detail view вставляется через его `Outlet`.
- **Options considered:** Рендерить список как index child route или напрямую внутри `CharactersLayout`. Критерий текущего шага — ясно разделить постоянную оболочку каталога и место для detail view через `Outlet`; API и реальные данные отложены.
- **Decision & justification:** Список оставлен внутри `CharactersLayout`, а `Outlet` используется для detail route, потому что так список остаётся видимым рядом с выбранными деталями.
- **Concepts explained:** Nested routes могут иметь собственный layout и собственный `Outlet`; `useParams` получает `:id` из URL; `Link` выполняет внутреннюю навигацию без обхода router.
- **TODO:** Проверить маршруты в браузере, затем добавить URL-driven search и pagination.

## 2026-12-17 — URL-driven page state

- **Did:** В `CharactersLayout` добавлено чтение `page` и `search` через `useSearchParams`. Отсутствующий или некорректный `page` нормализуется к `1` через navigation с `replace: true`.
- **Options considered:** Хранить page/search в `useState` или читать их непосредственно из URL. Критерии: shareable URL, reload, Back/Forward и отсутствие дублирования состояния. Чтение: React Router URL values и `useSearchParams`.
- **Decision & justification:** Параметры читаются из URL, потому что URL должен быть единственным источником состояния каталога; `replace` не добавляет техническую нормализацию в историю браузера.
- **Concepts explained:** Query parameters читаются как строки; `URLSearchParams` позволяет копировать и изменять query string; `useEffect` синхронизирует некорректный URL с допустимым состоянием.
- **TODO:** Добавить форму поиска: submitted search записывается в URL, а page сбрасывается на `1`.

## 2026-12-17 — Search form state boundary

- **Did:** Временный текст поиска перенесён в `SearchSubmit`; `CharactersLayout` теперь получает только submitted value и синхронизирует его с URL. При изменении URL форма пересоздаётся через `key={search}`.
- **Options considered:** Оставить draft state в layout, обновлять URL на каждый символ или хранить draft внутри формы. Критерии: разделение ответственности, количество промежуточного состояния, будущие API-запросы и простота Back/Forward.
- **Decision & justification:** Draft хранится внутри `SearchSubmit`, потому что это состояние самой формы; layout отвечает за `page` и `search` в URL и не синхронизирует локальный state через `useEffect`.
- **Concepts explained:** Controlled input, callback prop для передачи submitted value вверх, `key` как способ пересоздать компонент при изменении внешнего значения.
- **TODO:** Добавить отдельный сервис API и типы ответа для списка персонажей; сначала проверить контракт Rick & Morty API.

## 2026-12-18 — Character list fetching and page boundary

- **Did:** Реализован сервис `fetchCharacters` и типы `Character` / `CharacterPage`; в `CharactersPage` добавлена загрузка списка с состояниями `isLoading` / `error` / пустого результата, а рендер списка вынесен в `CharacterList` с сохранением query-параметров в `<Link>`.
- **Options considered:** Отрисовывать `isLoading` / `error` и будущую пагинацию в `CharactersPage` на одном уровне с `CharacterList`, либо передавать состояния загрузки/ошибки внутрь `CharacterList`. Критерии: единая ответственность `CharacterList`, будущая видимость пагинации только после загрузки данных, отсутствие дублирования проверок и простота unit-тестов.
- **Decision & justification:** Состояния загрузки/ошибки и будущая пагинация размещаются в `CharactersPage` на одном уровне с `CharacterList`, потому что при декомпозиции каждый дочерний компонент отвечает только за свою часть (список принимает массив `characters` через пропсы, а пагинация — соседний компонент такого же уровня), получая данные от родителя.
- **Concepts explained:** Разделение ответственности между страницей-контейнером и презентационным списком, чтение query-параметров через `useSearchParams` vs передача через пропсы, безопасная сборка query string через `URLSearchParams`.
- **TODO:** Заменить ручную склейку query string в `CharacterList` на `URLSearchParams`, выровнять форматирование (`pnpm format:fix`), сделать коммит и перейти к пагинации и загрузке деталей персонажа.

## 2026-12-18 — URL-driven pagination

- **Did:** В `characterApi.ts` добавлена обработка статуса `404` как пустого результата поиска; в `CharactersPage` сохраняется `totalPages` и рендерится компонент `Pagination`; в `CharactersLayout` добавлен `handlePageChange`, обновляющий `?page=...` через `setSearchParams` с сохранением `search`.
- **Options considered:** Изменять URL в `CharactersLayout` и передавать `onPageChange` пропом вниз в `CharactersPage` → `Pagination`, либо вызывать `useSearchParams` напрямую внутри `CharactersPage`. Критерии: единая точка изменения URL-параметров в приложении, компактность пропсов и разделение ответственности между layout и страницей.
- **Decision & justification:** Declined by student — выбран Вариант 1 (вынос `handlePageChange` в `CharactersLayout` с передачей `onPageChange` пропом), но собственное обоснование своими словами ещё не сформулировано. Justification still owed.
- **Concepts explained:** Различие между сетевой ошибкой и HTTP `404` в `fetch()`, однонаправленный поток данных (изменение URL → реакция `useEffect`), сохранение остальных query-параметров через копирование `URLSearchParams`.
- **TODO:** Реализовать загрузку деталей персонажа и сохранение URL при закрытии в `CharacterDetailsPage`; позже отрефакторить длинные функции (`max-lines-per-function`) и отформатировать файлы (`pnpm format:fix`).

## 2026-12-18 — Character details view

- **Did:** В `characterApi.ts` и `character.ts` добавлены `CharacterDetails` и `fetchCharacterById(id)` (с обработкой `404` как `'Character not found'`); в `CharacterDetailsPage` реализованы загрузка по `id`, индикатор загрузки, ошибка, карточка персонажа и ссылка `Close details` с сохранением `page` и `search`.
- **Options considered:** Вынести разметку карточки в отдельный презентационный компонент `CharacterDetailsCard` или оставить её внутри `CharacterDetailsPage`. Критерии: переиспользование, лимит длины функции (`max-lines-per-function`), тестируемость и минимальное количество файлов на этапе реализации базового функционала.
- **Decision & justification:** Выбрано оставить разметку карточки внутри `CharacterDetailsPage` вместе со стейтами и `useEffect`, чтобы не плодить лишние файлы сейчас и заняться декомпозицией и оптимизацией отдельным шагом позже.
- **Concepts explained:** Перезапуск `useEffect` при смене параметра маршрута `[id]` без размонтирования компонента, защита от гонки запросов (`ignore` в cleanup), порядок `trim()` до `encodeURIComponent`, сохранение query-параметров при закрытии через `URLSearchParams`.
- **TODO:** Дооформить `AboutPage` и базовый CSS (master-detail раскладка рядом со списком), затем выбрать стратегию тестирования и написать Unit (Vitest + RTL) и E2E (Playwright) тесты.

## 2026-12-18 — Extract catalog URL helpers

- **Did:** Чистая работа с query-параметрами (`buildCatalogQuery`, `parseCatalogParams`, `createSearchSubmitParams`, `createPageChangeParams` и тип `CatalogParams`) вынесена в `src/utils/catalogQuery.ts` и подключена в `CharactersLayout`, `CharacterList` и `CharacterDetailsPage`.
- **Options considered:** Вынести работу с URL в custom hook `useCatalogSearchParams`, в чистые TS-утилиты (`catalogQuery.ts`) или дробить JSX-блоки `CharactersLayout`. Критерии: отсутствие зависимости от React/роутера у чистых преобразований, простота unit-тестирования, устранение дублирования и сокращение `CharactersLayout`.
- **Decision & justification:** Выбраны чистые TS-функции в `src/utils/catalogQuery.ts`, чтобы двигаться от простого к сложному и начать декомпозицию именно с чистых вычислений без React.
- **Concepts explained:** Разница между React-компонентом, custom hook и чистой функцией; неизменяемость входных аргументов (`new URLSearchParams` вместо мутации `searchParams`).
- **TODO:** Отформатировать изменённые файлы (`pnpm format:fix`), дооформить `AboutPage` и базовый CSS (master-detail раскладка), затем перейти к Unit и E2E тестам.

## 2026-12-18 — About page and global CSS foundation

- **Did:** Доработана семантика и английский текст `AboutPage`; создан базовый файл `src/index.css` с дизайн-токенами тёмной темы в `:root` и подключён в `src/main.tsx`.
- **Decision & justification:** Глобальные CSS-переменные хранят общую дизайн-систему, а CSS Modules изолируют стили конкретных компонентов.
- **TODO:** Добавить CSS Modules к компонентам и страницам (включая master-detail сетку в `CharactersLayout`), перевести текст ошибки в `CharactersPage`, затем выбрать стратегию Unit и E2E тестов.

## 2026-12-18 — Feature-folder layout per component

- **Did:** Все компоненты, layout-ы и страницы (`components/`, `layouts/`, `pages/`) перенесены в отдельные одноимённые подпапки с прямыми импортами (обновлены пути в `router.tsx` и компонентах).
- **Options considered:** Плоская структура (`Component.tsx` + `Component.module.css` рядом), подпапки с `index.ts` (barrel-файлами) или подпапки с прямыми импортами. Критерии: логическая группировка компонента, стилей и будущих тестов в одной папке, отсутствие лишних barrel-файлов и прозрачность путей.
- **Decision & justification:** Выбраны отдельные подпапки с прямыми импортами, чтобы навести порядок и логично сгруппировать каждый компонент вместе с его стилями и будущими тестами.
- **Concepts explained:** Прямые импорты vs barrel-файлы (`index.ts`), изменение относительных путей при углублении структуры каталогов.
- **TODO:** Добавить CSS Modules к компонентам (начиная с `CharactersLayout.module.css` для master-detail), перевести текст ошибки в `CharactersPage`, затем выбрать стратегию Unit и E2E тестов.

## 2026-12-19 — Final design system decisions

- **Theme:** Тёмная тема с централизованными CSS-токенами в `src/index.css`: фон, поверхности, границы, текст, акцентный цвет, состояния, типографика, отступы, радиусы и переходы.
- **Component styling:** Стили компонентов находятся рядом с компонентами в CSS Modules; значения берутся из общих токенов, а не дублируются локальными цветами и размерами.
- **Buttons:** `MyButton` — единый компонент для действий с вариантами `primary` и `secondary`. `primary` используется для главного действия поиска, `secondary` — для пагинации. `ButtonLink` используется для ссылок, которые визуально выглядят как кнопки, например `← Back`.
- **Navigation:** `NavLink` в header остаётся отдельным навигационным элементом, потому что переход по маршруту семантически отличается от действия кнопки.
- **Detail card:** Карточка использует master-detail layout. В верхней строке `← Back` находится слева, а заголовок `Characters Details` — справа. Крестик не используется, потому что карточка не является модальным окном.
- **Input focus:** При фокусировке поля поиска подсвечивается только граница акцентным цветом; толстый `box-shadow` и смена фона не применяются.

## 2026-12-20 — Catalog and back-button alignment

- **Did:** Убран лишний заголовок `Character list`, добавлен отступ между формой поиска и каталогом, а текст `← Back` защищён от переноса на две строки.
- **Decision & justification:** Список и карточка деталей теперь визуально начинаются на одном уровне, а стрелка и текст кнопки остаются одной горизонтальной группой.

> **2026-12-19 — Note:** `CHANGELOG.md` was edited directly by the student (not through the AI-maintained record).

## 2026-12-19 — Custom data-fetching hooks

- **Did:** Вынесена логика загрузки данных из `CharactersPage` в `src/hooks/useCharacters.ts` и из `CharacterDetailsPage` в `src/hooks/useCharacterDetails.ts` (добавлены типы `UseCharactersResult` и `UseCharacterDetailsResult` в `src/types/character.ts`).
- **Options considered:** Два специализированных хука (`useCharacters(page, search)` и `useCharacterDetails(id)`) или один общий generic-хук `useAsyncData<T>`. Критерии: сложность типов и зависимостей `useEffect` (`useCallback` / `exhaustive-deps`), различия в обработке ошибок и проверке `!id`, разная форма возвращаемых данных и масштаб приложения (всего 2 запроса).
- **Decision & justification:** Выбраны два отдельных кастомных хука, потому что они проще и прозрачнее читаются с разной обработкой ошибок, проверкой `id` и чётко отделяют слой загрузки данных от UI-компонентов.
- **Concepts explained:** Разница между React-компонентом (UI), custom hook (управление состоянием/эффектами) и Data Access Layer (`characterApi.ts`); жизненный цикл рендера и перерисовки при обновлении `useState` внутри хука.
- **TODO:** Выбрать стратегию тестирования и написать Unit-тесты (Vitest + RTL) и E2E-тесты (Playwright).

## 2026-12-19 — Unit testing strategy (Vitest + RTL)

- **Did:** Определена стратегия unit- и интеграционного тестирования (Vitest + React Testing Library) перед написанием тестов.
- **Options considered:** Мокать глобальный `fetch` во всех тестах или мокать сервисный модуль `characterApi.ts` (`vi.mock`) в тестах UI/хуков, а сам `characterApi.ts` проверять отдельно через мок `fetch`. Также сравнили минимально достаточный набор ёмких тестов по ключевым веткам vs подробное дробление тестов на каждый элемент UI. Критерии: изоляция слоёв, простота и лаконичность UI-тестов, проверка `404` и URL-сборки, покрытие ≥ 80% по `TASK.md`. Чтение: `docs/README.md` (Vitest / RTL).
- **Decision & justification:** Выбран мок модуля `characterApi.ts` в UI/хук-тестах и отдельный тест для `characterApi.ts` через мок `fetch`, чтобы сами тесты UI были короче и проще, при минимальном количестве ёмких тестов, покрывающих все ключевые ветки и требования.
- **Concepts explained:** Разница между моком глобального `fetch` и моком сервисного модуля (`vi.mock`), граница между unit/RTL-тестами (`MemoryRouter`) и Playwright E2E, важность проверки веток поведения вместо пустых smoke-рендеров.
- **TODO:** Написать unit-тесты по шагам (`catalogQuery.test.ts`, `characterApi.test.ts`, ключевые UI-компоненты и интеграция маршрутов в `MemoryRouter`), затем проверить `pnpm coverage` и выбрать стратегию Playwright E2E.

## 2026-12-19 — Commit and deployment strategy

- **Did:** Выбрана стратегия нескольких смысловых коммитов и deployment через GitHub Pages.
- **Options considered:** Один общий коммит или несколько тематических коммитов; GitHub Pages, Netlify или Vercel. Критерии: отслеживаемость истории, независимость изменений и удобство публикации в рамках GitHub-репозитория.
- **Decision & justification:** Выбраны несколько коммитов, потому что так проще отслеживать изменения по смыслу. Выбран GitHub Pages, потому что код и hosting будут находиться в одном сервисе.
- **TODO:** Проверить production build, создать тематические коммиты, отправить рабочую ветку и проверить deployment workflow.

## 2026-12-20 — GitHub Pages subpath routing

- **Did:** Для GitHub Pages добавлен `basename={import.meta.env.BASE_URL}` в `BrowserRouter`; deployment workflow теперь копирует `dist/index.html` в `dist/404.html` для SPA fallback.
- **Options considered:** Сохранить `BrowserRouter` с красивыми path-URL и настроить basename/fallback либо перейти на `HashRouter` с URL вида `/#/characters`. Критерии: читаемость URL, сохранение текущей схемы маршрутов и корректная перезагрузка вложенных страниц на GitHub Pages.
- **Decision & justification:** Выбран `BrowserRouter` с `basename`, потому что нужно сохранить красивые URL без `#`; `404.html` нужен, чтобы GitHub Pages передал прямой вложенный URL обратно в React-приложение.
- **Concepts explained:** `basename` добавляет deployment prefix к ссылкам и снимается перед сопоставлением маршрутов; SPA fallback возвращает `index.html` для неизвестного серверного пути.

## 2026-12-22 — Unit and RTL component tests practice

- **Did:** Разобраны и подготовлены unit- и RTL-тесты: `src/utils/catalogQuery.test.ts`, `src/services/characterApi.test.ts`, `src/components/Pagination/Pagination.test.tsx`, `src/components/CharacterList/CharacterList.test.tsx`, `src/pages/CharacterDetailsPage/CharacterDetailsPage.test.tsx` (6 тестовых файлов, 23 теста, покрытие `82.4%` statements / `82.92%` lines).
- **Options considered:** Практиковаться на существующих чистых функциях, простых презентационных компонентах (`Pagination`, `SearchSubmit`), компонентах с роутингом (`CharacterList`) или асинхронных страницах/хуках с `vi.mock` (`CharacterDetailsPage`, `CharactersPage`).
- **Decision & justification:** Студент последовательно выбрал разбор `catalogQuery.test.ts`, затем написание и отладку `Pagination.test.tsx` (простой UI-компонент), `CharacterList.test.tsx` (`<MemoryRouter>` и ссылки) и `CharacterDetailsPage.test.tsx` (`vi.mock`, `useParams`, `findBy*`) для подготовки к лайв-кодингу и преодоления порога покрытия `80%`. По выбору E2E-стратегии (Playwright): Unresolved (not student's call) — не дошли до этапа E2E в этой сессии.
- **Concepts explained:** Паттерн AAA, разница `toBe` vs `toEqual`, запросы RTL (`getBy` / `queryBy` / `findBy`), `userEvent` + `vi.fn()`, изоляция URL через `<MemoryRouter initialEntries>` и `<Routes>/<Route>`, подмена модуля через `vi.mock` + `vi.mocked`, метрики покрытия (`Stmts`, `Branch`, `Funcs`, `Lines`).
- **TODO:** Добавить тест ветки ошибки в `CharacterDetailsPage.test.tsx`, тесты для поиска и маршрутов (`SearchSubmit`, `CharactersPage`, `AboutPage`, `NotFoundPage`), а также выбрать и реализовать Playwright E2E-тесты в `e2e/`.
