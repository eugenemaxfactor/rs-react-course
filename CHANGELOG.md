# Decision log — Weather Dashboard (Task 1)

## 2026-12-12 — Снятие блокера форматирования Feature 5

- С разрешения ученика отформатирован только `src/hooks/useLocalStorage.ts`;
  логика функции не менялась. Предыдущая запись о блокере отражает состояние
  до этого разрешения и сохранена как история.
- Повторно успешно выполнены format, lint (с предупреждениями), build,
  test, coverage и verify:harness. Все 67 тестов в 13 файлах проходят;
  statements 94.02%, branches 93.33%, functions 98.07%, lines 94.47%.
- Блокер format устранён; Feature 5 подготовлена к согласованному коммиту
  `feat: persist saved locations using custom useLocalStorage hook`.
  Ограничения и следующие этапы из предыдущей записи остаются актуальными.

## 2026-12-12 — Реализация и проверка Feature 5

- **Did:** Подключён универсальный `useLocalStorage<T>` к `savedLocations` в App
  с ключом `saved-locations`. Чтение выполняется при инициализации состояния,
  запись JSON — в эффекте при изменении значения. Ошибки чтения возвращают
  начальное значение; ошибка записи не блокирует обновление состояния React.
- **Options considered:** Сохранение только городов или городов с кешированной
  погодой; проверка данных обычными средствами JavaScript и TypeScript без
  дополнительных библиотек. Эти решения приняты в предшествующем обсуждении.
- **Decision & justification:** Ученик выбрал сохранение последней погоды, чтобы
  пользователь видел её после перезагрузки. Хук остаётся независимым от
  `SavedLocation`; переданная функция `restoreSavedLocations` проверяет данные
  и заменяет `loading` на `success` при наличии погоды, иначе на `idle`.
  Температура хранится в Celsius; единицы измерения сохраняются для каждого города.
- **Concepts explained:** Generic `T`, `unknown` и проверка типов во время
  выполнения, type predicate, lazy initializer, callback восстановления,
  сериализация JSON, эффект записи, стабильный setter, неизменяемое преобразование
  массива, изоляция localStorage в тестах и использование `act`.
- **Tests:** По разрешению ученика AI добавил 9 тестов хука, 10 тестов
  восстановления и 5 интеграционных тестов App. Общий setup очищает localStorage
  перед каждым тестом. Проверены сохранение города через UI и восстановление
  кеша и imperial, сохранение удаления, восстановление loading без лишнего
  запроса, фильтрация повреждённых записей и продолжение работы после плохого JSON.
  В новых интеграционных тестах fetch подменён; повторное монтирование App
  моделирует открытие приложения, но не является браузерным тестом перезагрузки.
- **Verification:** 67/67 тестов в 13 файлах проходят. Lint завершился успешно
  с предупреждениями; TypeScript/build, coverage и verify:harness прошли.
  Coverage: statements 94.02%, branches 93.33%, functions 98.07%, lines 94.47%.
  Предупреждений React act в выводе нет. Format пока не проходит из-за
  `src/hooks/useLocalStorage.ts`; изменение форматирования ожидает согласования.
- **Requirement status:** Оба требования Feature 5 реализованы: сохранение
  городов между запусками и переиспользуемый custom hook вместо inline-хранения.
  Завершение фиксации этапа заблокировано проверкой format.
- **Limitations / TODO:** При недоступной записи данные остаются только в памяти;
  отдельное сообщение о сбое хранения не реализовано и не требуется Feature 5.
  Повреждённые данные заменяются проверенным массивом при записи эффекта.
  Хук применяется с постоянным ключом; переключение ключа и синхронизация вкладок
  не реализованы и не требуются Feature 5. Error Boundary, финальная проверка
  Feature 8, deployment и Pull Request остаются отдельными этапами.
  В старом тесте loading в SavedLocationItem.test.tsx обнаружена зависимость
  от fetch mock предыдущего теста; этот тест не изменялся в текущем этапе.
  Commit и push пока не выполнялись.

## 2026-12-12 — Решение о сохранении городов и кэша

