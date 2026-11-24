# EatProtein admin panel (ep_admin_web)

React + Vite + Redux Toolkit + Tailwind. Talks to the EatProtein API
(`eatprotein-api-nest`, or the PHP API: same endpoints).

## Run locally

```bash
npm ci
cp .env.example .env.local     # fill in VITE_API_ACCESS_KEY
npm run dev                    # http://localhost:5173
```

| Setting | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Where the browser sends API calls. `/api` uses the dev proxy; for a deployed build use the API's URL. |
| `VITE_API_PROXY_TARGET` | Dev only: the API the `/api` proxy forwards to (default `http://localhost:3000`). |
| `VITE_API_ACCESS_KEY` | The `api-access-key` header (`API_ACCESS_KEY` in the API's `.env`). |
| `VITE_IMAGE_BASE_URL` | Where uploaded images (`api/writable/uploads/...`) are served from. |
| `VITE_MASTER_STORE_ID` | The store the Master Store screen edits (default 62). |

Sign in with an admin user's e-mail or phone and password (`User/login`).
Customers and delivery boys cannot use the panel.

## How the API is wired

- `src/api/client.ts`: fetch wrapper (envelope, errors, image URLs).
- `src/api/loaders.ts`, `catalog.ts`, `mappers.ts`: API rows → the shapes the screens use.
- `src/api/sync.ts`, `sync-ops.ts`: the screens dispatch their existing Redux
  actions (`addBrand`, `editStore`, …); listeners make the matching API call and
  reload the list (a failure shows a message and undoes the change).
- `src/api/platform.ts`, `nutrition.ts`: nutrition and subscription staff APIs.
  They need a staff token from `nutrition/auth/login`, taken at login with the
  same password. It lasts 12 hours; when it is missing or expired those pages
  ask for the password again (`StaffGate`).

## Not connected (no API yet)

Fitness, Diet, Rewards, recipe orders/payments, Reports and Master Store
combos still show sample data or a "not built yet" page. Fields the database
does not store (category description, unit type, product stock, settlement ids)
show neutral values.
