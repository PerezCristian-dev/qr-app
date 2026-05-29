/**
 * Client-side state for the customer PWA.
 *
 * Zustand keeps the store small and simple. All "what screen am I on,"
 * "what's in my cart," "what filters are active" state lives here.
 *
 * Persisted (localStorage) state:
 *   - cart, customer info, language, loyalty info
 * Volatile state (in-memory only):
 *   - current screen, search query, filters, current item being viewed
 */

'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartLine, OrderItemModifier, CustomerInfo, Locale, OrderStatus, PaymentMethod, SplitMode } from '@mesero/shared';

export type Screen =
  | 'welcome'
  | 'menu'
  | 'item'
  | 'cart'
  | 'checkout'
  | 'tracking'
  | 'review'
  | 'loyalty'
  | 'thanks';

export interface FilterState {
  vegetarian: boolean;
  glutenFree: boolean;
  lactoseFree: boolean;
  mild: boolean;
}

export interface OrderResponse {
  id: string;
  shortCode: string;
  status: OrderStatus;
  totalCents: number;
  // ... will expand in Phase 1
}

interface MeseroStore {
  // Volatile UI state
  screen: Screen;
  selectedItemId: string | null;
  itemQty: number;
  itemMods: string[]; // modifier keys
  itemNotes: string;
  query: string;
  category: string;
  filters: FilterState;
  reviewRating: number;
  reviewComment: string;

  // Persisted state
  lang: Locale;
  cart: CartLine[];
  customer: CustomerInfo;
  tipPct: number;
  tipCustom: number | null;
  payment: PaymentMethod;
  splitMode: SplitMode;
  splitPeople: number;
  loyaltyPhone: string | null;
  loyaltyName: string | null;
  loyaltyStamps: number;
  currentOrder: OrderResponse | null;

  // Actions
  goTo: (screen: Screen) => void;
  setLang: (lang: Locale) => void;
  setQuery: (q: string) => void;
  setCategory: (c: string) => void;
  toggleFilter: (k: keyof FilterState) => void;
  resetFilters: () => void;

  openItem: (id: string) => void;
  toggleMod: (key: string) => void;
  setItemQty: (q: number) => void;
  setItemNotes: (n: string) => void;
  addCurrentToCart: (line: CartLine) => void;

  changeCartQty: (uid: string, delta: number) => void;
  removeCartLine: (uid: string) => void;
  clearCart: () => void;

  setCustomer: (c: Partial<CustomerInfo>) => void;
  setTip: (pct: number, custom: number | null) => void;
  setPayment: (m: PaymentMethod) => void;
  setSplitMode: (m: SplitMode) => void;
  setSplitPeople: (n: number) => void;

  setOrder: (o: OrderResponse | null) => void;
  setOrderStatus: (s: OrderStatus) => void;

  awardStamp: (phone: string, name: string, target: number) => void;

  setRating: (r: number) => void;
  setComment: (c: string) => void;

  resetSession: () => void;
}

const INITIAL_FILTERS: FilterState = {
  vegetarian: false,
  glutenFree: false,
  lactoseFree: false,
  mild: false,
};

