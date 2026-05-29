---
status: done
phase: 0
estimated: 1 day
depends_on: []
priority: high
---

# Task 00: Rebrand Pidelo → Mesero (deep refactor)

## Goal
Complete the rebrand from "Pidelo" to "Mesero" across the entire codebase: package names (`@pidelo/*` → `@mesero/*`), code symbols (`PideloApp`, `usePideloStore`, `__pidelo_prisma__`, `isPideloStaff`, etc.), all docs, env vars, and remaining text references. The user-visible UI rebrand (logos and copy on screen) was already done in a separate change — this task handles the structural renames.

## Why this matters
The user has decided to rebrand the product to "Mesero". The visible UI now says "Mesero" but the code, packages, and docs still say "Pidelo" — that's a confusing inconsistency for any new contributor or for production deployment. This task closes the gap.

The reason it wasn't done in one shot: renaming workspace packages requires `pnpm install` and rebuilds in lockstep. Doing it while other tasks were in flight would have broken open work.

## Acceptance criteria
- [ ] `pnpm install && pnpm typecheck && pnpm build` all succeed end-to-end after the rename.
- [ ] No file in `apps/`, `packages/`, `tasks/`, `docs/` contains the literal string "Pidelo" or "pidelo" except where intentionally historical (changelogs, this task file's title).
- [ ] All workspace packages renamed: `@pidelo/db` → `@mesero/db`, `@pidelo/shared` → `@mesero/shared`, `@pidelo/customer` → `@mesero/customer`, `@pidelo/dashboard` → `@mesero/dashboard`.
- [ ] Code symbols renamed:
  - `PideloApp` → `MeseroApp` (component + filename)
  - `PideloAppProps` → `MeseroAppProps`
  - `usePideloStore` → `useMeseroStore`, `PideloStore` → `MeseroStore`
  - `__pidelo_prisma__` → `__mesero_prisma__`
  - `__pidelo_bus__` → `__mesero_bus__`
  - `pidelo-customer-v2` (localStorage key) → `mesero-customer-v1`
  - `isPideloStaff` (DB column + types) → `isMeseroStaff`
- [ ] `Tenant.name` "Pidelo SRL" (if seeded anywhere) → "Mesero SRL". (The demo tenant `sabor-criollo` is the *restaurant*, not the brand — leave it.)
- [ ] Domain references updated: `pidelo.do` → `mesero.do` (pending domain registration; document if not yet purchased)
- [ ] `.env.example` placeholders updated.
- [ ] All docs read consistently as "Mesero": README.md, ROADMAP.md, BUILD_PLAN.md, CLAUDE.md, docs/*.md, tasks/*.md.

## Files to touch (primary)

### Workspace + package configs
- `package.json` (root) — `name: "pidelo"` → `"mesero"`, description string, script names
- `pnpm-workspace.yaml` — no change (just patterns)
- `packages/db/package.json` — `@pidelo/db` → `@mesero/db`
- `packages/shared/package.json` — `@pidelo/shared` → `@mesero/shared`
- `apps/customer/package.json` — `@pidelo/customer`, all `@pidelo/*` deps
- `apps/dashboard/package.json` — same

### Database client
- `packages/db/src/client.ts` — `__pidelo_prisma__` → `__mesero_prisma__` (declare-global + assignments)
- `packages/db/prisma/seed.ts` — any "Pidelo SRL" tenant name (if present)

### Customer app (apps/customer/)
- All files importing `@pidelo/db` → `@mesero/db`
- All files importing `@pidelo/shared` → `@mesero/shared`
- `app/m/[restaurantSlug]/[tableNumber]/PideloApp.tsx` → rename file to `MeseroApp.tsx`
  - Update the import in `app/m/[restaurantSlug]/[tableNumber]/page.tsx`
- `lib/store.ts` — `PideloStore`, `usePideloStore`, persist `name: 'pidelo-customer-v2'`
- `lib/realtime.ts` — `__pidelo_bus__` → `__mesero_bus__`
- `lib/auth.ts` — `isPideloStaff` field → `isMeseroStaff`
- `lib/dashboard/tenant.ts` — same field reference
- `app/(dashboard)/...` — any remaining "Pidelo" copy
- `next.config.mjs` — `transpilePackages: ['@pidelo/db', '@pidelo/shared']` → `@mesero/*`
- `README.md` — top-of-file branding

### Dashboard app (apps/dashboard/)
Same pattern as customer. Note: this app may have already been merged into apps/customer per Task 06's discussion. If so, only the leftover scaffolding files need rename. Verify before refactoring.

### Database schema (Prisma)
- `packages/db/prisma/schema.prisma` — rename `User.isPideloStaff` → `isMeseroStaff`
- Generate a migration: `pnpm db:migrate dev --name rebrand_is_mesero_staff`
- Update any seed data referencing the old field

### Docs
- `CLAUDE.md` — global find/replace of "Pidelo" → "Mesero", `@pidelo` → `@mesero`
- `README.md` — same
- `ROADMAP.md` — same
- `BUILD_PLAN.md` — title and references
- `docs/ARCHITECTURE.md` — same
- `docs/PRICING.md` — same
- `docs/COMPLIANCE.md` — same
- `tasks/*.md` — global find/replace, but **leave this file's title alone** (it's a historical record)

### Env
- `.env.example` — DGII_RNC comment, EMAIL_FROM placeholder, S3 bucket name `pidelo-menu` → `mesero-menu`

## Approach

### 1. Make a branch
```bash
git checkout -b rebrand/mesero
```
Don't merge until everything passes.

### 2. Rename packages (most disruptive — do first)
Use a controlled find/replace across `apps/`, `packages/`, and configs (NOT in `tasks/00-rebrand-pidelo-to-mesero.md` itself):

```bash
# Quick sanity check — count occurrences before
grep -rln '@pidelo/' apps packages | wc -l

# Replace
find apps packages -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.json' -o -name '*.mjs' -o -name '*.prisma' \) \
  -exec sed -i.bak 's|@pidelo/|@mesero/|g' {} +

# Clean up .bak files
find apps packages -name '*.bak' -delete

# Update name fields in package.json files manually (verify each)
```

Then `pnpm install` to refresh the lockfile.

### 3. Rename code symbols
Prefer your editor's project-wide rename over sed for symbol-level renames — it respects scope. Otherwise use sed and verify with `pnpm typecheck`:

```bash
sed -i.bak 's/PideloApp/MeseroApp/g' \
  apps/customer/app/m/[restaurantSlug]/[tableNumber]/*.tsx \
  apps/customer/app/m/[restaurantSlug]/[tableNumber]/page.tsx
sed -i.bak 's/PideloAppProps/MeseroAppProps/g' \
  apps/customer/app/m/[restaurantSlug]/[tableNumber]/*.tsx
git mv apps/customer/app/m/'[restaurantSlug]'/'[tableNumber]'/PideloApp.tsx \
       apps/customer/app/m/'[restaurantSlug]'/'[tableNumber]'/MeseroApp.tsx

sed -i.bak 's/usePideloStore/useMeseroStore/g; s/PideloStore/MeseroStore/g' \
  apps/customer/lib/store.ts \
  apps/customer/app/m/[restaurantSlug]/[tableNumber]/MeseroApp.tsx
```

For the global namespaces:
```bash
sed -i.bak 's/__pidelo_prisma__/__mesero_prisma__/g' packages/db/src/client.ts
sed -i.bak 's/__pidelo_bus__/__mesero_bus__/g' apps/customer/lib/realtime.ts
```

For the localStorage key — bump the version since we're invalidating any persisted Pidelo carts:
```bash
sed -i.bak "s/'pidelo-customer-v2'/'mesero-customer-v1'/g" apps/customer/lib/store.ts
```

For the Prisma column rename — this requires a migration, not just a rename:
```prisma
// In schema.prisma
model User {
  isMeseroStaff Boolean @default(false) // was isPideloStaff
}
```
Then `pnpm db:migrate dev --name rebrand_is_mesero_staff` generates a migration that renames the column. Verify the migration SQL uses `ALTER TABLE ... RENAME COLUMN` and not DROP+ADD (which would lose data).

Update all references in app code: `isPideloStaff` → `isMeseroStaff` in `apps/customer/lib/auth.ts`, etc.

### 4. Update docs
Bulk find/replace excluding this task file:
```bash
find . -type f \( -name '*.md' \) \
  ! -path './node_modules/*' \
  ! -path './.next/*' \
  ! -path './tasks/00-rebrand-pidelo-to-mesero.md' \
  -exec sed -i.bak 's/Pidelo/Mesero/g; s/pidelo/mesero/g' {} +
find . -name '*.bak' -delete
```

Manually review each doc afterward — there might be context where "Pidelo" is intentionally preserved (release notes, history sections, this task).

### 5. Verify
```bash
pnpm install
pnpm typecheck         # must pass clean
pnpm lint              # must pass clean
pnpm build             # must produce production bundles
pnpm db:migrate        # apply the rename migration
pnpm db:seed           # reseed and confirm seed works
pnpm dev               # smoke test customer + dashboard
```

Open `http://localhost:3000/` — should say "Mesero" everywhere. Open `http://localhost:3000/dashboard/login` — also "Mesero". Place a test order — works. Update status from dashboard — propagates.

### 6. Search for stragglers
```bash
grep -rn -i 'pidelo' apps packages docs tasks \
  --exclude-dir=node_modules \
  --exclude-dir=.next \
  --exclude='00-rebrand-pidelo-to-mesero.md'
```
Should return zero results (or only intentional historical mentions). If not, hunt them down.

## Gotchas

- **Database column rename.** `isPideloStaff` → `isMeseroStaff` — Prisma's auto-generated migration may DROP+ADD instead of RENAME. Inspect `prisma/migrations/<ts>_rebrand.../migration.sql` and edit to use `ALTER TABLE "User" RENAME COLUMN "isPideloStaff" TO "isMeseroStaff";` if needed. Otherwise existing user rows lose their staff flag.
- **localStorage key bump.** Changing the persist key invalidates user carts. Acceptable for a rebrand — they're starting fresh anyway. Document in release notes.
- **Lockfile.** `pnpm-lock.yaml` will change a lot from the package name renames. That's expected — commit the new lockfile.
- **Imports in `.next/`.** The `.next/` directory is build output and contains the old strings. Don't try to edit those — they're regenerated. Just `rm -rf .next/` before the verify build.
- **Domain in QR codes.** The `qrToken` URL embedded in printed QRs uses `NEXT_PUBLIC_APP_URL`. If you've already printed QRs at `pidelo.do`, those still work (the token routes server-side regardless of the brand in the URL). New QRs printed after this task will use `mesero.do`. Don't reissue old tables unless the restaurant asks.
- **Seed tenant name.** The demo tenant `sabor-criollo` represents a restaurant called Sabor Criollo — that's NOT the brand. Leave it. Only rename references to "Pidelo SRL" (if any) which would be the platform's own tenant.
- **DGII RNC.** The `DGII_RNC` env var would hold the platform's own tax ID once we register the legal entity. The placeholder/comment can be updated, but the actual value depends on legal registration.
- **i18n strings.** Search `packages/shared/src/i18n.ts` for any "Pidelo" — currently none, but worth checking after future edits.
- **Component file rename.** When renaming `PideloApp.tsx` → `MeseroApp.tsx`, the existing customer app's hot-reload will lose the file. Stop the dev server before the rename, restart after.

## Manual verification

1. Clean working tree: `git status` shows no uncommitted Pidelo strings outside historical files.
2. `grep -rn 'Pidelo\|@pidelo\|usePidelo\|PideloApp\|PideloStore\|__pidelo' apps packages docs --exclude-dir=node_modules --exclude-dir=.next` returns zero (or only this task file).
3. `pnpm install && pnpm typecheck && pnpm build` succeeds.
4. `pnpm db:migrate && pnpm db:seed` works without errors.
5. `pnpm dev` boots; visit `http://localhost:3000/` → see Mesero branding.
6. `http://localhost:3000/m/sabor-criollo/7` loads the menu (Sabor Criollo restaurant under Mesero platform).
7. Login at `http://localhost:3000/dashboard/login`, magic link email subject says "Mesero".
8. Inspect database — `isMeseroStaff` column exists, `isPideloStaff` does not.

## What's next
After this task is done, mark it complete and move on to Task 01 if not yet done, or to Task 06 (or whichever the next pending pilot task is).

---

## Completion notes
*(fill in when status: done)*
