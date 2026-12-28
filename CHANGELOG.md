# Decision log — Mini-shop (Task 3)

## 2026-12-28 — Publish Mini-shop after the school Pages workflow

- **Did:** Changed the Mini-shop deployment trigger from direct push to completion of the school's `Deploy course modules to Pages` workflow and made it build the triggering branch commit.
- **Options considered:** Keep two competing push deployments, disable the school workflow, or sequence the Mini-shop deployment after the school workflow. Criteria: avoid modifying protected school automation and ensure the final Pages artifact belongs to this project.
- **Decision & justification:** Sequence the project deployment after the school workflow because both workflows publish to the same GitHub Pages site; the last deployment currently replaces the Mini-shop with the course module site.
- **Concepts explained:** A `workflow_run` trigger can start a workflow after another workflow completes. Checking the branch and checking out `head_sha` keeps the deployment tied to the exact project commit that was tested.
- **TODO:** Verify that the Mini-shop deployment runs after the school workflow and that the public URL shows Watch Store.

## 2026-12-28 — Make the updated price E2E locator exact

- **Did:** Changed the `$200.00` assertion in the quantity scenario to use exact text matching.
- **Options considered:** Keep substring matching, select the first matching price, or use exact matching. Criteria: avoid strict-mode failures and keep the assertion independent of DOM order.
- **Decision & justification:** Use `exact: true` because the same price is rendered in both the cart summary and the item subtotal.
- **Concepts explained:** An exact text locator asserts the intended visible value without matching another element that contains the same price.
- **TODO:** Run the CI workflow and confirm all four Playwright scenarios pass.

## 2026-12-28 — Use exact text matching for cart quantities

- **Did:** Made the E2E assertions for quantities `1` and `2` use exact text matching.
- **Options considered:** Keep substring matching, use the first matching element, or enable exact matching. Criteria: deterministic assertions that remain readable and independent of DOM order.
- **Decision & justification:** Use `exact: true` because quantity values also occur inside totals and prices, causing Playwright strict-mode violations with substring matching.
- **Concepts explained:** Exact text matching limits a locator to an element whose accessible text is exactly the expected quantity instead of matching larger strings that contain the same digit.
- **TODO:** Verify that all E2E scenarios and CI jobs pass after the push.

## 2026-12-28 — Make the cart heading E2E locator exact

- **Did:** Updated the cart navigation assertion to match the `Cart` heading exactly.
- **Options considered:** Select the first matching heading, use a CSS selector, or enable Playwright's exact role-name matching. Criteria: readable accessibility-oriented tests and deterministic behavior.
- **Decision & justification:** Use `exact: true` because `Cart Summary` also contains the word `Cart`; the exact accessible name identifies the page heading without relying on DOM order or CSS classes.
- **Concepts explained:** Playwright role locators use substring matching by default. Exact matching prevents strict-mode failures when multiple accessible elements contain the same text.
- **TODO:** Confirm all four E2E scenarios pass in the next CI run.

## 2026-12-28 — Support the GitHub Pages base path in routing

- **Did:** Configured `BrowserRouter` to use Vite's production `BASE_URL` as its basename while keeping local development routing unchanged.
- **Options considered:** Switch to `HashRouter`, hard-code `/rs-react-course/`, or derive the basename from Vite configuration. Criteria: preserve clean URLs, support the deployed subdirectory, and keep local E2E tests working.
- **Decision & justification:** Derive the basename from `import.meta.env.BASE_URL` only in production because GitHub Pages serves the app from `/rs-react-course/`, while local preview runs at `/`.
- **Concepts explained:** A router basename tells React Router which URL prefix belongs to the application. Without it, `/rs-react-course/` is treated as an unknown route and the fallback page is rendered.
- **TODO:** Verify the production build and GitHub Pages deployment at the project URL.

## 2026-12-28 — Align Playwright preview with the deployment path

- **Did:** Updated Playwright's `baseURL` and `webServer.url` to include `/rs-react-course/`.
- **Options considered:** Remove the router basename in production, conditionally bypass it during tests, or make E2E use the same subdirectory as GitHub Pages. Criteria: test production behavior without special-case application logic.
- **Decision & justification:** Use the deployment path in Playwright because the E2E suite runs against the production build and should validate the same URL structure as GitHub Pages.
- **Concepts explained:** `baseURL` controls how `page.goto('/')` resolves, while `webServer.url` tells Playwright when the preview server is ready. Both must point to the app's deployed subdirectory when `BrowserRouter` uses that basename.
- **TODO:** Run the E2E workflow and confirm the cart scenarios pass.

## 2026-12-28 — Make E2E API mocking URL-based

- **Did:** Changed the cart E2E setup to inspect every request and fulfill only the DummyJSON men's-watches endpoint with the deterministic fixture; all other requests continue normally.
- **Options considered:** Keep refining a Playwright glob pattern or use an explicit URL check inside a catch-all route handler. Criteria: reliable CI behavior and no interference with unrelated browser requests.
- **Decision & justification:** Use the explicit URL check because the previous glob matcher still did not intercept the CI request, leaving the catalog without the product needed by the cart scenarios.
- **Concepts explained:** Route interception controls the network response seen by the browser. A conditional handler lets the test mock one endpoint precisely while preserving normal loading for assets and other requests.
- **TODO:** Confirm that all CI jobs, including the Playwright E2E job, pass after pushing this fix.

