# FitGrid API

Backend for the FitGrid coaching app: trainer accounts, clients, workout templates, and nutrition logs.

## Stack

- **Express** — HTTP server and routing
- **lowdb** — JSON-file database (`data/db.json`). No native modules to compile, so it runs anywhere Node runs. Swap for Postgres later without changing the API shape (see below).
- **bcryptjs** — password hashing
- **jsonwebtoken** — auth tokens

## Run it locally

```bash
npm install
cp .env.example .env    # then edit JWT_SECRET to a long random string
npm start
```

The API runs on `http://localhost:4000` by default. Test it's alive:

```bash
curl http://localhost:4000/api/health
```

## Deploying it for real

This sandbox can't host a live server for you, so to actually go live, push this folder to a host that runs Node:

- **Railway** or **Render** — easiest, free tier available, just connect the repo and set the `JWT_SECRET` env var
- **Fly.io** — good if you want more control over infra

Whichever you pick, set `JWT_SECRET` in that host's environment variables (never commit it). One caveat with lowdb: on most hosts the filesystem resets on every deploy, so `data/db.json` will be wiped. For a live product, move to a real database before launch — see below.

## Moving to a real database (Postgres)

`db.js` is the only file that touches storage — every route calls `getDb()` and reads/writes `db.data`. When you're ready for production:

1. Swap `db.js` to use `pg` or an ORM like Prisma, pointed at a Postgres instance (Railway, Render, and Supabase all offer one).
2. Keep the same shape: `users`, `clients`, `templates`, `nutritionLogs`.
3. Routes don't need to change much since they already treat `db.data.<table>` as an array of records — you'd swap those lines for real queries.

## API reference

All routes except `/api/health` and `/api/auth/*` require a header:
`Authorization: Bearer <token>` (returned from register/login).

### Auth
- `POST /api/auth/register` — `{ name, email, password }` → `{ token, trainer }`
- `POST /api/auth/login` — `{ email, password }` → `{ token, trainer }`

### Clients
- `GET /api/clients` → list of the trainer's clients
- `POST /api/clients` — `{ name }` → created client
- `PATCH /api/clients/:id` — any of `{ name, planId, compliance, lastCheckin }` → updated client
- `DELETE /api/clients/:id` → 204

### Workout templates
- `GET /api/templates` → list of templates
- `POST /api/templates` — `{ name, exercises: [{ name, sets, reps, weight }] }` → created template
- `DELETE /api/templates/:id` → 204 (unassigns the plan from any clients that had it)

### Nutrition
- `GET /api/nutrition/:clientId` → meal log for that client
- `POST /api/nutrition/:clientId` — `{ name, calories, protein, carbs, fat }` → created entry
- `DELETE /api/nutrition/:clientId/:mealId` → 204

### Applications (marketing funnel leads)
- `POST /api/applications` — **public, no auth** — `{ name, email, tier, triedBefore, whyNow }` → `{ received: true }`. This is what the landing page's "Apply for Access" form calls.
- `GET /api/applications` — **requires auth** — list of all applications, newest first
- `PATCH /api/applications/:id` — **requires auth** — `{ status }` → updated application (e.g. mark `"reviewed"`, `"accepted"`, `"declined"`)

## Project structure

```
fitgrid-backend/
├── server.js           # app entry point
├── db.js                # lowdb setup + id generator
├── middleware/
│   └── auth.js          # JWT verification
├── routes/
│   ├── auth.js
│   ├── clients.js
│   ├── templates.js
│   └── nutrition.js
└── data/db.json          # created automatically on first run
```

## Connecting the frontend

In the FitGrid React app, replace the mock `useState` data with calls to these endpoints (e.g. using `fetch`), storing the returned `token` in memory or a cookie and sending it on every request. Happy to wire that up next.

## Connecting the marketing landing page

The landing page's application form already calls `POST /api/applications` directly — no build step needed. Just open the landing page HTML file, find this line near the top:

```html
window.HON_API_BASE = "http://localhost:4000";
```

and change it to wherever this backend ends up deployed (e.g. `https://hon-api.up.railway.app`). Since `/api/applications` (POST) has no auth requirement, the public landing page can call it directly from a browser with no login step.
