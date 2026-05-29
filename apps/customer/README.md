# @mesero/customer

The diner-facing PWA. What customers see when they scan a table QR.

## Routes

- `/` — informational landing (not the typical entry point)
- `/m/[restaurantSlug]/[tableNumber]` — QR landing, full ordering flow
- `/api/orders` — POST: create order
- `/api/orders/[id]` — GET: order status
- `/api/orders/[id]/stream` — Server-Sent Events for live status
- `/api/reviews` — POST: submit post-meal review

## Run

```bash
pnpm dev:customer
# → http://localhost:3000/m/sabor-criollo/7
```

## Stack notes

- Next.js 14 App Router, TypeScript, Tailwind
- Zustand for client state (persisted to localStorage for cart + loyalty)
- All pricing math via `@mesero/shared` — no math duplicated
- All API request bodies validated with Zod schemas from `@mesero/shared`

## State machine

The PWA renders one of nine screens via the Zustand `screen` field:

```
welcome → menu ─→ item → (back to menu)
            ↓
            cart → checkout → tracking → review → thanks
                                  ↓
                                loyalty
```

Persisted across page reloads: language, cart, customer info, loyalty stamps.
Volatile (in-memory only): current screen, search query, filters.

## Phase 1 wiring checklist

When ready to replace mock data with real DB:

1. In `app/m/[restaurantSlug]/[tableNumber]/page.tsx`, replace `loadRestaurantData` with a real Prisma query via `getDb(tenantId)`. The tenant is derived from the restaurant slug — wrap the query in a tenant-resolution function.
2. In `lib/data/menu.ts`, leave the file as-is (useful for dev without a DB), but the page no longer imports from it.
3. In `app/api/orders/route.ts`, replace the stub with: tenant resolve → server-side total recompute → DB transaction → SSE publish.
4. In `app/api/orders/[id]/stream/route.ts`, wire to a real pub/sub (Redis or simple in-memory `EventEmitter` for MVP).
5. In `MeseroApp.tsx`, replace the `setTimeout` simulation in `TrackingScreen` with a real `EventSource` to `/api/orders/:id/stream`.

Search for the comment `// PHASE 1 TODO` to find every hot-spot.
