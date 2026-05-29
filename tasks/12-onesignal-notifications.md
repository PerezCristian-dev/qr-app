---
status: pending
phase: 2
estimated: 2 days
depends_on: [03, 04, 05]
---

# Task 12: OneSignal — push notifications + email receipts

## Goal
Use OneSignal as the single platform for (a) web push notifications to diners and restaurant staff, and (b) transactional email receipts. Replace the planned SendGrid integration; complement (do not replace) the existing SSE real-time updates.

## Why this matters
SSE keeps the diner's tracking screen live **while they watch it**. The moment they lock the phone or switch apps, SSE goes silent. A push notification reaches them on the lock screen and brings them back. For restaurant staff, push extends the operational window: a kitchen tablet can be on standby and still get alerted when an order arrives.

Bundling push + email into one vendor (OneSignal) instead of two (Web Push API + SendGrid) means one set of credentials, one analytics dashboard, one place to write templates, one place to manage user consent.

## Acceptance criteria
- [ ] Diner sees a non-intrusive opt-in for push on the welcome or after first order. Can decline.
- [ ] If accepted: when the dashboard updates the order's status, the diner receives a push within 2 seconds, even if the browser is backgrounded.
- [ ] Staff (KITCHEN/MANAGER/OWNER) get a push when a new order arrives in their tenant — even if the dashboard tab is unfocused.
- [ ] Diner who provided an email at checkout receives an email receipt when the order reaches SERVED status. Email arrives within 60 seconds, contains the NCF, totals, and order detail.
- [ ] Notifications respect the diner's language (es / en).
- [ ] Diner can disable push from the tracking screen with one tap (revokes the subscription).
- [ ] Staff can disable push from a dashboard settings page.
- [ ] Every send is recorded in `AuditLog` with action `notification.push.sent` or `notification.email.sent`.
- [ ] Free-tier limits respected: no spammy retries, dedup if multiple status updates fire within 1 second.
- [ ] Privacy compliant — consent string in Spanish, mentioned in Privacy Policy (per Ley 172-13).

## Files
- `packages/db/prisma/schema.prisma` — extend with `NotificationSubscription` model + new columns
- `packages/db/prisma/migrations/<ts>_notifications/migration.sql` — auto-generated
- `apps/customer/lib/notifications/onesignal.ts` — new: server-side wrapper
- `apps/customer/lib/notifications/templates.ts` — new: email + push copy
- `apps/customer/components/PushOptIn.tsx` — new: client opt-in UI
- `apps/customer/components/OneSignalProvider.tsx` — new: SDK init
- `apps/customer/public/OneSignalSDKWorker.js` — new: required service worker (download from OneSignal)
- `apps/customer/app/layout.tsx` — mount `OneSignalProvider`
- `apps/customer/app/m/[restaurantSlug]/[tableNumber]/MeseroApp.tsx` — show `PushOptIn` after first cart add (less intrusive than welcome screen)
- `apps/customer/app/(dashboard)/layout.tsx` — request push permission post-login for staff
- `apps/customer/lib/repositories/orders.ts` — call OneSignal helper on `createOrder` (confirmation push)
- `apps/customer/app/api/orders/[id]/status/route.ts` — call OneSignal on status change (status push) and on SERVED (email receipt)
- `apps/customer/app/api/orders/route.ts` — register the diner's `playerId` against the order
- `apps/customer/app/api/notifications/subscribe/route.ts` — new: POST endpoint to register a `playerId` against a session/user
- `.env.example` — add OneSignal env vars

## Setup checklist (do this first)

### 1. Create the OneSignal app
- Sign up at https://onesignal.com
- Create app: "Mesero" → platform "Web push"
- Site URL: `https://mesero.do` (production) and add `http://localhost:3000` to safari/dev origins
- Default icon: upload `apps/customer/public/mesero-mark.svg` rendered to PNG (192×192)
- Save `App ID` and `REST API Key` somewhere safe