## 2026-12-28 — Fix CI test failures

- **Did:** Fixed the ThemeSwitcher test to compare the icon source before and after the theme toggle, made the persistence test wait for asynchronous Zustand rehydration, and prevented the test setup from overwriting the prepared storage value.
- **Options considered:** Assert SVG filenames or observe the actual rendered `src` change; assert persistence immediately or wait until the store receives rehydrated state. Reading: GitHub Actions failure annotations and the existing component/store tests.
- **Decision & justification:** Compared the actual source transition because Vite in CI inlines SVG assets as Data URLs; used `waitFor` because persistence hydration updates the store asynchronously.
- **Concepts explained:** Build tools can transform imported assets, so tests should assert behavior rather than source-file names. Async state restoration must be awaited before asserting the final store value, and store reset must happen before writing the fixture to persistent storage.
- **TODO:** Verify the new CI and GitHub Pages workflow runs after pushing this commit.

## 2026-12-28 — Fix E2E API route matching

- **Did:** Broadened the Playwright API route matcher so the deterministic product response also matches the request query string used by the application.
- **Options considered:** Match the complete URL including the query string or match the endpoint path independently of query parameters. Reading: Playwright route interception guidance and the failing E2E trace.
- **Decision & justification:** Matched the endpoint path independently of query parameters because the test only needs to control the product endpoint and should not fail due to URL query-string matching details.
- **Concepts explained:** If a route is not intercepted, the application receives no deterministic product data and the catalog remains empty; the failure then appears at the product heading assertion.
- **TODO:** Verify the E2E workflow after pushing this fix.

## 2026-12-28 — GitHub Pages deployment setup

- **Did:** Added a GitHub Pages deployment workflow and configured the Vite base path for the repository URL.
- **Options considered:** Deploy through GitHub Pages or use an external deployment platform. Reading: GitHub Actions Pages deployment documentation and the task deployment requirement.
- **Decision & justification:** Chose GitHub Pages because the project is already hosted in the required GitHub repository and the school task accepts GitHub Pages as a deployment option.
- **Concepts explained:** Vite needs the repository base path `/rs-react-course/`; the workflow builds `dist`, uploads it as a Pages artifact, and deploys that artifact from the task branch.
- **TODO:** Enable GitHub Pages with the GitHub Actions source, push this commit to `state-management_eugenemaxfactor`, and verify the live URL.

## 2026-12-27 — Playwright remove-item test

- **Did:** Added a Playwright E2E journey for removing a product from the cart.
- **Options considered:** Verify only that the item disappears or also verify the empty-cart state and cart summary. Reading: `docs/TASK.md` → Feature 9.
- **Decision & justification:** Verified the user-visible empty state and `Total items: 0` so the test covers both the cart page and the shared summary after removal.
- **Concepts explained:** The remove action updates global cart state; both the cart page and the header summary react to the same state change.
- **TODO:** Add E2E journeys for navigation persistence, reload persistence, and theme switching.

## 2026-12-27 — Playwright quantity-change test

- **Did:** Added a Playwright E2E journey for changing a cart item's quantity.
- **Options considered:** Test quantity only in the catalog summary or navigate to the cart and use the actual quantity control. Reading: `docs/TASK.md` → Feature 9.
- **Decision & justification:** Used the cart page and the real `+` control because the requirement concerns the user's cart interaction and the resulting item subtotal.
- **Concepts explained:** The test first creates cart state through the UI, navigates with the visible Cart link, then verifies the updated quantity and subtotal.
- **TODO:** Add E2E journeys for removal, navigation persistence, reload persistence, and theme switching.

## 2026-12-27 — Playwright add-to-cart test

- **Did:** Added the first Playwright E2E journey for adding a product to the cart.
- **Options considered:** Call the real DummyJSON API or intercept it with `page.route`. Reading: `docs/TASK.md` → Feature 9 and Playwright guidance.
- **Decision & justification:** Intercepted the API and returned deterministic product data so the test proves the user journey without depending on external network availability or changing API data.
- **Concepts explained:** `page.route` stubs the API response, `addInitScript` clears `localStorage` before the application starts, and role/text locators assert user-visible behavior.
- **TODO:** Add E2E journeys for quantity changes, removal, navigation persistence, reload persistence, and theme switching.

## 2026-12-27 — Zustand persistence tests

- **Did:** Added persistence tests for saving the cart to `localStorage` and restoring it through Zustand persist rehydration.
- **Options considered:** Mock the persistence middleware or use the real store and browser storage. Reading: `docs/state-management.md` → persistence guidance.
- **Decision & justification:** Used the real store and `localStorage` so the tests verify the configured storage key, serialized state shape, and actual rehydration behavior.
- **Concepts explained:** Zustand persist stores the selected `cart` slice under `shop-cart-storage`; rehydration reads that serialized state and applies it back to the store.
- **TODO:** Verify persistence tests together with the complete unit-test suite and coverage.

