import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, size, color, qty = 1) => {
        const key = `${product._id}-${size}-${color}`;
        const existing = get().items.find((i) => i.key === key);
        if (existing) {
          set((s) => ({
            items: s.items.map((i) =>
              i.key === key ? { ...i, quantity: i.quantity + qty } : i
            ),
          }));
        } else {
          set((s) => ({
            items: [
              ...s.items,
              {
                key,
                product,
                size,
                color,
                quantity: qty,
                price: product.price,
              },
            ],
          }));
        }
      },

      removeItem: (key) =>
        set((s) => ({ items: s.items.filter((i) => i.key !== key) })),

      updateQty: (key, qty) => {
        if (qty < 1) return get().removeItem(key);
        set((s) => ({
          items: s.items.map((i) => (i.key === key ? { ...i, quantity: qty } : i)),
        }));
      },

      clearCart: () => set({ items: [] }),

      get total() {
        return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      },

      get count() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },
    }),
    { name: 'ecommerce-cart' }
  )
);
