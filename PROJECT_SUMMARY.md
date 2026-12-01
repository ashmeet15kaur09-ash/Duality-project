# Paths Crossed — Complete Project Summary

> *Some strangers were always meant to meet.*

**Paths Crossed** is a full-stack web application built for **PS01 – Paths Crossed** under the theme **Red String Theory**. It enables two people to record the places and time periods of their lives, detect where their paths may have overlapped geographically and chronologically, and explore those moments through an interactive map, parallel timeline, and editorial story cards.

---

## 1. Visual Identity & Design System

- **Theme**: Twilight editorial travel-journal aesthetic (**Lavender + Midnight + Cherry**)
- **Color Palette**:
  - Warm White: `#FFF9FC`
  - Light Lavender: `#F3EAF7`
  - Soft Lavender: `#E8DDF2`
  - Muted Lilac: `#C7B5D9`
  - Dusty Rose: `#E8BFCB`
  - Midnight Plum: `#30213F`
  - Deep Midnight Purple: `#21172F`
  - Cherry Red: `#A8324A`
  - Muted Cherry: `#C86B7E`
- **Typography**: `Playfair Display` (editorial serif headings) paired with `DM Sans` (body and UI copy), configured in [`index.html`](index.html), [`tailwind.config.js`](tailwind.config.js), and [`src/index.css`](src/index.css).
- **Motion & Accessibility**: Powered by **Framer Motion** wrapped globally in `<MotionConfig reducedMotion="user">` in [`src/App.tsx`](src/App.tsx), paired with `@media (prefers-reduced-motion: reduce)` CSS guards in [`src/index.css`](src/index.css).

---

## 2. Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, React Router DOM v7
- **Maps & Geocoding**: Leaflet, React Leaflet, OpenStreetMap tiles (with twilight-toned filter), OpenStreetMap Nominatim API + curated offline gazetteer fallback
- **Backend & Database**: Supabase (Authentication + PostgreSQL + Row Level Security), with seamless Demo Mode and local browser storage fallback when Supabase environment variables are not configured
- **Testing & Deployment**: Vitest (`src/utils/crossingAlgorithm.test.ts`), Vercel SPA configuration (`vercel.json`)

---

## 3. Application Pages & Routing

All routes are wired in [`src/App.tsx`](src/App.tsx) with scroll-to-top navigation and route protection via [`ProtectedRoute.tsx`](src/components/layout/ProtectedRoute.tsx):

| Route | Component | Purpose |
| :--- | :--- | :--- |
| `/` | [`LandingPage.tsx`](src/pages/LandingPage.tsx) | Split editorial hero with twilight silhouette artwork (`/images/hero-twilight.jpg`) & floating cherry thread, 3-slide auto-advancing **Hero Carousel** (`HeroCarousel.tsx`), 3 alternating **How It Works** editorial chapters (`01 — YOUR JOURNEY`, `02 — THEIR JOURNEY`, `03 — THE CROSSING`), emotional interlude, and CTA. |
| `/auth` | [`AuthPage.tsx`](src/pages/AuthPage.tsx) | Split layout with Email/Password Sign In & Sign Up + Google OAuth + instant **Demo Mode** launcher on the left, and a midnight-plum red-string illustration panel on the right. |
| `/dashboard` | [`DashboardPage.tsx`](src/pages/DashboardPage.tsx) | Personalized overview (`"Your story is still unfolding"`), large editorial typography metrics (Locations, Connections, Crossings), invite code sharing, `YOUR JOURNEY`, `THE PEOPLE YOU CONNECTED WITH`, and `MOMENTS THAT ALMOST HAPPENED` sections. |
| `/paths` | [`MyLifePathsPage.tsx`](src/pages/MyLifePathsPage.tsx) | Full CRUD for life locations (`Home`, `School`, `College`, `Workplace`, `Travel`, `Other`) with OpenStreetMap geocoding, search, category filtering, Map & List split view, and Chronological timeline view. |
| `/connect` | [`CreateConnectionPage.tsx`](src/pages/CreateConnectionPage.tsx) | 4-step Connection Wizard supporting **Method A** (lookup by username, invite code, or shareable `?invite=` link) and **Method B** (Guest / Manual Entry + one-click sample guest pre-fill), configurable proximity sensitivity, and reveal trigger. |
| `/results/demo` & `/results/:id` | [`ConnectionResultsPage.tsx`](src/pages/ConnectionResultsPage.tsx) | Cinematic `"Your paths crossed."` reveal overlay (`RevealAnimation.tsx`), dynamic crossing counter, live proximity radius switcher (`100 m`, `1 km`, `5 km`, `15 km`), twilight Leaflet map (`CrossingMap.tsx`), alternating story cards with frosted `♥` badges, and synchronized parallel timeline (`CrossingTimeline.tsx`). |
| `/profile` | [`ProfilePage.tsx`](src/pages/ProfilePage.tsx) | Profile editing, shareable invite code & direct connection URL, and location privacy controls (`private`, `connections_only`, `public`). |
| `*` | [`NotFoundPage.tsx`](src/pages/NotFoundPage.tsx) | Custom 404 fallback page. |

---

## 4. Crossing Detection Algorithm

Implemented in [`src/utils/crossingAlgorithm.ts`](src/utils/crossingAlgorithm.ts):

1. **Geographic Proximity (Haversine Formula)**:
   - Calculates great-circle distance in kilometers between `(lat1, lon1)` and `(lat2, lon2)`.
   - Filters candidate pairs by the selected proximity preset:
     - `exact`: `0.1 km` (100 m)
     - `nearby`: `1 km`
     - `neighborhood`: `5 km`
     - `city`: `15 km`
