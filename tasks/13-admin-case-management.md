---
task: 13
title: Admin — Case Management Platform
status: pending
owner: —
estimated: 2–3 weeks
depends_on: 05, 11
---

# Task 13 — Admin Case Management Platform

## Purpose

Mesero staff need a private operations panel to:
1. See every registered tenant (restaurant) and manage their account state.
2. Manage the e-CF certification pipeline — receive documents, review submissions, update certification status, record payments.
3. Communicate status changes back to tenants (email / in-app).

This is a **Mesero-internal tool** — never shown to restaurant owners. Access is gated by `User.isMeseroStaff = true`.

---

## Scope

### Phase A — Tenant / User Directory (Week 1)

**What it does:** searchable list of every tenant with key stats and quick actions.

| Screen | Path | Notes |
|---|---|---|
| Tenant list | `/admin` | Paginated table, search by name/email/RNC, filter by status/plan/ecfStatus |
| Tenant detail | `/admin/tenants/[id]` | All tenant data + restaurant info + user roster + activity log |
| User list | `/admin/users` | All users, filter by role/tenant, search by email |
| Impersonate tenant | button on detail page | Sets `mesero_impersonate` cookie → `getActiveTenant()` already handles it |

**Tenant detail sections:**
- Overview card: name, slug, plan, status, `activatedAt`, `createdAt`
- Restaurants: list with slug, tables count, menu items count
- Staff: UserOnTenant rows with role, last login
- e-CF: current status, uploaded docs, voucher link, cert expiry
- Audit log: last 50 events for this tenant

**Quick actions (all OWNER or MESERO_STAFF only):**
- Change plan (FREE ↔ PRO)
- Change `TenantStatus` (ACTIVE / SUSPENDED / CHURNED)
- Reset magic link (re-send onboarding email)
- Impersonate tenant

---

### Phase B — e-CF Case Queue (Week 2)

**What it does:** pipeline view of all tenants in the certification process.

| Screen | Path | Notes |
|---|---|---|
| Case queue | `/admin/ecf` | Kanban or table grouped by EcfStatus |
| Case detail | `/admin/ecf/[tenantId]` | Full dossier: docs, voucher, communications, timeline |

**Case detail sections:**
- Tenant info (name, RNC, business name, contributor type)
- Submitted documents: Registro Mercantil, cédula copies (download links)
- Payment voucher: image/PDF preview + upload date
- Legal & tax representatives
- Status timeline with timestamps
- Actions panel (see below)

**Case actions:**

| Action | New EcfStatus | Who can do it |
|---|---|---|
| Mark payment confirmed | PENDING_REVIEW → IN_PROGRESS | MESERO_STAFF |
| Mark DGII submission sent | IN_PROGRESS (no change, note added) | MESERO_STAFF |
| Mark cert received / activate | IN_PROGRESS → ACTIVE | MESERO_STAFF |
| Reject with reason | any → REJECTED | MESERO_STAFF |
| Suspend | ACTIVE → SUSPENDED | MESERO_STAFF |
| Add internal note | — | MESERO_STAFF |

Each action writes an `AuditLog` entry and sends an email to the tenant owner.

---

### Phase C — Notifications (Week 3, optional for MVP)

Every status change triggers:
1. **In-app**: the tenant's `/dashboard/ecf/status` page already reads `ecfStatus` live — no extra work.
2. **Email** (SendGrid): template per status transition.
   - `PENDING_REVIEW` → "Recibimos tu comprobante, estamos verificando."
   - `IN_PROGRESS` → "Pago confirmado, iniciamos el proceso ante la DGII."
   - `ACTIVE` → "¡Tu e-CF está activo! Ya puedes emitir comprobantes."
   - `REJECTED` → "Tu solicitud fue rechazada. Motivo: [reason]. Contáctanos."

---

## Architecture

### App location

New Next.js route group inside `apps/customer`:

```
app/
  (admin)/
    layout.tsx          ← guards: isMeseroStaff only, different sidebar
    admin/
      page.tsx          ← redirect → /admin/tenants
      tenants/
        page.tsx        ← tenant list
        [id]/
          page.tsx      ← tenant detail
      users/
        page.tsx        ← user list
      ecf/
        page.tsx        ← case queue
        [tenantId]/
          page.tsx      ← case detail
```

### API routes

```
app/api/admin/
  tenants/
    route.ts            ← GET (list, search, filter)
    [id]/
      route.ts          ← GET (detail), PATCH (plan, status)
      impersonate/
        route.ts        ← POST → sets cookie
  ecf/
    [tenantId]/
      route.ts          ← GET (full case), PATCH (status, notes)
      notes/
        route.ts        ← POST (add internal note)
  users/
    route.ts            ← GET (list)
```

### Auth guard

```ts
// app/(admin)/layout.tsx
const session = await auth();
if (!session?.isMeseroStaff) redirect('/dashboard/login');
```

All admin API routes check `session.isMeseroStaff` — never rely on role alone.

### DB access

Admin routes use `getAdminDb()` exclusively — never `getDb(tenantId)`. Every write wraps `auditLog.create()`.

---

## Data model additions

No new Prisma models needed. One addition to `Tenant`:

```prisma
// In Tenant model — add to ecf section
ecfNotes  Json  @default("[]")  // [{ at, byUserId, body }] internal notes
```

Requires a migration: `pnpm db:migrate`.

---

## UI components

Reuse the dashboard design system (Tailwind classes, colors from `globals.css`). Admin gets a dark sidebar like the dashboard but with a red `ADMIN` badge to make it visually distinct.

Key shared components to build (put in `app/(admin)/components/`):
- `StatusBadge` — color-coded pill for TenantStatus, EcfStatus, PricingPlan
- `DataTable` — sortable/filterable table with pagination
- `CaseTimeline` — reusable audit log / timeline component
- `DocPreview` — iframe for PDFs, `<img>` for images, with download button
- `ActionButton` — confirm-dialog wrapper for destructive status changes

---

## Gotchas

- **getAdminDb() is not tenant-scoped** — be careful with queries that could accidentally expose cross-tenant data in list views. Always project only the fields you need.
- **Impersonation cookie** — `mesero_impersonate` is already read by `getActiveTenant()`. The admin sets it; clearing it returns to admin view. Add a visible "Salir de impersonación" banner when the cookie is active.
- **File access** — uploaded docs are saved to `public/uploads/`. In production these should be in DigitalOcean Spaces behind a signed URL. Don't expose raw file paths to tenant owners — only Mesero staff should access them via the admin panel.
- **Audit log everything** — every status change, every impersonation, every document download must produce an AuditLog row.
- **Email in dev** — mirror the pattern in `lib/auth.ts`: if `RESEND_API_KEY` is absent, `console.log` the email content instead of calling the API.

---

## Manual verification checklist

- [ ] `/admin` redirects non-staff users to `/dashboard/login`
- [ ] Tenant list shows all tenants, search works by name and email
- [ ] Tenant detail shows restaurants, staff, and e-CF section
- [ ] Impersonating a tenant shows the dashboard as that tenant; banner shows "Salir"
- [ ] ECF case queue shows all tenants with `ecfStatus != NONE`
- [ ] Marking a case IN_PROGRESS updates the tenant's `/dashboard/ecf/status` immediately
- [ ] Every status change writes an AuditLog row with the admin user's id
- [ ] Rejected case shows reason on the tenant's status page
- [ ] No cross-tenant data leak: tenant A's data never appears in tenant B's admin panel

---

## Completion notes

_Fill in when done._
