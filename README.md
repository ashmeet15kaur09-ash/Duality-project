# Paths Crossed

> *Some strangers were always meant to meet.*

Inspired by East Asian **Red String Theory**, **Paths Crossed** is a full-stack web application that lets two people discover places and periods in their lives where their paths may have crossed before they ever met.

---

## Screenshots

> Add screenshots of your live deployment here before submitting:
>
> - `docs/screenshots/landing.png` — Animated Red Thread Hero & Editorial Landing Page
> - `docs/screenshots/results-map.png` — Interactive Leaflet Map & Crossing Reveal
> - `docs/screenshots/timeline.png` — Converging Horizontal Red-Thread Timeline
> - `docs/screenshots/connect-wizard.png` — Multi-step Guest & Registered Connection Wizard

---

## Core Features

- **Editorial Red String Theory Design**: Warm white (`#FFFDFD`), deep crimson (`#C91F3D`), crimson red (`#E63950`), soft rose (`#FCE8ED`), and dark charcoal (`#191923`) paired with *Playfair Display* & *DM Sans*.
- **My Life Paths CRUD**: Add, edit, search, filter, and map your life chapters (`Home`, `School`, `College`, `Workplace`, `Travel`, `Other`) with OpenStreetMap Nominatim geocoding.
- **Create Connection Wizard**:
  - **Method A (Registered User / Invite Code)**: Look up users by username or invite code (`RED-...`) or share your unique connection link.
  - **Method B (Guest / Manual Mode)**: Enter a second person's locations directly without requiring a second account — ideal for live hackathon judging.
- **Cinematic Results Reveal**: Animated red-thread intro, animated crossing counter, live proximity radius switcher (`100 m`, `1 km`, `5 km`, `15 km`), synchronized **Leaflet + OpenStreetMap** map, and converging horizontal timelines.
- **Privacy-First Security & Supabase RLS**: Location visibility supports `private`, `connections_only`, and `public` modes enforced via PostgreSQL Row Level Security.
- **Instant Demo Mode**: Test immediately with sample profiles **Aarav & Meera** across New Delhi, Jaipur, and Chandigarh without needing Supabase credentials.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, React Router
- **Maps & Geocoding**: Leaflet, React Leaflet, OpenStreetMap tiles, OpenStreetMap Nominatim API (+ curated gazetteer fallback)
- **Backend & Database**: Supabase (Authentication, PostgreSQL, Row Level Security)
- **Testing & Deployment**: Vitest, Vercel (`vercel.json` SPA rewrites)

---

## Crossing Detection Algorithm

Located in [`src/utils/crossingAlgorithm.ts`](src/utils/crossingAlgorithm.ts):

1. **Geographic Proximity (Haversine Formula)**:
   Computes great-circle distance $d$ in kilometers between coordinates $(\phi_1, \lambda_1)$ and $(\phi_2, \lambda_2)$ and filters by the selected radius (`0.1 km`, `1 km`, `5 km`, or `15 km`).
2. **Temporal Overlap Normalization**:
   Parses year-only (`2019`), month (`2019-07`), full ISO (`2019-07-15`), ongoing (`is_ongoing`), and unknown date windows, intersecting intervals `[max(startA, startB), min(endA, endB)]`.
3. **Confidence Score (0–100)**:
   Combines normalized geographic proximity (up to 48 pts + exact-spot bonus), logarithmic overlap duration (up to 28 pts), and date precision certainty (up to 16 pts), categorizing matches into:
   - **Strong possibility** (`>= 72`)
   - **Possible crossing** (`48–71`)
   - **Nearby paths** (`< 48`)

---

## Local Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional — Demo & local fallback work without it)
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Run algorithm unit tests & production build check
npm test
npm run build
```

---

## Environment Variables & Supabase Setup

Create a `.env` file (never commit `.env` to Git):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_APP_URL=http://localhost:5173
```

1. Create a project in [Supabase](https://supabase.com).
2. Run the SQL migration [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) in the Supabase SQL Editor.
3. In **Authentication -> URL Configuration**, add your local and Vercel production URLs (e.g. `https://your-app.vercel.app/dashboard`) to **Redirect URLs**.
4. *(Optional)* Enable Google OAuth under **Authentication -> Providers -> Google**.

---

## Vercel Deployment

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project **Environment Variables**.
4. Deploy — [`vercel.json`](vercel.json) handles client-side SPA routing so refreshing any route (`/dashboard`, `/paths`, `/results/demo`) works cleanly.