### 2. Configure email
- In OneSignal dashboard: Settings → Email → Setup
- Verify a sending domain (`mesero.do` once registered, or `noreply.mesero.do`)
- Add DKIM and SPF records to DNS as instructed
- For free tier, OneSignal includes basic SMTP. For higher deliverability, plug in Mailgun/SendGrid as the SMTP partner.

### 3. Add env vars to `.env.example`
```
# OneSignal
NEXT_PUBLIC_ONESIGNAL_APP_ID=""
ONESIGNAL_REST_API_KEY=""
ONESIGNAL_EMAIL_FROM="recibos@mesero.do"
ONESIGNAL_EMAIL_FROM_NAME="Mesero"
```

### 4. Install dependencies
```bash
pnpm --filter @mesero/customer add react-onesignal
```

(Server side: use plain `fetch` against the REST API — no SDK needed.)

### 5. Add the OneSignal service worker
Download `OneSignalSDKWorker.js` from OneSignal's docs and place in `apps/customer/public/`. Next.js serves files in `public/` at the root.

OneSignal's web SDK requires the worker to be at `/OneSignalSDKWorker.js`. Don't rename it.

## Approach

### 1. Database changes
```prisma
model NotificationSubscription {
  id              String   @id @default(cuid())
  tenantId        String?  // null for anonymous diner subscriptions
  userId          String?  // staff
  orderId         String?  // diner: bound to this specific order
  playerId        String   @unique  // OneSignal player ID
  channel         NotificationChannel
  language        String   @default("es")
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  user            User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  order           Order?   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  @@index([userId])
  @@index([orderId])
  @@index([tenantId, channel])
}

enum NotificationChannel {
  PUSH
  EMAIL
}

model Order {
  // existing fields ...
  customerEmail   String?  // already plumbed; if not, add
  pushPlayerId    String?  // shortcut for the most recent diner subscription
  notifSubs       NotificationSubscription[]
}

model User {
  // existing fields ...
  pushOptIn       Boolean  @default(true)
  notifSubs       NotificationSubscription[]
}
```

Migration: `pnpm db:migrate dev --name notifications`.

### 2. Server-side helper
```ts
// apps/customer/lib/notifications/onesignal.ts
const APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID!;
const API_KEY = process.env.ONESIGNAL_REST_API_KEY!;

interface PushArgs {
  playerIds: string[];
  title: { es: string; en: string };
  body: { es: string; en: string };
  url?: string;          // deep link (e.g. /m/sabor-criollo/7/o/<orderId>)
  data?: Record<string, unknown>;
}

export async function sendPush(args: PushArgs) {
  if (!args.playerIds.length) return { skipped: true };

  const res = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${API_KEY}`,
    },
    body: JSON.stringify({
      app_id: APP_ID,
      include_player_ids: args.playerIds,
      headings: { es: args.title.es, en: args.title.en },
      contents: { es: args.body.es, en: args.body.en },
      url: args.url,
      data: args.data,
      // Important: dedup window
      collapse_id: args.data?.orderId
        ? `order-${args.data.orderId}-${args.data.event ?? 'status'}`
        : undefined,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OneSignal push failed: ${res.status} ${err}`);
  }
  return res.json() as Promise<{ id: string; recipients: number }>;
}

interface EmailArgs {
  to: string;            // single email
  subject: { es: string; en: string };
  htmlBody: { es: string; en: string };
  language: 'es' | 'en';
  templateData?: Record<string, string>;
}

export async function sendEmail(args: EmailArgs) {
  const res = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${API_KEY}`,
    },
    body: JSON.stringify({
      app_id: APP_ID,
      email_subject: args.subject[args.language],
      email_body: args.htmlBody[args.language],
      include_email_tokens: [args.to],
      email_from_name: process.env.ONESIGNAL_EMAIL_FROM_NAME,
      email_from_address: process.env.ONESIGNAL_EMAIL_FROM,
    }),
  });
  if (!res.ok) throw new Error(`OneSignal email failed: ${res.status}`);
  return res.json();
}
```

### 3. Client provider
```tsx
// apps/customer/components/OneSignalProvider.tsx
'use client';
import { useEffect } from 'react';
import OneSignal from 'react-onesignal';

