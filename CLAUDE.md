# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
pnpm dev              # Start dev server at localhost:5173 (with MSW mocking)
pnpm build            # Build for production
pnpm lint:fix         # Fix ESLint issues
pnpm prettier:write   # Format src/ with Prettier

# Unit/Integration tests (Vitest + jsdom)
pnpm test             # Watch mode
pnpm test:hard:basic  # Run once (non-interactive)
pnpm test:ui          # Open Vitest UI

# E2E tests (Playwright — auto-starts dev server)
pnpm test:easy:basic     # Easy basic E2E tests
pnpm test:easy:advanced  # Easy advanced E2E tests
pnpm test:hard:advanced  # Hard E2E tests
pnpm test:e2e            # All E2E tests
pnpm test:e2e:ui         # Open Playwright UI
pnpm test:e2e:report     # Show last HTML report

# Run a single Vitest test file
pnpm test src/__tests__/cart.test.js
```

## Architecture

This is a **vanilla JavaScript SPA** (no framework) shopping mall project. Students implement the app; the test suite validates it.

### Entry Point & Design Reference

`src/main.js` serves a dual purpose:

1. **Design reference**: All HTML layout states are defined as named Korean template literal variables (`상품목록_레이아웃_로딩`, `장바구니_비어있음`, `상세페이지_로딩완료`, etc.) and currently rendered all at once to `document.body`.
2. **App bootstrap**: In non-test mode, starts MSW mocking before calling `main()`. In test mode, calls `main()` directly.

The actual SPA logic (routing, state management, event handling, DOM updates) must be implemented inside or alongside `main.js`. Tests import `../main.js` and mount the app into `<div id="root">`.

### API Layer

`src/api/productApi.js` — three functions:

- `getProducts(params)` — supports `limit`, `search`, `category1`, `category2`, `sort`, `page`/`current`
- `getProduct(productId)` — single product detail
- `getCategories()` — 2-depth category tree

All calls go to `/api/...` routes intercepted by MSW in development and tests.

### Mock API

- **Browser (dev)**: `src/mocks/browser.js` + `src/mocks/handlers.js` using MSW service worker (worker file in `public/`)
- **Node (tests)**: `src/__tests__/mockServerHandler.js` creates an MSW node server; started/stopped in `src/setupTests.js`
- Mock data: `src/mocks/items.json` — 340 products with `productId`, `title`, `brand`, `lprice`, `image`, `category1`, `category2`

### Test Structure

- `src/__tests__/` — Vitest tests using `@testing-library/dom` + `@testing-library/user-event`
  - Each test file calls `beforeAll(() => import('../main.js'))` and mounts into `<div id="root">`
  - Navigation is simulated via `window.history.pushState` + dispatching `popstate`
  - Cart state is reset with `localStorage.clear()` in `afterEach`
- `e2e/` — Playwright tests hitting the actual running dev server at `localhost:5173`
  - `e2e-easy.basic.spec.js` / `e2e-easy.advanced.spec.js` — easier test scenarios
  - `e2e-hard.spec.js` — full end-to-end user scenarios

### Key DOM Contracts (tests rely on these selectors)

| Element                | Selector                                   |
| ---------------------- | ------------------------------------------ |
| Product grid           | `#products-grid`                           |
| Product card           | `.product-card[data-product-id]`           |
| Add to cart button     | `.add-to-cart-btn[data-product-id]`        |
| Cart icon              | `#cart-icon-btn`                           |
| Cart badge             | `#cart-icon-btn span`                      |
| Cart modal overlay     | `.cart-modal-overlay`                      |
| Cart modal             | `.cart-modal`                              |
| Cart close button      | `#cart-modal-close-btn`                    |
| Cart item              | `.cart-item[data-product-id]`              |
| Cart item checkbox     | `.cart-item-checkbox`                      |
| Select-all checkbox    | `#cart-modal-select-all-checkbox`          |
| Remove selected button | `#cart-modal-remove-selected-btn`          |
| Clear cart button      | `#cart-modal-clear-cart-btn`               |
| Quantity input         | `.quantity-input`                          |
| Quantity increase      | `.quantity-increase-btn`                   |
| Quantity decrease      | `.quantity-decrease-btn`                   |
| Search input           | `#search-input`                            |
| Limit select           | `#limit-select`                            |
| Sort select            | `#sort-select`                             |
| Category 1 filter      | `[data-category1]` `.category1-filter-btn` |
| Category 2 filter      | `[data-category2]` `.category2-filter-btn` |
| Breadcrumb reset       | `[data-breadcrumb="reset"]`                |

### SPA Requirements

- All navigation must use `history.pushState` without page reloads
- URL query params must reflect: `search`, `category1`, `category2`, `sort`, `limit`
- Product detail URL: `/product/{productId}`
- Cart state persisted to `localStorage`
- Infinite scroll pagination (only on home page)
- Toast notifications auto-dismiss after 3 seconds
