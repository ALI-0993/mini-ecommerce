# Nook: Mini E-commerce (Storefront + Admin + REST API)

A full-stack e-commerce app with a customer storefront, an admin dashboard and a REST API. It's built with **Next.js (App Router)**, **Express**, **PostgreSQL** and **Prisma**, uses **TanStack Query** for server state and **Redux Toolkit** for client state.

## Live demo

| | URL |
|---|---|
| **Storefront** | https://nook-store-orpin.vercel.app |
| **Admin** | https://nook-store-orpin.vercel.app/admin |
| **API** | https://nook-api-1di2.onrender.com/api/health |

**Demo admin login:** `admin@store.com` / `Admin@12345`

> The API runs on Render's free tier, which sleeps after 15 minutes of inactivity. The **first request can take ~50 seconds** while it wakes up; after that everything is fast.

## Screenshots

| Home | Product listing |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Listing](docs/screenshots/listing.png) |
| **Product detail** | **Checkout** |
| ![Product](docs/screenshots/product.png) | ![Checkout](docs/screenshots/checkout.png) |
| **Admin: products** | **Admin: order detail** |
| ![Admin products](docs/screenshots/admin-products.png) | ![Admin order](docs/screenshots/admin-order.png) |

---

## Features

### Storefront
- Home page with hero, category tiles and new arrivals (Server Component)
- Product listing with **search, category filter, price range, sorting and pagination**, all stored in **URL query params** (shareable links; refresh and back button work)
- Product detail page with **server-rendered title, meta description, Open Graph tags and JSON-LD** structured data, an image gallery, stock status and a quantity selector
- **Cart**: add, remove (with undo), change quantity, correct totals, **persisted across refreshes**
- **Checkout**: validated form (name, email, address), then order placement and a confirmation page
- Clear handling when stock runs out between adding to cart and checkout ("only 2 left", with a one-click cart fix)
- Responsive, mobile-first layout with **loading, empty and error states** on every data view

### Admin panel
- Login page with protected routes (session verified with the API before anything renders)
- Products table with search, status filter and pagination
- Create and edit product form with validation, **live image preview**, reordering of images and slug conflict handling
- Delete with confirmation
- Orders list with status tabs and search (name, email or order number)
- Order detail with a fulfilment timeline and **optimistic status updates** (with rollback on error)

### API
- Admin auth with **JWT** and **bcrypt**-hashed passwords; rate-limited login
- Product CRUD; public listing with pagination, search, filters and sorting
- **`POST /orders` with safe stock reduction**: two customers buying the last item at the same time cannot both succeed
- Order management with an enforced status-transition map; cancelling restores stock
- **Zod** validation on body, params and query; one consistent response and error shape; env validation at startup

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Server state | TanStack Query v5 |
| Client state | Redux Toolkit |
| Forms and validation | react-hook-form + Zod |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL (Neon) + Prisma ORM |
| Auth | JWT (HS256) + bcryptjs |
| Hosting | Vercel (web), Render (API), Neon (database) |

---

## Getting started (local)