export function OneSignalProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    OneSignal.init({
      appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID!,
      // Don't auto-prompt — we'll trigger explicitly with our own UI
      autoResubscribe: true,
      notifyButton: { enable: false },
      allowLocalhostAsSecureOrigin: process.env.NODE_ENV !== 'production',
    });
  }, []);
  return <>{children}</>;
}
```

### 4. Client opt-in component
```tsx
// apps/customer/components/PushOptIn.tsx
'use client';
import OneSignal from 'react-onesignal';
import { useState } from 'react';

export function PushOptIn({ orderId, lang, restaurantName }: { orderId: string; lang: 'es' | 'en'; restaurantName: string }) {
  const [state, setState] = useState<'idle' | 'asking' | 'enabled' | 'denied'>('idle');

  const onAccept = async () => {
    setState('asking');
    try {
      await OneSignal.Slidedown.promptPush();
      const playerId = await OneSignal.User.PushSubscription.id;
      if (!playerId) { setState('denied'); return; }
      await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, orderId, language: lang, channel: 'PUSH' }),
      });
      setState('enabled');
    } catch {
      setState('denied');
    }
  };

  if (state !== 'idle') return null;

  return (
    <div className="rounded-xl bg-bg-2 border border-line p-4 flex items-start gap-3">
      <div className="font-semibold">
        {lang === 'es'
          ? `¿Avisarte cuando ${restaurantName} tenga listo tu pedido?`
          : `Notify you when ${restaurantName} is ready?`}
      </div>
      <div className="flex gap-2 ml-auto">
        <button onClick={() => setState('denied')} className="btn btn-ghost btn-sm">
          {lang === 'es' ? 'No' : 'No'}
        </button>
        <button onClick={onAccept} className="btn btn-primary btn-sm">
          {lang === 'es' ? 'Activar' : 'Enable'}
        </button>
      </div>
    </div>
  );
}
```

Show this banner inside `TrackingScreen` once an order is placed. Don't show on first visit — it kills opt-in rates. Show it after the user has invested in the order.

### 5. Subscription endpoint
```ts
// apps/customer/app/api/notifications/subscribe/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminDb } from '@mesero/db';

const Body = z.object({
  playerId: z.string().min(8),
  orderId: z.string().min(1).optional(),
  userId: z.string().min(1).optional(),
  language: z.enum(['es', 'en']).default('es'),
  channel: z.enum(['PUSH', 'EMAIL']),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 });

  const db = getAdminDb();
  // Resolve tenant from the order or the user (admin lookup; sub records are not tenant-bound for unauth diners)
  const tenantId = parsed.data.orderId
    ? (await db.order.findUnique({ where: { id: parsed.data.orderId }, select: { tenantId: true } }))?.tenantId
    : null;

  await db.notificationSubscription.upsert({
    where: { playerId: parsed.data.playerId },
    create: {
      playerId: parsed.data.playerId,
      tenantId: tenantId ?? null,
      orderId: parsed.data.orderId,
      userId: parsed.data.userId,
      language: parsed.data.language,
      channel: parsed.data.channel,
    },
    update: {
      orderId: parsed.data.orderId,
      userId: parsed.data.userId,
      isActive: true,
    },
  });

  // For diner orders: cache the playerId on the order for fast lookup
  if (parsed.data.orderId && parsed.data.channel === 'PUSH') {
    await db.order.update({
      where: { id: parsed.data.orderId },
      data: { pushPlayerId: parsed.data.playerId },
    });
  }

  return NextResponse.json({ ok: true });
}
```

### 6. Wire status change → push
In `app/api/orders/[id]/status/route.ts` (after the publish call already added in Task 04):

```ts
import { sendPush, sendEmail } from '@/lib/notifications/onesignal';
import { statusPushTemplate, receiptEmailTemplate } from '@/lib/notifications/templates';

