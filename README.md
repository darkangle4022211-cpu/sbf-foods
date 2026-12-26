# SBF Foods (Sultan Bahoo Foods) — Multi-Branch Online Ordering Platform

Production-ready, branch-driven online food ordering web app & tablet kitchen console for **Sultan Bahoo Foods (SBF Foods)** in Lahore, Pakistan.

## Features

- **Automatic Branch Detection**: Detects customer coordinates via Browser Geolocation API (with server-side IP fallback), matches the nearest active branch within its delivery radius using the Haversine formula, persists branch selection in `sessionStorage`, and provides an unobtrusive `"Ordering from: [Branch Name] · Change"` safety switcher plus an out-of-radius pickup prompt.
- **Branch-Driven Catalog & Deals**: Master catalog with per-branch pricing, sold-out toggles, visibility controls, branch-only items (e.g., *Injected Broast* at Branch 1, *B.B.Q* at Branch 2), and per-branch deal prices/overrides. Adding new branches requires zero code changes.
- **Mobile-First Customer Flow**: Sticky category nav, instant search, prominent Value Deals section, 1-tap/2-tap add-to-cart, item customization (variants, add-ons, notes), guest checkout with `localStorage` autofill, discount codes, Cash on Delivery (via extensible `PaymentProvider` interface), and live Supabase Realtime order tracking (`/track` and `/orders/[orderNumber]`).
- **English + Urdu (RTL)**: Header toggle switching UI layout cleanly between LTR English and RTL Urdu (`Noto Nastaliq Urdu`).
- **Role-Based Admin Console (`/admin`)**:
  - **Super Admin**: Branches CRUD with 5-method Leaflet/OpenStreetMap/Nominatim/Plus Code/Google Maps short-link (`maps.app.goo.gl`) Location Picker, Master Catalog & Per-Branch Prices, Deals, Discount Codes, Staff Accounts, and Analytics.
  - **Branch Manager**: Scoped strictly to their assigned branch (live orders, availability, branch prices, branch deals, analytics).
  - **Live Kitchen Queue**: Supabase Realtime incoming orders, loud repeating Web Audio chime until accepted, reject with reason, printable receipt slip (`window.print()`), and filterable history.
- **Optional Non-Blocking WhatsApp Alerts**: Sends order alerts via Meta WhatsApp Business Cloud API when `WHATSAPP_ENABLED=true` (failures are logged and never block order creation).

---

## Local Setup

### 1. Prerequisites
- Node.js 20+
- A [Supabase](https://supabase.com) project

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```bash
cp .env.example .env.local
```
Required keys:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### 4. Run Database Migrations
In your Supabase **SQL Editor**, run the migration files in order:
1. `supabase/migrations/001_schema.sql`
2. `supabase/migrations/002_rls.sql`
3. `supabase/migrations/003_functions.sql`

### 5. Seed Extracted Menus, Branches & Initial Super Admin
Option A — Run the TypeScript seeder (also creates the initial `super_admin` user from `SEED_SUPER_ADMIN_EMAIL` / `SEED_SUPER_ADMIN_PASSWORD` in `.env.local`):
```bash
npm run seed
```
Option B — Paste `supabase/seed.sql` into the Supabase SQL Editor (then create your first `super_admin` user in Supabase Auth and insert a row in `public.user_roles`).

> **Important**: Review `NEEDS_REVIEW.md` before going live and pin **Branch 2 (Purana Kahna)**'s map coordinates in **Admin → Branches & Map**.

### 6. Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin/login` for the staff console.

---

## Deploying to Vercel + Supabase

1. Push the repository to GitHub/GitLab.
2. Import the project into **Vercel**.
3. Set all environment variables from `.env.example` in Vercel Project Settings (`NEXT_PUBLIC_SITE_URL` set to your production domain).
4. Ensure Supabase Auth Site URL & Redirect URLs include your Vercel domain.
5. Deploy! On a branch tablet, open `/admin` in Chrome/Safari and choose **Add to Home Screen** (PWA manifest included at `/manifest.webmanifest`).