### Prerequisites
- Node.js **20+**
- A PostgreSQL database: local, or a free [Neon](https://neon.tech) project

### 1. Clone
```bash
git clone https://github.com/ALI-0993/mini-ecommerce.git
cd mini-ecommerce
```

### 2. API
```bash
cd api
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
# edit .env → set DATABASE_URL and JWT_SECRET (see table below)

npx prisma migrate deploy   # creates the tables
npm run db:seed             # admin user, 5 categories, 20 products
npm run dev                 # http://localhost:4000/api/health
```

### 3. Web (in a second terminal)
```bash
cd web
npm install
cp .env.example .env.local  # Windows PowerShell: copy .env.example .env.local
npm run dev                 # http://localhost:3000
```

Log in to the admin at http://localhost:3000/admin with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `api/.env`.

---

## Environment variables

Secrets live only in `.env` files, which are **git-ignored**. Each app has a committed `.env.example`.

### `api/.env`
| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string. For Neon, use the **direct** (non-pooled) URL so `prisma migrate` works |
| `JWT_SECRET` | yes | At least 32 characters. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | no | Token lifetime, default `1d` |
| `PORT` | no | Default `4000` (Render sets this automatically) |
| `CORS_ORIGIN` | no | Allowed frontend origin(s), comma-separated. Default `http://localhost:3000` |
| `NODE_ENV` | no | `development` or `production` (hides internal error messages in production) |
| `ADMIN_EMAIL` | seed only | Email of the admin user the seed script creates |
| `ADMIN_PASSWORD` | seed only | Password of the seeded admin (hashed with bcrypt before saving) |

Environment variables are validated with Zod when the server starts; a missing or invalid value stops it immediately with a clear message.

### `web/.env.local`
| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes | API base URL **including `/api`**, e.g. `http://localhost:4000/api` |
| `NEXT_PUBLIC_SITE_URL` | no | Public site URL, used for canonical URLs and Open Graph tags |

`NEXT_PUBLIC_` variables are bundled into browser JavaScript, so only public configuration goes there. All real secrets stay on the API server.

---

## Scripts

### API (`api/`)
| Script | What it does |
|---|---|
| `npm run dev` | Start the API with hot reload (tsx) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start:prod` | Apply pending migrations, then start the compiled server (used on Render) |
| `npm run db:migrate` | Create and apply a new migration (development) |
| `npm run db:seed` | Seed the admin user, categories and products (re-runnable) |
| `npm run db:reset` | Drop everything, re-apply all migrations and seed (a fresh-database test) |
| `npm run test:concurrency` | Fire 10 simultaneous orders at a product with stock 1 and verify exactly 1 succeeds |

### Web (`web/`)
| Script | What it does |
|---|---|
| `npm run dev` | Start Next.js in development |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

---

## Folder structure

```
mini-ecommerce/
├── api/
│   ├── prisma/
│   │   ├── schema.prisma          # data model
│   │   ├── migrations/            # incl. raw-SQL CHECK constraints (stock >= 0, price >= 0)
│   │   └── seed.ts
│   ├── scripts/
│   │   └── concurrency-test.ts    # proves no overselling
│   └── src/
│       ├── app.ts                 # Express app (helmet, cors, json, routes, errors)
│       ├── server.ts              # starts the server, graceful shutdown
│       ├── routes.ts              # mounts public + /admin routers
│       ├── config/env.ts          # Zod-validated environment
│       ├── lib/                   # prisma client, JWT helpers
│       ├── middleware/            # validate (Zod), requireAdmin, error handler
│       ├── errors/                # AppError
│       ├── utils/                 # response helper, slugify
│       └── modules/               # one folder per feature
│           ├── auth/              #   routes → controller → service + schema
│           ├── categories/
│           ├── products/
│           └── orders/            #   order.service.ts holds the stock transaction
└── web/
    └── src/
        ├── app/
        │   ├── (store)/           # storefront routes (shared header/footer layout)
        │   │   ├── page.tsx                       # home
        │   │   ├── products/page.tsx              # listing
        │   │   ├── products/[slug]/page.tsx       # product detail (SEO)
        │   │   ├── cart/  checkout/
        │   │   └── orders/[id]/confirmation/
        │   ├── admin/
        │   │   ├── login/
        │   │   └── (panel)/       # protected admin routes (session guard + sidebar)
        │   │       ├── products/  products/new/  products/[id]/edit/
        │   │       └── orders/    orders/[id]/
        │   ├── layout.tsx  providers.tsx  not-found.tsx
        ├── components/
        │   ├── ui/                # Button, form fields, Badge, Skeleton, Drawer, Pagination, dialogs…
        │   └── layout/            # SiteHeader, SiteFooter
        ├── features/              # feature-based: api calls, query keys, hooks, components
        │   ├── products/  cart/  checkout/  orders/
        │   └── admin/             # auth, products, orders, admin shell
        ├── lib/                   # api-client, query-client, formatting, cn()
        ├── store/                 # Redux store, typed hooks, UI slice
        └── types/                 # API response types
```

The frontend is organised **by feature** (everything about products in one folder) rather than by file type. The backend uses the same idea, with a **routes → validate → controller → service → Prisma** flow in each module. There is no extra repository layer, because Prisma already is the data-access layer.

---

## API overview

All endpoints are prefixed with `/api`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | public | Health check |
| POST | `/auth/login` | public | Returns a JWT (rate-limited: 10 attempts / 15 min) |
| GET | `/auth/me` | admin | Current admin |
| GET | `/categories` | public | Categories with active product counts |
| GET | `/products` | public | Active products. Query: `page`, `limit`, `search`, `category` (slug), `minPrice`, `maxPrice` (paise), `sort` (`newest`, `price_asc`, `price_desc`, `name_asc`) |
| GET | `/products/:slug` | public | Active product by slug |
| POST | `/orders` | public | Place an order (checkout) |
| GET | `/orders/:id/confirmation` | public | Limited order summary for the confirmation page |
| GET | `/admin/products` | admin | All products (incl. inactive), with search, `status` and pagination |
| POST | `/admin/products` | admin | Create a product (slug auto-generated if omitted) |
| GET / PATCH / DELETE | `/admin/products/:id` | admin | Read, update, delete a product |
| GET | `/admin/orders` | admin | Orders with `status`, `search` and pagination |
| GET | `/admin/orders/:id` | admin | Order detail incl. `allowedTransitions` |
| PATCH | `/admin/orders/:id/status` | admin | Change status (validated against allowed transitions) |

**Response shape (every endpoint):**
```json
{ "success": true, "data": { }, "meta": { "page": 1, "limit": 12, "total": 19, "totalPages": 2 } }
{ "success": false, "error": { "code": "INSUFFICIENT_STOCK", "message": "…", "details": [ ] } }
```
Status codes: `400` validation, `401` unauthenticated, `404` not found, `409` stock or slug conflict, `422` invalid status transition, `429` too many login attempts, `500` unexpected (no internals leaked in production).

---

## Database design

```
AdminUser   (id, email unique, passwordHash, name)
Category    (id, name unique, slug unique)            1 ──< many  Product
Product     (id, name, slug unique, description, price, stock, images[], status, categoryId)
Order       (id, orderNumber unique, customer name/email, address, status, totalAmount)
                                                      1 ──< many  OrderItem
OrderItem   (id, orderId, productId nullable, productName, unitPrice, quantity, lineTotal)
```

- **Money is stored as integers in paise** (₹1 = 100). Floating-point numbers can't represent money exactly.
- **Order items snapshot the product name and price.** Editing or deleting a product never changes past orders. `productId` is set to `NULL` if a product is deleted.
- **`CHECK (stock >= 0)` and `CHECK (price >= 0)`** are added via a raw SQL migration as a last line of defence. Prisma's schema language can't express CHECK constraints.
- **Indexes** on `(status, createdAt)`, `categoryId` and `price` match the listing queries.
- Category delete is `Restrict`, so products can't be orphaned.

---

## State management: TanStack Query vs Redux Toolkit

**Rule: if the source of truth is the server, TanStack Query owns it. If it only exists in this browser, Redux owns it. If it should be shareable, it goes in the URL.**

| Data | Owner | Why |
|---|---|---|
| Products, categories, orders, current admin | **TanStack Query** | Server-owned data needs caching, background refetching, deduping and invalidation |
| Listing filters, search, page, sort | **URL** | Required by the assignment; makes links shareable and the back button work |
| Cart (`productId`, quantity, display snapshot) | **Redux**, persisted to localStorage | Client-only state that must survive a refresh |
| Mobile menu and filter drawer open/closed | **Redux** (`uiSlice`) | Client-only UI state |

**TanStack Query in practice:**
- Query keys come from **key factories** (`productKeys`, `adminKeys`), so invalidation can target exactly what changed.
- Server Components **prefetch** data and pass it to the client with `HydrationBoundary`, so the first paint already contains products. That's good for SEO and means no spinner.
- **Cache invalidation after mutations:** creating, editing or deleting a product invalidates both admin and storefront product queries; placing an order invalidates product queries (stock changed).
- **Optimistic update:** changing an order's status updates the cache immediately in `onMutate`, rolls back in `onError`, replaces it with the server response in `onSuccess`, and refreshes related lists in `onSettled`.

**Redux in practice:**
- No API data is stored in Redux. The cart keeps a small display snapshot (name, price, image), but the **server ignores client prices** and recalculates everything from the database at checkout.
- The cart is loaded from localStorage **after mount** (not during render) to avoid server/client hydration mismatches. Stored data is **validated with Zod** before use, and the storage key is versioned.
- The store is created per browser tab with a factory (`makeStore`), never as a module singleton, so state can't leak between users on the server.

---

## Key technical decisions

### 1. Preventing overselling (concurrent stock reduction)
Checkout runs inside a single Prisma interactive transaction:
1. Duplicate lines are merged and **sorted by product id**, so concurrent transactions lock rows in the same order (no deadlocks).
2. Products are loaded; **prices always come from the database**.
3. Each item's stock is reduced with **one conditional statement**:
   ```ts
   tx.product.updateMany({
     where: { id, status: 'ACTIVE', stock: { gte: qty } },
     data:  { stock: { decrement: qty } },
   })
   ```
   PostgreSQL row-locks the row; a concurrent transaction waits, then re-checks `stock >= qty` against the committed value and updates **0 rows** instead of overselling.
4. If any item fails, the whole transaction rolls back and the API returns `409 INSUFFICIENT_STOCK` with the available quantities.
5. The `CHECK (stock >= 0)` constraint is the final safety net.

**Proof:** `npm run test:concurrency` sends 10 simultaneous orders for a product with stock 1. Result: **1 succeeded, 9 rejected, final stock 0.**

Why not the alternatives: read-then-write in application code has a race window; `SELECT … FOR UPDATE` needs raw SQL; optimistic version columns and `SERIALIZABLE` isolation both need retry logic. The atomic conditional update is correct, simple and fast.

### 2. Order status rules
Allowed transitions: `PENDING → PAID | CANCELLED`, `PAID → SHIPPED | CANCELLED`, `SHIPPED → DELIVERED`. `DELIVERED` and `CANCELLED` are final. Anything else returns `422`. Cancelling **restores stock** in the same transaction. The status update itself is conditional (`WHERE status = <current>`), so two admins changing the same order at once can't both succeed.

### 3. Next.js rendering and SEO
- **Product detail:** `generateMetadata` and the page share one request via React `cache()`. The product is placed in TanStack Query's cache with `setQueryData` and hydrated, so the HTML has full SEO content and the client needs no second request.
- **Listing:** filters change through `history.pushState`, which Next.js keeps in sync with `useSearchParams`. This avoids re-running the server component on every click; TanStack Query fetches on the client with `keepPreviousData`, so the old grid stays visible (dimmed) while new results load.
- **Home:** rendered per request (`connection()`), so the frontend build never depends on the API being reachable; API responses are still cached for 60 seconds.
- Cart, checkout, confirmation and admin pages are `noindex`.

### 4. Authentication and security
- Passwords are hashed with **bcrypt** (cost 12); the login error is the same for "unknown email" and "wrong password" (no account enumeration).
- JWTs are signed and verified with the algorithm **pinned to HS256**.
- Login is **rate-limited**; `trust proxy` is set so the limiter sees real client IPs behind Render's proxy.
- The **real security boundary is the API's `requireAdmin` middleware**. The frontend guard only improves UX: it renders nothing until `/auth/me` confirms the token, redirects on any `401`, and clears all admin cache data on logout.
- The `?next=` redirect after login only accepts internal `/admin` paths (no open redirects).
- `helmet`, a 100 kB JSON body limit, CORS restricted to known origins, and no stack traces in production responses.
- **Trade-off:** the token is stored in localStorage for simplicity. In production I'd use an httpOnly, Secure, SameSite cookie (behind a same-origin proxy) to protect the token from XSS.

### 5. Validation
The same rules run twice: **in the browser** (Zod + react-hook-form) for instant feedback, and **on the server** (Zod middleware) for security. Server field errors are mapped back onto the matching form inputs.

### 6. Deployment
The Next.js app is on **Vercel** (native Next.js support and CDN), the Express API is a long-running Node service on **Render** close to the **Neon** database (all in Singapore). The frontend only knows the API through `NEXT_PUBLIC_API_URL`. Migrations run automatically on each API deploy (`prisma migrate deploy`).

---

## Testing

- **Concurrency:** `npm run test:concurrency` (in `api/`, with the API running).
- **Fresh database:** `npm run db:reset` drops the schema, re-applies all migrations and runs the seed.
- **Manual flows tested:** filters/search/sort/pagination via URL, refresh and back navigation, SSR metadata (view source), cart persistence, checkout validation, out-of-stock and "stock changed during checkout" handling, admin auth redirects, product CRUD with image preview, order status transitions, optimistic update and rollback (API stopped), mobile layouts.

---

## Seed data

`npm run db:seed` creates:
- an admin user (from `ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- 5 categories: Accessories, Audio, Bags, Home & Living, Wearables
- 20 products with picsum.photos images, including edge cases: one with **stock 1** (concurrency demo), one **out of stock**, and one **inactive** (hidden from the storefront)

The seed clears existing data first, so it can be re-run at any time.

---

## What I would add next
- httpOnly cookie sessions with refresh tokens
- Automated tests: Vitest + Supertest for the API, Playwright for checkout and admin flows
- An idempotency key on `POST /orders` to make retries safe
- A `pg_trgm` index for fast fuzzy product search at scale
- Image uploads to object storage instead of pasted URLs
- An admin dashboard with sales metrics

---

## Git workflow
Work was done on feature branches merged into `main` through pull requests:
`feat/backend-api` → `feat/storefront` → `feat/cart-checkout` → `feat/admin-panel` → `docs/readme`.

AI tools were used as a pair programmer during development. Every part of the code was reviewed, tested and is explained in this README.
