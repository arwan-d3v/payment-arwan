import { create } from 'zustand';

type InventoryMode = 'SELLER' | 'WAREHOUSE';

interface InventoryModeState {
  mode: InventoryMode;
  setMode: (mode: InventoryMode) => void;
  toggleMode: () => void;
}

export const useInventoryModeStore = create<InventoryModeState>((set) => ({
  mode: 'SELLER',
  setMode: (mode) => set({ mode }),
  toggleMode: () => set((state) => ({ mode: state.mode === 'SELLER' ? 'WAREHOUSE' : 'SELLER' })),
}));
