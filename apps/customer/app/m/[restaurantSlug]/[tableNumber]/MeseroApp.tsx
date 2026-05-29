'use client';

/**
 * Main client component for the customer PWA.
 *
 * Renders one of nine screens based on `screen` in the Zustand store:
 *   welcome → menu → item → cart → checkout → tracking → review → thanks
 *                                              ↘ loyalty
 *
 * This file is intentionally one component. As features grow, split each
 * screen into its own file under components/screens/.
 */

import { useEffect, useState, type ReactNode } from 'react';
import {
  formatDOP,
  formatDOPDecimal,
  calcOrderTotals,
  lineItemTotalCents,
  t as tStr,
  type Locale,
  type CartLine,
  type OrderTotals,
  type CreateOrderRequest,
} from '@mesero/shared';
import { useMeseroStore } from '@/lib/store';
import { MeseroLogo } from '@/components/MeseroLogo';
import {
  type MenuItem,
  type ModifierDef,
  type CategoryDef,
  localizedName,
  localizedDesc,
  localizedModifier,
} from '@/lib/data/menu';
import {
  IconBack,
  IconClose,
  IconSearch,
  IconCheck,
  IconBell,
  IconReceipt,
  IconCard,
  IconCash,
  IconBank,
  IconPlus,
  IconMinus,
  IconQR,
  IconShield,
  IconSparkle,
  IconStar,
  IconCart,
} from '@/components/icons';
import clsx from 'clsx';

interface MeseroAppProps {
  restaurant: {
    slug: string;
    name: string;
    taglineEs: string;
    taglineEn: string;
    tableNumber: string;
    logoUrl: string | null;
    loyaltyTarget: number;
    loyaltyRewardEs: string;
    loyaltyRewardEn: string;
    itbisPct: number;
    servicePct: number;
    applyServiceCharge: boolean;
  };
  categories: CategoryDef[];
  menu: MenuItem[];
  modifiers: Record<string, ModifierDef>;
}