- **Did:** Согласовано поведение Feature 5; функциональная реализация пока не изменена.
- **Options considered:** Сохранять города с кэшированной погодой или только
  сведения о городах без погоды.
- **Decision & justification:** Ученик выбрал сохранение городов вместе с
  кэшированной погодой: после перезагрузки пользователь должен видеть последнюю
  сохранённую погоду.
- **Decision:** При восстановлении `loading` заменяется на `success`, если есть
  сохранённая погода, иначе на `idle`. Универсальный `useLocalStorage` не зависит
  от `SavedLocation`; восстановление статусов относится к подключению локаций.
- **Concepts explained:** Разделение хранения данных и правил восстановления
  состояния приложения; параметры универсального hook.
- **TODO:** Пошагово реализовать hook, обработку чтения/записи и ошибок хранения,
  подключение списка с нормализацией статуса и тесты. Новые проверки не запускались.

## 2026-12-12 — Интеграционная проверка индивидуального refetch

- Добавлен `src/App.refetch.test.tsx`: города создаются через поиск и сохранение
  в настоящем `App`; HTTP-запросы заменены mock-функцией.
- Проверены обновление одного города без изменения другого, блокировка повторного
  клика, параллельные запросы с обратным порядком ответов и изолированная ошибка.
- Счётчики запросов проверяют отсутствие дополнительных запросов после success
  и error. Ответами управляют deferred Promise; завершение обёрнуто в `act`.
- Функциональный код не изменён. Новых архитектурных решений не принималось.
- Format, lint (с существующими предупреждениями), TypeScript/build, test,
  coverage и verify:harness пройдены: 10 файлов, 43 теста; statements 91.97%,
  branches 87.64%, functions 97.82%, lines 92.53%. Предупреждений act нет.
- Следующий учебный этап: Feature 5, custom hook `useLocalStorage`; Error Boundary
  и deployment также остаются впереди. Эти проверки не заменяют полный финальный
  аудит задания.

## 2026-12-07 — Initial component structure

### Decision

Start the Weather Dashboard with separate `SearchBar`, `WeatherCard`, and
`SavedLocations` components instead of putting the whole interface in `App.tsx`.

### Why

The interface has separate responsibilities: searching and selecting units,
displaying the current weather, and managing saved locations. Separating these
responsibilities should make the code easier to understand, test, and extend.
`App` will coordinate the data and pass it to child components through props.

### Concepts discussed

- A React component is a function that returns JSX.
- Props pass data and callbacks from a parent component to a child component.
- A component should have a focused responsibility.

## 2026-12-07 — Search callback

### Decision

`SearchBar` reports a submitted city through an `onSearch` callback prop. `App`
owns the submitted-city state and passes the callback to `SearchBar`.

### Why

The search form collects input, while `App` coordinates the application data.
This keeps the child component focused on the form and leaves the future weather
request in the parent/application flow.

## 2026-12-07 — Units selector

### Decision

Keep the selected unit system in `SearchBar` state and send it together with the
city through `onSearch`. Use `metric` as the initial value and allow `imperial`.

### Why

The unit choice belongs to the search form and must be available when the weather
request is made. Sending it with the city keeps the submitted search explicit.

## 2026-12-09 — Ретроспективный аудит текущего прогресса

> Восстановлено на основании текущего кода, локальной истории Git и результатов
> проверок. Эта запись добавлена во время аудита; она не является новой
> функциональной разработкой.

### Фактически реализовано

- Созданы отдельные функциональные компоненты `SearchBar`, `WeatherCard` и
  `SavedLocations`.
- `SearchBar` использует контролируемый input, выбор `metric` / `imperial` и
  callback `onSearch`.
- `SavedLocations` отображает список городов и сообщает о выборе через
  callback `onSelect`.
- `App` хранит выбранный город, единицы измерения, погодные данные и текст
  ошибки; в интерфейсе предусмотрены состояния загрузки, успеха и ошибки.
- Добавлены API-модули геокодирования и погоды Open-Meteo, а внешние запросы в
  тестах заменяются Vitest mock-функциями.
