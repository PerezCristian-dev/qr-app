# Pricing strategy

How Mesero makes money, and why.

---

## TL;DR

**Free for restaurants. We make money only when the restaurant makes money — and only on digital payments.**

- US$0/month subscription
- 1.5–2% transaction fee on card and bank transfer payments
- US$0 on cash orders (we still track them — we just don't charge for them)
- Optional paid add-ons (e-CF integration, marketing tools, custom branding)

This is the Square / Toast / Mercado Pago model adapted to the Dominican market. We chose it after considering and rejecting:

| Model | Why we rejected it |
|---|---|
| Pure SaaS (US$30–100/mo per location) | Dominican restaurant owners are extremely resistant to monthly recurring charges they can't see immediate ROI on. Limits us to maybe 800 restaurants nationally. |
| High % marketplace (15–30% per order, like UberEats) | Hated by restaurant owners. Destroys their margins. Brutal competition with PedidosYa. We'd lose. |
| Per-order fee on all orders (cash + card) | Restaurants would just stop entering cash orders. Breaks our data and our value prop. |

The hybrid free+% model wins because:
1. **No risk to the restaurant.** Sales conversation becomes "do you want a free tool that helps you sell more?" instead of "will you pay me US$50/month?" The "no" answer is hard to justify.
2. **Aligned incentives.** They grow → we grow.
3. **Cash orders are still tracked.** Restaurants don't bypass the system to avoid fees, so we still get the operational data.
4. **Fits Dominican price sensitivity.** Adoption explodes because the friction is near zero.

---

## The math

Average Dominican casual restaurant transaction: ~RD$1,000 (US$18) per order.

Assume a typical mid-size restaurant:
- 1,500 orders/month
- 40% paid digitally through Mesero (rest is still cash)
- Average ticket US$18

Mesero revenue per restaurant per month:
```
600 digital orders × US$18 × 2.0% = US$216/month
```

If we negotiate Azul down to ~2.5% processing (volume discount at 200+ restaurants), our net margin on each transaction is around 1.5%. That's our actual revenue.

| Active restaurants | Monthly platform revenue | Annualized |
|---|---|---|
| 100 | ~US$22,000 | ~US$260,000 |
| 300 | ~US$65,000 | ~US$780,000 |
| 500 | ~US$108,000 | ~US$1.3M |

At 500 restaurants, the math is comparable to a pure-SaaS business charging US$200/month/restaurant — but we'd never get to 500 charging US$200/month in the DR.

---

## Add-on revenue (Phase 4+)

Once restaurants trust Mesero, they'll pay for things that solve real pain:

| Add-on | Pricing | Target adoption |
|---|---|---|
| e-CF / NCF electronic invoicing | US$10–20/month | 30% (DGII compliance is a real headache) |
| Custom-branded QR table tents (printed + shipped) | US$30 one-time | 60% on signup |
| WhatsApp marketing blast | US$0.02 per message | 20% (active users) |
| Loyalty program activation | US$10/month | 40% |
| Advanced analytics + inventory forecasting | US$15/month | 15% (Pro tier) |

If 30% of 500 restaurants buy at least one US$10/month add-on: another ~US$1,500/month → US$18k/year on top of transaction revenue.

---

## What we charge restaurants vs. what they pay total

```
RD$1,000 order
  card processed by Azul:           ~RD$30 (3% — Azul keeps this)
  Mesero platform fee:              ~RD$15 (1.5% — we keep this after Azul)
  ────────────────────────────────────────
  Total restaurant pays:            RD$45 (4.5% effective)

Same RD$1,000 order on UberEats:
  Marketplace commission:           ~RD$300 (30%)
  ────────────────────────────────────────
  Difference:                       RD$255 stays with the restaurant
```

That's the pitch. Show this math to a restaurant owner and they'll listen.

---

## When (if ever) to add a SaaS tier

Once Mesero has 500+ restaurants and the brand is trusted:

- **"Pro" tier — US$25/month** that bundles all add-ons (e-CF, marketing, advanced analytics, custom branding) plus reduced platform fee (1.0% instead of 1.5%).

This becomes the upgrade path. Free tier funnels into Pro tier as restaurants mature. We'd expect 20–30% of the base on Pro within 12 months of launching it.

---

## What we do NOT charge for

- Initial setup
- QR code generation
- Hardware (we don't sell tablets — we let restaurants use what they have)
- Customer support (chat support is free; phone support might be a Pro feature later)
- Onboarding training

These costs are absorbed because they're upfront one-time costs and the lifetime value of a restaurant is huge.

---

## Pricing transparency

Every restaurant's monthly statement will show, line by line:

```
April 2026 statement — Sabor Criollo

Total orders processed:                    1,847
  via Mesero (paid digitally):              738    RD$ 1,283,400
  cash (tracked but not charged):         1,109    RD$ 1,873,200

Mesero platform fee:                              RD$    19,251  (1.5% of digital)
e-CF add-on (Apr):                                RD$       400
WhatsApp marketing (28 messages × RD$1.00):       RD$        28
─────────────────────────────────────────────────────────────────
Total Mesero invoice:                             RD$    19,679
```

No hidden fees. No surprise charges. This is how we earn trust in a market that's been burned by tech vendors.

---

## Currency note

Internally we track everything in DOP (Dominican pesos) at the smallest unit (centavos × 100 → store as integer). We display in DOP to restaurants and diners. We report internal financial metrics in USD using monthly average exchange rates pulled from the Banco Central de la República Dominicana.
