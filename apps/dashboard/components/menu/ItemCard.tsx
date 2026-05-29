'use client';

import type { MenuWithCategories } from '@/lib/repositories/menu';

type MenuItem = MenuWithCategories[number]['items'][number];

interface ItemCardProps {
  item: MenuItem;
  canEdit: boolean;
  onToggleStock: () => void;
  onEdit: () => void;
}

function formatPrice(cents: number): string {
  const pesos = cents / 100;
  return `RD$${pesos.toLocaleString('es-DO', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function ItemCard({ item, canEdit, onToggleStock, onEdit }: ItemCardProps) {
  const tags: string[] = [];
  if (item.isVegetarian) tags.push('Vegetariano');
  if (item.isGlutenFree) tags.push('Sin gluten');
  if (item.isLactoseFree) tags.push('Sin lactosa');
  if (item.isSpicy) tags.push('Picante');
  if (item.isPopular) tags.push('Popular');

  return (
    <div
      className={`bg-white rounded-2xl border border-line p-4 shadow-sm flex flex-col ${
        item.isOutOfStock ? 'opacity-60' : ''
      }`}
    >
      {/* Emoji */}
      {item.emoji && (
        <div className="text-3xl text-center mb-2">{item.emoji}</div>
      )}

      {/* Name */}
      <h3 className="text-sm font-semibold text-ink truncate">{item.nameEs}</h3>

      {/* Price */}
      <div className="text-sm font-bold text-accent mt-1">
        {formatPrice(item.priceCents)}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 text-[10px] font-medium bg-bg-2 text-muted rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Out of stock badge */}
      {item.isOutOfStock && (
        <div className="mt-2 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full w-fit">
          Agotado
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-auto pt-3">
        <button
          onClick={onToggleStock}
          className={`text-xs px-2 py-1 rounded-lg font-medium transition-colors ${
            item.isOutOfStock
              ? 'bg-accent/10 text-accent hover:bg-accent/20'
              : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
          }`}
        >
          {item.isOutOfStock ? 'Hay stock' : 'No hay'}
        </button>
        {canEdit && (
          <button
            onClick={onEdit}
            className="text-xs px-2 py-1 rounded-lg font-medium border border-line text-ink/70 hover:bg-bg-2 transition-colors"
          >
            Editar
          </button>
        )}
      </div>
    </div>
  );
}
