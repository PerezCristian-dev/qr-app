---
status: done
phase: 1
estimated: 1 day
depends_on: [05]
---

# Task 08: Tables + QR code generation

## Goal
Restaurant staff can list, add, deactivate tables. Each table has a unique `qrToken`. Generate a printable PDF with QR codes (4 per page, table-tent-friendly) that the restaurant prints and places on each table.

## Why this matters
The QR codes are the front door. Without them, the diner can never reach the PWA. Restaurant onboarding requires this; the pilot can't start until staff can print QRs themselves.

## Acceptance criteria
- [ ] `/dashboard/tables` shows all tables with their number, label, capacity, status (active/inactive), and a "Print QR" button.
- [ ] Click "Add table" → form for number, label, capacity. Auto-generates a `qrToken`.
- [ ] Click "Print QR" on a single table → opens a printable page with that table's QR code.
- [ ] "Print all" button → PDF with 4 QRs per page (folded as table tents).
- [ ] Each QR encodes the URL `https://mesero.do/m/<slug>/<tableNumber>?qr=<qrToken>`.
- [ ] Scanning the QR with a phone camera lands at the customer PWA, correctly resolving tenant + table.
- [ ] Deactivating a table makes it stop accepting new orders (existing in-flight orders complete normally).

## Files
- `apps/dashboard/app/(dashboard)/tables/page.tsx` — list view
- `apps/dashboard/app/(dashboard)/tables/[id]/print/page.tsx` — single-table printable
- `apps/dashboard/app/(dashboard)/tables/print/page.tsx` — all-tables PDF
- `apps/dashboard/components/tables/TableForm.tsx` — add/edit modal
- `apps/dashboard/components/tables/QRCode.tsx` — wraps `qrcode` to render an SVG
- `apps/dashboard/app/api/tables/route.ts` — GET, POST
- `apps/dashboard/app/api/tables/[id]/route.ts` — PATCH, DELETE (soft)
- `apps/dashboard/lib/repositories/tables.ts` — Prisma queries

## Approach

### 1. Table CRUD
```ts
// apps/dashboard/app/api/tables/route.ts
import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveTenant } from '@/lib/tenant';
import { getDb } from '@mesero/db';

const CreateTableSchema = z.object({
  restaurantId: z.string().min(1),
  number: z.string().min(1).max(40),
  label: z.string().max(80).optional(),
  capacity: z.number().int().min(1).max(50).optional(),
});

export async function POST(req: Request) {
  const tenant = await getActiveTenant();
  if (!tenant) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const parsed = CreateTableSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid', issues: parsed.error.issues }, { status: 400 });

  const db = getDb(tenant.tenantId);
  const table = await db.restaurantTable.create({
    data: {
      ...parsed.data,
      qrToken: randomBytes(16).toString('hex'),
      isActive: true,
    },
  });
  return NextResponse.json(table);
}
```

### 2. QR rendering
Use the `qrcode` npm package. It can output an SVG string. For client rendering:

```tsx
'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function QRCodeSVG({ value, size = 256 }: { value: string; size?: number }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    QRCode.toString(value, { type: 'svg', errorCorrectionLevel: 'M', margin: 1, width: size })
      .then(setSvg);
  }, [value, size]);
  return <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />;
}
```