## 2026-12-27 — ProductList populated catalog test

- **Did:** Added a `ProductList` test for a populated catalog containing two products and their rendered cards.
- **Options considered:** Test one product or multiple products, and assert only card count or also visible product details and actions. Reading: `src/components/catalog/ProductList/ProductList.tsx` and component testing guidance.
- **Decision & justification:** Used two products and checked names, prices, and both `Add to cart` buttons to verify that the list maps catalog data into complete product cards.
- **Concepts explained:** `ProductList` maps each product to a `ProductCard`; a list test verifies the collection rendering while `ProductCard` has its own interaction test.
- **TODO:** `ProductList` loading, error, empty, and populated states are covered.

## 2026-12-27 — ProductList empty catalog test

- **Did:** Added a `ProductList` test for an empty catalog with no loading or error state.
- **Options considered:** Assert only that no product cards render or also verify the catalog heading and absence of loading/error messages. Reading: `src/components/catalog/ProductList/ProductList.tsx` and component testing guidance.
- **Decision & justification:** Verified the complete empty-catalog UI state so the page remains identifiable while showing no misleading status or product actions.
- **Concepts explained:** An empty array is a valid loaded state; it is different from loading and error states, so the component keeps its section heading without rendering cards.
- **TODO:** Add the populated-catalog test in `ProductList`.

## 2026-12-27 — ProductList error state test

- **Did:** Added a `ProductList` test for displaying a product-loading error with the alert role.
- **Options considered:** Assert the error text only or verify both the text and semantic `role="alert"`. Reading: `src/components/catalog/ProductList/ProductList.tsx` and accessibility testing guidance.
- **Decision & justification:** Verified both because the error must be visible to users and exposed as an important status to assistive technology.
- **Concepts explained:** `getByRole('alert')` checks the semantic role of the error element, while the text assertion checks its content.
- **TODO:** Add empty-catalog and populated-catalog tests in `ProductList`.

## 2026-12-27 — ProductList loading state test

- **Did:** Added the first `ProductList` component test for the loading message using the real Zustand store.
- **Options considered:** Mock the store selectors or set `isLoading` in the real store. Reading: `docs/state-management.md` and component testing guidance.
- **Decision & justification:** Used the real store to verify that the component renders its loading branch from actual application state.
- **Concepts explained:** `ProductList` selects `products`, `isLoading`, and `error`; loading is rendered before the product cards.
- **TODO:** Add error, empty-catalog, and populated-catalog tests in `ProductList`.

## 2026-12-27 — CartList missing-product test

- **Did:** Added a `CartList` test for a cart item whose product is absent from the catalog.
- **Options considered:** Assume the catalog always contains every cart product or test the defensive unavailable-product branch. Reading: `src/components/cart/CartList/CartList.tsx` and component testing guidance.
- **Decision & justification:** Tested the defensive branch because persisted cart data can outlive or differ from the currently loaded catalog.
- **Concepts explained:** The component looks up each cart item by ID and renders a fallback message instead of trying to pass an undefined product to `CartItemCard`.
- **TODO:** `CartList` empty, populated, loading, error, and missing-product states are covered.

## 2026-12-27 — CartList error state test

- **Did:** Added a `CartList` test for displaying a product-loading error with the alert role.
- **Options considered:** Assert only the visible error text or also verify the semantic `role="alert"`. Reading: `src/components/cart/CartList/CartList.tsx` and accessibility testing guidance.
- **Decision & justification:** Verified both the message and `role="alert"` because the error must be visible and announced as an important status to assistive technology.
- **Concepts explained:** `getByRole('alert')` checks the semantic meaning of the error element, not just its text.
- **TODO:** Add the missing-product state test in `CartList`.

## 2026-12-27 — CartList loading state test

- **Did:** Added a `CartList` test for the loading message while product information is being loaded.
- **Options considered:** Test loading with an empty cart or with a non-empty cart and `isLoading: true`. Reading: `src/components/cart/CartList/CartList.tsx` and component testing guidance.
- **Decision & justification:** Used a non-empty cart because `CartList` checks for an empty cart before checking `isLoading`; this setup reaches the loading branch of the component.
- **Concepts explained:** Tests should prepare state that reaches the intended conditional branch, not only set the flag being asserted.
- **TODO:** Add error and missing-product state tests in `CartList`.

## 2026-12-27 — CartList populated state test

- **Did:** Extended `CartList.test.tsx` with a populated-cart scenario using a product catalog and cart item in the real Zustand store.
- **Options considered:** Render the component with a mocked store or prepare the real store with matching product and cart data. Reading: `docs/state-management.md` and component testing guidance.
- **Decision & justification:** Continued with the real store so the test verifies that `CartList` finds the product by `productId` and renders its quantity and subtotal.
- **Concepts explained:** `CartList` keeps only `productId` and `quantity` in the cart; it looks up the full product in the catalog before rendering `CartItemCard`.
- **TODO:** Add loading, error, and missing-product state tests in `CartList`.

## 2026-12-27 — CartList empty state test