// ──────────────────────────────────────────────────────────────────────────
// Top-level switch
// ──────────────────────────────────────────────────────────────────────────
export function MeseroApp(props: MeseroAppProps) {
  const screen = useMeseroStore((s) => s.screen);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Toast helper accessible to children
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 1800);
  };

  return (
    <>
      {screen === 'welcome' && <WelcomeScreen {...props} />}
      {screen === 'menu' && <MenuScreen {...props} />}
      {screen === 'item' && <ItemScreen {...props} />}
      {screen === 'cart' && <CartScreen {...props} />}
      {screen === 'checkout' && <CheckoutScreen {...props} onToast={showToast} />}
      {screen === 'tracking' && <TrackingScreen {...props} onToast={showToast} />}
      {screen === 'review' && <ReviewScreen {...props} onToast={showToast} />}
      {screen === 'loyalty' && <LoyaltyScreen {...props} />}
      {screen === 'thanks' && <ThanksScreen {...props} />}

      <Toast message={toastMsg} />
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Welcome
// ──────────────────────────────────────────────────────────────────────────
function WelcomeScreen({ restaurant }: MeseroAppProps) {
  const lang = useMeseroStore((s) => s.lang);
  const setLang = useMeseroStore((s) => s.setLang);
  const goTo = useMeseroStore((s) => s.goTo);
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  return (
    <>
      <div className="topbar">
        <div />
        <button
          className="text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-3 text-ink-2 cursor-pointer border-0"
          onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
          aria-label="Toggle language"
        >
          {lang.toUpperCase()} <span className="text-muted">·</span>{' '}
          {lang === 'es' ? 'EN' : 'ES'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-[22px] py-7 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-[18px] bg-ink flex items-center justify-center overflow-hidden shrink-0">
            {restaurant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={restaurant.logoUrl} alt={restaurant.name} className="w-full h-full object-cover" />
            ) : (
              <MeseroLogo size={32} variant="mark" className="text-white" />
            )}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="font-bold text-lg tracking-tight">{restaurant.name}</div>
            <div className="text-xs text-muted">
              {lang === 'es' ? 'Pide directo desde tu mesa' : 'Order from your table'}
            </div>
          </div>
        </div>

        <div className="mt-9">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ink text-white text-xs font-semibold tracking-wide">
            <IconQR className="w-4 h-4" /> {t('table')} {restaurant.tableNumber}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight leading-tight font-display">
            {restaurant.name}
          </h1>
          <p className="mt-2 text-base text-muted leading-relaxed">
            {lang === 'es' ? restaurant.taglineEs : restaurant.taglineEn}
          </p>
        </div>

        <div className="mt-6 p-[22px] rounded-[22px] bg-bg-2 border border-line">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-3">
            {lang === 'es' ? 'Cómo funciona' : 'How it works'}
          </div>
          <FeatureRow icon={<IconCard />} title={t('pay_card')} sub={lang === 'es' ? 'Tarjeta, transferencia o efectivo en la mesa.' : 'Card, transfer, or cash at the table.'} />
          <FeatureRow icon={<IconBell />} title={lang === 'es' ? 'Sigue tu pedido en tiempo real' : 'Track your order in real time'} sub={lang === 'es' ? 'Sabes cuándo está listo sin levantar la mano.' : "Know when it's ready without raising your hand."} />
          <FeatureRow icon={<IconSparkle />} title={lang === 'es' ? 'Acumula sellos en cada visita' : 'Earn stamps on every visit'} sub={lang === 'es' ? `${restaurant.loyaltyRewardEs[0]?.toUpperCase()}${restaurant.loyaltyRewardEs.slice(1)} a las ${restaurant.loyaltyTarget} visitas. Solo con tu número.` : `${restaurant.loyaltyRewardEn[0]?.toUpperCase()}${restaurant.loyaltyRewardEn.slice(1)} after ${restaurant.loyaltyTarget} visits. Just with your phone.`} last />
        </div>

        <button className="btn btn-primary btn-block btn-lg mt-6" onClick={() => goTo('menu')}>
          {t('see_menu')} →
        </button>

        <div className="text-center mt-6 text-[11px] text-muted-2">
          {lang === 'es' ? 'Servicio por' : 'Service by'} <strong className="text-ink">Mesero</strong>
        </div>
      </div>
    </>
  );
}

function FeatureRow({ icon, title, sub, last }: { icon: ReactNode; title: string; sub: string; last?: boolean }) {
  return (
    <div className={clsx('flex items-center gap-3 py-3.5', !last && 'border-b border-line-2')}>
      <div className="w-9 h-9 rounded-[10px] bg-bg-3 flex items-center justify-center flex-shrink-0">{icon}</div>
      <div className="flex flex-col gap-0.5">
        <div className="font-semibold text-sm">{title}</div>
        <div className="text-[12.5px] text-muted leading-tight">{sub}</div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Menu (with filters, search, categories)
// ──────────────────────────────────────────────────────────────────────────
function MenuScreen({ restaurant, menu, categories }: MeseroAppProps) {
  const lang = useMeseroStore((s) => s.lang);
  const setLang = useMeseroStore((s) => s.setLang);
  const query = useMeseroStore((s) => s.query);
  const setQuery = useMeseroStore((s) => s.setQuery);
  const category = useMeseroStore((s) => s.category);
  const setCategory = useMeseroStore((s) => s.setCategory);
  const filters = useMeseroStore((s) => s.filters);
  const toggleFilter = useMeseroStore((s) => s.toggleFilter);
  const resetFilters = useMeseroStore((s) => s.resetFilters);
  const cart = useMeseroStore((s) => s.cart);
  const goTo = useMeseroStore((s) => s.goTo);
  const openItem = useMeseroStore((s) => s.openItem);
  const stamps = useMeseroStore((s) => s.loyaltyStamps);
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  const filtersActive = filters.vegetarian || filters.glutenFree || filters.lactoseFree || filters.mild || category !== 'all';

  const filtered = menu.filter((m) => {
    if (category !== 'all' && m.cat !== category) return false;
    if (query) {
      const q = query.toLowerCase();
      if (!localizedName(m, lang).toLowerCase().includes(q) && !localizedDesc(m, lang).toLowerCase().includes(q)) return false;
    }
    if (filters.vegetarian && !m.vegetarian) return false;
    if (filters.glutenFree && !m.glutenFree) return false;
    if (filters.lactoseFree && !m.lactoseFree) return false;
    if (filters.mild && m.spicy) return false;
    return true;
  });

  const popular = menu.filter((m) => m.popular && !m.outOfStock).slice(0, 6);
  const showPopular = category === 'all' && !query && !filtersActive;

  const cartCount = cart.reduce((a, l) => a + l.qty, 0);
  const cartSubtotalCents = cart.reduce((a, l) => a + l.lineTotalCents, 0);

  // Group items by category if showing all
  const grouped: Record<string, MenuItem[]> = {};
  if (category === 'all') {
    for (const it of filtered) {
      if (!grouped[it.cat]) grouped[it.cat] = [];
      grouped[it.cat]!.push(it);
    }
  }

  return (
    <>
      <div className="topbar">
        <button className="iconbtn" onClick={() => goTo('welcome')} aria-label="back">
          <IconBack />
        </button>
        <div className="flex flex-col items-center">
          <div className="font-semibold text-[15px] tracking-tight">{restaurant.name}</div>
          <div className="text-xs text-muted mt-0.5">{t('table')} {restaurant.tableNumber}</div>
        </div>
        <div className="flex items-center gap-1.5">
          {stamps > 0 && (
            <button className="iconbtn" onClick={() => goTo('loyalty')} aria-label="loyalty">
              <IconSparkle />
            </button>
          )}
          <button
            className="relative iconbtn"
            onClick={() => goTo('cart')}
            aria-label="cart"
          >
            <IconCart />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-ink text-white text-[9px] font-bold flex items-center justify-center num leading-none">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>
          <button
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-bg-3 text-ink-2 cursor-pointer border-0"
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
          >
            {lang.toUpperCase()}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {/* Search */}
          <div className="flex items-center gap-2.5 bg-bg-3 rounded-xl px-3.5 py-2.5 mx-[18px] mt-3 mb-1.5 border border-transparent focus-within:bg-white focus-within:border-ink transition-all">
            <IconSearch />
            <input
              className="flex-1 bg-transparent border-0 outline-none text-[15px]"
              placeholder={t('search_placeholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-muted">
                <IconClose className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter chips */}
          <div className="flex gap-2 px-[18px] py-2.5 overflow-x-auto no-scrollbar">
            <FilterChip active={!filtersActive} onClick={resetFilters}>{t('filter_all')}</FilterChip>
            <FilterChip active={filters.vegetarian} onClick={() => toggleFilter('vegetarian')}>{t('filter_veg')}</FilterChip>
            <FilterChip active={filters.glutenFree} onClick={() => toggleFilter('glutenFree')}>{t('filter_gf')}</FilterChip>
            <FilterChip active={filters.lactoseFree} onClick={() => toggleFilter('lactoseFree')}>{t('filter_lf')}</FilterChip>
            <FilterChip active={filters.mild} onClick={() => toggleFilter('mild')}>{t('filter_mild')}</FilterChip>
          </div>

          {/* Category tabs */}
          <div className="sticky top-0 bg-white/95 backdrop-blur z-20 flex gap-1.5 px-[18px] py-2.5 overflow-x-auto no-scrollbar border-b border-line-2">
            {categories.map((c) => (
              <button
                key={c.id}
                className={clsx('flex-shrink-0 px-3.5 py-2 rounded-full text-[13px] font-semibold border-0 cursor-pointer transition-all whitespace-nowrap',
                  category === c.id ? 'bg-ink text-white' : 'bg-transparent text-muted')}
                onClick={() => setCategory(c.id)}
              >
                {lang === 'en' ? c.nameEn : c.nameEs}
              </button>
            ))}
          </div>

          {/* Most ordered (only on All view, no filters/search) */}
          {showPopular && popular.length > 0 && (
            <>
              <div className="px-[18px] pt-5 pb-2.5 flex items-baseline justify-between">
                <div className="text-xl font-bold tracking-tight font-display">{tStr('most_ordered', lang)}</div>
                <div className="text-xs text-muted">{popular.length}</div>
              </div>
              <div className="flex gap-3 px-[18px] pb-3 pt-1.5 overflow-x-auto no-scrollbar">
                {popular.map((p) => (
                  <button key={p.id} onClick={() => openItem(p.id)} className="flex-shrink-0 w-[148px] p-0 bg-transparent border-0 cursor-pointer text-left">
                    <div className="w-[148px] h-[108px] rounded-[14px] bg-bg-3 flex items-center justify-center text-[50px]">{p.emoji}</div>
                    <div className="font-semibold text-[13px] mt-2 leading-tight tracking-tight">{localizedName(p, lang)}</div>
                    <div className="text-[13px] font-bold mt-0.5">{formatDOP(p.priceCents)}</div>
                  </button>
                ))}
              </div>
              <div className="h-px bg-line-2 mx-[18px]" />
            </>
          )}

          {/* Item list */}
          {filtered.length === 0 ? (
            <div className="px-6 py-16 text-center text-muted">
              <div className="text-[40px] mb-2">🍽️</div>
              <div className="font-semibold text-[15px] text-ink">{t('nothing_found')}</div>
              <div className="text-[13px] mt-1">{t('nothing_found_sub')}</div>
            </div>
          ) : category === 'all' ? (
            categories.filter((c) => c.id !== 'all').map((c) => grouped[c.id] && (
              <div key={c.id}>
                <div className="px-[18px] pt-5 pb-2.5 flex items-baseline justify-between">
                  <div className="text-xl font-bold tracking-tight font-display">{lang === 'en' ? c.nameEn : c.nameEs}</div>
                  <div className="text-xs text-muted">{grouped[c.id]!.length}</div>
                </div>
                {grouped[c.id]!.map((m) => <ItemRow key={m.id} item={m} lang={lang} onClick={() => openItem(m.id)} />)}
              </div>
            ))
          ) : (
            filtered.map((m) => <ItemRow key={m.id} item={m} lang={lang} onClick={() => openItem(m.id)} />)
          )}

          <div className="h-20" />
        </div>

        {/* Sticky cart bar */}
        {cartCount > 0 && (
          <div className="px-4 py-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] bg-white/95 backdrop-blur border-t border-line">
            <button
              onClick={() => goTo('cart')}
              className="flex items-center justify-between w-full px-4 py-3.5 rounded-[14px] bg-ink text-white border-0 cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-white/20 inline-flex items-center justify-center text-xs font-bold num">{cartCount}</span>
                <span className="font-semibold text-[14.5px]">{t('view_cart')}</span>
              </div>
              <div className="num font-bold text-[14.5px]">{formatDOP(cartSubtotalCents)}</div>
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex-shrink-0 px-3.5 py-2 rounded-full text-[13px] font-semibold border border-transparent cursor-pointer transition-all whitespace-nowrap inline-flex items-center gap-1.5',
        active ? 'bg-ink text-white' : 'bg-bg-3 text-ink-2',
      )}
    >
      {active && <IconCheck />}
      {children}
    </button>
  );
}

function ItemRow({ item, lang, onClick }: { item: MenuItem; lang: Locale; onClick: () => void }) {
  return (
    <div
      onClick={item.outOfStock ? undefined : onClick}
      className={clsx(
        'flex gap-3.5 px-[18px] py-3.5 border-b border-line-2 transition-colors',
        item.outOfStock ? 'opacity-50' : 'cursor-pointer hover:bg-bg-2 active:bg-bg-3',
      )}
    >
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="font-semibold text-[15px] tracking-tight flex items-center gap-1.5">{localizedName(item, lang)}</div>
        <div className="text-[13px] text-muted leading-tight line-clamp-2">{localizedDesc(item, lang)}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="font-bold text-[15px] tracking-tight num">{formatDOP(item.priceCents)}</span>
          <span className="flex gap-1 flex-wrap">
            {item.popular && <span className="text-[10.5px] px-[7px] py-[3px] rounded-md bg-warn-soft text-warn font-semibold leading-none">★ {tStr('popular', lang)}</span>}
            {item.vegetarian && <span className="text-[10.5px] px-[7px] py-[3px] rounded-md bg-accent-soft text-accent-ink font-semibold leading-none">🌱</span>}
            {item.spicy && <span className="text-[10.5px] px-[7px] py-[3px] rounded-md bg-red-100 text-danger font-semibold leading-none">🌶</span>}
          </span>
        </div>
      </div>
      <div className="w-[84px] h-[84px] rounded-xl flex-shrink-0 bg-bg-3 flex items-center justify-center text-[36px] relative overflow-hidden">
        {item.emoji}
        {item.outOfStock && (
          <div className="absolute inset-0 bg-white/85 flex items-center justify-center text-[11px] font-bold text-ink uppercase tracking-wider">
            {tStr('out_of_stock', lang)}
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Item detail
// ──────────────────────────────────────────────────────────────────────────
function ItemScreen({ menu, modifiers }: MeseroAppProps) {
  const lang = useMeseroStore((s) => s.lang);
  const goTo = useMeseroStore((s) => s.goTo);
  const selectedItemId = useMeseroStore((s) => s.selectedItemId);
  const itemQty = useMeseroStore((s) => s.itemQty);
  const setItemQty = useMeseroStore((s) => s.setItemQty);
  const itemMods = useMeseroStore((s) => s.itemMods);
  const toggleMod = useMeseroStore((s) => s.toggleMod);
  const itemNotes = useMeseroStore((s) => s.itemNotes);
  const setItemNotes = useMeseroStore((s) => s.setItemNotes);
  const addCurrentToCart = useMeseroStore((s) => s.addCurrentToCart);

  const item = menu.find((m) => m.id === selectedItemId);
  if (!item) return null;

  const mods = item.modifierKeys.map((k) => modifiers[k]).filter(Boolean) as ModifierDef[];
  const selectedModObjects = itemMods.map((k) => modifiers[k]).filter(Boolean) as ModifierDef[];
  const unitCents = item.priceCents + selectedModObjects.reduce((a, m) => a + m.priceCents, 0);
  const totalCents = unitCents * itemQty;

  const onAdd = () => {
    const line: CartLine = {
      uid: 'l' + Date.now() + Math.random().toString(36).slice(2, 6),
      menuItemId: item.id,
      qty: itemQty,
      modifiers: selectedModObjects.map((m) => ({
        slug: m.key,
        nameEs: m.nameEs,
        nameEn: m.nameEn,
        priceCents: m.priceCents,
      })),
      notes: itemNotes.trim(),
      unitPriceCents: item.priceCents,
      lineTotalCents: lineItemTotalCents(item.priceCents, selectedModObjects, itemQty),
    };
    addCurrentToCart(line);
    goTo('menu');
  };

  return (
    <>
      <div className="topbar">
        <button className="iconbtn" onClick={() => goTo('menu')} aria-label="back">
          <IconBack />
        </button>
        <div />
        <div className="w-9" />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto animate-fade-in">
          <div className="w-full h-[260px] bg-bg-3 flex items-center justify-center text-[96px]">{item.emoji}</div>

          <div className="p-[18px] border-b border-line-2">
            <h2 className="text-[22px] font-bold tracking-tight font-display leading-tight">{localizedName(item, lang)}</h2>
            <p className="mt-2 text-[15px] text-muted leading-relaxed">{localizedDesc(item, lang)}</p>
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              <span className="font-bold text-[18px] tracking-tight num">{formatDOP(item.priceCents)}</span>
              {item.vegetarian && <span className="text-[10.5px] px-2 py-1 rounded-md bg-accent-soft text-accent-ink font-semibold leading-none">🌱 {tStr('filter_veg', lang)}</span>}
              {item.glutenFree && <span className="text-[10.5px] px-2 py-1 rounded-md bg-bg-3 text-muted font-semibold leading-none">{tStr('filter_gf', lang)}</span>}
              {item.lactoseFree && <span className="text-[10.5px] px-2 py-1 rounded-md bg-bg-3 text-muted font-semibold leading-none">{tStr('filter_lf', lang)}</span>}
              {item.spicy && <span className="text-[10.5px] px-2 py-1 rounded-md bg-red-100 text-danger font-semibold leading-none">🌶 {tStr('spicy', lang)}</span>}
            </div>
          </div>

          {mods.length > 0 && (
            <div className="p-[18px] border-b border-line-2">
              <h3 className="text-[17px] font-semibold mb-3 font-display">{tStr('customizations', lang)}</h3>
              <div className="flex flex-col gap-1">
                {mods.map((m) => {
                  const active = itemMods.includes(m.key);
                  return (
                    <div
                      key={m.key}
                      onClick={() => toggleMod(m.key)}
                      className={clsx('flex items-center gap-3 px-3.5 py-3 rounded-xl bg-bg-2 cursor-pointer transition-colors hover:bg-bg-3')}
                    >
                      <div className={clsx(
                        'w-[22px] h-[22px] rounded-[7px] border-2 flex-shrink-0 flex items-center justify-center transition-all',
                        active ? 'bg-ink border-ink text-white' : 'border-line',
                      )}>
                        {active && <IconCheck />}
                      </div>
                      <div className="flex-1 text-sm font-medium">{localizedModifier(m, lang)}</div>
                      <div className={clsx('text-[13px] font-semibold', active ? 'text-ink' : 'text-muted')}>
                        {m.priceCents > 0 ? '+' + formatDOP(m.priceCents) : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-[18px]">
            <h3 className="text-[17px] font-semibold mb-3 font-display">{tStr('notes', lang)}</h3>
            <textarea
              className="w-full resize-none px-3.5 py-3 bg-bg-2 border border-transparent rounded-xl text-sm min-h-[70px] outline-none focus:bg-white focus:border-ink transition-all"
              placeholder={tStr('notes_placeholder', lang)}
              value={itemNotes}
              onChange={(e) => setItemNotes(e.target.value)}
            />
          </div>

          <div className="h-[120px]" />
        </div>

        <div className="px-4 py-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] bg-white/95 backdrop-blur border-t border-line">
          <div className="flex items-center justify-between mb-2.5">
            <QtyControl value={itemQty} onChange={(d) => setItemQty(itemQty + d)} min={1} />
            <div className="num font-bold text-[18px]">{formatDOP(totalCents)}</div>
          </div>
          <button className="btn btn-primary btn-block btn-lg" onClick={onAdd}>
            {tStr('add_to_cart', lang)}
          </button>
        </div>
      </div>
    </>
  );
}

function QtyControl({ value, onChange, min = 1, max = 99 }: { value: number; onChange: (delta: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex items-center bg-bg-3 rounded-full p-1">
      <button onClick={() => onChange(-1)} disabled={value <= min} className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-black/5 disabled:opacity-40 disabled:cursor-not-allowed border-0 bg-transparent cursor-pointer">
        <IconMinus className="w-4 h-4" />
      </button>
      <div className="min-w-[28px] text-center font-bold text-[15px] num">{value}</div>
      <button onClick={() => onChange(1)} disabled={value >= max} className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-black/5 disabled:opacity-40 disabled:cursor-not-allowed border-0 bg-transparent cursor-pointer">
        <IconPlus className="w-4 h-4" />
      </button>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Cart
// ──────────────────────────────────────────────────────────────────────────
function CartScreen({ restaurant, menu }: MeseroAppProps) {
  const lang = useMeseroStore((s) => s.lang);
  const goTo = useMeseroStore((s) => s.goTo);
  const cart = useMeseroStore((s) => s.cart);
  const changeCartQty = useMeseroStore((s) => s.changeCartQty);
  const loyaltyPhone = useMeseroStore((s) => s.loyaltyPhone);

  const totals = calcOrderTotals(cart, 0, {
    itbisPct: restaurant.itbisPct,
    servicePct: restaurant.servicePct,
    applyServiceCharge: restaurant.applyServiceCharge,
  });

  if (cart.length === 0) {
    return (
      <>
        <div className="topbar">
          <button className="iconbtn" onClick={() => goTo('menu')} aria-label="back"><IconBack /></button>
          <div className="font-semibold text-base">{tStr('cart', lang)}</div>
          <div className="w-9" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 animate-fade-in text-muted">
          <div className="text-6xl">🛒</div>
          <div className="font-semibold text-ink text-[17px] mt-2">{tStr('empty_cart', lang)}</div>
          <div className="text-sm mt-1.5">{tStr('empty_cart_sub', lang)}</div>
          <button className="btn btn-primary mt-6" onClick={() => goTo('menu')}>{tStr('back_to_menu', lang)}</button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="topbar">
        <button className="iconbtn" onClick={() => goTo('menu')} aria-label="back"><IconBack /></button>
        <div className="font-semibold text-base">{tStr('your_order', lang)}</div>
        <div className="w-9" />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto animate-fade-in">
          <div className="border-b border-line-2">
            {cart.map((line) => {
              const item = menu.find((m) => m.id === line.menuItemId);
              if (!item) return null;
              const modText = line.modifiers.map((m) => (lang === 'en' ? m.nameEn : m.nameEs)).filter(Boolean).join(' · ');
              return (
                <div key={line.uid} className="flex gap-3 px-[18px] py-3.5 border-b border-line-2 last:border-b-0">
                  <div className="w-14 h-14 rounded-[10px] bg-bg-3 flex items-center justify-center text-[26px] flex-shrink-0">{item.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[14.5px]">{localizedName(item, lang)}</div>
                    {modText && <div className="text-[12.5px] text-muted mt-0.5 leading-tight">{modText}</div>}
                    {line.notes && <div className="text-[12.5px] text-muted mt-0.5 leading-tight">📝 {line.notes}</div>}
                    <div className="flex items-center justify-between mt-2">
                      <QtyControl value={line.qty} onChange={(d) => changeCartQty(line.uid, d)} min={0} />
                      <div className="num font-bold">{formatDOP(line.lineTotalCents)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-[18px] py-3.5">
            <button className="btn btn-ghost btn-block" onClick={() => goTo('menu')}>+ {tStr('add_more', lang)}</button>
          </div>

          {loyaltyPhone && (
            <div className="mx-[18px] mb-2 p-3.5 rounded-[14px] bg-accent-soft text-accent-ink flex items-center gap-3 text-[13.5px] font-semibold">
              <IconSparkle /> <span>{tStr('earn_stamp', lang)}</span>
            </div>
          )}

          <div className="p-4">
            <div className="total-row"><span>{tStr('subtotal', lang)}</span><span className="num">{formatDOPDecimal(totals.subtotalCents)}</span></div>
            <div className="total-row"><span>{tStr('itbis', lang)}</span><span className="num">{formatDOPDecimal(totals.itbisCents)}</span></div>
            <div className="total-row"><span>{tStr('service', lang)}</span><span className="num">{formatDOPDecimal(totals.serviceCents)}</span></div>
            <div className="total-row total-row-grand"><span>{tStr('total', lang)}</span><span className="num">{formatDOPDecimal(totals.subtotalCents + totals.itbisCents + totals.serviceCents)}</span></div>
          </div>
          <div className="px-[18px] pb-4 text-[11.5px] text-muted-2">
            {lang === 'es' ? 'La propina se selecciona en el siguiente paso.' : 'Tip is selected in the next step.'}
          </div>
          <div className="h-[90px]" />
        </div>

        <div className="px-4 py-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] bg-white/96 backdrop-blur border-t border-line">
          <button className="btn btn-primary btn-block btn-lg" onClick={() => goTo('checkout')}>
            {tStr('checkout', lang)} · {formatDOP(totals.subtotalCents + totals.itbisCents + totals.serviceCents)}
          </button>
        </div>
      </div>
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Checkout (tip, payment, split, place order)
// ──────────────────────────────────────────────────────────────────────────
function CheckoutScreen({ restaurant, onToast }: MeseroAppProps & { onToast: (m: string) => void }) {
  const lang = useMeseroStore((s) => s.lang);
  const goTo = useMeseroStore((s) => s.goTo);
  const cart = useMeseroStore((s) => s.cart);
  const customer = useMeseroStore((s) => s.customer);
  const setCustomer = useMeseroStore((s) => s.setCustomer);
  const tipPct = useMeseroStore((s) => s.tipPct);
  const tipCustom = useMeseroStore((s) => s.tipCustom);
  const setTip = useMeseroStore((s) => s.setTip);
  const payment = useMeseroStore((s) => s.payment);
  const setPayment = useMeseroStore((s) => s.setPayment);
  const splitMode = useMeseroStore((s) => s.splitMode);
  const setSplitMode = useMeseroStore((s) => s.setSplitMode);
  const splitPeople = useMeseroStore((s) => s.splitPeople);
  const setSplitPeople = useMeseroStore((s) => s.setSplitPeople);
  const setOrder = useMeseroStore((s) => s.setOrder);
  const clearCart = useMeseroStore((s) => s.clearCart);
  const awardStamp = useMeseroStore((s) => s.awardStamp);
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  const useCustom = tipCustom !== null;
  const effectiveTipPct = useCustom ? (tipCustom as number) : tipPct;
  const totals = calcOrderTotals(cart, effectiveTipPct, {
    itbisPct: restaurant.itbisPct,
    servicePct: restaurant.servicePct,
    applyServiceCharge: restaurant.applyServiceCharge,
  });

  const [submitting, setSubmitting] = useState(false);

  const onPlaceOrder = async () => {
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantSlug: restaurant.slug,
          tableNumber: restaurant.tableNumber,
          cart,
          customer,
          tipPct: effectiveTipPct,
          paymentMethod: payment,
          splitMode,
          splitPeople: splitMode === 'even' ? splitPeople : undefined,
          locale: lang,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        onToast((err as { error?: string }).error ?? (lang === 'es' ? 'Error al confirmar el pedido' : 'Error placing order'));
        setSubmitting(false);
        return;
      }

      const order = await res.json() as { id: string; shortCode: string; status: string; totalCents: number };

      // Award loyalty stamp if phone present
      if (customer.phone && customer.phone.replace(/\D/g, '').length >= 7) {
        awardStamp(customer.phone, customer.name, restaurant.loyaltyTarget);
      }

      setOrder({ id: order.id, shortCode: order.shortCode, status: 'received', totalCents: order.totalCents });
      clearCart();
      goTo('tracking');
    } catch {
      onToast(lang === 'es' ? 'Error de conexion' : 'Connection error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="topbar">
        <button className="iconbtn" onClick={() => goTo('cart')} aria-label="back"><IconBack /></button>
        <div className="font-semibold text-base">{t('checkout')}</div>
        <div className="w-9" />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto animate-fade-in">
          <div className="p-[18px]">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-3">{t('your_info')}</div>
            <Field label={t('name')}>
              <input className="form-input" value={customer.name} placeholder={t('name_placeholder')} onChange={(e) => setCustomer({ name: e.target.value })} />
            </Field>
            <Field label={t('phone')}>
              <input className="form-input" inputMode="tel" value={customer.phone} placeholder={t('phone_placeholder')} onChange={(e) => setCustomer({ phone: e.target.value })} />
            </Field>
            <Field label={lang === 'es' ? 'Correo (recibo)' : 'Email (receipt)'}>
              <input className="form-input" type="email" inputMode="email" value={customer.email ?? ''} placeholder={lang === 'es' ? 'opcional' : 'optional'} onChange={(e) => setCustomer({ email: e.target.value })} />
            </Field>
            <label className="flex items-center gap-2.5 cursor-pointer py-1">
              <input type="checkbox" className="w-[18px] h-[18px] accent-ink cursor-pointer" checked={customer.sendReceiptWhatsapp} onChange={(e) => setCustomer({ sendReceiptWhatsapp: e.target.checked })} />
              <span className="text-[13.5px]">{t('send_receipt_wa')}</span>
            </label>

            <Divider />

            <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-3">{t('select_tip')}</div>
            <div className="grid grid-cols-5 gap-2">
              {[0, 5, 10, 15].map((p) => (
                <TipButton key={p} active={!useCustom && tipPct === p} pct={p} amountCents={(totals.subtotalCents * p) / 100} onClick={() => setTip(p, null)} />
              ))}
              <button
                onClick={() => {
                  const v = prompt(lang === 'es' ? 'Propina personalizada (%)' : 'Custom tip (%)', tipCustom?.toString() ?? '');
                  if (v === null) return;
                  const n = parseFloat(v);
                  if (!isFinite(n) || n < 0 || n > 100) {
                    onToast(lang === 'es' ? 'Valor inválido' : 'Invalid value');
                    return;
                  }
                  setTip(tipPct, n);
                }}
                className={clsx('p-3 rounded-xl border border-transparent text-[14px] font-bold cursor-pointer transition-all', useCustom ? 'bg-ink text-white' : 'bg-bg-2 text-ink')}
              >
                <div className="text-[13px] font-bold">{t('custom')}</div>
                <div className={clsx('text-[11px] font-semibold mt-0.5', useCustom ? 'text-white/70' : 'text-muted')}>
                  {useCustom ? `${tipCustom}%` : '—'}
                </div>
              </button>
            </div>

            <Divider />

            <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-3">{t('payment_method')}</div>
            <div className="flex flex-col gap-2">
              <PaymentOption icon={<IconCash />} active={payment === 'cash'} onClick={() => setPayment('cash')} title={t('pay_cash')} sub={t('pay_cash_sub')} />
              <PaymentOption icon={<IconCard />} active={payment === 'card'} onClick={() => setPayment('card')} title={t('pay_card')} sub={t('pay_card_sub')} />
              <PaymentOption icon={<IconBank />} active={payment === 'transfer'} onClick={() => setPayment('transfer')} title={t('pay_transfer')} sub={t('pay_transfer_sub')} />
            </div>
            {payment === 'card' && (
              <div className="flex items-center gap-2 mt-3 text-xs text-muted">
                <IconShield className="w-4 h-4" /> <span>{t('azul_powered')}</span>
              </div>
            )}

            <Divider />

            <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-3">{t('split_bill')}</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSplitMode('none')}
                className={clsx('p-3 rounded-xl border text-left cursor-pointer transition-all', splitMode === 'none' ? 'bg-white border-ink' : 'bg-bg-2 border-transparent')}
              >
                <div className="font-semibold text-[13.5px]">{t('split_no')}</div>
                <div className="text-muted text-xs mt-0.5">{t('split_no_sub')}</div>
              </button>
              <button
                onClick={() => setSplitMode('even')}
                className={clsx('p-3 rounded-xl border text-left cursor-pointer transition-all', splitMode === 'even' ? 'bg-white border-ink' : 'bg-bg-2 border-transparent')}
              >
                <div className="font-semibold text-[13.5px]">{t('split_even')}</div>
                <div className="text-muted text-xs mt-0.5">{t('split_even_sub')}</div>
              </button>
            </div>
            {splitMode === 'even' && (
              <>
                <div className="flex items-center justify-between mt-3">
                  <div className="text-[13.5px] font-semibold">{t('people')}</div>
                  <QtyControl value={splitPeople} onChange={(d) => setSplitPeople(splitPeople + d)} min={2} max={20} />
                </div>
                <div className="mt-3 p-3 rounded-[10px] bg-bg-2 text-[13px] flex justify-between">
                  <span>{t('per_person')}</span>
                  <strong>{formatDOP(totals.totalCents / splitPeople)}</strong>
                </div>
              </>
            )}

            <Divider />

            <div className="px-0">
              <div className="total-row"><span>{t('subtotal')}</span><span className="num">{formatDOPDecimal(totals.subtotalCents)}</span></div>
              <div className="total-row"><span>{t('itbis')}</span><span className="num">{formatDOPDecimal(totals.itbisCents)}</span></div>
              <div className="total-row"><span>{t('service')}</span><span className="num">{formatDOPDecimal(totals.serviceCents)}</span></div>
              <div className="total-row"><span>{t('tip')} ({effectiveTipPct}%)</span><span className="num">{formatDOPDecimal(totals.tipCents)}</span></div>
              <div className="total-row total-row-grand"><span>{t('total')}</span><span className="num">{formatDOPDecimal(totals.totalCents)}</span></div>
            </div>
            <div className="h-[90px]" />
          </div>
        </div>

        <div className="px-4 py-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] bg-white/96 backdrop-blur border-t border-line">
          <button className="btn btn-accent btn-block btn-lg" onClick={onPlaceOrder} disabled={submitting}>
            {submitting ? t('sending') : `${t('place_order')} · ${formatDOP(totals.totalCents)}`}
          </button>
        </div>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 mb-3.5">
      <label className="text-[12.5px] font-semibold text-muted tracking-wide">{label}</label>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-line-2 my-4 -mx-[18px]" />;
}

function TipButton({ active, pct, amountCents, onClick }: { active: boolean; pct: number; amountCents: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={clsx('p-3 rounded-xl border border-transparent text-[14px] font-bold cursor-pointer transition-all', active ? 'bg-ink text-white' : 'bg-bg-2 text-ink')}
    >
      <div className="text-[13px] font-bold">{pct}%</div>
      <div className={clsx('text-[11px] font-semibold mt-0.5 num', active ? 'text-white/70' : 'text-muted')}>
        {formatDOP(amountCents)}
      </div>
    </button>
  );
}

function PaymentOption({ icon, active, onClick, title, sub }: { icon: ReactNode; active: boolean; onClick: () => void; title: string; sub: string }) {
  return (
    <div
      onClick={onClick}
      className={clsx('flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all', active ? 'bg-white border-ink' : 'bg-bg-2 border-transparent hover:bg-bg-3')}
    >
      <div className="w-10 h-10 rounded-[10px] bg-white flex items-center justify-center flex-shrink-0 shadow-sm">{icon}</div>
      <div className="flex-1">
        <div className="font-semibold text-[14.5px]">{title}</div>
        <div className="text-muted text-[12.5px] mt-0.5">{sub}</div>
      </div>
      <div className={clsx('w-[22px] h-[22px] rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all', active ? 'border-ink' : 'border-line')}>
        {active && <div className="w-[10px] h-[10px] rounded-full bg-ink" />}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Tracking (live order status with simulated SSE)
// ──────────────────────────────────────────────────────────────────────────
function TrackingScreen({ restaurant, onToast }: MeseroAppProps & { onToast: (m: string) => void }) {
  const lang = useMeseroStore((s) => s.lang);
  const goTo = useMeseroStore((s) => s.goTo);
  const order = useMeseroStore((s) => s.currentOrder);
  const setOrderStatus = useMeseroStore((s) => s.setOrderStatus);
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  // Connect to SSE stream for real-time order status updates
  useEffect(() => {
    if (!order || order.status === 'served' || order.status === 'cancelled') return;
    const es = new EventSource(`/api/orders/${order.id}/stream`);

    const handleStatus = (ev: Event) => {
      const data = JSON.parse((ev as MessageEvent).data) as { status: 'received' | 'preparing' | 'ready' | 'served' | 'cancelled' };
      setOrderStatus(data.status);
    };

    es.addEventListener('status', handleStatus);
    es.addEventListener('snapshot', handleStatus);
    es.addEventListener('cancelled', handleStatus);

    es.onerror = () => {
      // SSE will auto-reconnect; nothing to do
    };

    return () => es.close();
  }, [order?.id]);

  if (!order) return null;

  const stages = [
    { key: 'received',  title: t('order_received'),  sub: t('order_received_sub') },
    { key: 'preparing', title: t('order_preparing'), sub: t('order_preparing_sub') },
    { key: 'ready',     title: t('order_ready'),     sub: t('order_ready_sub') },
    { key: 'served',    title: t('order_served'),    sub: t('order_served_sub') },
  ] as const;
  const idx = stages.findIndex((s) => s.key === order.status);
  const current = stages[idx]!;

  return (
    <>
      <div className="topbar">
        <div />
        <div className="flex flex-col items-center">
          <div className="font-semibold text-[15px]">{t('order_num')}{order.shortCode}</div>
          <div className="text-xs text-muted mt-0.5">{restaurant.name} · {t('table')} {restaurant.tableNumber}</div>
        </div>
        <button className="iconbtn" aria-label="receipt"><IconReceipt /></button>
      </div>

      <div className="flex-1 overflow-y-auto animate-fade-in">
        <div className="p-7 px-[18px] bg-bg-2 border-b border-line">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-soft text-accent-ink text-xs font-bold tracking-wide">
            {order.status !== 'served' ? <span className="pulse-dot" /> : <IconCheck className="w-3 h-3" />}
            {current.title}
          </span>
          <h2 className="mt-3 text-[22px] font-bold tracking-tight font-display">{current.title}</h2>
          <p className="mt-1 text-base text-muted leading-relaxed">{current.sub}</p>
        </div>

        <div className="px-[18px] py-2.5">
          {stages.map((s, i) => {
            const status = i < idx ? 'done' : i === idx ? 'active' : 'pending';
            return (
              <div key={s.key} className={clsx('flex gap-3.5 py-3.5 relative',
                i < stages.length - 1 && "after:content-[''] after:absolute after:left-[13px] after:top-9 after:-bottom-2.5 after:w-0.5 after:bg-line-2",
                status === 'done' && i < stages.length - 1 && 'after:!bg-ink',
              )}>
                <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all border-2',
                  status === 'done' && 'bg-ink border-ink text-white',
                  status === 'active' && 'bg-white border-ink text-ink animate-ring',
                  status === 'pending' && 'bg-bg-3 border-line text-muted-2',
                )}>
                  {status === 'done' ? <IconCheck className="w-3.5 h-3.5" /> : <span className="text-[11px] font-bold num">{i + 1}</span>}
                </div>
                <div className="flex-1 pt-0.5">
                  <div className={clsx('text-[14.5px] font-semibold', status === 'pending' && 'text-muted-2')}>{s.title}</div>
                  <div className="text-[12.5px] text-muted mt-0.5">{i <= idx ? s.sub : ''}</div>
                </div>
              </div>
            );
          })}
        </div>

        {order.status !== 'served' && (
          <div className="grid grid-cols-2 gap-2.5 px-[18px] mt-2">
            <QuickAction icon={<IconBell />} label={t('call_waiter')} onClick={() => onToast(t('waiter_called'))} />
            <QuickAction icon={<IconReceipt />} label={t('request_bill')} onClick={() => onToast(t('bill_requested'))} />
          </div>
        )}

        {order.status === 'served' && (
          <div className="p-[18px] mt-2">
            <button className="btn btn-primary btn-block btn-lg" onClick={() => goTo('review')}>
              {t('leave_review')}
            </button>
          </div>
        )}

        <div className="h-8" />
      </div>
    </>
  );
}

function QuickAction({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="p-3.5 rounded-xl bg-bg-2 border border-transparent cursor-pointer flex items-center gap-2.5 text-left transition-colors hover:bg-bg-3">
      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center flex-shrink-0">{icon}</div>
      <div className="text-[13px] font-semibold leading-tight">{label}</div>
    </button>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Review
// ──────────────────────────────────────────────────────────────────────────
function ReviewScreen({ restaurant, onToast }: MeseroAppProps & { onToast: (m: string) => void }) {
  const lang = useMeseroStore((s) => s.lang);
  const goTo = useMeseroStore((s) => s.goTo);
  const rating = useMeseroStore((s) => s.reviewRating);
  const setRating = useMeseroStore((s) => s.setRating);
  const comment = useMeseroStore((s) => s.reviewComment);
  const setComment = useMeseroStore((s) => s.setComment);
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  const labels = lang === 'es'
    ? ['', 'No fue lo esperado', 'Regular', 'Bien', 'Muy bien', '¡Excelente!']
    : ['', 'Not great', 'Okay', 'Good', 'Very good', 'Excellent!'];

  return (
    <>
      <div className="topbar">
        <button className="iconbtn" onClick={() => goTo('tracking')} aria-label="back"><IconBack /></button>
        <div className="font-semibold text-base">{t('leave_review')}</div>
        <div className="w-9" />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-[18px] animate-fade-in">
          <h2 className="mt-3 text-center text-[22px] font-bold tracking-tight font-display">{t('review_sub')}</h2>
          <p className="mt-2 text-center text-[15px] text-muted">{restaurant.name}</p>

          <div className="flex gap-2 justify-center my-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRating(n)} className={clsx('w-11 h-11 border-0 bg-transparent cursor-pointer transition-transform active:scale-90 flex items-center justify-center')}>
                <IconStar className={clsx('w-9 h-9 transition-colors', rating >= n ? 'fill-amber-400' : 'fill-line')} />
              </button>
            ))}
          </div>
          <div className="text-center text-muted text-sm min-h-[20px]">{labels[rating]}</div>

          <textarea
            className="w-full resize-none px-3.5 py-3 mt-6 bg-bg-2 border border-transparent rounded-xl text-sm min-h-[100px] outline-none focus:bg-white focus:border-ink transition-all"
            placeholder={t('review_placeholder')}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="h-20" />
        </div>

        <div className="px-4 py-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] bg-white/96 backdrop-blur border-t border-line">
          <button
            className="btn btn-primary btn-block btn-lg"
            disabled={rating === 0}
            onClick={() => {
              onToast(lang === 'es' ? '¡Gracias por tu opinión!' : 'Thanks for your feedback!');
              goTo('thanks');
            }}
          >
            {t('send_review')}
          </button>
        </div>
      </div>
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Loyalty
// ──────────────────────────────────────────────────────────────────────────
function LoyaltyScreen({ restaurant }: MeseroAppProps) {
  const lang = useMeseroStore((s) => s.lang);
  const goTo = useMeseroStore((s) => s.goTo);
  const stamps = useMeseroStore((s) => s.loyaltyStamps);
  const name = useMeseroStore((s) => s.loyaltyName);
  const target = restaurant.loyaltyTarget;
  const remaining = Math.max(0, target - stamps);
  const reward = lang === 'en' ? restaurant.loyaltyRewardEn : restaurant.loyaltyRewardEs;
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  return (
    <>
      <div className="topbar">
        <button className="iconbtn" onClick={() => goTo('menu')} aria-label="back"><IconBack /></button>
        <div className="font-semibold text-base">{lang === 'es' ? 'Mis sellos' : 'My stamps'}</div>
        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto animate-fade-in">
        <div className="m-[18px] p-5 rounded-[18px] bg-gradient-to-br from-ink to-ink-2 text-white relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-accent/30 blur-2xl" />
          <div className="relative z-10">
            <div className="text-[11px] uppercase tracking-widest text-white/60 font-semibold">{restaurant.name}</div>
            <div className="text-[22px] font-bold mt-1 tracking-tight">{name ? `${t('welcome_back')}, ${name}` : t('your_stamps')}</div>
            <div className="text-white/60 text-[13.5px] mt-1">
              {stamps >= target
                ? t('reward_earned')
                : (lang === 'es'
                  ? `Faltan ${remaining} ${remaining === 1 ? 'sello' : 'sellos'} para tu ${reward}`
                  : `${remaining} more ${remaining === 1 ? 'stamp' : 'stamps'} for your ${reward}`)}
            </div>
            <div className="flex gap-2 mt-3.5">
              {Array.from({ length: target }).map((_, i) => {
                const filled = stamps >= target ? 'reward' : i < stamps ? 'filled' : 'empty';
                return (
                  <div key={i} className={clsx('flex-1 aspect-square rounded-full flex items-center justify-center text-sm transition-all',
                    filled === 'reward' && 'bg-white text-ink font-bold',
                    filled === 'filled' && 'bg-accent text-white border border-accent',
                    filled === 'empty' && 'bg-white/[0.08] text-transparent border border-dashed border-white/20',
                  )}>
                    {filled === 'reward' ? '🎁' : filled === 'filled' ? '✓' : ''}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-[18px]">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-3">{lang === 'es' ? 'Cómo funciona' : 'How it works'}</div>
          <div className="bg-bg-2 rounded-[14px] p-4">
            {[
              lang === 'es' ? 'Cada pedido te da 1 sello' : 'Each order earns 1 stamp',
              lang === 'es' ? `Llega a ${target} sellos` : `Reach ${target} stamps`,
              lang === 'es' ? `Disfruta tu ${reward}` : `Enjoy your ${reward}`,
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3 py-1.5">
                <div className="w-9 h-9 rounded-[10px] bg-white flex items-center justify-center font-semibold text-sm flex-shrink-0">{i + 1}</div>
                <div className="text-sm">{step}</div>
              </div>
            ))}
          </div>
          <button className="btn btn-ghost btn-block mt-6" onClick={() => goTo('menu')}>{t('back_to_menu')}</button>
        </div>
      </div>
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Screen: Thanks
// ──────────────────────────────────────────────────────────────────────────
function ThanksScreen({ restaurant }: MeseroAppProps) {
  const lang = useMeseroStore((s) => s.lang);
  const stamps = useMeseroStore((s) => s.loyaltyStamps);
  const resetSession = useMeseroStore((s) => s.resetSession);
  const target = restaurant.loyaltyTarget;
  const reward = lang === 'en' ? restaurant.loyaltyRewardEn : restaurant.loyaltyRewardEs;
  const t = (k: Parameters<typeof tStr>[0]) => tStr(k, lang);

  return (
    <>
      <div className="topbar">
        <div />
        <div className="font-semibold text-base">{restaurant.name}</div>
        <div className="w-9" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-fade-in">
        <div className="w-24 h-24 rounded-full bg-accent-soft flex items-center justify-center text-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight font-display">{t('thanks')}</h1>
        <p className="mt-2 text-[15px] text-muted max-w-[300px] leading-relaxed">{t('thanks_sub')}</p>

        {stamps > 0 && (
          <div className="mt-6 p-[18px] rounded-[14px] bg-bg-2 w-full max-w-[320px]">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-2 text-left">{t('your_stamps')}</div>
            <div className="flex gap-2 mt-1.5">
              {Array.from({ length: target }).map((_, i) => (
                <div key={i} className={clsx('flex-1 aspect-square rounded-full flex items-center justify-center text-xs font-bold', i < stamps ? 'bg-accent text-white' : 'bg-bg-3 text-transparent border border-line')}>
                  {i < stamps ? '✓' : ''}
                </div>
              ))}
            </div>
            <div className="text-[12.5px] text-muted mt-2.5 text-left">
              {stamps >= target ? t('reward_earned') : (lang === 'es' ? `${target - stamps} ${target - stamps === 1 ? 'sello' : 'sellos'} para tu ${reward}` : `${target - stamps} ${target - stamps === 1 ? 'stamp' : 'stamps'} for your ${reward}`)}
            </div>
          </div>
        )}

        <button className="btn btn-ghost mt-6" onClick={resetSession}>
          {lang === 'es' ? 'Nueva sesión (demo)' : 'New session (demo)'}
        </button>
      </div>
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// Toast
// ──────────────────────────────────────────────────────────────────────────
function Toast({ message }: { message: string | null }) {
  return (
    <div
      className={clsx(
        'fixed left-1/2 -translate-x-1/2 bottom-24 bg-ink text-white px-5 py-3 rounded-full text-sm font-medium shadow-lg pointer-events-none transition-all duration-200 z-50',
        message ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5',
      )}
    >
      {message}
    </div>
  );
}