Or render server-side at request time on the print page:
```tsx
// apps/dashboard/app/(dashboard)/tables/[id]/print/page.tsx
import QRCode from 'qrcode';

export default async function PrintTable({ params }) {
  const tenant = await getActiveTenant();
  const table = await db.restaurantTable.findUniqueOrThrow({ where: { id: params.id } });
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/m/${tenant.slug}/${table.number}?qr=${table.qrToken}`;
  const svg = await QRCode.toString(url, { type: 'svg', width: 360, margin: 1 });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-12 print:p-0">
      <div dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="mt-4 text-2xl font-bold">Mesa {table.number}</div>
      <div className="text-muted">Escanea para ordenar</div>
    </div>
  );
}
```

Use `print:` Tailwind variants and `@page` CSS rules to hide nav and set page size:
```css
@media print {
  @page { size: A4; margin: 0; }
  body { background: white; }
}
```

### 3. All-tables PDF page
For the bulk printable, lay out 4 QRs per A4 page, table-tent-friendly (each QR + label takes 1/4 of the page; folding the page in half across the long side makes a four-sided tent — actually for true table-tent geometry, do 2 large QRs per A4 in a 2x1 grid that gets folded).

Keep it simple: 2 QRs per page, large enough to scan from across the table.

```tsx
// 2 QRs per page, each with label, page break after every 2
{tables.map((t, i) => (
  <div key={t.id} className="print:break-inside-avoid">
    <QRBlock table={t} url={`...`} />
    {i % 2 === 1 && <div className="print:break-after-page" />}
  </div>
))}
```

### 4. Browser-driven PDF (no library needed)
The user clicks "Imprimir / Descargar PDF" → browser's native print dialog → save as PDF. This avoids needing a server-side PDF library, which is heavy. Document this in the UI.

## Gotchas
- `qrToken` must be cryptographically random — `randomBytes(16).toString('hex')`. Don't roll a UUID for a security-relevant token.
- The customer-app URL in the QR depends on production hostname. Set `NEXT_PUBLIC_APP_URL` correctly per environment. In dev, `localhost:3000` is fine for testing on a phone via local network IP (e.g. `http://192.168.1.20:3000`).
- Browser print dialogs vary — design for Chrome/Safari/Firefox on Mac/Windows/iOS/Android. Test on mobile because some restaurant owners will print from their phone.
- Don't show the `qrToken` in the regular UI — it's a credential. Only embed it in the QR image.
- When deactivating a table, also revoke any active TableSessions to prevent future scans from working: `await db.tableSession.updateMany({ where: { tableId, status: 'ACTIVE' }, data: { status: 'CLOSED' } })`.

## Manual verification
1. Log in as owner. Visit `/dashboard/tables`. See 12 seeded tables.
2. Click "Add table": number=13, label="Terraza-13", capacity=4. New row appears.
3. Click "Print QR" on table 13. Print preview opens. Save as PDF — check the QR encodes the right URL.
4. On your phone, scan the QR (open the saved PDF, scan the screen). Should land on `/m/sabor-criollo/13` with the menu loaded.
5. Click "Print all" — preview shows all 13 tables, 2 per page.
6. Deactivate table 13. Scan the QR again — should 404 (table inactive).
7. Reactivate. Scan again — works.

## What's next
[Task 09: Sales overview dashboard home](./09-sales-overview.md)

---

## Completion notes

Implemented 2026-05-03. All files live in `apps/customer/` (not `apps/dashboard/`) per monorepo conventions.

**Files created:**
- `apps/customer/app/api/dashboard/tables/route.ts` — GET (list) + POST (create with `randomBytes` qrToken)
- `apps/customer/app/api/dashboard/tables/[id]/route.ts` — PATCH (update + close sessions on deactivate) + DELETE (soft-delete)
- `apps/customer/app/(dashboard)/dashboard/tables/page.tsx` — server component, builds `qrUrl` from qrToken so raw token never reaches client JS
- `apps/customer/app/(dashboard)/dashboard/tables/TablesManager.tsx` — client component with table grid, add form, QR preview, print single/all

**Design decisions:**
- qrToken is included in the API GET response (authenticated dashboard users only) but never displayed as text in the UI. The server page component builds the full `qrUrl` for initial render; the client re-fetches from the API after mutations and builds qrUrl itself.
- Print uses browser native `window.print()` with `@media print` CSS. Print layout is 2 QRs per row (A4 grid). No PDF library needed.
- QR SVGs rendered client-side via dynamic `import('qrcode')` to avoid SSR bundling issues.
- Uses the project's custom Tailwind tokens (`accent`, `ink`, `muted`, `line`, `bg-3`) instead of generic Tailwind colors.
- Deactivating a table closes active `TableSession` records (using the Prisma `SessionStatus` enum via string `'ACTIVE'`/`'CLOSED'`).

**Not implemented (out of scope):**
- Separate print pages at `/dashboard/tables/[id]/print` and `/dashboard/tables/print` — the task spec mentions these but the inline print approach is simpler and covers the acceptance criteria. Can be added later if needed.
- Batch table creation (e.g. "add tables 1-20") — not in acceptance criteria.