- Для поиска города используется первый результат массива геокодирования
  (`locations[0]`), после чего его координаты передаются в запрос погоды.
- Добавлены тесты компонентов, API-функций, пользовательского поиска, выбора
  сохранённого города, состояний загрузки и ошибки, а также преобразования
  `metric → celsius` и `imperial → fahrenheit`.

### Изученные концепции

- Функциональные компоненты и JSX.
- Props и callback-функции между родительским и дочерним компонентами.
- Контролируемые поля формы.
- `useState`, `useEffect`, зависимости эффекта и асинхронный запрос.
- Проверка HTTP-ошибок и структуры ответа API.
- Mock-объекты, `vi.stubGlobal`, `findBy...` и ожидание обновлений React в RTL.
- Разделение API-логики и отображения.

### Технические решения и открытые вопросы

- **Первый результат геокодирования:** решение фактически используется в
  текущем коде (`locations[0]`). Обоснование выбора в предыдущем журнале не
  зафиксировано; требуется обсудить и записать его отдельно.
- **Коллекция сохранённых локаций:** полноценное добавление, удаление,
  повторный запрос и хранение объектов формы `SavedLocation` ещё не реализованы.
  Решение `useState` или `useReducer` не принято и не записано.
- **`useLocalStorage`:** обязательный пользовательский hook ещё не реализован.
- **Error Boundary:** class-компонент, fallback и тестовая кнопка ещё не
  реализованы.
- **Очистка эффектов:** abort/ignore stale responses для запросов ещё не
  реализованы.
- **Деплой:** live-ссылка для Pull Request ещё не добавлена.
- **Текущий рабочий diff:** подключение геокодирования находится в
  `src/App.tsx` незакоммиченным; во время последующего аудита обнаруженное
  неиспользуемое состояние `locations` было удалено без изменения бизнес-логики.

### Проверки на 2026-12-09

- `pnpm format` — пройдено.
- `pnpm test` — пройдено: 6 файлов, 18 тестов.
- `pnpm coverage` — пройдено: statements 86.15%, branches 64.51%, functions
  84.21%, lines 86.15%.
- `pnpm verify:harness` — пройдено.
- `pnpm lint` — не пройдено: ошибки `no-unused-vars` для `locations` и
  `setLocations`; остальные сообщения — предупреждения.
- `pnpm build` — не пройдено: TypeScript сообщает, что состояние `locations`
  не используется.

## 2026-12-09 — Устранение блокера аудита

- Удалены неиспользуемое состояние `locations` и неиспользуемый импорт типа
  `Location` из `App.tsx`.
- Архитектура, API-цепочка и пользовательская логика не изменялись.
- Цель изменения — устранить ошибки `no-unused-vars` и TypeScript перед
  повторной проверкой и фиксацией текущего прогресса.

## 2026-12-10 — Защита от устаревших ответов погоды

### Реализовано

- В `App.tsx` добавлен Ignore Flag внутри `useEffect`.
- Cleanup-функция устанавливает флаг в `true` при смене города, единиц или
  размонтировании компонента.
- Устаревший ответ не вызывает `setWeather` и `setWeatherError` после cleanup.
- В `App.test.tsx` mock `fetch` различает Geocoding API и Weather API.
- Добавлен тест успешного получения температуры `2 °C`.
- Добавлен тест Race Condition: новый запрос для Warsaw завершается раньше
  старого запроса для Berlin, а устаревший ответ не заменяет актуальные `20 °C`.

### Решение

- Выбран Ignore Flag вместо `AbortController`.
- Причина: учебный подход от простого к сложному — сначала понять cleanup и
  защиту состояния от stale responses, а затем отдельно изучить отмену HTTP-
  запроса.

### Проверка Race Condition

- Рабочая реализация с Ignore Flag: тест проходит.
- При временном удалении проверок `if (!ignore)` тест падает: устаревший ответ
  `10 °C` заменяет актуальный `20 °C`.
- После эксперимента Ignore Flag и cleanup восстановлены.

### Результаты проверок 2026-12-10

