---
status: pending
phase: 1
estimated: 1.5 days
depends_on: [05]
---

# Task 07: Menu management in dashboard

## Goal
Restaurant staff can list, add, edit, and toggle out-of-stock for menu items from the dashboard. Changes propagate to the customer PWA on next reload (no real-time push needed for menus).

## Why this matters
Menus change constantly — a dish runs out, prices change, a special is added. If the restaurant has to email Mesero to make changes, the product fails. Self-serve menu management is non-negotiable.

## Acceptance criteria
- [ ] `/dashboard/menu` shows all categories and items for the active restaurant, organized by category.
- [ ] One-click "no hay" toggle on each item — instantly updates `isOutOfStock` in DB.
- [ ] Click an item → edit form: name (es+en), description (es+en), price, category, dietary tags, modifier groups, emoji.
- [ ] "Add item" button creates a new MenuItem in the active category.
- [ ] "Add category" button creates a new MenuCategory.
- [ ] Reordering items via drag-and-drop updates `position`.
- [ ] All changes are tenant-scoped (user can't accidentally edit another restaurant's menu).
- [ ] Customer PWA reflects changes within 60s (matches the menu cache TTL).
- [ ] Image upload is **deferred** to a follow-up task — emoji-only for the pilot.

## Files
- `apps/dashboard/app/(dashboard)/menu/page.tsx` — list view
- `apps/dashboard/app/(dashboard)/menu/items/[id]/page.tsx` — edit form
- `apps/dashboard/app/(dashboard)/menu/items/new/page.tsx` — create form
- `apps/dashboard/components/menu/MenuList.tsx` — drag-and-drop list
- `apps/dashboard/components/menu/ItemForm.tsx` — shared form for new/edit
- `apps/dashboard/app/api/menu/items/route.ts` — POST (create)
- `apps/dashboard/app/api/menu/items/[id]/route.ts` — PATCH, DELETE
- `apps/dashboard/app/api/menu/items/[id]/toggle-stock/route.ts` — quick toggle
- `apps/dashboard/app/api/menu/categories/route.ts` — POST
- `apps/dashboard/lib/repositories/menu.ts` — server-side queries
- `packages/shared/src/schemas.ts` — add `MenuItemCreateSchema`, `MenuItemUpdateSchema`
- `apps/customer/lib/repositories/menu.ts` — call `revalidateTag('menu:<restaurantId>')` after edits

## Approach

### 1. Menu list page
A two-pane layout: left = category list, right = items in selected category. Reorderable.

Use `react-dnd` or `@dnd-kit/core` for drag-and-drop. dnd-kit is more modern.

### 2. Item form
Mirrors `MenuItem` schema. Use react-hook-form + Zod for validation. Add toggles for: vegetarian, gluten-free, lactose-free, spicy, popular. Multi-select for modifier groups.

Price input: text field that accepts "525" or "525.50" (pesos), converts to centavos on save. Display read-only "RD$525.00" on focus-out.

### 3. API endpoints
```ts
// apps/dashboard/app/api/menu/items/route.ts
import { NextResponse } from 'next/server';
import { getActiveTenant } from '@/lib/tenant';
import { getDb } from '@mesero/db';
import { MenuItemCreateSchema } from '@mesero/shared';
import { revalidateTag } from 'next/cache';

export async function POST(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant || !canManageMenu(tenant.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const parsed = MenuItemCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });

  const db = getDb(tenant.tenantId);
  const item = await db.menuItem.create({
    data: {
      ...parsed.data,
      // The wrapper auto-injects tenantId
    },
  });

  revalidateTag(`menu:${item.restaurantId}`);

  await db.auditLog.create({ data: { action: 'menu.item.create', resourceType: 'menu_item', resourceId: item.id } });
  return NextResponse.json(item);
}

function canManageMenu(role: string) {
  return role === 'OWNER' || role === 'MANAGER';
}
```

### 4. Cache invalidation on the customer side
Earlier (Task 02) we wrapped `loadRestaurantMenu` with `cache()` and 60s revalidation. Now make it explicit-tag-driven so dashboard edits invalidate immediately:

```ts
// apps/customer/lib/repositories/menu.ts
import { unstable_cache } from 'next/cache';

export const loadRestaurantMenu = (tenantId: string, restaurantId: string) =>
  unstable_cache(
    () => loadRestaurantMenuRaw(tenantId, restaurantId),
    ['menu', tenantId, restaurantId],
    { revalidate: 60, tags: [`menu:${restaurantId}`] },
  )();
```

Now `revalidateTag('menu:<restaurantId>')` from the dashboard will purge the cache instantly.

## Gotchas
- The dashboard and customer apps are separate apps (until merged per Task 06's discussion). `revalidateTag` only works within a single app. If they're separate, the dashboard needs to call a webhook on the customer app: `POST /api/menu/revalidate`.
- Modifier group assignment: many-to-many through `MenuItemModifierGroup`. Use a transaction to update.
- Currency input: be defensive — locale-specific decimal separators, "RD$" prefix that users might type, etc. Strip non-numeric, parse as float * 100, round.
- Drag-and-drop position updates: debounce, batch into a single API call with the new ordered IDs.
- Don't allow deleting an item that has been used in a recent order — soft-delete with `isActive: false` instead. (Add a "Show inactive items" toggle in the list view.)

## Manual verification
1. Log in as Sabor Criollo owner.
2. Visit `/dashboard/menu`. See 18 items grouped by category.
3. Toggle "no hay" on Mangú — within 60s (or immediately if revalidateTag works), `/m/sabor-criollo/7` shows it as out of stock.
4. Edit Mangú's price from RD$385 to RD$400. Reload customer PWA — new price shows.
5. Add a new item "Yuca con queso" RD$150 in "Frituras." Customer PWA shows it.
6. Drag-and-drop to reorder. Verify position field updated in DB.
7. Try editing Mangú while logged in as a non-existent user → 403.

## What's next
[Task 08: Tables + QR code generation](./08-tables-and-qr.md)

---

## Completion notes
*(fill in when status: done)*
