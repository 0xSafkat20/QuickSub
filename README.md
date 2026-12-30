# QuickSub

**A full-stack digital subscription storefront for streaming, gaming, music, productivity, and AI services — built for customers in Bangladesh.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-API-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)

🌐 **Live demo:** [quick-sub.vercel.app](https://quick-sub.vercel.app)

> **Status:** Actively in development. The storefront, customer accounts, checkout, and admin operations are implemented and deployed for demonstration, but this is a portfolio project — not a production business with paying customers. Payment handling includes a disposable simulation mode for development and automated testing.

## Table of Contents

- [The Problem](#the-problem)
- [Why QuickSub Is Different](#why-quicksub-is-different)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Current Status](#current-status)
- [Roadmap](#roadmap)

## The Problem

Buying a digital subscription (Netflix, Spotify, ChatGPT, game top-ups, and similar services) in Bangladesh is usually an informal, chat-based process: message a seller on social media, send money to a personal mobile-banking number, wait for credentials, and hope the account keeps working. There is no catalog, no order record, no renewal tracking, and no support trail.

QuickSub explores what that experience looks like as a proper e-commerce product: a searchable catalog, real accounts, structured checkout, order tracking, subscription management, and an operations dashboard for the seller.

## Why QuickSub Is Different

- **Built for the local context** — English/Bangla interface, local payment methods (bKash, Nagad, Rocket, Upay) alongside cards, and pricing/packages aimed at Bangladeshi buyers.
- **Full lifecycle, not just a landing page** — catalog → cart → checkout → payment verification → delivery → subscription tracking → renewals, rewards, and support, plus the admin side that runs it.
- **Honest engineering** — a typed React frontend, a dependency-light Node.js API (no web framework), Supabase/PostgreSQL persistence, and automated tests that run against a disposable simulation of the backend.

## Features

### Storefront and customers

- Searchable, filterable product catalog with package comparison and wishlists
- English and Bangla interface (`src/i18n`)
- Customer signup, email confirmation, login, password reset, and account settings
- Cart and checkout with coupons, loyalty points, and referral discounts
- Order history and tracking, subscription management, and renewal reminders
- Loyalty rewards, referral program, and review submission
- Support tickets and live-chat-style messaging with the operations team
- Transactional email notifications and printable invoices (PDF export via jsPDF/html2canvas)

### Payments and orders

- Local mobile-banking methods (bKash, Nagad, Rocket, Upay) and card payments
- Manual payment verification workflow for mobile-banking transfers
- Order lifecycle management: pending → verified → delivered, with audit history
- Disposable simulation mode so payment/order flows can be tested without touching real data

### Admin / operations (`src/admin`, `server/`)

- Operations dashboard with revenue, order, and customer analytics
- Product, package, coupon, and inventory management
- Order processing, payment verification queue, and delivery management
- Customer management, support inbox, and review moderation
- Role-based admin access and an activity/audit log

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS 3 |
| UI / motion | Framer Motion, Lucide icons |
| Backend API | Node.js (native HTTP server in `server/index.js`, no Express/framework) |
| Database & auth | Supabase (PostgreSQL via `pg`, `@supabase/supabase-js`) |
| Documents | jsPDF + html2canvas for invoice export |
| Tooling | ESLint, TypeScript compiler, Node's built-in test runner |
| Hosting | Vercel (frontend demo) |

## Architecture

```mermaid
flowchart LR
    Customer[Customer browser] --> SPA[React + TypeScript SPA<br/>Vite / Tailwind]
    Admin[Admin browser] --> SPA
    SPA -->|REST / JSON| API[Node.js API server<br/>server/index.js]
    API --> Auth[Auth & sessions<br/>server/auth.js]
    API --> Orders[Orders & payments<br/>server/orders.js]
    API --> AdminAPI[Admin operations<br/>server/admin.js]
    API --> Mail[Email notifications<br/>server/email.js]
    Auth --> DB[(Supabase PostgreSQL)]
    Orders --> DB
    AdminAPI --> DB
    SPA -.->|simulation mode| Sim[Disposable in-memory<br/>backend for dev & tests]
```

The frontend is a single-page application (`src/App.tsx`, `src/Root.tsx`) with separate customer and admin areas. It talks to a small Node.js API whose modules are split by concern — `auth.js`, `orders.js`, `admin.js`, `products.js`, `support.js`, `reviews.js`, `email.js`, and `db.js` — backed by Supabase PostgreSQL. For development and automated tests, the app can run against a disposable simulation so flows can be exercised end to end without a real database.

## Project Structure

```text
QuickSub/
├── src/
│   ├── admin/        # Operations dashboard
│   ├── components/   # Shared UI components
│   ├── context/      # React context providers (auth, cart, …)
│   ├── data/         # Catalog / seed data
│   ├── i18n/         # English & Bangla translations
│   ├── utils/        # Helpers
│   ├── App.tsx       # Customer storefront
│   └── Root.tsx      # App entry / routing between areas
├── server/           # Node.js API (auth, orders, admin, email, db, …)
├── scripts/          # Utility & maintenance scripts
├── tests/            # Automated tests (Node test runner)
├── supabase/         # Database schema / migrations
└── docs/             # Project documentation
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A Supabase project (for persistent data and auth) — or use simulation mode for a quick look

### Run locally

```bash
# 1. Clone and install
git clone https://github.com/0xSafkat20/QuickSub.git
cd QuickSub
npm install

# 2. Configure environment
#    Create a local env file with your Supabase URL/keys and API settings
#    (see docs/ in this repository for the variables the server expects).

# 3. Start the API and the frontend (two terminals)
npm run server     # Node.js API
npm run dev        # Vite dev server
```

Then open the URL Vite prints (by default `http://localhost:5173`).

## Available Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server` | Start the Node.js API server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the automated test suite |

## Testing

Automated tests live in `tests/` and run with Node's built-in test runner:

```bash
npm test
```

The suite exercises core flows (including checkout/order behaviour) against the disposable simulation backend, so it needs no real database or payment credentials. There is no CI pipeline configured in this repository yet — tests are run locally (see Roadmap).

## Current Status

- ✅ Storefront, catalog, cart, checkout, and customer accounts implemented
- ✅ Admin operations dashboard implemented
- ✅ Deployed demo on Vercel
- 🚧 Still in progress: hardening payment verification, expanding test coverage, and production readiness (monitoring, backups, real payment-gateway integration)
- ℹ️ Portfolio/demo project — no production users or revenue are claimed

## Roadmap

1. **CI pipeline** — run lint, type-check, tests, and build on every push (GitHub Actions).
2. **Real payment gateway** — replace manual verification with an official local gateway integration where feasible.
3. **Broader automated tests** — admin flows, coupons/referrals edge cases, and end-to-end checkout tests.
4. **Observability** — structured logging, error tracking, and uptime checks for the API.
5. **Accessibility & performance pass** — keyboard navigation, focus states, and bundle-size budgets.

---

Built by [Safkat Khan](https://github.com/0xSafkat20). Feedback and issues are welcome.
