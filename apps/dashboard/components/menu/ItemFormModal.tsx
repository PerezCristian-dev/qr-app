'use client';

import { useState } from 'react';
import type { MenuWithCategories } from '@/lib/repositories/menu';

type MenuItem = MenuWithCategories[number]['items'][number];

interface ItemFormModalProps {
  restaurantId: string;
  categories: { id: string; nameEs: string }[];
  defaultCategoryId: string | null;
  editingItem: MenuItem | null;
  itemCount: number;
  onClose: () => void;
  onSaved: () => void;
}

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s]+/g, '-')
    .replace(/-+/g, '-');
}

function centsToDisplay(cents: number): string {
  const val = cents / 100;
  return val % 1 === 0 ? val.toString() : val.toFixed(2);
}

export function ItemFormModal({
  restaurantId,
  categories,
  defaultCategoryId,
  editingItem,
  itemCount,
  onClose,
  onSaved,
}: ItemFormModalProps) {
  const isEditing = !!editingItem;

  const [emoji, setEmoji] = useState(editingItem?.emoji ?? '');
  const [nameEs, setNameEs] = useState(editingItem?.nameEs ?? '');
  const [nameEn, setNameEn] = useState(editingItem?.nameEn ?? '');
  const [descriptionEs, setDescriptionEs] = useState(editingItem?.descriptionEs ?? '');
  const [priceStr, setPriceStr] = useState(
    editingItem ? centsToDisplay(editingItem.priceCents) : '',
  );
  const [categoryId, setCategoryId] = useState(
    editingItem?.categoryId ?? defaultCategoryId ?? '',
  );
  const [isVegetarian, setIsVegetarian] = useState(editingItem?.isVegetarian ?? false);
  const [isGlutenFree, setIsGlutenFree] = useState(editingItem?.isGlutenFree ?? false);
  const [isLactoseFree, setIsLactoseFree] = useState(editingItem?.isLactoseFree ?? false);
  const [isSpicy, setIsSpicy] = useState(editingItem?.isSpicy ?? false);
  const [isPopular, setIsPopular] = useState(editingItem?.isPopular ?? false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const slug = slugify(nameEs);
  const priceCents = Math.round(parseFloat(priceStr || '0') * 100);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nameEs.trim() || !categoryId || priceCents < 0) return;

    setSaving(true);
    setError('');

    if (isEditing) {
      const res = await fetch(`/api/menu/items/${editingItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId,
          nameEs: nameEs.trim(),
          nameEn: nameEn.trim() || undefined,
          descriptionEs: descriptionEs.trim() || undefined,
          priceCents,
          emoji: emoji.trim() || undefined,
          isVegetarian,
          isGlutenFree,
          isLactoseFree,
          isSpicy,
          isPopular,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Error al guardar' }));
        setError(data.error ?? 'Error al guardar');
        setSaving(false);
        return;
      }
    } else {
      const res = await fetch('/api/menu/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId,
          categoryId,
          slug,
          nameEs: nameEs.trim(),
          nameEn: nameEn.trim() || undefined,
          descriptionEs: descriptionEs.trim() || undefined,
          priceCents,
          emoji: emoji.trim() || undefined,
          isVegetarian,
          isGlutenFree,
          isLactoseFree,
          isSpicy,
          isPopular,
          position: itemCount,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Error al crear' }));
        setError(data.error ?? 'Error al crear el plato');
        setSaving(false);
        return;
      }
    }

    onSaved();
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-auto">
        <h2 className="text-lg font-bold text-ink mb-4">
          {isEditing ? 'Editar plato' : 'Nuevo plato'}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {/* Emoji */}
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Emoji</label>
            <input
              type="text"
              value={emoji}
              onChange={(e) => setEmoji(e.target.value.slice(0, 2))}
              className="w-20 border border-line rounded-xl px-3 py-2 text-center text-lg focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="🍔"
            />
          </div>

          {/* Name ES */}
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Nombre (ES) *
            </label>
            <input
              type="text"
              value={nameEs}
              onChange={(e) => setNameEs(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="Ej: Hamburguesa clasica"
              required
            />
          </div>

          {/* Name EN */}
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Nombre (EN)
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="Ej: Classic burger"
            />
          </div>

          {/* Description ES */}
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Descripcion (ES)
            </label>
            <textarea
              value={descriptionEs}
              onChange={(e) => setDescriptionEs(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 resize-none"
              rows={2}
              placeholder="Breve descripcion del plato"
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Precio (RD$) *
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value.replace(/[^0-9.]/g, ''))}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="525"
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Categoria *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              required
            >
              <option value="">Seleccionar...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nameEs}
                </option>
              ))}
            </select>
          </div>

          {/* Slug (read-only, only for new items) */}
          {!isEditing && (
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                Slug (auto)
              </label>
              <input
                type="text"
                value={slug}
                readOnly
                className="w-full border border-line rounded-xl px-3 py-2 text-sm bg-bg-2 text-muted"
              />
            </div>
          )}

          {/* Tags */}
          <fieldset className="border border-line rounded-xl p-3">
            <legend className="text-xs font-medium text-muted px-1">Etiquetas</legend>
            <div className="grid grid-cols-2 gap-2">
              <Checkbox label="Vegetariano" checked={isVegetarian} onChange={setIsVegetarian} />
              <Checkbox label="Sin gluten" checked={isGlutenFree} onChange={setIsGlutenFree} />
              <Checkbox label="Sin lactosa" checked={isLactoseFree} onChange={setIsLactoseFree} />
              <Checkbox label="Picante" checked={isSpicy} onChange={setIsSpicy} />
              <Checkbox label="Popular" checked={isPopular} onChange={setIsPopular} />
            </div>
          </fieldset>

          {error && (
            <p className="text-xs text-red-600">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border border-line px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-bg-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !nameEs.trim() || !categoryId}
              className="bg-accent text-white px-3 py-1.5 rounded-xl text-sm font-semibold hover:bg-[#0B6938] disabled:opacity-40"
            >
              {saving ? 'Guardando...' : isEditing ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink/80 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded border-line text-accent focus:ring-accent/30"
      />
      {label}
    </label>
  );
}
