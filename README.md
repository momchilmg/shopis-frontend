# shop-fe

Standalone React frontend for a small shop assignment. The app lets users browse products, manage an in-memory cart, place an order through the external shop API, look up submitted orders, and use Management screens for category and product CRUD.

This repository contains the frontend only. The backend is external and must be running separately before API-backed screens can load data.

## Tech Stack

- React
- Vite
- JavaScript with JSX
- React Router
- Custom CSS

## Features

- Product browsing with backend pagination
- Category browsing through the documented category products endpoint
- Product detail pages
- In-memory cart with add, remove, quantity update, and display totals
- Checkout form that creates an order through the backend API
- Order confirmation using the backend response
- Order lookup by order number and customer email
- Category Management CRUD
- Product Management CRUD for active products
- Loading, empty, success, validation, not-found, conflict, and network failure states

Cart contents are stored in React memory only. Refreshing or reloading the app resets the cart.

## Prerequisites

- Node.js
- npm
- The backend API running separately

## Backend Requirement

Run the backend separately and set the frontend API base URL to the backend origin.

The documented backend contract is in [docs/api-contract.md](docs/api-contract.md). The frontend uses only the routes and request shapes documented there.

Default local API URL:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Create a local `.env` file if your backend runs on a different URL:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Local Setup

Install dependencies:

```bash
npm install
```

Start the Vite dev server:

```bash
npm run dev
```

Build the frontend:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run lint checks:

```bash
npm run lint
```

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Product listing |
| `/products` | Product listing |
| `/categories/:categoryId` | Products in one category |
| `/products/:productId` | Product details |
| `/cart` | In-memory cart |
| `/checkout` | Checkout form |
| `/order-confirmation` | Order confirmation after checkout |
| `/orders/lookup` | Order lookup |
| `/management/categories` | Category Management |
| `/management/products` | Product Management |

Management screens are direct assignment validation screens and are reachable from the app navigation. Management screens are unprotected by design for this assignment MVP. They do not represent role-based admin functionality.

## API Integration

All HTTP calls are centralized in `src/api`.

| File | Responsibility |
| --- | --- |
| `src/api/httpClient.js` | Base URL handling, JSON parsing, backend message extraction, and network fallback errors |
| `src/api/productsApi.js` | Product listing, product details, create, update, and soft-delete requests |
| `src/api/categoriesApi.js` | Category listing, category details, category products, create, update, and delete requests |
| `src/api/ordersApi.js` | Order creation and order lookup requests |

Paginated backend responses use:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 10,
  "totalCount": 0,
  "totalPages": 0
}
```

Backend errors use:

```json
{ "message": "..." }
```

The checkout request sends customer fields and item IDs/quantities only. Order numbers, stock validation, item snapshots, and final totals come from the backend response.

## Project Structure

```text
src/
|-- api/
|-- cart/
|-- components/
|-- pages/
|-- routes/
|-- styles/
|-- App.jsx
`-- main.jsx
```

Key directories:

- `src/api`: backend API modules
- `src/cart`: in-memory cart context, reducer, and hook
- `src/components`: reusable UI components
- `src/pages`: route-level screens
- `src/routes`: React Router configuration
- `src/styles`: custom CSS for layout, forms, products, cart, management, and states

## Notes for Users

- Start the backend first, then start this Vite frontend.
- Use `VITE_API_BASE_URL` when the backend is not running on `http://localhost:5000`.
- Product and category data come from the external backend API.
- Product Management lists active products exposed by the documented product browsing route.
- The cart resets on refresh because it is intentionally kept in memory only.

## Scope Exclusions

This MVP does not include:

- Authentication or authorization
- User accounts, registration, or login
- Payments
- Persisted cart storage
- Protected Management routes
- Advanced search, sorting, or filtering beyond category browsing
- External UI frameworks or component libraries