- `corepack pnpm format` — пройдено.
- `corepack pnpm lint` — пройдено с предупреждениями; ошибок нет.
- `corepack pnpm build` — пройдено.
- `corepack pnpm test` — 6 файлов, 20 тестов пройдено.
- `corepack pnpm coverage` — пройдено: statements 92.75%, branches 74.28%,
  functions 100%, lines 92.75%.
- `corepack pnpm verify:harness` — пройдено.
- Предупреждений React о `act()` в итоговом запуске нет.

### Ограничения текущего этапа

- Сохранённые локации ещё не имеют полноценного add/remove/refetch и
  per-location lifecycle из требования `SavedLocation`.
- `useLocalStorage` ещё не реализован.
- Error Boundary и тестовая кнопка ещё не реализованы.
- Cleanup защищает состояние от устаревших ответов, но запросы не отменяются
  через `AbortController`.
- Deployment и live-ссылка ещё не добавлены.

## 2026-12-11 — Добавление и удаление сохранённых локаций

### Реализовано

- Состояние `savedLocations` хранит объекты `SavedLocation` с координатами,
  единицами измерения и статусом запроса.
- Текущий результат можно сохранить кнопкой «Сохранить текущий город».
- Для каждой сохранённой локации доступны выбор, удаление и повторное получение
  погоды; состояния `loading`, `success` и `error` обновляются отдельно для
  выбранного элемента.
- В `SavedLocations` переданы callbacks `onSelect`, `onRemove` и `onRefresh`.

### Технические решения

- Для защиты от несовпадения временных строковых ID начальных данных с числовыми
  ID Geocoding API дубликат определяется по паре координат, а API ID приводится
  к строке при создании `SavedLocation`.
- Для коллекции оставлен `useState`, потому что текущий этап учебный и содержит
  простые операции добавления, удаления и обновления одного элемента.
- Обоснование выбора `useState` вместо `useReducer` ранее не фиксировалось
  отдельно; приведённая причина восстановлена по фактической реализации.

### Тесты и проверки

- Обновлены тесты `SavedLocations` для нового обязательного объекта локации,
  удаления и повторного запроса.
- Добавлен тест приложения на сохранение без дубликата и удаление города.
- `corepack pnpm format` — пройдено.
- `corepack pnpm lint` — пройдено с предупреждениями о размере тестовых файлов и
  функций; ошибок нет.
- `corepack pnpm build` — пройдено.
- `corepack pnpm test` — 6 файлов, 28 тестов пройдено.
- `corepack pnpm coverage` — пройдено: statements 82.75%, branches 76.05%,
  functions 78.94%, lines 83.33%.
- `corepack pnpm verify:harness` — пройдено.

### Ограничения

- `useLocalStorage` и Error Boundary ещё не реализованы.
- Персональные данные сохранённых локаций пока не переживают перезагрузку страницы.

## 2026-12-11 — Промежуточная стабилизация saved locations

### Изменено

- Автоматически отформатированы текущие файлы Oxfmt.
- Тесты `App` адаптированы к пустому начальному массиву `savedLocations`:
  выбор города в сценариях поиска теперь выполняется через форму поиска.
- Тест `SavedLocations` адаптирован к передаче полного объекта `SavedLocation`
  через `onSelect`.
- Добавлены поведенческие тесты `SavedLocationItem` для состояний `loading`,
  `success` и `error`, а также unit-тесты преобразования температуры и описания
  погоды.
- Добавлен сценарий повторного сохранения текущего города без дубликата.

### Результаты проверок 2026-12-11

- `corepack pnpm format` — пройдено.
- `corepack pnpm lint` — пройдено с предупреждениями о размере файлов и
  тестовых функций; ошибок нет.
- `corepack pnpm build` — пройдено.
- `corepack pnpm test` — 9 файлов, 36 тестов пройдено.
- `corepack pnpm coverage` — пройдено: statements 80.95%, branches 81.17%,
  functions 79.06%, lines 81.30%.
- `corepack pnpm verify:harness` — пройдено.
- Предупреждений React о `act()` в итоговом запуске нет.

### Ограничения этапа

