# QRly

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

**Dynamic QR code generator with real-time scan analytics.** Create branded QR codes that you can repoint anytime without reprinting, and track every scan by device, browser, and location.

---

## Why QRly?

Most QR generators are **static** -- once printed, they point to one URL forever. QRly makes QR codes **dynamic**:

- **Change the destination** without reprinting the QR code
- **Track every scan** with device, browser, OS, and country data
- **Customise** foreground/background colours and embed your own logo
- **Export** as PNG (print-ready) or SVG (web-ready)

A complete full-stack application demonstrating Next.js App Router, Prisma ORM, JWT authentication, and interactive data visualisation.

---

## Features

| Feature | Description |
| --- | --- |
| Dynamic QR codes | Short-link /r/[slug] redirect -- change target URL anytime, QR stays valid |
| Scan analytics | Total scans, daily trends (30-day chart), device/browser/country breakdowns |
| Custom branding | Foreground and background colours, centre logo upload |
| Auth system | Register and login with JWT session cookies (bcrypt password hashing) |
| Responsive | Works on mobile, tablet, and desktop |
| Export | Download QR as PNG (1024px) or SVG with embedded logo |
| Active / Paused | Toggle tracking on and off per QR code |
| Geolocation | Free IP-based country/city lookup (ip-api.com) -- no API key needed |
| Dashboard | List view with mini QR previews + last scan time |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Database | SQLite (local dev) -> Turso/Neon (production) |
| ORM | Prisma 7 + Better-SQLite3 driver adapter |
| Auth | jose JWT + bcryptjs (custom implementation) |
| QR generation | qrcode library (server and client) |
| Charts | Recharts |
| Geolocation | ip-api.com (free, no key) |

---

## Quickstart

### 1. Clone and install

```bash
git clone https://github.com/agamson09/QRly.git
cd QRly
npm install
```

### 2. Initialise database

```bash
npx prisma db push
```

This creates a local dev.db SQLite file.

### 3. Set environment variables

Create a .env file in the project root:

```bash
DATABASE_URL=file:./dev.db
AUTH_SECRET=your-secret-change-me
```

### 4. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000 -- you should see the QRly landing page.

---

## Project Structure

```
qrcode-app/
+-- prisma/
|   +-- schema.prisma          # User, QrCode, Scan models
+-- src/
|   +-- app/
|   |   +-- (auth)/            # Login and register pages
|   |   +-- api/
|   |   |   +-- auth/          # Register, login, logout routes
|   |   |   +-- qrcodes/       # CRUD API for QR codes
|   |   +-- dashboard/         # Authenticated dashboard
|   |   |   +-- [id]/          # Analytics detail + edit page
|   |   |   +-- new/           # QR generator page
|   |   +-- r/[slug]/          # Public redirect route (tracking)
|   |   +-- not-found-qr/      # Fallback for deleted QRs
|   |   +-- layout.tsx         # Root layout
|   |   +-- page.tsx           # Landing page (marketing)
|   +-- lib/
|   |   +-- auth.ts            # JWT session helpers
|   |   +-- db.ts              # Prisma client singleton
|   |   +-- geo.ts             # IP geolocation lookup
|   |   +-- qr-client.ts       # Client-side QR rendering + logo compositing
|   |   +-- slug.ts            # URL-safe slug generator
|   |   +-- ua.ts              # User-agent parser (no dependency)
|   +-- middleware.ts          # Session protection for /dashboard
+-- prisma.config.ts           # Prisma 7 config
+-- package.json
```

---

## How Tracking Works

1. User creates a QR code -> QRly generates a short slug (/r/abc123)
2. The QR code encodes the short URL (not the final destination)
3. When someone scans it:
   - QRly logs: timestamp, device type, browser, OS, country/city
   - Immediately redirects (302) to the actual destination
4. Dashboard shows aggregated analytics per QR code

The tracking is **transparent** -- scans are instant, and the visitor never knows they are being tracked.

---

## API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login |
| POST | /api/auth/logout | Yes | Destroy session |
| GET | /api/qrcodes | Yes | List user QR codes |
| POST | /api/qrcodes | Yes | Create QR code |
| GET | /api/qrcodes/:id | Yes | Get QR code details + scan count |
| PATCH | /api/qrcodes/:id | Yes | Update title, targetUrl, isActive, colours |
| DELETE | /api/qrcodes/:id | Yes | Delete QR code + all its scans |

---

## Deploy to Production

### Option A: Vercel + Turso (recommended)

1. **Turso** (free tier, SQLite-compatible, global edge):

```bash
npm install -g @turso/cli
turso auth login
turso db create qrly
turso db show qrly --url
turso db tokens create qrly
```

2. Set these environment variables in Vercel:

```
DATABASE_URL=<turso-url>?authToken=<token>
AUTH_SECRET=<openssl-rand-hex-32>
```

3. Push to GitHub -> Vercel auto-deploys.

### Option B: Vercel + Neon (Postgres)

Same flow -- swap Prisma provider from sqlite to postgresql in schema.prisma and update DATABASE_URL.

---

## Design Decisions

- **JWT over NextAuth**: Simpler, no third-party auth provider dependency. Works reliably across Next.js versions.
- **SQLite locally, Turso in production**: Same SQL, zero config in dev, global edge in prod. No docker needed.
- **Client-side QR rendering**: Logo compositing done on canvas (PNG) and SVG image injection. Keeps the server simple.
- **User-agent parsing (no dep)**: 20-line parser avoids a heavyweight analytics library for just 3 fields.
- **Free geolocation (ip-api.com)**: 45 req/min, no API key. Falls back gracefully on failure -- never blocks a redirect.

---

## What I Learned Building This

- **Prisma 7 with driver adapters**: Rust-free client + @prisma/adapter-better-sqlite3 for zero-config local dev
- **Next.js App Router**: Server components for analytics (DB queries in RSC), client components for interactive charts
- **Dynamic QR codes**: The key insight -- encoding a short redirect URL instead of the final destination makes the QR code reusable forever
- **Data visualisation with Recharts**: Daily scan charts, pie charts for devices, horizontal bar breakdowns

---

## Roadmap

- [ ] Multi-user with team sharing
- [ ] Custom QR short domains
- [ ] Bulk QR generation (CSV import)
- [ ] Webhook on scan events
- [ ] Export analytics as CSV/PDF
- [ ] API rate limiting per user

---

## License

MIT

---

> Built as a full-stack portfolio project demonstrating Next.js, Prisma, TypeScript, and real-time analytics.
