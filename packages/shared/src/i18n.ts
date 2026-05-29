/**
 * i18n strings used by the customer PWA and dashboard.
 *
 * Keep keys flat and predictable. For new strings: add to BOTH `es` and `en`
 * in one PR. The `t()` helper falls back to the key if a translation is missing.
 */

import type { Locale } from './types';

export const STRINGS = {
  // ---- Welcome ----
  welcome_title: { es: 'Pide directo desde tu mesa', en: 'Order direct from your table' },
  welcome_sub: {
    es: 'Sin descargar nada. Sin esperar al mesero. Tu pedido va directo a la cocina.',
    en: "No app to download. No waiting. Your order goes straight to the kitchen.",
  },
  table: { es: 'Mesa', en: 'Table' },
  see_menu: { es: 'Ver el menú', en: 'See the menu' },

  // ---- Menu ----
  search_placeholder: { es: 'Buscar plato, bebida...', en: 'Search dish, drink...' },
  filter_all: { es: 'Todo', en: 'All' },
  filter_veg: { es: 'Vegetariano', en: 'Vegetarian' },
  filter_gf: { es: 'Sin gluten', en: 'Gluten free' },
  filter_lf: { es: 'Sin lácteos', en: 'Dairy free' },
  filter_mild: { es: 'No picante', en: 'Not spicy' },
  popular: { es: 'Popular', en: 'Popular' },
  spicy: { es: 'Picante', en: 'Spicy' },
  out_of_stock: { es: 'No hay', en: 'Sold out' },
  most_ordered: { es: 'Lo más pedido', en: 'Most ordered' },

  // ---- Item detail ----
  add_to_cart: { es: 'Agregar al carrito', en: 'Add to cart' },
  customizations: { es: 'Personalización', en: 'Customization' },
  notes: { es: 'Notas', en: 'Notes' },
  notes_placeholder: { es: 'Notas para la cocina (sin sal, etc.)', en: 'Notes for the kitchen (no salt, etc.)' },

  // ---- Cart ----
  cart: { es: 'Carrito', en: 'Cart' },
  your_order: { es: 'Tu pedido', en: 'Your order' },
  add_more: { es: 'Agregar más', en: 'Add more' },
  view_cart: { es: 'Ver carrito', en: 'View cart' },
  empty_cart: { es: 'Tu carrito está vacío', en: 'Your cart is empty' },
  empty_cart_sub: { es: 'Agrega tu primer plato para empezar', en: 'Add your first dish to begin' },
  back_to_menu: { es: 'Volver al menú', en: 'Back to menu' },

  // ---- Totals ----
  subtotal: { es: 'Subtotal', en: 'Subtotal' },
  itbis: { es: 'ITBIS (18%)', en: 'Tax (18%)' },
  service: { es: 'Servicio (10%)', en: 'Service (10%)' },
  tip: { es: 'Propina', en: 'Tip' },
  total: { es: 'Total', en: 'Total' },

  // ---- Checkout ----
  checkout: { es: 'Ir a pagar', en: 'Checkout' },
  your_info: { es: 'Tu información', en: 'Your info' },
  name: { es: 'Nombre', en: 'Name' },
  name_placeholder: { es: 'Tu nombre', en: 'Your name' },
  phone: { es: 'Teléfono / WhatsApp', en: 'Phone / WhatsApp' },
  phone_placeholder: { es: '809-555-1234', en: '809-555-1234' },
  send_receipt_wa: { es: 'Enviar recibo por WhatsApp', en: 'Send receipt via WhatsApp' },
  select_tip: { es: 'Propina (opcional)', en: 'Tip (optional)' },
  custom: { es: 'Otro', en: 'Other' },
  payment_method: { es: 'Método de pago', en: 'Payment method' },
  pay_cash: { es: 'Efectivo', en: 'Cash' },
  pay_cash_sub: { es: 'Pagas en la mesa cuando termines', en: 'Pay at the table when you finish' },
  pay_card: { es: 'Tarjeta', en: 'Card' },
  pay_card_sub: { es: 'Pago seguro con Azul · Visa, Mastercard, AmEx', en: 'Secure payment via Azul · Visa, Mastercard, AmEx' },
  pay_transfer: { es: 'Transferencia bancaria', en: 'Bank transfer' },
  pay_transfer_sub: { es: 'BHD, Popular, Banreservas, Scotia', en: 'BHD, Popular, Banreservas, Scotia' },

  // ---- Split bill ----
  split_bill: { es: 'Dividir la cuenta', en: 'Split the bill' },
  split_no: { es: 'Pago todo yo', en: "I'll pay it all" },
  split_no_sub: { es: 'Una persona paga la cuenta completa', en: 'One person pays the full bill' },
  split_even: { es: 'Dividir en partes iguales', en: 'Split evenly' },
  split_even_sub: { es: 'Mismo monto para todos', en: 'Same amount for everyone' },
  split_item: { es: 'Por item', en: 'By item' },
  split_item_sub: { es: 'Cada uno paga lo que pidió', en: 'Each pays what they ordered' },
  people: { es: 'Personas', en: 'People' },
  per_person: { es: 'Por persona', en: 'Per person' },

  place_order: { es: 'Confirmar pedido', en: 'Place order' },
  sending: { es: 'Enviando...', en: 'Sending...' },
  secure: { es: 'Pago seguro', en: 'Secure payment' },
  azul_powered: { es: 'Procesado por Azul · Tus datos están protegidos', en: 'Processed by Azul · Your data is protected' },

  // ---- Order tracking ----
  order_received: { es: 'Recibida', en: 'Received' },
  order_received_sub: { es: 'Tu pedido está en la cocina', en: 'Your order is at the kitchen' },
  order_preparing: { es: 'Preparando', en: 'Preparing' },
  order_preparing_sub: { es: 'Estamos cocinando tu pedido', en: "We're cooking your order" },
  order_ready: { es: 'Lista', en: 'Ready' },
  order_ready_sub: { es: 'Tu pedido está saliendo', en: 'Your order is on the way' },
  order_served: { es: 'Servida', en: 'Served' },
  order_served_sub: { es: 'Disfruta tu comida', en: 'Enjoy your meal' },
  order_num: { es: 'Pedido #', en: 'Order #' },

  call_waiter: { es: 'Llamar al mesero', en: 'Call waiter' },
  request_bill: { es: 'Pedir la cuenta', en: 'Request bill' },
  waiter_called: { es: 'Avisamos al mesero, ya viene', en: 'Waiter notified, on the way' },
  bill_requested: { es: 'Listo, te traerán la cuenta', en: 'Bill is on its way' },

  // ---- Review ----
  leave_review: { es: 'Califica tu experiencia', en: 'Rate your experience' },
  review_sub: { es: '¿Qué tal tu visita?', en: 'How was your visit?' },
  review_placeholder: { es: '¿Algún comentario? (opcional)', en: 'Any comments? (optional)' },
  send_review: { es: 'Enviar calificación', en: 'Send rating' },
  thanks: { es: '¡Gracias por tu visita!', en: 'Thanks for your visit!' },
  thanks_sub: { es: 'Tu opinión ayuda a mejorar el servicio', en: 'Your feedback helps improve service' },

  // ---- Loyalty ----
  your_stamps: { es: 'Tus sellos', en: 'Your stamps' },
  stamps_sub: { es: 'sellos para postre gratis', en: 'stamps for free dessert' },
  stamp_singular: { es: 'sello', en: 'stamp' },
  stamps_plural: { es: 'sellos', en: 'stamps' },
  earn_stamp: { es: '¡Ganarás 1 sello con este pedido!', en: "You'll earn 1 stamp with this order!" },
  reward_earned: { es: '¡Has ganado un postre gratis!', en: "You've earned a free dessert!" },
  welcome_back: { es: 'Bienvenido de nuevo', en: 'Welcome back' },

  // ---- Generic ----
  added_to_cart: { es: 'Agregado al carrito', en: 'Added to cart' },
  nothing_found: { es: 'No encontramos nada', en: 'Nothing found' },
  nothing_found_sub: { es: 'Intenta con otra búsqueda o filtro', en: 'Try a different search or filter' },
  language: { es: 'Idioma', en: 'Language' },
} as const;

export type StringKey = keyof typeof STRINGS;

export function t(key: StringKey, locale: Locale): string {
  const entry = STRINGS[key];
  if (!entry) return key;
  return entry[locale] ?? entry.es ?? key;
}

export function makeT(locale: Locale) {
  return (key: StringKey) => t(key, locale);
}