// after db.order.update(...) and publishOrderEvent(...)
const order = await getAdminDb().order.findUnique({
  where: { id: params.id },
  select: { pushPlayerId: true, customerLocale: true, customerEmail: true, shortCode: true, tenantId: true },
});

if (order?.pushPlayerId) {
  await sendPush({
    playerIds: [order.pushPlayerId],
    ...statusPushTemplate(parsed.data.status, order.shortCode),
    url: `${process.env.NEXT_PUBLIC_APP_URL}/m/.../o/${params.id}`,
    data: { orderId: params.id, event: 'status', status: parsed.data.status },
  }).catch((err) => console.error('push failed', err));
}

if (parsed.data.status === 'served' && order?.customerEmail) {
  const fullOrder = await getAdminDb().order.findUnique({
    where: { id: params.id },
    include: { items: true, restaurant: true },
  });
  await sendEmail({
    to: order.customerEmail,
    language: order.customerLocale as 'es' | 'en',
    ...receiptEmailTemplate(fullOrder!),
  }).catch((err) => console.error('email failed', err));
}
```

### 7. Templates module
```ts
// apps/customer/lib/notifications/templates.ts
import { formatDOPDecimal } from '@mesero/shared';

export function statusPushTemplate(status: string, shortCode: string) {
  const titles = {
    preparing: { es: '¡Tu pedido está en la cocina!', en: 'Your order is in the kitchen!' },
    ready: { es: 'Tu pedido está listo', en: 'Your order is ready' },
    served: { es: 'Disfruta tu comida', en: 'Enjoy your meal' },
  } as const;
  const bodies = {
    preparing: { es: `Pedido #${shortCode} preparándose`, en: `Order #${shortCode} preparing` },
    ready: { es: `Pedido #${shortCode} saliendo de cocina`, en: `Order #${shortCode} on the way` },
    served: { es: `Pedido #${shortCode}`, en: `Order #${shortCode}` },
  } as const;
  return {
    title: titles[status as keyof typeof titles] ?? titles.ready,
    body: bodies[status as keyof typeof bodies] ?? bodies.ready,
  };
}

