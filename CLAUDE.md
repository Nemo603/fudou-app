# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server with HMR
- `npm run build` — production build
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint (rules configured in `.oxlintrc.json`: `react/rules-of-hooks` as error, `react/only-export-components` as warn)

There is no test runner configured in this project yet.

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
- **Pages**: `src/pages/Login.jsx`, `src/pages/Signup.jsx` (auth forms), `src/pages/PropertyList.jsx` (post-login property listing — currently renders hardcoded `DUMMY_PROPERTIES`, no backend API wired up yet for property data).
- **Current gap**: `src/App.jsx` and `src/main.jsx` still contain the default Vite starter template — `AuthProvider`, `BrowserRouter`/`Routes`, and the page components above are not yet wired together into an actual router. Anyone working on routing/auth integration needs to build this wiring, not assume it already exists.

## Git Workflow

- Push to GitHub after every code change. Each time code is modified, commit and push the change immediately rather than batching multiple changes into one push.