export const useMeseroStore = create<MeseroStore>()(
  persist(
    (set, get) => ({
      screen: 'welcome',
      selectedItemId: null,
      itemQty: 1,
      itemMods: [],
      itemNotes: '',
      query: '',
      category: 'all',
      filters: INITIAL_FILTERS,
      reviewRating: 0,
      reviewComment: '',

      lang: 'es',
      cart: [],
      customer: { name: '', phone: '', email: '', sendReceiptWhatsapp: true },
      tipPct: 10,
      tipCustom: null,
      payment: 'cash',
      splitMode: 'none',
      splitPeople: 2,
      loyaltyPhone: null,
      loyaltyName: null,
      loyaltyStamps: 0,
      currentOrder: null,

      goTo: (screen) => set({ screen }),
      setLang: (lang) => set({ lang }),
      setQuery: (query) => set({ query }),
      setCategory: (category) => set({ category }),
      toggleFilter: (k) =>
        set((s) => ({ filters: { ...s.filters, [k]: !s.filters[k] } })),
      resetFilters: () => set({ filters: INITIAL_FILTERS, category: 'all' }),

      openItem: (id) => set({ selectedItemId: id, itemQty: 1, itemMods: [], itemNotes: '', screen: 'item' }),
      toggleMod: (key) =>
        set((s) => ({
          itemMods: s.itemMods.includes(key) ? s.itemMods.filter((k) => k !== key) : [...s.itemMods, key],
        })),
      setItemQty: (q) => set({ itemQty: Math.max(1, q) }),
      setItemNotes: (n) => set({ itemNotes: n }),
      addCurrentToCart: (line) => set((s) => ({ cart: [...s.cart, line] })),

      changeCartQty: (uid, delta) =>
        set((s) => {
          const next = s.cart
            .map((l) => (l.uid === uid ? { ...l, qty: l.qty + delta, lineTotalCents: ((l.unitPriceCents) * (l.qty + delta)) + l.modifiers.reduce((a, m) => a + m.priceCents * (l.qty + delta), 0) } : l))
            .filter((l) => l.qty > 0)
            // recompute lineTotal more cleanly
            .map((l) => ({
              ...l,
              lineTotalCents: (l.unitPriceCents + l.modifiers.reduce((a, m) => a + m.priceCents, 0)) * l.qty,
            }));
          return { cart: next };
        }),
      removeCartLine: (uid) => set((s) => ({ cart: s.cart.filter((l) => l.uid !== uid) })),
      clearCart: () => set({ cart: [] }),

      setCustomer: (c) => set((s) => ({ customer: { ...s.customer, ...c } })),
      setTip: (pct, custom) => set({ tipPct: pct, tipCustom: custom }),
      setPayment: (payment) => set({ payment }),
      setSplitMode: (splitMode) => set({ splitMode }),
      setSplitPeople: (n) => set({ splitPeople: Math.max(2, Math.min(20, n)) }),

      setOrder: (currentOrder) => set({ currentOrder }),
      setOrderStatus: (s) =>
        set((state) => ({
          currentOrder: state.currentOrder ? { ...state.currentOrder, status: s } : null,
        })),

      awardStamp: (phone, name, target) =>
        set((s) => {
          const isNewCustomer = s.loyaltyPhone !== phone;
          return {
            loyaltyPhone: phone,
            loyaltyName: name || s.loyaltyName,
            loyaltyStamps: Math.min(target, isNewCustomer ? 1 : s.loyaltyStamps + 1),
          };
        }),

      setRating: (r) => set({ reviewRating: r }),
      setComment: (c) => set({ reviewComment: c }),

      resetSession: () =>
        set({
          screen: 'welcome',
          selectedItemId: null,
          itemQty: 1,
          itemMods: [],
          itemNotes: '',
          query: '',
          category: 'all',
          filters: INITIAL_FILTERS,
          cart: [],
          tipPct: 10,
          tipCustom: null,
          payment: 'cash',
          splitMode: 'none',
          splitPeople: 2,
          customer: { name: '', phone: '', email: '', sendReceiptWhatsapp: true },
          currentOrder: null,
          reviewRating: 0,
          reviewComment: '',
        }),
    }),
    {
      name: 'mesero-customer-v1',
      storage: createJSONStorage(() => localStorage),
      // Only persist certain keys; volatile UI state stays in memory
      partialize: (s) => ({
        lang: s.lang,
        cart: s.cart,
        customer: s.customer,
        loyaltyPhone: s.loyaltyPhone,
        loyaltyName: s.loyaltyName,
        loyaltyStamps: s.loyaltyStamps,
      }),
    },
  ),
);