export function receiptEmailTemplate(order: {
  shortCode: string;
  ncf: string | null;
  totalCents: number;
  items: Array<{ nameSnapshot: string; qty: number; lineTotalCents: number }>;
  restaurant: { name: string };
}) {
  const itemsHtml = order.items
    .map((i) => `<tr><td>${i.qty}× ${i.nameSnapshot}</td><td style="text-align:right;">${formatDOPDecimal(i.lineTotalCents)}</td></tr>`)
    .join('');
  return {
    subject: {
      es: `Recibo Mesero · ${order.restaurant.name} · #${order.shortCode}`,
      en: `Mesero receipt · ${order.restaurant.name} · #${order.shortCode}`,
    },
    htmlBody: {
      es: `<h1>Gracias por tu pedido en ${order.restaurant.name}</h1>
           <p>Pedido #${order.shortCode}${order.ncf ? ` · NCF ${order.ncf}` : ''}</p>
           <table>${itemsHtml}<tr><td><strong>Total</strong></td><td style="text-align:right;"><strong>${formatDOPDecimal(order.totalCents)}</strong></td></tr></table>
           <p>Servicio por <strong>Mesero</strong></p>`,
      en: `<h1>Thanks for your order at ${order.restaurant.name}</h1>
           <p>Order #${order.shortCode}${order.ncf ? ` · NCF ${order.ncf}` : ''}</p>
           <table>${itemsHtml}<tr><td><strong>Total</strong></td><td style="text-align:right;"><strong>${formatDOPDecimal(order.totalCents)}</strong></td></tr></table>
           <p>Service by <strong>Mesero</strong></p>`,
    },
  };
}
```

### 8. Staff push opt-in (dashboard side)
Right after login on the dashboard layout, prompt for push if not yet enabled. Same `PushOptIn` component but with `userId` instead of `orderId`. Save to the same `NotificationSubscription` table.

When a new order arrives (in the existing realtime publish flow from Task 04), look up active push subscriptions for users in that tenant with KITCHEN/MANAGER/OWNER roles and `pushOptIn: true`, then `sendPush`.

### 9. Privacy + consent
- Add a single line to the diner Privacy Policy: "Si activas notificaciones, OneSignal recibe un identificador anónimo de tu dispositivo. Puedes desactivarlas en cualquier momento."
- The opt-in button itself is the consent (Ley 172-13 — must be explicit and opt-in).
- For staff: their consent is implied by employment terms; document this in the restaurant onboarding agreement.

## Gotchas

- **iOS Safari is restrictive.** Web push only works on iOS 16.4+ AND only when the user has installed the PWA to their home screen. For most Dominican diners on iOS this is a stretch. Don't promise push on iOS unless they install the PWA. Display a small "agrégalo a tu pantalla de inicio" hint on iOS Safari.
- **Service worker scope conflicts.** If you ever add another service worker (offline mode), make sure it doesn't conflict with `OneSignalSDKWorker.js`. OneSignal's worker must remain at `/OneSignalSDKWorker.js`.
- **HTTPS required.** OneSignal won't initialize on plain HTTP except `localhost`. Production must be HTTPS (Vercel handles this).
- **Free tier limits.** 10,000 web subscribers + unlimited push notifications + 10k emails/month. Ample for the pilot. Watch the dashboard once you scale past 5 restaurants.
- **Don't fire-and-forget retries.** A network blip can cause OneSignal to retry. Use `collapse_id` (shown above) so duplicate status pushes for the same order are deduped on OneSignal's end.
- **`include_email_tokens` requires the email to be registered.** OneSignal's email API works best if you create email subscriptions ahead of time. For purely transactional sends, you can use `include_unsubscribed: true` + `email` field per their docs — verify in your OneSignal app type.
- **Player ID changes on new device / browser.** Treat `playerId` as ephemeral per device. The `NotificationSubscription` table is the source of truth, not the cache on `Order.pushPlayerId`.
- **Email deliverability.** Without DKIM/SPF, your emails go to spam. Use a dedicated subdomain (`recibos.mesero.do`) so the main `mesero.do` domain reputation isn't affected if anything goes wrong.
- **Staff push when new order arrives.** Don't loop over every active staff and fire 5 simultaneous pushes for the same order. Send one push per user with `include_player_ids: [...]` (one batch call).
- **Localization mismatch.** Store the diner's `language` on the `NotificationSubscription`, not on the order alone, because they might want push in English even if they ordered in Spanish.

## Manual verification

1. Create a OneSignal account, set up the app, set the env vars.
2. `pnpm db:migrate dev --name notifications` — confirm `NotificationSubscription` table exists.
3. `pnpm dev` and open the customer PWA on a real Android phone (Chrome).
4. Place an order. After landing on tracking, the `PushOptIn` banner appears. Tap "Activar." Browser asks permission. Accept.
5. Lock the phone screen.
6. From a separate browser logged into the dashboard, mark the order Preparando.
7. Within 2 seconds, the phone's lock screen shows "¡Tu pedido está en la cocina!" — tapping it opens the tracking screen.
8. Repeat for Lista, Servida.
9. Add an email at checkout for a new order, complete it through to Servida, check inbox — receipt email arrives, contains NCF and totals.
10. From the tracking screen, disable push. Confirm with one more status update — no push fires.
11. From dashboard, log in as a staff user, accept push opt-in, place a new order from another device, dashboard tab unfocused — push fires on the staff phone within 2 seconds.

If any step fails, check OneSignal's "Delivery" tab in their dashboard — they show send/receipt logs.

## What's next
Task 13 (or whatever the next pending task is). After this, Phase 2 has push + email solved. WhatsApp receipts (Twilio) is still a separate Phase 2 task — OneSignal doesn't replace WhatsApp.

---

## Completion notes
*(fill in when status: done)*
