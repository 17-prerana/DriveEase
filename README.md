# Car Rental Management System Backend

Simple REST API using Node.js, Express, SQLite/libSQL, bcryptjs and JWT.

## Exact local setup

1. Install dependencies: `npm install`.
2. Copy `.env.example` to `.env`.
3. Set a private `JWT_SECRET` and `SEED_ADMIN_PASSWORD` in `.env`. Keep `.env` uncommitted.
4. Local development uses `SQLITE_DATABASE_URL=file:./data/driveease.db`. Vercel production must set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` for persistent SQLite-compatible storage.
5. Seed only when needed: `node seed-data.js`. The script creates/updates `admin@example.com` and the two sample cars, so it is safe to run repeatedly.
6. Start the API: `npm start` (development mode: `npm run dev`).
7. Verify: `GET http://127.0.0.1:5000/api/health`.

The server uses local SQLite by default and Turso/libSQL when `TURSO_DATABASE_URL` is configured. Default port is `5000`. Protected requests use `Authorization: Bearer <token>`.

## Authentication rate limiting

`POST /api/auth/login` and `POST /api/auth/register` each allow a maximum of 10 requests per IP address during a 15-minute window. The 11th request receives HTTP `429` with a JSON response in the standard API format:

```json
{
  "success": false,
  "message": "Too many authentication attempts. Please try again in 15 minutes."
}
```

Other API endpoints are not affected by this authentication limiter.

## Postman import and run order

Import both files:

- `postman/Car-Rental-API.postman_collection.json`
- `postman/Car-Rental-Local.postman_environment.json`

Select the `Car Rental Local` environment. Its local `adminPassword` value must match `SEED_ADMIN_PASSWORD`; keep both files private in a real deployment. Run the collection in order. The collection automatically generates the customer email, saves `token` and `adminToken` after login, and captures `carId`, `bookingId`, `pickupDate`, and `returnDate`.

The final Admin request deletes only the temporary car created by the collection. It does not delete seeded cars or users.

## Repeatable smoke test

With the server running and SQLite/libSQL configured, execute:

```powershell
node scripts/smoke-test.js
```

Run the automated rate-limit checks with:

```powershell
npm test
```

Run the backend syntax check with `npm run check`. The frontend production bundle is verified with `npm --prefix frontend run build`.

The script checks health, registration, login, profile, authentication failures, duplicate registration, role protection, car CRUD, invalid/past dates, overlapping bookings, booking reads, cancellation, status updates, completed-booking cancellation protection, automatic totals, and the admin dashboard. It creates test users/bookings and deletes only its temporary car.

## API routes

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Login |
| POST | `/api/cars` | Admin |
| GET | `/api/cars` | Public |
| GET | `/api/cars/:id` | Public |
| PUT | `/api/cars/:id` | Admin |
| DELETE | `/api/cars/:id` | Admin |
| POST | `/api/bookings` | Login |
| GET | `/api/bookings/my-bookings` | Login |
| GET | `/api/bookings` | Login; admin sees all |
| GET | `/api/bookings/:id` | Owner/Admin |
| PATCH | `/api/bookings/:id/cancel` | Owner/Admin |
| PATCH | `/api/bookings/:id/status` | Admin |
| GET | `/api/admin/dashboard` | Admin |
| GET | `/api/health` | Public |

List endpoints accept optional `page` and `limit` query parameters. `limit` is capped at 100 and responses include a `pagination` object with `page`, `limit`, `total`, and `pages`.

Booking totals are persisted as `totalDays` and `totalAmount`, where `totalAmount = pricePerDay * totalDays`. Past pickup dates, invalid ranges, unavailable cars, and overlapping non-cancelled bookings are rejected.

## Frontend

The React/Vite frontend lives in `frontend/` and uses the existing API without changing backend files.

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend reads `VITE_API_BASE_URL` from `frontend/.env` and defaults to `http://localhost:5000/api`.

For a production build:

```powershell
cd frontend
npm run build
npm run preview
```

Customer pages include the landing page, registration, login, fleet browsing, car details, booking, booking history, and profile. Admin pages include overview, car management, and booking management. Frontend access guards improve navigation, while the backend remains the security boundary.