- **Did:** Added the first `CartList` component test for rendering the empty-cart state with the real Zustand store.
- **Options considered:** Use the real store and reset it to an empty cart, or mock the store selectors. Reading: `docs/state-management.md` and component testing guidance.
- **Decision & justification:** Chose the real store to verify the actual condition that makes `CartList` render `EmptyCart`, without mocking its Zustand selectors.
- **Concepts explained:** The test checks user-visible headings and text; it also confirms that the regular `Cart` heading is absent in the empty state.
- **TODO:** Add tests for populated cart, loading, error, and missing-product states in `CartList`.

## 2026-12-27 — CartItemCard test

- **Did:** Added a component test for `CartItemCard` covering displayed product data, quantity, subtotal, and all three cart action callbacks.
- **Options considered:** Test callback props with mock functions or connect the component to the real Zustand store. Reading: `docs/state-management.md` and component testing guidance.
- **Decision & justification:** Chose mock callbacks because `CartItemCard` receives its actions through props; the test verifies the component's own contract independently from the store.
- **Concepts explained:** `vi.fn()` creates observable callback doubles; Testing Library queries buttons by their accessible names and simulates user clicks.
- **TODO:** Add tests for `CartList` and the remaining catalog states.

## 2026-12-27 — ProductCard test

- **Did:** Added a component test for `ProductCard` using the real Zustand store; the test covers product details and adding the product to the cart.
- **Options considered:** Use the real store and inspect the resulting cart, or mock the store and inspect the `addItem` call. Reading: `docs/state-management.md` → Zustand testing guidance.
- **Decision & justification:** Chose the real store to verify the complete user interaction from clicking `Add to cart` to the actual cart state update. Justification still owed.
- **Concepts explained:** The component receives product data through props, selects the store action, and the test checks the resulting state through `useShopStore.getState()`.
- **TODO:** Add tests for the cart components and provide the student's one-line justification for using the real store.

## 2026-12-27 — ThemeSwitcher test

- **Did:** Added a component test for `ThemeSwitcher` inside `ThemeProvider`, covering the accessible label, title, icon, and theme toggle.
- **Options considered:** Test the real `ThemeSwitcher` through user interaction or call the Context action directly. Reading: `docs/context-api.md` and the component testing guidance.
- **Decision & justification:** Chose the real component and a button click because the goal is to verify the user-visible theme-switching behavior after `ThemeProvider` was tested separately.
- **Concepts explained:** The button's `aria-label` is the accessible name used by Testing Library; the decorative image is identified by its source while the label communicates the action to assistive technology.
- **TODO:** Add tests for the catalog and cart components.

## 2026-12-27 — Architecture rationale completed

- **Did:** Recorded the final architectural rationale for routing and the Context-versus-store decision.
- **Options considered:** React Router or no router/another router; React Context or Zustand for theme and cart. Reading: `docs/router.md`, `docs/context-api.md`, and `docs/state-management.md`.
- **Decision & justification:** React Router was chosen because the app needs separate catalog and cart URLs while preserving the shared layout during navigation. Theme is stored in React Context because it is a cross-cutting UI setting for the whole application. Cart is stored in Zustand because it changes frequently, benefits from selective subscriptions, and needs persistence across reloads.
- **Concepts explained:** Routing controls which page is rendered without replacing the shared application shell. Context is suitable for a relatively stable cross-cutting value, while a store is more suitable for frequently updated state with persistence and focused subscriptions.
- **TODO:** None for the routing and Context-versus-store rationale.

## 2026-12-27 — ThemeProvider test

- **Did:** Added a separate `ThemeProvider` test using a small consumer component to verify the default theme, theme switching, and the HTML theme attribute.
- **Options considered:** Test the provider through a small consumer or through the real `ThemeSwitcher`. Reading: `docs/context-api.md` → Understanding Context API.
- **Decision & justification:** Chose a test consumer because I want to verify the `ThemeProvider` separately before testing the UI switcher.
- **Concepts explained:** A consumer reads values from Context through `useTheme`; calling `toggleTheme` updates Provider state, re-renders the consumer, and updates `document.documentElement.dataset.theme` in the effect.
- **TODO:** Add a separate test for the real `ThemeSwitcher` component.

## 2026-12-27 — Product API tests

- **Did:** Added a separate test file for `fetchProducts` with successful-response and HTTP-error scenarios.
- **Options considered:** Replace `globalThis.fetch` directly with `vi.fn()` or temporarily spy on the existing `fetch` function with `vi.spyOn`. Reading: `docs/README.md` → Unit testing strategy.
- **Decision & justification:** Chose direct replacement with `globalThis.fetch = vi.fn()` to practice explicitly controlling the network dependency in the service test; restored the original function after each test.
- **Concepts explained:** The mock prevents real network requests; `mockResolvedValue` simulates an asynchronous response; `ok` and `status` cover the service's HTTP error branch.
- **TODO:** Add tests for malformed response handling if the service contract is expanded.

## 2026-12-27 — SelectCartTotal tests

