# Compliance — Dominican Republic

What Mesero and its restaurant tenants need to comply with by law. None of this is legal advice; consult a Dominican lawyer before going live with real money.

---

## Tax — DGII (Dirección General de Impuestos Internos)

### ITBIS (Impuesto sobre Transferencias de Bienes Industrializados y Servicios)

The Dominican VAT. Currently **18%**. Restaurants must charge it on the subtotal and remit it to DGII monthly.

In Mesero:
- Every menu item price is **net** (excludes ITBIS) by default
- The checkout screen always shows ITBIS as a separate line
- The order record stores `subtotal`, `itbisAmount`, `serviceCharge`, `tipAmount`, `grandTotal` separately so reporting is unambiguous
- Some restaurants prefer to display **gross** prices (ITBIS included). This is a per-tenant setting, but the database still stores the breakdown.

### Service charge — "Ley 16-92"

By Dominican law, restaurants automatically add a **10% legal service charge** ("propina legal" or "servicio por ley") to the bill. This is not a tip — it's mandatory and is distributed to staff.

In Mesero:
- Service charge is automatically added to every order
- Displayed separately from voluntary tip
- Per-tenant configurable (some smaller establishments don't apply it)
- Settings: `applyServiceCharge: boolean`, `serviceChargePct: number`

### Voluntary tip ("propina")

On top of the service charge, diners may leave additional tip. In Mesero:
- Default tip percentages: 0%, 5%, 10%, 15%, custom
- Tip is voluntary and can always be set to 0%
- Tip goes to staff, not to the restaurant or Mesero

### NCF (Número de Comprobante Fiscal)

Every business invoice in DR needs an **NCF**. Restaurants pre-purchase ranges of NCFs from DGII and assign them sequentially to invoices.

NCF format: `B0200000001` (11 chars: 1 letter + 2-digit type + 8-digit sequence)

Common NCF types:
- `B01` — Crédito fiscal (tax-deductible invoice for businesses)
- `B02` — Consumidor final (consumer receipts — what most diners get)
- `B14` — Régimen especial
- `B15` — Gubernamental

In Mesero:
- Each restaurant tenant has a configured NCF range per type
- Orders consume the next sequential NCF on confirmation
- NCFs are printed/sent on every receipt
- NCFs are reported to DGII via Format 606/607 monthly reports

### e-CF (Comprobante Fiscal Electrónico)

DGII is rolling out **electronic fiscal receipts** mandatorily, with deadlines staggered by business size:

| Group | Deadline | Status |
|---|---|---|
| Large taxpayers | May 2024 | Mandatory |
| Medium taxpayers | May 2025 | Mandatory |
| Small taxpayers | May 2026 | Approaching |
| Micro businesses | TBD | Voluntary for now |

e-CF requires:
- A digital certificate from DGII
- XML invoice generation following the published schema
- Real-time submission to DGII
- Receiving an authorization code before issuing the receipt

In Mesero:
- e-CF is a per-tenant feature flag, off by default
- When enabled: every order generates an XML invoice, submits to DGII, and the authorization code is included on the receipt
- We use the testecf environment for development
- See `apps/customer/lib/dgii/` (Phase 2)

---

## Data protection — Ley 172-13

The Dominican Republic's **personal data protection law**. Conceptually similar to GDPR but less strict. Key requirements:

### Lawful basis for processing
We have two lawful bases:
1. **Contract performance** — to deliver the food the diner ordered
2. **Consent** — for marketing communications (must be explicit, opt-in)

### What we collect
- **Diner**: name (optional), phone (optional, for receipts and loyalty), order history at the restaurant they're visiting
- **Restaurant staff**: email, name, role, work history at the restaurant
- **Restaurant owner**: company info, RNC (tax ID), bank account for payouts

### What we do NOT collect from diners
- Email (unless they explicitly enter it)
- Address
- Date of birth
- Government ID
- Card data (handled entirely by Azul; we never see it)

### Data subject rights
- **Right to access** — diner can request their data
- **Right to deletion** — diner can request erasure (we anonymize the order history; the order itself stays for the restaurant's books)
- **Right to portability** — JSON export available

### Implementation
- Privacy policy in Spanish, displayed at first interaction with the diner
- Cookie banner if we add analytics later (none in MVP)
- DPO contact info on the website
- Data retention: anonymize diner PII after 24 months of inactivity

### Cross-tenant isolation
Critical: the data of one restaurant's diners is **never** visible to another restaurant. This is enforced at the database layer (see ARCHITECTURE.md). Privacy policy explicitly states this.

---

## Payments

### PCI DSS

We **avoid being in PCI scope** by using Azul's hosted payment page. The diner is redirected to Azul's domain to enter card details; we never see card data. This dramatically reduces our compliance burden.

If we ever decide to accept cards directly (typing into our form), we'd need full PCI DSS Level 1 certification. We're not planning to.

### Anti-money laundering (Ley 155-17)

If we ever process more than US$10,000 from a single source in a single transaction, we must report it. Restaurants don't typically hit this threshold per order, but Mesero as the payment facilitator could aggregate volumes that trigger reporting requirements.

Plan: by Phase 4, work with a compliance consultant on KYC/AML procedures for the restaurant onboarding flow.

---

## Restaurant licensing

Each restaurant tenant is responsible for their own:
- Sanitary permit (Ministerio de Salud)
- Operating license (municipality)
- Alcohol license (if applicable)
- Fire/safety inspection
- Worker registration with TSS (Tesorería de la Seguridad Social)

Mesero doesn't help with these — but our restaurant signup flow asks for the RNC (tax ID) which implicitly confirms they're a registered business.

---

## Consumer protection — Pro Consumidor

Diners have the right to:
- A clear, itemized receipt before paying (we provide one in real-time on the checkout screen)
- A refund if the food is not delivered or is not as described (we facilitate this via the dashboard's "cancel/refund" flow)
- Complain to **Pro Consumidor** — we cooperate with any inquiries

Mesero's role is the technology platform, not the food vendor. The restaurant is the seller of record. This is reflected in our terms of service.

---

## Accessibility (WCAG)

Not legally required in DR yet, but we're building to **WCAG 2.1 AA** because:
- Tourists from the US/EU expect it
- It's the right thing to do
- It's much cheaper to build in from the start than retrofit later

In Mesero:
- Color contrast ratios verified
- All interactive elements keyboard-navigable
- Screen reader labels (`aria-label`) on icon-only buttons
- Form fields with proper labels and error messages
- Text resizing works without breaking layout

---

## Terms of service & privacy policy

Required documents (must exist before launch):
- [ ] Terms of Service (Spanish, primary)
- [ ] Privacy Policy (Spanish, primary, also English translation)
- [ ] Cookie Policy (when we add analytics)
- [ ] Restaurant onboarding agreement (clearly states data isolation, payment terms, fee structure)
- [ ] Acceptable Use Policy

These need to be drafted with a Dominican lawyer who understands both Ley 172-13 and Pro Consumidor regulations. Budget: ~US$1,500–3,000 for proper drafting.

---

## Audit trail requirements

For DGII audits and disputes, we keep:
- Every order, immutable, for 7 years (DGII tax record-keeping requirement)
- Every payment transaction with full timestamps and gateway responses
- Every NCF assignment with timestamp and order link
- Every refund/cancellation with reason and approving staff member
- Login records for restaurant staff (90 days)

These are stored in append-only audit log tables; even tenant admins cannot delete them.

---

## What this means for the build

The compliance work is real but not insurmountable. Most of it is **per-tenant configuration** rather than platform-level engineering:

| Area | Platform work | Per-tenant work |
|---|---|---|
| ITBIS | Display correctly, store separately | Set the rate (almost always 18%) |
| Service charge | Display correctly, configurable on/off | Toggle the setting |
| NCF | Generate sequentially, print on receipt | Pre-load NCF ranges purchased from DGII |
| e-CF | Build the integration (Phase 2) | Provide DGII certificate (per restaurant) |
| Ley 172-13 | Data isolation, deletion flows | None |
| PCI | Use Azul hosted page | None |
| Audit logs | Build the tables and access patterns | None |

Phase 1 covers ITBIS, service charge, and basic NCF. Phase 2 adds e-CF. Ley 172-13 compliance is built in from day one.
