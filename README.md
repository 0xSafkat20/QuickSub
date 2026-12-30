# QuickSub

**A full-stack digital subscription storefront for streaming, gaming, music, productivity, and AI services — built for customers in Bangladesh.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-API-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![CI](https://github.com/0xSafkat20/QuickSub/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/0xSafkat20/QuickSub/actions/workflows/ci-cd.yml)

🌐 **Live demo:** [quick-sub.vercel.app](https://quick-sub.vercel.app)

> **Status:** Actively in development. The storefront, customer accounts, checkout, payments integration, and admin operations are implemented and deployed for demonstration. This is a portfolio project — not a production business with paying customers, and no production users or revenue are claimed. SSLCommerz runs in sandbox mode by default, and a disposable simulation mode exists for development and automated testing.

## Table of Contents

- [The Problem](#the-problem)
- [Why QuickSub Is Different](#why-quicksub-is-different)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Testing and CI](#testing-and-ci)
- [Current Status](#current-status)
- [Roadmap](#roadmap)

## The Problem

Buying a digital subscription (Netflix, Spotify, ChatGPT, game top-ups, and similar services) in Bangladesh is usually an informal, chat-based process: message a seller on social media, send money to a personal mobile-banking number, wait for credentials, and hope the account keeps working. There is no catalog, no order record, no renewal tracking, and no support trail.

QuickSub explores what that experience looks like as a proper e-commerce product: a searchable catalog, real accounts, structured checkout, order tracking, subscription management, and an operations dashboard for the seller.

## Why QuickSub Is Different

- **Built for the local context** — English/Bangla interface, local payment methods (bKash, Nagad, Rocket, Upay) alongside cards through SSLCommerz, and packages aimed at Bangladeshi buyers.
- **Full lifecycle, not just a landing page** — catalog → cart → checkout → payment → delivery → subscription tracking → renewals, rewards, and support, plus the admin side that runs it.
- **Honest, dependency-light engineering** — a typed React frontend, a Node.js API with no web framework, Supabase/PostgreSQL persistence, and automated tests that run against a disposable simulation of the backend.

## Features

### Storefront and customers

- Searchable, filterable product catalog with package comparison and wishlists
- English and Bangla interface (`src/i18n`)
- Customer signup, email confirmation, login, password reset, and account settings
- Cart and checkout with coupons, loyalty points, and referral discounts
- Order history and tracking, subscription management, and renewal reminders
- Loyalty rewards, referral program, and review submission
- Support tickets, live-chat-style messaging, and an optional Gemini-powered support assistant
- Transactional email via Resend and printable invoices (PDF export via jsPDF/html2canvas)

### Payments and orders

- SSLCommerz integration for cards and mobile banking (bKash, Nagad, Rocket, Upay), with sandbox mode by default
- Manual payment-verification workflow where automated confirmation is not available
- Order lifecycle management: pending → paid/verified → delivered, with audit history
- Disposable simulation mode (PGlite-backed) so payment/order flows can be tested without touching real data

### Admin / operations (`/admin`, `src/admin`, `server/`)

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
| Backend API | Node.js (native HTTP server in `server/index.js`, no Express/framework); `api/` adapts it for Vercel serverless |
| Database & auth | Supabase (PostgreSQL via `pg`, `@supabase/supabase-js`) |
| Payments | SSLCommerz (sandbox by default) |
| Email / AI | Resend (transactional email), Google Gemini (optional support assistant) |
| Documents | jsPDF + html2canvas for invoice export |
| Testing | Node's built-in test runner, PGlite simulation, Puppeteer end-to-end tests |
| CI / hosting | GitHub Actions, Vercel |

## Architecture

```mermaid
flowchart LR
    Customer[Customer browser] --> SPA[React + TypeScript SPA<br/>Vite / Tailwind]
    Admin[Admin browser] --> SPA
    SPA -->|REST / JSON| API[Node.js API server<br/>server/index.js]
    API --> Auth[Auth & sessions<br/>server/auth.js]
    API --> Orders[Orders & payments<br/>server/orders.js]
    API --> AdminAPI[Admin operations<br/>server/admin.js]
    API --> Mail[Email via Resend<br/>server/email.js]
    Auth --> DB[(Supabase PostgreSQL)]
    Orders --> DB
    AdminAPI --> DB
    Orders --> Pay[SSLCommerz<br/>sandbox by default]
    SPA -.->|/dev/simulate| Sim[Disposable PGlite<br/>simulation for dev & tests]
```

The frontend is a single-page application (`src/App.tsx`, `src/Root.tsx`) with customer (`/`), admin (`/admin`), and simulation (`/dev/simulate`) areas. It talks to a small Node.js API whose modules are split by concern — `auth.js`, `orders.js`, `admin.js`, `products.js`, `support.js`, `reviews.js`, `email.js`, `db.js`, and `simulation.js` — backed by Supabase PostgreSQL, with `api/` providing the Vercel serverless entry point.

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
│   └── Root.tsx      # App entry / area routing
├── server/           # Node.js API (auth, orders, admin, email, db, simulation, …)
├── api/              # Vercel serverless adapter
├── public/           # Static assets
├── scripts/          # DB, seeding, and maintenance scripts
├── tests/            # Unit/integration and Puppeteer e2e tests
├── supabase/         # Database schema / migrations
└── docs/             # Project documentation
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A Supabase project for persistent data and auth — or use simulation mode for a quick look

### Run locally

```bash
git clone https://github.com/0xSafkat20/QuickSub.git
cd QuickSub
npm install

# Configure environment: copy .env.local.example and fill in your own values
# (Supabase URL/keys, DATABASE_URL, SSLCommerz sandbox credentials,
#  Resend API key, and optionally a Gemini API key — see the example file).

npm run server     # Node.js API (terminal 1)
npm run dev        # Vite dev server (terminal 2)
```

Then open the URL Vite prints (by default `http://localhost:5173`). Use `/admin` for the operations dashboard and `/dev/simulate` for the disposable simulation.

## Available Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server` | Start the Node.js API server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the automated test suite |
| `npm run test:e2e` | Run Puppeteer end-to-end tests |

See `package.json` for database migration/seed and maintenance scripts.

## Testing and CI

```bash
npm test           # Node test runner, against the disposable simulation
npm run test:e2e   # Puppeteer browser tests
```

Tests exercise core flows (including checkout/order behaviour) against the PGlite-backed simulation, so they need no real database or payment credentials. GitHub Actions CI (`.github/workflows/ci.yml`) runs on pushes and pull requests.

## Current Status

- ✅ Storefront, catalog, cart, checkout, and customer accounts implemented
- ✅ SSLCommerz integration (sandbox by default), Resend email, optional Gemini assistant
- ✅ Admin operations dashboard, automated tests, and CI
- ✅ Deployed demo on Vercel
- 🚧 Still in progress: production payment setup, broader test coverage, monitoring/backups, and general hardening
- ℹ️ Portfolio/demo project — no production users or revenue are claimed

## Roadmap

1. **Production readiness** — live payment credentials and reconciliation, monitoring, error tracking, and backups.
2. **Broader automated tests** — admin flows, coupon/referral edge cases, and more end-to-end checkout coverage.
3. **Accessibility & performance pass** — keyboard navigation, focus states, and bundle-size budgets.
4. **Seller tooling** — richer reporting/exports and low-stock or expiring-subscription alerts.

---

Built by [Safkat Khan](https://github.com/0xSafkat20). Feedback and issues are welcome.
