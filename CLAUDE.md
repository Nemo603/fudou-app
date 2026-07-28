# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server with HMR
- `npm run build` — production build
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint (rules configured in `.oxlintrc.json`: `react/rules-of-hooks` as error, `react/only-export-components` as warn)
- `npm run test` — run the Vitest suite once (jsdom environment, configured in `vite.config.js`'s `test` block; setup file at `src/setupTests.js`). Run a single file with `npx vitest run src/pages/PropertyList.test.jsx`.

### Environment setup

Copy `.env.example` to `.env` and fill in Supabase credentials:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

`.env` is gitignored; never commit real credentials.

## Architecture

- **Stack**: React 19 + Vite, `react-router-dom` for routing, Supabase (`@supabase/supabase-js`) as the backend for auth.
- **Auth flow**: `src/contexts/AuthContext.jsx` wraps the app and exposes `useAuth()` with `session`, `user`, `loading`, `signUp`, `signIn`, `signOut`. It reads the initial Supabase session on mount and subscribes to `supabase.auth.onAuthStateChange` to keep state in sync.
- **Route guards**: `src/components/ProtectedRoute.jsx` redirects unauthenticated users to `/login`; `src/components/RedirectIfAuthenticated.jsx` redirects authenticated users away from `/login` and `/signup` to `/properties`. Both wait for `loading` to resolve before rendering/redirecting.
- **Supabase client**: `src/supabaseClient.js` creates the single shared client from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Routing**: `src/main.jsx` wraps `App` in `BrowserRouter` + `AuthProvider`; `src/App.jsx` defines the `/login`, `/signup`, `/properties` routes (gated by `RedirectIfAuthenticated` / `ProtectedRoute` respectively) plus a catch-all that falls through to `/properties`.
- **Pages**: `src/pages/Login.jsx`, `src/pages/Signup.jsx` (auth forms), `src/pages/PropertyList.jsx` (post-login property listing, backed by the `properties` Supabase table — see Data model below).
- **Data model**: the `properties` table (`user_id`, `name`, `rent`, `area`, `layout`) is defined in `supabase/migrations/0001_create_properties.sql`, which must be run in the Supabase SQL editor (or via the CLI) before the app has anything to read — it is not applied automatically. RLS is enabled with per-user `select`/`insert`/`update`/`delete` policies keyed on `auth.uid() = user_id`, so every query implicitly scopes to the signed-in user.
- **Property CRUD**: `src/api/properties.js` wraps the four Supabase calls (`fetchProperties`, `createProperty`, `updateProperty`, `deleteProperty`); `src/pages/PropertyList.jsx` calls these and renders `src/components/PropertyForm.jsx` inline (not a separate route) for both create and edit, distinguishing the two by whether `initialValues` is passed.

## デプロイ情報

- 本番URL：https://fudou-g5lym9tbj-nemo604.vercel.app/properties
- Supabaseプロジェクト名：realestate-app

## Git Workflow

- Push to GitHub after every code change. Each time code is modified, commit and push the change immediately rather than batching multiple changes into one push.
