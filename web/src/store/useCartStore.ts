import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  cost: number;
  quantity: number;
  subtotal: number;
  stockCount: number; // Keep track of available stock to prevent over-adding
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'subtotal'>) => { success: boolean; message?: string };
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => { success: boolean; message?: string };
  clearCart: () => void;
  getCartTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
  items: [],
  addItem: (newItem) => {
    let result = { success: true, message: 'Added to cart' };
    set((state) => {
      const existingItemIndex = state.items.findIndex((item) => item.productId === newItem.productId);
      
      if (existingItemIndex >= 0) {
        const existingItem = state.items[existingItemIndex];
        const newQuantity = existingItem.quantity + newItem.quantity;
        
        if (newQuantity > newItem.stockCount) {
          result = { success: false, message: 'Not enough stock available' };
          return state; // Do not update state
        }
        
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex] = {
          ...existingItem,
          quantity: newQuantity,
          subtotal: newQuantity * existingItem.price,
        };
        return { items: updatedItems };
      }
      
      if (newItem.quantity > newItem.stockCount) {
        result = { success: false, message: 'Not enough stock available' };
        return state;
      }
      
      return {
        items: [
          ...state.items,
          { ...newItem, subtotal: newItem.quantity * newItem.price },
        ],
      };
    });
    return result;
  },
  removeItem: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.productId !== id),
    }));
  },
  updateQuantity: (id, quantity) => {
    let result: { success: boolean; message?: string } = { success: true };
    set((state) => {
      const existingItemIndex = state.items.findIndex((item) => item.productId === id);
      if (existingItemIndex === -1) return state;
      
      const existingItem = state.items[existingItemIndex];
      if (quantity > existingItem.stockCount) {
        result = { success: false, message: 'Not enough stock available' };
        return state;
      }
      
      const updatedItems = [...state.items];
      updatedItems[existingItemIndex] = {
        ...existingItem,
        quantity,
        subtotal: quantity * existingItem.price,
      };
      
      return { items: updatedItems };
    });
    return result;
  },
  clearCart: () => set({ items: [] }),
  getCartTotal: () => {
    return get().items.reduce((total, item) => total + item.subtotal, 0);
  },
}),
{
  name: 'ar-cashier-cart', // unique name for localStorage key
}
));