- **Did:** Added a separate test file for `selectCartTotal` with coverage for the normal total and a missing catalog product.
- **Options considered:** Test the selector directly with a prepared state or exercise it through the Zustand store. Reading: `docs/README.md` → Unit testing strategy.
- **Decision & justification:** Chose a direct selector test because `selectCartTotal` is a pure derived-state function and can be verified without involving React or persistence.
- **Concepts explained:** The selector calculates a derived value from `products` and `cart`; it returns `null` when the cart references a product that is not available in the catalog.
- **TODO:** Add separate tests for the remaining selectors and store behavior.

## 2026-12-23 — State Management Library

- **Did:** Selected Zustand as the global state-management library.
- **Options considered:** Redux Toolkit or Zustand; compared structure and boilerplate, selective subscriptions, immutability, persistence/tooling, and testing/reset patterns. Reading: `docs/state-management.md` → Theory and Questions to weigh.
- **Decision & justification:** Chose Zustand because I already have experience with React's local state management and want to gradually move from simpler concepts to more complex ones. Zustand appears easier for me to understand at my current learning stage, allowing me to focus on understanding global state management before exploring more complex architectural patterns.
- **Concepts explained:** The state-library choice also pairs with the query-library path in Task 4: Redux Toolkit with RTK Query, or Zustand with TanStack Query.
- **TODO:** Decide the store shape and selectors before implementing the store.

## 2026-12-23 — Data Source and Cart Structure

- **Did:** Chose FakeStore API for the product catalog and defined cart items as product ID plus quantity.
- **Options considered:** FakeStore API or local product data; cart items containing only an ID and quantity or copied product objects. Criteria: practice with remote data, response handling, duplication, data size, and lookup needs. Reading: `docs/TASK.md` and `docs/state-management.md` → store shape guidance.
- **Decision & justification:** Chose FakeStore API to practice fetching from an external server, handling API responses, and integrating remote data into React. Chose `{ productId, quantity }` cart items to keep the cart lightweight and avoid duplicating product information; product details can be looked up from the catalog.
- **Concepts explained:** Product data and cart state have different responsibilities; cart totals and item counts can be derived from them rather than duplicated in state.
- **TODO:** Decide the exact derived selectors and whether product loading/error state belongs in the store before implementing it.

## 2026-12-23 — Domain Types and Zustand Dependency

- **Did:** Added the Zustand dependency and created `src/types/product.ts` and `src/types/cart.ts` with explicit product, products-response, and cart-item types.
- **Options considered:** Keep the domain types in feature files or centralize them in a `src/types` directory; use explicit TypeScript interfaces rather than untyped data. Criteria: reuse across API, store, components, and tests; no duplicated domain definitions. Reading: `docs/TASK.md` → TypeScript and store requirements.
- **Decision & justification:** Chose a shared `src/types` directory and explicit interfaces so the product and cart entities have one reusable type definition across the application.
- **Concepts explained:** `CartItem` stores only `productId` and `quantity`, while product details remain separate catalog data.
- **TODO:** The current `Product`/`ProductsResponse` fields resemble DummyJSON rather than FakeStore API. Confirm the actual API before implementing the fetch layer or changing these types.

## 2026-12-23 — Product Fetch Service

- **Did:** Added an asynchronous `fetchProducts` service that requests a product collection and parses the JSON response as `ProductsResponse`.
- **Options considered:** Return the parsed response object or return its nested `products` array; keep the previously chosen FakeStore API or use the currently coded DummyJSON endpoint. Criteria: match the function's declared return type, match the real API response shape, and keep the data source consistent with the domain types.
- **Decision & justification:** The implementation currently parses the response object, but the return shape and final API choice remain unresolved. No final decision was recorded because the build exposed a mismatch.
- **Concepts explained:** `response.json()` returns the full response body; parsing it does not automatically return the nested product array. A function declared as `Promise<Product[]>` must explicitly return an array.
- **TODO:** Choose the actual API and return the corresponding product array; then verify with `pnpm build`.

## 2026-12-23 — Product API Confirmed

- **Did:** Replaced the product source decision from FakeStore API with DummyJSON and completed `fetchProducts` so it returns the nested `products` array.
- **Options considered:** FakeStore API or DummyJSON; criteria: response shape compatibility with the existing `Product` and `ProductsResponse` types, and the learning goal of practicing external API integration.
- **Decision & justification:** Chose DummyJSON because its response object and product fields match the types already defined in the project.
- **Concepts explained:** The service checks `response.ok`, parses the response as `ProductsResponse`, and returns `data.products` to satisfy `Promise<Product[]>`.
- **TODO:** Add the service to the application/store and cover success and HTTP-error paths with tests.

## 2026-12-23 — Store Architecture and Derived State

- **Did:** Chose a single Zustand store and defined cart quantity and total price as derived values calculated from the product catalog and cart items.
- **Options considered:** A single store or multiple stores; storing cart totals versus calculating them from catalog data and cart items. Criteria: understandability, centralization of application state and actions, duplication, and consistency with current product prices. Reading: `docs/state-management.md` → Zustand guide and Questions to weigh.
- **Decision & justification:** Use a single Zustand store because keeping application state and related actions together is easier to understand at the current learning stage. Calculate cart quantity and total price from the product catalog and cart items to avoid duplicated data and reduce inconsistencies.
- **Concepts explained:** Derived state is computed when needed rather than stored as a second source of truth.
- **TODO:** Define the store fields, actions, and selectors, then implement the store incrementally.

