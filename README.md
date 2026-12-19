# 💳 VID Wallet — Value In Digital

A digital payment wallet web app: send money, pay merchants, split bills,
track spending, and grow round-up savings — in a calm, mobile-first interface.

![VID Wallet](generated-icon.png)

## 🚀 Quick start (no database needed)

```bash
npm ci
npm run dev
```

Open http://localhost:5000 — the app runs immediately with seeded demo data
(a demo user, contacts, merchants, transactions, bill categories, and offers).

With no `DATABASE_URL` set, the server uses **in-memory demo storage**:
everything works, but data resets when the server restarts. This is the
easiest way to explore the app.

## 🗄️ Using a real database (PostgreSQL)

1. Create a PostgreSQL database (e.g. a free [Neon](https://neon.tech) project).
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your connection string.
3. Create the tables and seed sample data:

```bash
npm run db:push    # create tables from shared/schema.ts
npm run db:seed    # insert the demo user, contacts, merchants, etc.
npm run dev
```

`GET /api/health` reports which storage is active: `{"ok":true,"storage":"postgres"}`
or `"memory"`. `npm run db:reset` clears and reseeds the database.

## 📜 Scripts

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Dev server (Express + Vite HMR) on port 5000 (`PORT` overrides) |
| `npm run build` | Build the client to `dist/public` and bundle the server to `dist/index.js` |
| `npm start` | Run the production build |
| `npm run check` | TypeScript type-check (`tsc`) |
| `npm run db:push` | Sync the Drizzle schema to PostgreSQL (needs `DATABASE_URL`) |
| `npm run db:seed` | Seed demo data into PostgreSQL (needs `DATABASE_URL`) |
| `npm run db:reset` | Clear all tables and reseed (needs `DATABASE_URL`) |

## ⚙️ Environment variables

See [`.env.example`](.env.example). In short:

- `DATABASE_URL` — PostgreSQL connection string. Optional; without it the
  app runs on in-memory demo storage.
- `PORT` — server port (default `5000`).

## ✨ Features

- **Wallet home** — balance card, quick actions, bill categories, offers
- **Money transfer** — send to contacts/UPI-style IDs with confirmation flow
- **QR payments** — scan-and-pay screen (simulated scan in this prototype)
- **Merchant discovery** — browse/filter merchants by rating, open status, offers
- **Transactions** — grouped history with money-in / money-out filters
- **Bill splitting** — split a bill across contacts
- **Spending insights** — charts and category breakdowns
- **Round-up savings** — spare-change savings with goals (simulated data)
- **Rewards** — daily rewards, loyalty points, Prime-style perks
- **Social payments & advanced search** — richer payment and discovery flows
- **Accessibility** — accessibility toggle/features, dark theme, haptic-style buttons

## 🔌 API

| Endpoint | Description |
| :--- | :--- |
| `GET /api/health` | Health check + active storage backend |
| `GET /api/wallet` | Demo user's balance |
| `GET /api/user/profile` | Demo user profile |
| `GET /api/contacts/recent` | Recent contacts |
| `POST /api/contacts` | Add a contact |
| `GET /api/merchants?filter=rating\|open\|offers` | Merchant list |
| `GET /api/transactions?filter=in\|out` | Transactions grouped by date |
| `POST /api/transactions` | Create a transaction (updates balance) |
| `GET /api/bill-categories` | Bill categories |
| `GET /api/offers` | Current offers |

## 🛠️ Tech stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 18 + TypeScript, Vite 5, wouter routing |
| Styling | Tailwind CSS 3 + shadcn/Radix UI components |
| Data | TanStack Query, React Context |
| Animation/charts | Framer Motion, Recharts |
| Backend | Node.js + Express 4 (TypeScript, bundled with esbuild) |
| Database | PostgreSQL via Drizzle ORM (Neon serverless driver), or in-memory demo storage |

## 📁 Project structure

```
client/          React app (pages, components, hooks, context)
server/          Express API, storage layer, Vite integration, seed script
shared/          Drizzle schema + insert schemas shared by client and server
attached_assets/ Static assets referenced via the @assets alias
```

## ⚠️ Honest status

This is a **working prototype/demo**, not a production payment product:

- No real money moves — there are no payment rails, bank, or UPI integrations;
  UPI-style IDs and balances are demo data.
- Login/register screens are front-end only; the API serves a single demo user
  and there is no backend authentication/session yet (Passport packages are
  installed but not wired up).
- QR scanning, round-up savings figures, and daily rewards are simulated
  client-side.
- Passwords in the seed data are demo placeholders stored in plain text —
  never reuse them, and add proper password hashing before any real use.

## 📄 Documentation

- [Investor Documentation](./VID_Investor_Documentation.md)
- [Investor Presentation](./VID_Investor_Presentation.md)
- [Technical Specification](./VID_Technical_Specification.md)

Built by [Praneeth Gandi](https://github.com/gandipraneeth).
