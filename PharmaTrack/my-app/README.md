PharmaTrack is a small hackathon MVP for pharmacy inventory management, built with the Next.js App Router, TypeScript, and Tailwind CSS.

## Getting Started

Run the development server from the `my-app` folder:

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.

## Features

- Marketing landing page with CTAs to log in / register.
- Simple auth backed by `localStorage` (`pharmatrack_users`, `pharmatrack_session`).
- Protected app shell under `/app/*` with sidebar navigation.
- Inventory management with local CRUD, search/filter/sort, and stock adjustments.
- Alerts for low stock, expiring soon, and expired items.
- Dashboard with live KPIs and recent stock activity feed.
- Reports page with lightweight, heuristic-based insights (fast movers, restock frequency, reorder suggestions).
- Settings for theme toggle and resetting demo data.

## LocalStorage MVP Notes

- **All data is stored in the browser only.** There is no backend or real authentication; this is not suitable for production use.
- Auth, inventory, and stock logs are persisted exclusively in `localStorage` using the following keys:
  - `pharmatrack_users`
  - `pharmatrack_session`
  - `pharmatrack_inventory`
  - `pharmatrack_stock_logs`
- Clearing browser storage, using a different browser, or using incognito mode will reset the app state.
- You can reset all demo data from the **Settings → Demo data → Reset demo data** button.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS (Next.js 14+ “`@import "tailwindcss"`” style)

This project was created for a hackathon, so the focus is on fast iteration and a polished demo experience rather than production-hardening.

