/**
 * Auxiliary TypeScript types layered on top of Prisma's generated types.
 * Keep DB-shape types here; pure-business types in @mesero/shared.
 */

// JSON shape stored in Tenant.settings
export interface TenantSettings {
  defaultLocale?: 'es' | 'en';
  features?: {
    ecf?: boolean;
    loyalty?: boolean;
    splitBill?: boolean;
    whatsappReceipts?: boolean;
    callWaiter?: boolean;
  };
  branding?: {
    primaryColor?: string;
    accentColor?: string;
    logoUrl?: string;
  };
  notifications?: {
    newOrderSound?: boolean;
    kitchenAlertChannel?: 'browser' | 'whatsapp' | 'email';
  };
  payouts?: {
    bankName?: string;
    accountNumber?: string;
    accountType?: 'savings' | 'checking';
    rnc?: string;
  };
}

// JSON shape stored in OrderItem.modifiers
export interface OrderItemModifierSnapshot {
  slug: string;
  nameEs: string;
  nameEn?: string;
  priceCents: number;
}

// JSON shape stored in Order.statusHistory
export interface OrderStatusEvent {
  from: string;
  to: string;
  at: string; // ISO date
  byUserId?: string;
}

// Multilingual label
export interface I18nLabel {
  es: string;
  en?: string;
}
