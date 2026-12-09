# Decision log — Weather Dashboard (Task 1)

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
