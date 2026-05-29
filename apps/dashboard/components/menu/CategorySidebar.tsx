'use client';

import type { MenuWithCategories } from '@/lib/repositories/menu';

interface CategorySidebarProps {
  categories: MenuWithCategories;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function CategorySidebar({ categories, selectedId, onSelect }: CategorySidebarProps) {
  return (
    <aside className="w-60 shrink-0 border-r border-line bg-white overflow-auto">
      <div className="p-3">
        <div className="text-xs font-semibold text-muted uppercase tracking-wide px-3 py-2">
          Categorias
        </div>
        <nav className="flex flex-col gap-0.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className={`flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                selectedId === cat.id
                  ? 'bg-accent/10 text-accent'
                  : 'text-ink/70 hover:bg-bg-2'
              }`}
            >
              <span className="truncate">{cat.nameEs}</span>
              <span
                className={`text-xs rounded-full px-1.5 py-0.5 ${
                  selectedId === cat.id
                    ? 'bg-accent/20 text-accent'
                    : 'bg-bg-2 text-muted'
                }`}
              >
                {cat.items.length}
              </span>
            </button>
          ))}
          {categories.length === 0 && (
            <p className="px-3 py-4 text-xs text-muted">
              Sin categorias. Crea una para empezar.
            </p>
          )}
        </nav>
      </div>
    </aside>
  );
}
