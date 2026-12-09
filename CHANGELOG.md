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
