# QuickSub

**Buying a subscription in Bangladesh usually means messaging a chat seller and sending money to a personal bKash number. QuickSub turns that informal process into a proper storefront.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_API-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![CI](https://github.com/0xSafkat20/QuickSub/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/0xSafkat20/QuickSub/actions/workflows/ci-cd.yml)

Live demo: [quick-sub.vercel.app](https://quick-sub.vercel.app)

> **Status:** Actively in development and deployed for demonstration. A portfolio project, not a production business: no production users or revenue are claimed. SSLCommerz runs in sandbox mode by default, and a disposable simulation mode exists for development and automated testing.

## Table of Contents

- [The Problem](#the-problem)
- [Why QuickSub Is Different](#why-quicksub-is-different)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Testing and CI](#testing-and-ci)
- [Current Status](#current-status)
- [Roadmap](#roadmap)

## The Problem

Digital subscriptions (streaming, music, AI tools, game top-ups) are widely sold in Bangladesh through social-media chats: message a seller, transfer to a personal mobile-banking number, wait for credentials, and hope the account keeps working. There is no catalog, order record, renewal tracking, or support trail.

QuickSub explores that experience as structured e-commerce: searchable catalog, real accounts, checkout, order tracking, subscription management, and an operations dashboard for the seller.

## Why QuickSub Is Different

- **Built for the local context:** English/Bangla interface, bKash/Nagad/Rocket/Upay alongside cards through SSLCommerz, packages aimed at Bangladeshi buyers.
- **Full lifecycle, not a landing page:** catalog, cart, checkout, payment, delivery, subscription tracking, renewals, rewards, support, plus the admin side that runs it.
- **Testable by design:** automated tests run against a disposable PGlite-backed simulation, so checkout flows are exercised without real data or payment credentials.

## Features

### Storefront and customers

- Searchable, filterable catalog with package comparison and wishlists
- English and Bangla interface (`src/i18n`)
- Signup, email confirmation, login, password reset, account settings
- Cart and checkout with coupons, loyalty points, and referral discounts
- Order history and tracking, subscription management, renewal reminders
- Loyalty rewards, referral program, review submission
- Support tickets, live-chat-style messaging, optional Gemini-powered support assistant
- Transactional email via Resend; printable invoices (jsPDF/html2canvas)

### Payments and orders

- SSLCommerz for cards and mobile banking, sandbox by default
- Manual payment-verification workflow where automated confirmation is unavailable
- Order lifecycle: pending, paid/verified, delivered, with audit history
- Disposable simulation mode for safe end-to-end testing

### Admin / operations (`/admin`)

- Revenue, order, and customer analytics
- Product, package, coupon, and inventory management
- Order processing, payment verification queue, delivery management
- Customer management, support inbox, review moderation
- Role-based admin access and activity/audit log

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| UI / motion | Framer Motion, Lucide icons |
| Backend API | Node.js with Express (`server/`, own package.json); `api/` adapts it for Vercel serverless |
| Database & auth | Supabase PostgreSQL (`pg`, `@supabase/supabase-js`) |
| Payments | SSLCommerz (sandbox by default) |
| Email / AI | Resend; Google Gemini (optional support assistant) |
| Testing | Node test runner, PGlite simulation, Puppeteer end-to-end tests |
| CI / hosting | GitHub Actions, Vercel |

## Architecture

```mermaid
flowchart LR
    Customer[Customer browser] --> SPA[React + TypeScript SPA]
    Admin[Admin browser] --> SPA
    SPA -->|REST / JSON| API[Express API server]
    API --> DB[(Supabase PostgreSQL)]
    API --> Pay[SSLCommerz sandbox]
    API --> Mail[Resend email]
    SPA -.->|/dev/simulate| Sim[Disposable PGlite simulation]
```

The SPA (`src/App.tsx`, `src/Root.tsx`) serves customer (`/`), admin (`/admin`), and simulation (`/dev/simulate`) areas. API modules are split by concern: `auth.js`, `orders.js`, `admin.js`, `products.js`, `support.js`, `reviews.js`, `email.js`, `db.js`, `simulation.js`.

## Project Structure

```text
QuickSub/
├── src/        admin, components, context, data, i18n, utils
├── server/     Express API (own package.json)
├── api/        Vercel serverless adapter
├── public/     static assets
├── scripts/    database and maintenance scripts
├── tests/      unit/integration and Puppeteer e2e tests
├── supabase/   schema and migrations
└── docs/       project documentation
```

## Getting Started

Prerequisites: Node.js 18 or newer and a Supabase project, or use simulation mode for a quick look.

```bash
git clone https://github.com/0xSafkat20/QuickSub.git
cd QuickSub
npm install
# Copy .env.local.example and fill in Supabase, SSLCommerz sandbox,
# Resend, and optionally Gemini values.
npm run server
npm run dev
```

Open the URL Vite prints (default `http://localhost:5173`); `/admin` is the operations dashboard and `/dev/simulate` is the disposable simulation.

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite development server |
| `npm run server` | API server |
| `npm run build` | Type-check and production build |
| `npm run lint` | ESLint |
| `npm test` | Automated test suite |
| `npm run test:e2e` | Puppeteer end-to-end tests |

## Testing and CI

```bash
npm test
npm run test:e2e
```

Tests run against the PGlite-backed simulation with no real database or payment credentials. GitHub Actions CI (`.github/workflows/ci-cd.yml`) runs on pushes and pull requests, including production dependency audits for the root and server packages.

## Current Status

- Storefront, catalog, cart, checkout, and customer accounts implemented
- SSLCommerz integration (sandbox), Resend email, optional Gemini assistant
- Admin dashboard, automated tests, and CI in place
- In progress: production payment setup, broader coverage, monitoring and backups
- Portfolio/demo project; no production users or revenue

## Roadmap

1. Production readiness: live payment credentials and reconciliation, monitoring, error tracking, backups.
2. Broader automated tests: admin flows, coupon/referral edge cases, more checkout coverage.
3. Accessibility and performance pass with bundle-size budgets.
4. Seller tooling: richer reporting/exports and expiry alerts.
