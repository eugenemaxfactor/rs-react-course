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
