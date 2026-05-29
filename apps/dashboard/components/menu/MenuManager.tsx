'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { MenuWithCategories } from '@/lib/repositories/menu';
import { CategorySidebar } from './CategorySidebar';
import { ItemCard } from './ItemCard';
import { AddCategoryModal } from './AddCategoryModal';
import { ItemFormModal } from './ItemFormModal';

type MenuItem = MenuWithCategories[number]['items'][number];

interface MenuManagerProps {
  initialMenu: MenuWithCategories;
  restaurantId: string;
  tenantId: string;
  canEdit: boolean;
}

export function MenuManager({ initialMenu, restaurantId, canEdit }: MenuManagerProps) {
  const router = useRouter();
  const [menu, setMenu] = useState(initialMenu);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    menu[0]?.id ?? null,
  );
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const selectedCategory = menu.find((c) => c.id === selectedCategoryId);
  const items = selectedCategory?.items ?? [];

  async function handleToggleStock(itemId: string) {
    // Optimistic update
    setMenu((prev) =>
      prev.map((cat) => ({
        ...cat,
        items: cat.items.map((item) =>
          item.id === itemId
            ? { ...item, isOutOfStock: !item.isOutOfStock }
            : item,
        ),
      })),
    );

    const res = await fetch(`/api/menu/items/${itemId}/toggle-stock`, {
      method: 'POST',
    });

    if (!res.ok) {
      // Revert on failure
      setMenu((prev) =>
        prev.map((cat) => ({
          ...cat,
          items: cat.items.map((item) =>
            item.id === itemId
              ? { ...item, isOutOfStock: !item.isOutOfStock }
              : item,
          ),
        })),
      );
    }
  }

  function handleCategoryCreated() {
    setShowCategoryModal(false);
    router.refresh();
  }

  function handleItemSaved() {
    setShowItemModal(false);
    setEditingItem(null);
    router.refresh();
  }

  function handleEditItem(item: MenuItem) {
    setEditingItem(item);
    setShowItemModal(true);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-line">
        <h1 className="text-xl font-bold tracking-tight text-ink">Menu</h1>
        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCategoryModal(true)}
              className="border border-line px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-bg-2"
            >
              + Categoria
            </button>
            <button
              onClick={() => {
                setEditingItem(null);
                setShowItemModal(true);
              }}
              disabled={!selectedCategoryId}
              className="bg-accent text-white px-3 py-1.5 rounded-xl text-sm font-semibold hover:bg-[#0B6938] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              + Plato
            </button>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Category sidebar */}
        <CategorySidebar
          categories={menu}
          selectedId={selectedCategoryId}
          onSelect={setSelectedCategoryId}
        />

        {/* Item grid */}
        <div className="flex-1 overflow-auto p-6">
          {items.length === 0 ? (
            <div className="text-center py-16 text-muted text-sm">
              {selectedCategory
                ? 'No hay platos en esta categoria. Agrega uno con el boton "+ Plato".'
                : 'Selecciona o crea una categoria para empezar.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  canEdit={canEdit}
                  onToggleStock={() => handleToggleStock(item.id)}
                  onEdit={() => handleEditItem(item)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showCategoryModal && (
        <AddCategoryModal
          restaurantId={restaurantId}
          existingCount={menu.length}
          onClose={() => setShowCategoryModal(false)}
          onCreated={handleCategoryCreated}
        />
      )}

      {showItemModal && (
        <ItemFormModal
          restaurantId={restaurantId}
          categories={menu.map((c) => ({ id: c.id, nameEs: c.nameEs }))}
          defaultCategoryId={selectedCategoryId}
          editingItem={editingItem}
          itemCount={items.length}
          onClose={() => {
            setShowItemModal(false);
            setEditingItem(null);
          }}
          onSaved={handleItemSaved}
        />
      )}
    </div>
  );
}
