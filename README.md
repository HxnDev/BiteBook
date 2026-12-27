# BiteBook

> Your recipes, beautifully kept.

A shared family recipe book for saving photos, flexible ingredient lists and
nutrition values per 100 g. The web and Android apps use the same recipe collection.

**Web app** [bitebook.hxndev.com](https://bitebook.hxndev.com)

## Apps

This is a pnpm monorepo:

| App    | Path          | Stack                                              |
| ------ | ------------- | -------------------------------------------------- |
| Web    | `apps/web`    | Vite, React 18, Tailwind, Framer Motion, GSAP, R3F |
| Mobile | `apps/mobile` | Expo (SDK 56), Expo Router, Reanimated             |

Both share the same design language (pistachio, forest green and cobalt) and the
same backend.

## Backend: Vercel Functions + Blob

The web and mobile apps share a Vercel Function at `/api/recipes`. Recipe data
is stored as a versioned JSON snapshot in the connected **Vercel Blob** store,
and newly uploaded recipe and ingredient photos are stored as public blobs.

The first read automatically seeds the store with the 26 recipes preserved from
the previous backend. Reads are public. Writes require the shared API secret
used by the existing clients. The web app also caches its last successful
recipe response locally so a temporary service outage does not look like an
empty recipe book.

## Getting started

```bash
pnpm install
pnpm dev        # web app on http://localhost:5173
pnpm mobile     # Expo dev server for the Android app
pnpm typecheck  # both apps
pnpm lint       # both apps
```

## Environment

Copy `.env.example` to `.env` in `apps/web` and `apps/mobile` and fill in the
shared write secret and mobile API URL. The website always calls `/api/recipes` on its own origin.

```
# apps/web/.env
VITE_BITEBOOK_API_SECRET=…

# apps/mobile/.env
EXPO_PUBLIC_BITEBOOK_API_URL=https://bitebook.hxndev.com/api/recipes
EXPO_PUBLIC_BITEBOOK_API_SECRET=…
```

Vercel supplies `BLOB_STORE_ID` and a short-lived OIDC credential to connected
deployments. The Blob SDK uses those automatically, so this server integration
does not need a long-lived read-write token.

## Backend setup

1. Connect a public Vercel Blob store to the BiteBook Vercel project.
2. Add `BITEBOOK_API_SECRET` in Vercel with the same value used by the web and
   mobile clients. The server also accepts the existing `VITE_*` or
   `EXPO_PUBLIC_*` secret during migration.
3. Deploy the project. Opening `/api/recipes?action=list` once creates the
   initial Blob snapshot when the store is empty.

## Deployment

- **Web and API**: Vercel, configured by the root `vercel.json`. The web app
  uses the same-origin `/api/recipes` endpoint, while Vercel provides rotating
  Blob credentials to the server function.
- **Mobile**: EAS builds (`apps/mobile/eas.json`). JS-only changes ship
  over-the-air: pushing to `main` triggers `.github/workflows/eas-update.yml`,
  which publishes an EAS Update to installed apps. Only native changes
  (SDK upgrades, new native modules, version bumps) need a new APK:
  `npx eas-cli build --profile preview --platform android`.

## Project structure

```
apps/
  web/src/
    components/      layout, hero, motion primitives, recipe UI, ui kit
    hooks/           data hooks (TanStack Query), reduced-motion
    lib/recipes/     types, macros, IndexedDB cache + Vercel API store
    pages/           routed pages (Home, Recipes, RecipeDetail, AddRecipe, …)
  mobile/src/
    app/             Expo Router routes (tabs, recipe/[id], edit/[id])
    components/      recipe UI + themed ui kit
    hooks/           TanStack Query hooks
    lib/             theme, recipes api + types
api/
  recipes.ts         Vercel Function shared by web and mobile
server/
  blob-recipes.ts    Blob persistence and image uploads
  seed-recipes.ts    one-time bootstrap for the preserved recipe collection
backend/
  apps-script/       retired backend, kept only as migration history
scripts/
  export-supabase.mjs        one-time migration (legacy, kept for reference)
  import-to-apps-script.mjs  legacy Apps Script import helper
```
