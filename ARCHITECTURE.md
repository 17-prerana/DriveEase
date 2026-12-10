# DriveEase architecture

DriveEase is split into a Node.js/Express API and a React/Vite single-page frontend, backed by SQLite locally and Turso/libSQL in deployment.

## Backend boundaries

- `routes/` defines the HTTP surface and applies authentication/authorization middleware.
- `controllers/` implements authentication, fleet, booking, and admin use cases.
- `repositories/` contains SQL data access and query indexes.
- `middleware/` contains request protection, validation, pagination, correlation IDs, and error handling.
- `config/` contains database, environment, CORS, and health checks.
- `scripts/smoke-test.js` exercises the live API against a local SQLite-backed server.

Authentication uses short-lived request credentials in the `Authorization: Bearer` header and a server-side JWT secret. Public registration always creates a customer; admin access is granted only to an explicitly seeded admin account. Authentication endpoints are rate-limited, request bodies are bounded, and configured CORS origins are enforced when `CORS_ORIGINS` is set.

## Booking rules

Bookings require date-only `YYYY-MM-DD` values, reject past or overlapping ranges, calculate totals on the server, and enforce forward-only status transitions. Cancelled bookings do not block a car’s dates; completed bookings remain immutable.

## Verification

```powershell
npm run check
npm test
npm --prefix frontend run build
```

`GET /api/health` is a liveness check. `GET /api/health/ready` verifies the SQLite/libSQL connection. Keep `.env` and local Postman environments uncommitted; use `.env.example` as the placeholder reference.
