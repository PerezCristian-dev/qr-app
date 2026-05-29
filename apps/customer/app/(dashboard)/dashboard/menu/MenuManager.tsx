'use client';

import { useState } from 'react';
import type { MenuCategory, MenuItem } from '@mesero/db';

interface Props {
  restaurantId: string;
  initialCategories: MenuCategory[];
  initialItems: MenuItem[];
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

// ─── Main component ───────────────────────────────────────────────────────────

export function MenuManager({ restaurantId, initialCategories, initialItems }: Props) {
  const [categories, setCategories] = useState(initialCategories);
  const [items, setItems] = useState(initialItems);
  const [selectedCat, setSelectedCat] = useState<string | null>(initialCategories[0]?.id ?? null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [addingItem, setAddingItem] = useState(false);
  const [addingCat, setAddingCat] = useState(false);

  const catItems = items.filter((i) => i.categoryId === selectedCat && i.isActive);

  const toggleStock = async (item: MenuItem) => {
    const res = await fetch(`/api/dashboard/menu/items/${item.id}/toggle-stock`, { method: 'POST' });
    if (!res.ok) return;
    const { isOutOfStock } = await res.json() as { isOutOfStock: boolean };
    setItems((cur) => cur.map((i) => i.id === item.id ? { ...i, isOutOfStock } : i));
  };

  const saveItem = async (item: MenuItem, data: Partial<MenuItem>) => {
    const res = await fetch(`/api/dashboard/menu/items/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) return;
    const updated = await res.json() as MenuItem;
    setItems((cur) => cur.map((i) => i.id === updated.id ? updated : i));
    setEditingItem(null);
  };

  const deleteItem = async (item: MenuItem) => {
    if (!confirm(`¿Eliminar "${item.nameEs}"?`)) return;
    const res = await fetch(`/api/dashboard/menu/items/${item.id}`, { method: 'DELETE' });
    if (!res.ok) return;
    setItems((cur) => cur.filter((i) => i.id !== item.id));
  };

  const createItem = async (data: Record<string, unknown>): Promise<boolean> => {
    const res = await fetch('/api/dashboard/menu/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, restaurantId, categoryId: selectedCat }),
    });
    if (!res.ok) return false;
    const created = await res.json() as MenuItem;
    setItems((cur) => [...cur, created]);
    setAddingItem(false);
    return true;
  };

  const createCategory = async (nameEs: string, nameEn: string): Promise<boolean> => {
    const res = await fetch('/api/dashboard/menu/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurantId,
        nameEs,
        nameEn: nameEn || undefined,
        slug: slugify(nameEs),
        position: categories.length,
      }),
    });
    if (!res.ok) return false;
    const created = await res.json() as MenuCategory;
    setCategories((cur) => [...cur, created]);
    setSelectedCat(created.id);
    setAddingCat(false);
    return true;
  };

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden">
      {/* Category sidebar */}
      <div className="w-52 border-r border-line bg-bg-2 flex flex-col shrink-0">
        <div className="flex-1 overflow-y-auto">
          {categories.length === 0 && (
            <div className="px-4 py-6 text-xs text-muted text-center">Sin categorías</div>
          )}
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCat(cat.id); setAddingItem(false); setEditingItem(null); }}
              className={`w-full px-4 py-3 text-left text-sm font-medium border-b border-line transition-colors ${
                selectedCat === cat.id ? 'bg-ink text-white' : 'text-ink hover:bg-bg-3'
              }`}
            >
              {cat.nameEs}
              <span className="ml-1 text-xs opacity-60">
                ({items.filter((i) => i.categoryId === cat.id && i.isActive).length})
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={() => setAddingCat(true)}
          className="mx-3 my-3 py-2 rounded-lg border border-dashed border-line text-xs font-semibold text-muted hover:text-ink hover:border-ink transition-colors"
        >
          + Nueva categoría
        </button>
      </div>

      {/* Items list */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <div className="text-sm font-semibold text-ink">
            {categories.find((c) => c.id === selectedCat)?.nameEs ?? '—'}
          </div>
          {selectedCat && (
            <button
              onClick={() => { setAddingItem(true); setEditingItem(null); }}
              className="px-3.5 py-1.5 rounded-lg bg-ink text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              + Agregar plato
            </button>
          )}
        </div>

        <div className="px-4 pb-4 space-y-2">
          {catItems.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-xl border p-4 flex items-center gap-4 ${item.isOutOfStock ? 'opacity-60 border-line' : 'border-line'}`}
            >
              <div className="text-2xl w-10 text-center shrink-0">{item.emoji ?? '🍽'}</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{item.nameEs}</div>
                <div className="text-xs text-muted mt-0.5 flex items-center gap-2">
                  <span>RD${(item.priceCents / 100).toFixed(2)}</span>
                  {item.isOutOfStock && <span className="text-danger font-semibold">Sin stock</span>}
                  {item.isPopular && <span className="text-warn font-semibold">★ Popular</span>}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => toggleStock(item)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    item.isOutOfStock
                      ? 'bg-accent-soft text-accent-ink hover:bg-accent/20'
                      : 'bg-danger/10 text-danger hover:bg-danger/20'
                  }`}
                >
                  {item.isOutOfStock ? 'Disponible' : 'Sin stock'}
                </button>
                <button
                  onClick={() => { setEditingItem(item); setAddingItem(false); }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-bg-2 text-ink hover:bg-bg-3 transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => deleteItem(item)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-danger hover:bg-danger/10 transition-colors"
                >
                  ×
                </button>
              </div>
            </div>
          ))}

          {catItems.length === 0 && !addingItem && selectedCat && (
            <div className="text-center text-muted text-sm py-16">
              <div className="text-3xl mb-3">🍽️</div>
              <div className="font-medium mb-1">No hay platos en esta categoría</div>
              <button
                onClick={() => setAddingItem(true)}
                className="mt-2 text-xs underline text-muted hover:text-ink"
              >
                Agregar el primero
              </button>
            </div>
          )}

          {!selectedCat && (
            <div className="text-center text-muted text-sm py-16">
              Crea una categoría para empezar
            </div>
          )}
        </div>
      </div>

      {/* Edit item panel */}
      {editingItem && (
        <ItemPanel
          mode="edit"
          item={editingItem}
          onSave={(data) => saveItem(editingItem, data)}
          onClose={() => setEditingItem(null)}
        />
      )}

      {/* Add item panel */}
      {addingItem && selectedCat && (
        <ItemPanel
          mode="create"
          onSave={createItem}
          onClose={() => setAddingItem(false)}
        />
      )}

      {/* Add category modal */}
      {addingCat && (
        <CategoryModal onSave={createCategory} onClose={() => setAddingCat(false)} />
      )}
    </div>
  );
}

// ─── Item panel (shared create + edit) ───────────────────────────────────────

type ItemPanelProps =
  | { mode: 'edit'; item: MenuItem; onSave: (data: Partial<MenuItem>) => Promise<void>; onClose: () => void }
  | { mode: 'create'; item?: undefined; onSave: (data: Record<string, unknown>) => Promise<boolean>; onClose: () => void };

function ItemPanel(props: ItemPanelProps) {
  const { mode, onClose } = props;
  const item = props.item;

  const [nameEs, setNameEs] = useState(item?.nameEs ?? '');
  const [nameEn, setNameEn] = useState(item?.nameEn ?? '');
  const [descEs, setDescEs] = useState(item?.descriptionEs ?? '');
  const [descEn, setDescEn] = useState(item?.descriptionEn ?? '');
  const [priceInput, setPriceInput] = useState(item ? (item.priceCents / 100).toFixed(2) : '');
  const [emoji, setEmoji] = useState(item?.emoji ?? '');
  const [isVegetarian, setIsVegetarian] = useState(item?.isVegetarian ?? false);
  const [isGlutenFree, setIsGlutenFree] = useState(item?.isGlutenFree ?? false);
  const [isLactoseFree, setIsLactoseFree] = useState(item?.isLactoseFree ?? false);
  const [isSpicy, setIsSpicy] = useState(item?.isSpicy ?? false);
  const [isPopular, setIsPopular] = useState(item?.isPopular ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const rawPrice = parseFloat(priceInput.replace(/[^0-9.]/g, ''));
    if (!nameEs.trim()) { setError('El nombre es requerido.'); return; }
    if (isNaN(rawPrice) || rawPrice < 0) { setError('Precio inválido.'); return; }

    setSaving(true);
    setError(null);

    const priceCents = Math.round(rawPrice * 100);
    const data = {
      nameEs: nameEs.trim(),
      nameEn: nameEn.trim() || undefined,
      descriptionEs: descEs.trim() || undefined,
      descriptionEn: descEn.trim() || undefined,
      priceCents,
      emoji: emoji.trim() || undefined,
      isVegetarian,
      isGlutenFree,
      isLactoseFree,
      isSpicy,
      isPopular,
      ...(mode === 'create' ? { slug: slugify(nameEs.trim()), position: 0 } : {}),
    };

    if (mode === 'edit') {
      await props.onSave(data);
    } else {
      const ok = await props.onSave(data);
      if (!ok) { setError('Error al crear el plato. Intenta de nuevo.'); }
    }

    setSaving(false);
  };

  return (
    <div className="w-80 border-l border-line bg-white flex flex-col overflow-hidden shrink-0">
      <div className="px-5 py-4 border-b border-line flex items-center justify-between shrink-0">
        <div className="font-semibold text-sm">{mode === 'create' ? 'Nuevo plato' : 'Editar plato'}</div>
        <button onClick={onClose} className="text-muted hover:text-ink text-xl leading-none">×</button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        <div className="flex gap-3">
          <Field label="Emoji">
            <input
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="🍽️"
              className="form-field w-16 text-center text-xl"
              maxLength={4}
            />
          </Field>
          <Field label="Precio (RD$) *" className="flex-1">
            <input
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              inputMode="decimal"
              placeholder="350.00"
              className="form-field"
            />
          </Field>
        </div>

        <Field label="Nombre en español *">
          <input value={nameEs} onChange={(e) => setNameEs(e.target.value)} className="form-field" placeholder="Mangú con huevos" />
        </Field>

        <Field label="Nombre en inglés">
          <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="form-field" placeholder="Mashed plantains with eggs" />
        </Field>

        <Field label="Descripción (ES)">
          <textarea value={descEs} onChange={(e) => setDescEs(e.target.value)} rows={2} className="form-field resize-none" placeholder="Breve descripción..." />
        </Field>

        <Field label="Descripción (EN)">
          <textarea value={descEn} onChange={(e) => setDescEn(e.target.value)} rows={2} className="form-field resize-none" placeholder="Brief description..." />
        </Field>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Etiquetas</div>
          <div className="flex flex-wrap gap-2">
            <Tag active={isPopular} onClick={() => setIsPopular(!isPopular)} label="★ Popular" />
            <Tag active={isVegetarian} onClick={() => setIsVegetarian(!isVegetarian)} label="🌱 Vegetariano" />
            <Tag active={isSpicy} onClick={() => setIsSpicy(!isSpicy)} label="🌶 Picante" />
            <Tag active={isGlutenFree} onClick={() => setIsGlutenFree(!isGlutenFree)} label="Sin gluten" />
            <Tag active={isLactoseFree} onClick={() => setIsLactoseFree(!isLactoseFree)} label="Sin lactosa" />
          </div>
        </div>

        {error && <p className="text-xs text-danger bg-danger/10 rounded-lg px-3 py-2">{error}</p>}
      </div>

      <div className="p-5 border-t border-line shrink-0">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-ink text-white text-sm font-semibold disabled:opacity-50 transition-opacity"
        >
          {saving ? 'Guardando...' : mode === 'create' ? 'Crear plato' : 'Guardar cambios'}
        </button>
      </div>
    </div>
  );
}

// ─── Category modal ───────────────────────────────────────────────────────────

function CategoryModal({
  onSave,
  onClose,
}: {
  onSave: (nameEs: string, nameEn: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const [nameEs, setNameEs] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!nameEs.trim()) { setError('El nombre es requerido.'); return; }
    setSaving(true);
    const ok = await onSave(nameEs.trim(), nameEn.trim());
    if (!ok) { setError('Error al crear la categoría.'); setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
        <div className="px-6 py-4 border-b border-line flex items-center justify-between">
          <div className="font-semibold">Nueva categoría</div>
          <button onClick={onClose} className="text-muted hover:text-ink text-xl leading-none">×</button>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <Field label="Nombre en español *">
            <input
              autoFocus
              value={nameEs}
              onChange={(e) => setNameEs(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="form-field"
              placeholder="Desayunos"
            />
          </Field>
          <Field label="Nombre en inglés">
            <input
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="form-field"
              placeholder="Breakfasts"
            />
          </Field>
          {error && <p className="text-xs text-danger">{error}</p>}
        </div>
        <div className="px-6 pb-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-ink text-white text-sm font-semibold disabled:opacity-50"
          >
            {saving ? 'Creando...' : 'Crear categoría'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted block mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Tag({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
        active ? 'bg-ink text-white border-ink' : 'bg-bg-2 text-ink-2 border-line hover:border-ink'
      }`}
    >
      {label}
    </button>
  );
}
