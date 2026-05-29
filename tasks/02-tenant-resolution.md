---
status: pending
phase: 1
estimated: 1 day
depends_on: [01]
---

# Task 02: Tenant resolution + replace mock menu

## Goal
Resolve the active tenant from the URL slug, then replace the mock menu data in the customer PWA with real Prisma queries. Scanning `/m/sabor-criollo/7` should load the Sabor Criollo menu from Postgres, not from `lib/data/menu.ts`.

## Why this matters
This is the first end-to-end connection from URL → tenant → real database. Once it works, every subsequent feature (orders, real-time, dashboard) just builds on this foundation. Without it, the rest of the build is just connecting more wires to a dummy.

## Acceptance criteria
- [ ] `/m/sabor-criollo/7` loads the menu from Postgres in under 500ms (cached: under 100ms).
- [ ] An invalid slug like `/m/does-not-exist/1` shows the 404 page.
- [ ] An invalid table number like `/m/sabor-criollo/999` shows the 404 page.
- [ ] An invalid `qrToken` query param is rejected (visible 404).
- [ ] `lib/data/menu.ts` still exists for dev-without-DB but is no longer imported by the page route.
- [ ] Adding a new menu item via Prisma Studio appears in the customer PWA on next reload.

## Files
- `apps/customer/lib/tenant.ts` — new: tenant resolver
- `apps/customer/lib/repositories/menu.ts` — new: Prisma queries for menu
- `apps/customer/app/m/[restaurantSlug]/[tableNumber]/page.tsx` — replace `loadRestaurantData` mock
- `apps/customer/lib/data/menu.ts` — keep as-is, but mark it as dev-only in a comment block
- `apps/customer/next.config.mjs` — add `experimental.staleTimes` for menu caching (optional)

## Approach

### 1. Build `lib/tenant.ts`
This is the single function that resolves a tenant + restaurant + table from the URL params.

```ts
import { getAdminDb } from '@mesero/db';

export interface ResolvedTenant {
  tenantId: string;
  restaurantId: string;
  restaurantSlug: string;
  tableId: string;
  tableNumber: string;
}

export async function resolveTenantFromQR(
  restaurantSlug: string,
  tableNumber: string,
  qrToken?: string,
): Promise<ResolvedTenant | null> {
  // We use admin DB for this lookup ONLY — we don't have a tenant context yet,
  // we're trying to figure out which one to use.
  const db = getAdminDb();

  const tenant = await db.tenant.findUnique({
    where: { slug: restaurantSlug },
    include: {
      restaurants: {
        where: { isOpen: true },
        include: {
          tables: {
            where: { number: tableNumber, isActive: true },
            take: 1,
          },
        },
        take: 1,
      },
    },
  });

  if (!tenant || tenant.status !== 'ACTIVE') return null;
  const restaurant = tenant.restaurants[0];
  if (!restaurant) return null;
  const table = restaurant.tables[0];
  if (!table) return null;

  // If a qrToken is provided, validate it (in production, every QR has one)
  if (qrToken && qrToken !== table.qrToken) return null;

  return {
    tenantId: tenant.id,
    restaurantId: restaurant.id,
    restaurantSlug: tenant.slug,
    tableId: table.id,
    tableNumber: table.number,
  };
}
```

### 2. Build `lib/repositories/menu.ts`
Pure data access — given a `tenantId` and `restaurantId`, return the data the PWA needs in the shape it expects.

```ts
import { getDb } from '@mesero/db';
import type { Locale } from '@mesero/shared';

export async function loadRestaurantMenu(tenantId: string, restaurantId: string) {
  const db = getDb(tenantId);

  const [restaurant, categories, items] = await Promise.all([
    db.restaurant.findUniqueOrThrow({ where: { id: restaurantId } }),
    db.menuCategory.findMany({
      where: { restaurantId, isActive: true },
      orderBy: { position: 'asc' },
    }),
    db.menuItem.findMany({
      where: { restaurantId, isActive: true },
      orderBy: [{ categoryId: 'asc' }, { position: 'asc' }],
      include: {
        modifierGroupAssignments: {
          include: {
            group: {
              include: { modifiers: { where: { isActive: true } } },
            },
          },
        },
      },
    }),
  ]);

  return { restaurant, categories, items };
}
```

### 3. Update `page.tsx`
Replace the mock loader. The shape returned must match what `<MeseroApp />` already expects — adapt as needed:

```ts
import { resolveTenantFromQR } from '@/lib/tenant';
import { loadRestaurantMenu } from '@/lib/repositories/menu';

export default async function QRLandingPage({ params, searchParams }: PageProps) {
  const resolved = await resolveTenantFromQR(
    params.restaurantSlug,
    params.tableNumber,
    searchParams.qr,
  );
  if (!resolved) notFound();

  const { restaurant, categories, items } = await loadRestaurantMenu(
    resolved.tenantId,
    resolved.restaurantId,
  );

  return (
    <div className="app-frame">
      <MeseroApp
        restaurant={mapRestaurantToProps(restaurant, resolved.tableNumber)}
        categories={mapCategories(categories)}
        menu={mapItems(items)}
        modifiers={mapModifiers(items)}
      />
    </div>
  );
}
```

The mapping functions translate Prisma's shape → the props MeseroApp uses. Keep these mappers in `apps/customer/lib/repositories/menu.ts`.

### 4. Cache the menu at the edge
Wrap `loadRestaurantMenu` with React's `cache()` and add `revalidate = 60` to the page so the menu is cached for 60 seconds per restaurant. The dashboard's menu-edit endpoint will need to call `revalidatePath()` once Task 07 lands.

## Gotchas
- The `MenuItem.modifierGroupAssignments` include is nested deep — Prisma will issue several queries. That's fine for now; if you see slow loads, denormalize later.
- Prisma returns `Decimal` for `itbisPct` etc. — convert to `number` in the mappers, the customer app expects plain numbers.
- The mock `RESTAURANT.tableNumber` is a synthetic field not in Prisma. Add it explicitly in the mapper from `resolved.tableNumber`.
- `getAdminDb()` is the right call for tenant resolution — you don't have a `tenantId` yet at that point. Don't try to make the wrapper handle this.

## Manual verification
```bash
pnpm db:migrate && pnpm db:seed
pnpm dev:customer
```

1. Open `http://localhost:3000/m/sabor-criollo/7` — menu loads with 18 dishes.
2. Open Prisma Studio: `pnpm db:studio`. Edit "Mangú con los tres golpes" price to `400`.
3. Reload the customer app. New price shows.
4. Open `/m/does-not-exist/1` — 404 page.
5. Open `/m/sabor-criollo/99` — 404 page.

## What's next
[Task 03: Real order creation API](./03-real-order-creation-api.md)

---

## Completion notes
*(fill in when status: done)*
