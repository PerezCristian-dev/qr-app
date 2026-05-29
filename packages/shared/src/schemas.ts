/**
 * Zod schemas — runtime validation for API requests.
 * Use these on every API route. Type inference (z.infer<>) gives the TS types.
 */

import { z } from 'zod';

export const LocaleSchema = z.enum(['es', 'en']);

export const PaymentMethodSchema = z.enum(['cash', 'card', 'transfer', 'house']);

export const SplitModeSchema = z.enum(['none', 'even', 'by_item']);

export const ModifierSnapshotSchema = z.object({
  slug: z.string().min(1).max(64),
  nameEs: z.string().min(1).max(120),
  nameEn: z.string().max(120).optional(),
  priceCents: z.number().int(),
});

export const CartLineSchema = z.object({
  uid: z.string().min(1).max(40),
  menuItemId: z.string().min(1).max(40),
  qty: z.number().int().min(1).max(50),
  modifiers: z.array(ModifierSnapshotSchema).max(20),
  notes: z.string().max(500),
  unitPriceCents: z.number().int().min(0),
  lineTotalCents: z.number().int().min(0),
});

export const CustomerInfoSchema = z.object({
  name: z.string().max(120).default(''),
  phone: z.string().max(40).default(''),
  email: z.string().email().max(254).optional().or(z.literal('')),
  sendReceiptWhatsapp: z.boolean().default(true),
});

export const CreateOrderRequestSchema = z.object({
  restaurantSlug: z.string().min(1).max(80),
  tableNumber: z.string().min(1).max(40),
  qrToken: z.string().min(8).max(64).optional(),
  cart: z.array(CartLineSchema).min(1, 'Cart cannot be empty').max(50),
  customer: CustomerInfoSchema,
  tipPct: z.number().min(0).max(100),
  paymentMethod: PaymentMethodSchema,
  splitMode: SplitModeSchema.default('none'),
  splitPeople: z.number().int().min(2).max(20).optional(),
  locale: LocaleSchema.default('es'),
});
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;

export const UpdateOrderStatusSchema = z.object({
  status: z.enum(['received', 'preparing', 'ready', 'served', 'cancelled']),
});

export const ReviewSubmitSchema = z.object({
  orderId: z.string().min(1).max(40),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

export const MenuItemCreateSchema = z.object({
  restaurantId: z.string().min(1),
  categoryId: z.string().min(1),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
  nameEs: z.string().min(1).max(120),
  nameEn: z.string().max(120).optional(),
  descriptionEs: z.string().max(500).optional(),
  descriptionEn: z.string().max(500).optional(),
  priceCents: z.number().int().min(0),
  emoji: z.string().max(8).optional(),
  isVegetarian: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  isLactoseFree: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  position: z.number().int().default(0),
});
export type MenuItemCreate = z.infer<typeof MenuItemCreateSchema>;

export const MenuItemUpdateSchema = MenuItemCreateSchema.partial().omit({ restaurantId: true, slug: true });
export type MenuItemUpdate = z.infer<typeof MenuItemUpdateSchema>;

export const MenuCategoryCreateSchema = z.object({
  restaurantId: z.string().min(1),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
  nameEs: z.string().min(1).max(80),
  nameEn: z.string().max(80).optional(),
  position: z.number().int().default(0),
});
export type MenuCategoryCreate = z.infer<typeof MenuCategoryCreateSchema>;