2. **Temporal Overlap Normalization**:
   - Parses `YYYY`, `YYYY-MM`, `YYYY-MM-DD`, ongoing (`is_ongoing`), single-bound, unknown, and reversed date ranges into UTC intervals and intersects `[max(startA, startB), min(endA, endB)]`.
3. **Confidence Score (0–100) & Labels**:
   - Combines normalized geographic distance (up to 48 pts + exact/nearby bonus), logarithmic temporal overlap duration (up to 28 pts), and combined date precision (up to 16 pts).
   - Labels matches without overclaiming certainty:
     - **Strong possibility** (`>= 72`)
     - **Possible crossing** (`48–71`)
     - **Nearby paths** (`< 48`)

---

## 5. Key Visual & Interactive Animations

- **Red Thread Draw**: Animated cherry-red SVG path drawing with drop-shadow glow in `RevealAnimation.tsx`, `HeroJourneyVisual`, and `ConnectionResultsPage.tsx` story thumbnails/connectors.
- **Floating Red Thread Background**: Subtle slow-drifting SVG thread behind the landing hero (`RedThreadHeroArt.tsx`).
- **Map Pin Drop & Multi-Ring Ripples**: SVG teardrop pins (`LifePathsMap.tsx` & `CrossingMap.tsx`) dropping in with a gentle micro-bounce and three expanding cherry ripple rings (`src/index.css`).
- **Crossing Spotlight**: Selecting a crossing dims the surrounding map tiles, highlights the active thread with a soft halo, and fades in a floating city/date spotlight pill.
- **Connection Card Reveal**: Person A and Person B location cards slide in from opposite directions toward a centered pulsing `♥` badge with staggered detail fade-ins.
- **Timeline Convergence**: Person A and Person B timeline tracks animate inward toward a dual-curve SVG intersection meeting at a glowing `♥` node (`CrossingTimeline.tsx`).

---

## 6. Database Schema & Security

Defined in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql):

- **Tables**: `profiles`, `locations`, `connections`, `connection_locations`, `crossing_results` with foreign keys, constraints, and indexes.
- **Auto-Profile Trigger**: `handle_new_user()` creates a profile row and unique `RED-...` invite code automatically upon Supabase Auth signup.
- **Row Level Security (RLS)**: Enforces that users only manage their own locations and only expose location history according to `privacy_level` (`private`, `connections_only`, or `public`).
- **Environment Safety**: Client-side uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (documented in [`.env.example`](.env.example); `.env` files are excluded in [`.gitignore`](.gitignore)).

---

## 7. Demo Mode Sample Data

Implemented in [`src/data/demoData.ts`](src/data/demoData.ts) (works without Supabase credentials):

- **Person A (Aarav)**: Delhi University (`2018-07`–`2022-05`), Connaught Place (`2019-02`–`2019-11`), Jaipur (`2021-01`–`2021-12`), Chandigarh (`2022-07`–`2022-12`).
- **Person B (Meera)**: Civil Lines, Delhi (`2019-03`–`2021-09`), Connaught Place (`2020-01`–`2020-12`), Jaipur (`2021-03`–`2021-10`), Chandigarh (`2023-02`–`2023-11`).
- **Calculated Results**: Yields **3 crossings** under the `5 km` default (`Jaipur 2021`, `DU ↔ Civil Lines 2019–2021`, `Connaught Place ↔ Civil Lines 2019`) and **4 crossings** when expanded to `15 km` (adding `DU ↔ Connaught Place 2020`), while correctly excluding Chandigarh (`2022` vs `2023` non-overlapping).

---

## 8. Project Structure

```text
code2chill_project/
├── index.html
├── package.json
├── tailwind.config.js
├── vercel.json
├── vite.config.ts
├── .env.example
├── public/images/hero-twilight.jpg
├── supabase/migrations/001_initial_schema.sql
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── crossing/RevealAnimation.tsx
    │   ├── layout/{Footer,HeroCarousel,Navbar,ProtectedRoute,RedThreadHeroArt}.tsx
    │   ├── maps/{CrossingMap,LifePathsMap}.tsx
    │   ├── timeline/CrossingTimeline.tsx
    │   └── ui/{Button,Card,LocationFormModal,LocationSearchInput,Modal}.tsx
    ├── context/{AuthContext,ToastContext}.tsx
    ├── data/demoData.ts
    ├── lib/{supabase,utils}.ts
    ├── pages/{AuthPage,ConnectionResultsPage,CreateConnectionPage,DashboardPage,LandingPage,MyLifePathsPage,NotFoundPage,ProfilePage}.tsx
    ├── services/{dataService,geocoding}.ts
    ├── types/index.ts
    └── utils/{crossingAlgorithm,crossingAlgorithm.test}.ts
```

---

## 9. Verification & Deployment

- **Unit Tests**: `npm test` runs 5 Vitest specs in [`src/utils/crossingAlgorithm.test.ts`](src/utils/crossingAlgorithm.test.ts) (all passing).
- **Production Build**: `npm run build` (`tsc -b && vite build`) outputs static assets to `dist/`.
- **Vercel Config**: [`vercel.json`](vercel.json) sets `"framework": "vite"`, `"buildCommand": "npm run build"`, `"outputDirectory": "dist"`, and SPA fallback rewrites to `/index.html`.