## 2026-12-23 — Initial Zustand Store Scaffold

- **Did:** Added a single Zustand store with product catalog state, cart state, loading/error state, and an asynchronous `loadProducts` action.
- **Options considered:** Introduce the store incrementally or implement the complete cart behavior in one step. Criteria: preserve a small reviewable increment and keep the current store responsibilities visible before adding cart mutations and selectors. Reading: `docs/state-management.md` → Zustand guide.
- **Decision & justification:** Saved the current store scaffold as an intermediate step so the existing product-loading integration is preserved while cart actions and derived selectors remain a separate follow-up increment.
- **Concepts explained:** Zustand actions update state through `set`; asynchronous loading uses loading, success, error, and finally transitions.
- **TODO:** Add cart actions and selectors for derived quantity and total price; add tests for the store.

## 2026-12-23 — Add Item Store Action

- **Did:** Added the `addItem` method to the Zustand store.
- **Options considered:** Increase an existing cart item's quantity or append a new cart item; criteria: preserve the `{ productId, quantity }` shape and avoid duplicate cart entries.
- **Decision & justification:** `addItem` increases the quantity when the product is already in the cart; otherwise it adds the product with quantity `1`, preserving the chosen lightweight cart model.
- **Concepts explained:** The cart update returns new arrays and item objects through Zustand's `set` callback instead of mutating the existing state directly.
- **TODO:** Add remove/update-quantity actions, derived selectors, and store tests.

## 2026-12-23 — Remove Item Store Action

- **Did:** Added the `removeItem` method to the Zustand store.
- **Options considered:** Remove the matching item with `filter` or mutate the existing cart array; criteria: remove the complete cart item, preserve immutability, and keep the cart state free of removed products.
- **Decision & justification:** `removeItem` returns a new cart containing every item except the selected product, so removing the last item also leaves a valid empty cart.
- **Concepts explained:** `filter` creates a new array and avoids direct mutation of Zustand state.
- **TODO:** Add quantity update and derived selectors, then test cart actions.

## 2026-12-23 — Change Cart Quantity Action

- **Did:** Added the `changeQuantity` method to the Zustand store.
- **Options considered:** Accept any numeric quantity or validate non-negative integers; keep a zero-quantity item or remove it from the cart. Criteria: preserve valid cart state and avoid items that cannot represent a purchasable quantity.
- **Decision & justification:** `changeQuantity` accepts only non-negative integers; quantity `0` removes the item, while a positive quantity replaces the existing quantity without mutating the cart.
- **Concepts explained:** Input validation protects the store invariant that cart quantities are whole numbers and that zero-quantity items are absent.
- **TODO:** Add derived quantity/total selectors and tests for cart actions.

## 2026-12-23 — Store Selectors

- **Did:** Exported `ShopState` and added selectors for products, cart items, total cart quantity, and cart total price.
- **Options considered:** Store derived values directly or calculate them with selectors; calculate totals from copied product data or look up products by ID in the catalog. Criteria: avoid duplicated state, preserve current product prices, and keep component subscriptions focused.
- **Decision & justification:** Calculate cart quantity and total price in selectors from `cart` and `products`, returning `null` for a total when a cart product is missing from the catalog.
- **Concepts explained:** Selectors read state without mutating it and provide derived values to consumers without adding a second source of truth.
- **TODO:** Add unit tests for selectors and cart actions; connect selectors to components when the UI integration begins.

## 2026-12-24 — Add to Cart Button API

- **Did:** Chose the API for a reusable add-to-cart button component.
- **Options considered:** Pass an `onAdd` callback and `productId` through props, or connect the button directly to the Zustand store. Criteria: reusability, separation from global state, and testability.
- **Decision & justification:** Pass `productId` and an `onAdd` callback through props so the button remains independent of Zustand and can be reused in different contexts.
- **Concepts explained:** Presentational components can emit user intent through callbacks while the parent owns the application-specific action.
- **TODO:** Implement the button component and update the product card to pass the callback and product ID.

## 2026-12-24 — Dynamic Add to Cart Button Label

- **Did:** Extended `AddToCartButton` with a required `label` prop and passed the button text from `ProductCard`.
- **Options considered:** Keep button text fixed inside the component or receive it through props. Criteria: reusability and allowing the same button component to display different actions.
- **Decision & justification:** Receive the label through props so the component remains reusable in different contexts while the parent controls the displayed text.
- **Concepts explained:** Component props can carry both behavior (`onAdd`) and presentation data (`label`).
- **TODO:** Add component tests for the rendered label and click callback.

## 2026-12-24 — Extract Cart Item Card

