/**
 * Pure business types shared between customer app, dashboard, and API.
 * No Prisma imports here — keep this lib usable in client bundles.
 */

export type Locale = 'es' | 'en';

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'house';

export type SplitMode = 'none' | 'even' | 'by_item';

export type OrderStatus = 'received' | 'preparing' | 'ready' | 'served' | 'cancelled';

export interface OrderTotals {
  subtotalCents: number;
  itbisCents: number;
  serviceCents: number;
  tipCents: number;
  discountCents: number;
  totalCents: number;
}

export interface OrderItemModifier {
  slug: string;
  nameEs: string;
  nameEn?: string;
  priceCents: number;
}

export interface CartLine {
  uid: string; // client-generated unique ID for the cart row
  menuItemId: string;
  qty: number;
  modifiers: OrderItemModifier[];
  notes: string;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  sendReceiptWhatsapp: boolean;
}

export interface OrderDraft {
  cart: CartLine[];
  customer: CustomerInfo;
  tipPct: number;
  paymentMethod: PaymentMethod;
  splitMode: SplitMode;
  splitPeople?: number;
}
