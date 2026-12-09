# Vantage Audio — React e-commerce storefront

A complete, production-shaped e-commerce front end: product catalogue with search and filters, product pages, a persistent cart, a checkout with a simulated payment step, accounts with order history, and an admin dashboard for managing products and orders.

Built with React and Vite as a static single-page app. There is no backend: a service layer mocks every network call and persists to `localStorage`, so the whole store runs from a CDN and can be pointed at a real API by editing one file.

**Live demo:** https://vantage-audio-store-omars-projects-9593554d.vercel.app
**Demo accounts:** customer `demo@vantage.audio` / `demo1234` · admin `admin@vantage.audio` / `admin1234`

![Storefront home](docs/screenshots/home.jpg)

## What it does

**Storefront**
- Catalogue with keyword search, category filters, max-price slider, in-stock toggle and four sort orders
- Product pages with finish selection, stock state, specifications, highlights and related products
- Cart drawer with quantity controls, free-shipping progress and persistence across reloads
- Checkout with contact, shipping and card forms, inline validation, order summary and a simulated payment step that creates a real order record
- Order confirmation with status progress and a receipt

**Accounts**
- Sign up and sign in against a mocked auth service, with a session that survives reloads
- Order history for the signed-in customer, with per-order detail pages

**Admin**
- Revenue, order and stock overview
- Product table with create, edit and delete (full product form, validated)
- Order table with status changes that flow back to the customer's order view

**Craft**
- Responsive from 360 px to ultrawide, with a mobile filter panel and slide-out bag
- Design tokens for colour, type and spacing; Fraunces for display type, Inter for UI
- Keyboard focus states, labelled controls, `aria` attributes on interactive widgets, reduced-motion respect for the marquee
- Skeleton loaders and empty states for every async view

## Screenshots

| Catalogue | Product page |
| --- | --- |
| ![Catalogue](docs/screenshots/shop.jpg) | ![Product page](docs/screenshots/product.jpg) |

| Checkout | Admin dashboard |
| --- | --- |
| ![Checkout](docs/screenshots/checkout.jpg) | ![Admin](docs/screenshots/admin.jpg) |

| Cart | Order history |
| --- | --- |
| ![Cart](docs/screenshots/cart.jpg) | ![Account](docs/screenshots/account.jpg) |

<p align="center"><img src="docs/screenshots/home-mobile.jpg" alt="Mobile home" width="320" /></p>

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 18 (function components, hooks, context) |
| Routing | React Router 6 |
| Build | Vite 5 |
| Styling | Hand-written CSS with design tokens — no UI kit |
| State | React Context + `localStorage` persistence |
| Data | Mock service layer with seeded catalogue, users and orders |

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build
```

No environment variables and no database are needed.

## Project structure

```
src/
├── components/      Navbar, Footer, ProductCard, CartDrawer, QuantityStepper, Rating, …
├── context/         AuthContext, CartContext, ToastContext
├── data/            seed catalogue (products, copy, specs)
├── pages/           Home, Shop, ProductDetail, Checkout, OrderConfirmation,
│                    Login, Signup, Account, Admin, NotFound
├── services/
│   ├── api.js       the entire data layer: products, auth, orders
│   └── storage.js   namespaced localStorage helpers
└── styles/          tokens.css, base.css, components.css, pages.css
```

## How the data layer works

Every screen talks to `src/services/api.js` and nothing else:

```js
api.products.list({ search, category, sort, maxPrice, inStock })
api.products.get(slug)
api.orders.create({ items, customer, payment, userId })
api.orders.listMine(userId)
api.auth.login({ email, password })
```

Those methods currently resolve against seeded data in `localStorage` with a small artificial delay. Swapping in a real backend means replacing the method bodies with `fetch` calls — the signatures and return shapes are the contract the UI is already written against, so no component changes.

Seeded demo data lives in `src/data/products.js` and is written to `localStorage` on first load. Clearing site data resets the store to its seed state.

## Payment

The card step is a simulation, on purpose: the form validates like a real one (length, expiry, brand detection) and produces an order record, but no card data leaves the page and nothing is charged. Use any test number, for example `4242 4242 4242 4242`.

Real payments would belong behind a server route plus a provider such as Stripe; the checkout form is isolated so that call can be swapped in without touching the rest of the flow.