- **Did:** Extracted the markup for one cart position into `CartItemCard` and made `CartList` render it with `product` and `quantity` props.
- **Options considered:** Keep one-position markup inside `CartList` or extract it into a presentational component. Criteria: separation of responsibilities, state ownership, UI clarity, and testability.
- **Decision & justification:** Chose a separate `CartItemCard` because `CartList` should manage state and prepare data, while `CartItemCard` should focus on displaying the card UI.
- **Concepts explained:** A list/container component can own data coordination while a child presentational component receives explicit typed props.
- **TODO:** Add component tests for `CartItemCard` and later connect cart controls through explicit callbacks.

## 2026-12-24 — Extract Cart Buttons

- **Did:** Moved increase, decrease, and remove buttons into `components/Buttons` as separate reusable components.
- **Options considered:** Keep button markup inside `CartItemCard` or extract each button into a component accepting a callback prop. Criteria: component responsibility, reuse, readability, and independent testing.
- **Decision & justification:** Extracted the buttons because separating responsibilities makes the cart card code cleaner; each button receives an `onClick` callback through props.
- **Concepts explained:** Button components stay independent of Zustand and only report user interaction through callbacks.
- **TODO:** Add component tests for button callbacks and accessible labels.

## 2026-12-24 — Cart Summary and Button Organization

- **Did:** Added `CartSummary` for derived cart quantity and total price, and moved `AddToCartButton` into `components/Buttons`.
- **Options considered:** Keep the summary in the app shell or isolate it as a component; keep the add-to-cart button beside cart components or group it with reusable buttons. Criteria: component responsibility, reuse, and clearer project structure.
- **Decision & justification:** Isolated `CartSummary` and grouped `AddToCartButton` with the reusable button components so each component has a focused responsibility and related controls are easy to find.
- **Concepts explained:** `CartSummary` consumes selectors for derived state, while `AddToCartButton` receives only presentation text and a callback.
- **TODO:** Add component tests for `CartSummary` and the button components.

## 2026-12-25 — Product Images and Currency Formatting

- **Did:** Added product images to product/cart cards, made the add-to-cart button span the card width, and centralized price formatting with thousands separators.
- **Options considered:** Format each price inline or use one shared currency helper; use a fixed image size or responsive contained images; keep button width intrinsic or make the primary card action full width. Criteria: consistency, readability, card alignment, and predictable product-image layout.
- **Decision & justification:** Use the shared `formatCurrency` helper with USD formatting, contained responsive images, and a full-width add-to-cart action to make prices easier to scan and cards more consistent.
- **Concepts explained:** `Intl.NumberFormat` centralizes locale-aware currency formatting; `object-fit: contain` keeps product images visible without cropping.
- **TODO:** Verify the visual result at narrow and wide viewport sizes and add tests for currency formatting.

## 2026-12-25 — Compact Cart Row Layout

- **Did:** Reworked `CartItemCard` into a compact row with product image, title, unit price, quantity controls, subtotal, and an icon-only remove button. Added a local trash SVG in the root `images` directory.
- **Options considered:** Keep large vertical cart cards or use compact rows; use text for removal or a local icon button. Criteria: information density, scanability, responsive behavior, accessibility, and clear cart actions.
- **Decision & justification:** Use compact cart rows and a local trash icon because each cart item should occupy a small, readable line while retaining all key purchase information and actions.
- **Concepts explained:** The cart row uses CSS Grid for predictable column alignment, and the icon-only button keeps its meaning through `aria-label` and `title`.
- **TODO:** Verify the cart layout at narrow and wide viewports.

## 2026-12-24 — Routing Setup

- **Did:** Configured `BrowserRouter` in `main.tsx`, added nested routes in `App`, created `RootLayout` with `Outlet`, and added catalog (`/`) and cart (`/cart`) pages with `NavLink` navigation.
- **Options considered:** A root router with nested layout routes and `Outlet`; criteria: shared header/layout, separate page URLs, and navigation that persists the application shell. Reading: `docs/router.md`.
- **Decision & justification:** Unresolved — not the student's call. The routing structure was implemented before a separate routing decision and justification were recorded.
- **Concepts explained:** `BrowserRouter` provides routing context, nested routes render through `Outlet`, and `NavLink` performs route navigation with active-link support.
- **TODO:** Add a catch-all route for unknown URLs and record the student's final routing rationale if required.

## 2026-12-24 — Reusable Navigation Link

- **Did:** Chose the API for a reusable navigation-link component.
- **Options considered:** A `NavigationLink` wrapper around `NavLink` or a button using programmatic navigation. Criteria: semantic HTML, active-route styling, reuse, and whether the UI element represents navigation or an action. Reading: `docs/router.md`.
- **Decision & justification:** Use `NavigationLink` as a wrapper around React Router's `NavLink` because `NavLink` is intended for route navigation and supports active-link state while preserving link semantics.
- **Concepts explained:** Navigation should use link semantics; buttons are intended for actions. The wrapper can centralize shared navigation styling and props.
- **TODO:** Implement `NavigationLink` and replace duplicated navigation links in `Header`.

## 2026-12-24 — Implement Navigation Link Wrapper