- Изменения не реализуют refetch через `useEffect` и не закрывают все требования
  Feature 4 и Feature 6.
- `useLocalStorage`, Error Boundary и deployment остаются незавершёнными.

## 2026-12-11 — Тестирование индивидуального refetch

- **Did:** В `SavedLocationItem.test.tsx` добавлены тесты успешного refetch,
  обработки ошибки и игнорирования устаревшего ответа после cleanup.
- **Decision & justification:** Поведение проверяется через callback
  `onWeatherUpdate`, потому что `SavedLocationItem` сообщает результат запроса
  родительскому `App`, а не изменяет общий массив самостоятельно.
- **Concepts explained:** mock `fetch`, `waitFor`, deferred Promise, cleanup и
  Ignore Flag; отдельно проверены координаты и `metric`-единицы запроса.
- **Checks:** 9 файлов, 40 тестов; statements 83.94%, branches 83.14%,
  functions 82.60%, lines 84.32%; format, build и verify:harness пройдены.
- **TODO:** Рефакторинг тестовых предупреждений и переход к `useLocalStorage`
  остаются отдельными этапами.

## 2026-12-11 — Решение по индивидуальному refetch

- **Did:** Зафиксирован план следующего этапа без изменения функционального
  кода. Дополнительные правила обучения сохранены в `docs/LEARNING-RULES.md`.
- **Options considered:** Индивидуальный refetch в `useEffect` внутри `App` или
  отдельный `useEffect` внутри `SavedLocationItem`; критерии — корректные
  зависимости, cleanup, независимость городов и отсутствие лишнего состояния.
- **Decision & justification:** Выбран отдельный `useEffect` внутри
  `SavedLocationItem`; `savedLocations` остаётся в `App.tsx`, результат
  передаётся родителю через callback. Ученик предложил использовать `city.status`
  как сигнал, если это не создаёт цикл запросов.
- **Concepts explained:** связь props и callback между родителем и дочерним
  компонентом, зависимости `useEffect`, cleanup и независимый lifecycle
  нескольких элементов списка.
- **TODO:** Перед реализацией проверить, можно ли использовать `status` как
  сигнал без повторного запуска эффекта; затем добавить cleanup и тесты stale
  response.

## 2026-12-10 — Loading State и Error State

### Реализовано

- Добавлено состояние `isLoading`, которое начинается со значения `true` и
  управляет отображением состояния загрузки.
- При новом запросе для другого города или другой системы единиц очищаются
  предыдущие погодные данные и ошибка.
- Завершение запроса обрабатывается через `.finally()` с проверкой Ignore Flag,
  поэтому устаревший запрос не выключает loading актуального запроса.
- После ошибки loading завершается, данные скрываются, а пользователь видит
  значение `-` и понятное сообщение об ошибке.
- Повторный выбор того же города с теми же единицами не сбрасывает текущие
  данные и не запускает новый запрос.
- Добавлены тесты первоначальной и повторной загрузки, скрытия устаревших
  данных, завершения загрузки при ошибке, сброса ошибки, повторного выбора
  города, смены единиц, устаревшей ошибки и устаревшего `finally`.

### Проверки 2026-12-10

- `corepack pnpm format` — пройдено.
- `corepack pnpm lint` — пройдено с предупреждениями; ошибок нет.
- `corepack pnpm build` — пройдено.
- `corepack pnpm test` — 6 файлов, 26 тестов пройдено.
- `corepack pnpm coverage` — пройдено: statements 95.12%, branches 85.71%,
  functions 100%, lines 95.12%.
- `corepack pnpm verify:harness` — пройдено.
- Предупреждений React о `act()` в итоговом запуске нет.

### Оставшиеся ограничения

- Сохранённые локации всё ещё не имеют полноценного add/remove/refetch и
  per-location lifecycle из требования `SavedLocation`.
- `useLocalStorage` и Error Boundary ещё не реализованы.
- Очистка защищает состояние от stale responses через Ignore Flag, но запросы
  не отменяются через `AbortController`.
- Deployment и live-ссылка ещё не добавлены.
