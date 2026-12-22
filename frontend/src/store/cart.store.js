import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      orderType: null, // 'DINE_IN' | 'DELIVERY'
      qrToken: null,
      tableNumber: null,

      setOrderContext: (orderType, qrToken = null, tableNumber = null) => {
        set({ orderType, qrToken, tableNumber, items: [] });
      },

      addItem: (menuItem, quantity = 1, notes = '') => {
        const { items } = get();
        const existing = items.find((i) => i.menuItemId === menuItem.id && i.notes === notes);
        if (existing) {
          set({
            items: items.map((i) =>
              i.menuItemId === menuItem.id && i.notes === notes
                ? { ...i, quantity: i.quantity + quantity }
                : i
            ),
          });
        } else {
          set({
            items: [...items, {
              menuItemId: menuItem.id,
              name: menuItem.name,
              price: menuItem.price,
              image: menuItem.image,
              quantity,
              notes,
            }],
          });
        }
      },

      updateQuantity: (menuItemId, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.menuItemId !== menuItemId) });
        } else {
          set({ items: get().items.map((i) => i.menuItemId === menuItemId ? { ...i, quantity } : i) });
        }
      },

      removeItem: (menuItemId) => {
        set({ items: get().items.filter((i) => i.menuItemId !== menuItemId) });
      },

      clearCart: () => set({ items: [], orderType: null, qrToken: null, tableNumber: null }),
    }),
    { name: 'gh-cart' }
  )
);
