'use client';

import { useState } from 'react';

interface AddCategoryModalProps {
  restaurantId: string;
  existingCount: number;
  onClose: () => void;
  onCreated: () => void;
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

export function AddCategoryModal({
  restaurantId,
  existingCount,
  onClose,
  onCreated,
}: AddCategoryModalProps) {
  const [nameEs, setNameEs] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const slug = slugify(nameEs);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nameEs.trim() || !slug) return;

    setSaving(true);
    setError('');

    const res = await fetch('/api/menu/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        restaurantId,
        nameEs: nameEs.trim(),
        nameEn: nameEn.trim() || undefined,
        slug,
        position: existingCount,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: 'Error al crear' }));
      setError(data.error ?? 'Error al crear la categoria');
      setSaving(false);
      return;
    }

    onCreated();
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h2 className="text-lg font-bold text-ink mb-4">Nueva categoria</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Nombre (ES) *
            </label>
            <input
              type="text"
              value={nameEs}
              onChange={(e) => setNameEs(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="Ej: Bebidas"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1">
              Nombre (EN)
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="Ej: Drinks"
            />
          </div>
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
              disabled={saving || !nameEs.trim()}
              className="bg-accent text-white px-3 py-1.5 rounded-xl text-sm font-semibold hover:bg-[#0B6938] disabled:opacity-40"
            >
              {saving ? 'Creando...' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