- **Did:** Created the reusable `NavigationLink` component and replaced the direct `NavLink` usage in `Header`.
- **Options considered:** Keep direct `NavLink` elements in `Header` or centralize them behind a typed wrapper. Criteria: reuse, shared API, and keeping routing details in one component.
- **Decision & justification:** Implemented `NavigationLink` with `to`, `children`, and optional `end` props so `Header` can reuse a consistent navigation component while retaining `NavLink` behavior.
- **Concepts explained:** Props allow the wrapper to pass route destination and active-route matching behavior to `NavLink`.
- **TODO:** Add component tests for `NavigationLink` and active route behavior.

## 2026-12-23 — Cart Logic Refactoring

- **Did:** Extracted cart mutations from the Zustand store into pure helper functions in `src/utils/cartUtils.ts` and kept the store responsible for state updates.
- **Options considered:** Keep cart logic inline in the store or move reusable transformations into utility functions. Criteria: separation of responsibilities, independent testability, and keeping the store action definitions concise.
- **Decision & justification:** Moved `addCartItem`, `removeCartItem`, and `updateCartQuantity` into pure utilities; each receives the current cart and returns a new cart without mutating the input.
- **Concepts explained:** Pure functions make cart behavior easier to test independently from Zustand while preserving immutable updates.
- **TODO:** Add unit tests for the extracted cart utilities and store actions.

## 2026-12-24 — Theme Context Implementation

- **Did:** Added a `ThemeContext`/`ThemeProvider`, a `useTheme` hook, a `ThemeSwitcher`, and theme CSS variables; mounted the provider at the application root.
- **Options considered:** Keep theme state local to the header or expose it through React Context. Criteria: access from multiple UI components, cross-cutting behavior, and keeping theme separate from cart state. Reading: `docs/context-api.md`.
- **Decision & justification:** Implemented theme state through React Context so the header control and application-wide theme behavior use one shared source of truth. A student-written rationale is still needed for the final decision record.
- **Concepts explained:** The provider owns theme state, the hook reads the context, and the DOM theme attribute is updated inside an effect.
- **TODO:** Add theme context/component tests and provide the student's one-line rationale for using Context instead of the global store.

## 2026-12-24 — Cart Persistence with Zustand Persist Middleware

- **Did:** Chose the built-in Zustand Persist Middleware for cart persistence.
- **Options considered:** Use Zustand's built-in `persist` middleware or implement custom `localStorage` synchronization. Criteria: integration with the existing store, automatic saving and rehydration, reduced synchronization code, and testability. Reading: `docs/state-management.md` → persistence guidance.
- **Decision & justification:** Use Zustand Persist Middleware because it provides a built-in mechanism for saving cart data to `localStorage` and restoring it when the application starts.
- **Concepts explained:** Persistence middleware serializes selected store state and rehydrates it from browser storage.
- **TODO:** Configure the persisted cart slice, choose a storage key, and test save/rehydration behavior.

## 2026-12-25 — Feature-Based Component Structure

- **Did:** Chose to group components by functional areas and keep each component in its own folder with its implementation, CSS Module, and future tests.
- **Options considered:** A flat `components` directory, functional-area folders with component subfolders, or a hybrid structure. Criteria: ease of navigation, proximity of related files, future test placement, and manageable imports.
- **Decision & justification:** Use functional-area folders with separate folders for each component because this structure will make the project easier to navigate.
- **Concepts explained:** Feature folders group related UI responsibilities; component folders colocate implementation, styles, and tests.
- **TODO:** Add component-specific tests as new behavior is introduced.

## 2026-12-25 — Application Styling System

- **Did:** Consolidated the styling decisions for the application: CSS Modules beside components, shared design tokens in `src/styles/global.css`, a minimal monochrome palette for both themes, and pixel-based size values across the stylesheets.
- **Options considered:** Global styles only, component-adjacent CSS Modules, or another styling abstraction; relative `rem` units or explicit `px` values; different visual directions for the two themes. Criteria: local ownership, predictable overrides, readability while learning CSS, theme consistency, and a professional premium-watch visual identity.
- **Decision & justification:** Keep component styles in CSS Modules, centralize reusable variables in the global stylesheet, use a light gray/white light theme and a graphite/white dark theme with dark or light buttons respectively, set button corners to `2px`, and use `px` because explicit sizes are easier to read in this project.
- **Concepts explained:** CSS Modules scope component selectors; global CSS variables act as design tokens and theme overrides; `rem` is relative to the root font size, while `px` expresses a fixed CSS length.
- **TODO:** Reconsider relative units if the project later needs user-controlled font scaling; continue adding component styles through the same token-based system.

## 2026-12-25 — Empty Cart State

- **Did:** Added a reusable `EmptyCart` component with a local SVG icon, centered message, and supporting text; `CartList` renders it when the cart has no items.
- **Options considered:** Keep the empty message inline in `CartList` or extract it into a dedicated component. Criteria: separation of responsibilities, reusable empty-state presentation, and clear component-level styling.
- **Decision & justification:** Use a separate `EmptyCart` component so the cart list controls when the state appears while the component owns its icon, text, and layout.
- **Concepts explained:** Empty states give users clear feedback when a collection has no content; decorative images use an empty `alt` attribute.
- **TODO:** Add a component test for the empty-cart message and icon.
