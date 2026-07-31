'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface AuthContextType {
  isOwnerUnlocked: boolean;
  isInventoryUnlocked: boolean;
  unlockOwner: (pin: string) => boolean;
  unlockInventory: (pin: string) => boolean;
  lockWorkspace: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isOwnerUnlocked: false,
  isInventoryUnlocked: false,
  unlockOwner: () => false,
  unlockInventory: () => false,
  lockWorkspace: () => {},
  isLoading: true,
});

export const useAuth = () => useContext(AuthContext);

// HARDCODED PINS as requested (in real world these could be env vars)
const OWNER_PIN = '692139';
const INVENTORY_PIN = '951753';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState(false);
  const [isInventoryUnlocked, setIsInventoryUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load state from sessionStorage so it persists across reloads but clears when browser closes
    const storedOwner = sessionStorage.getItem('isOwnerUnlocked');
    const storedInv = sessionStorage.getItem('isInventoryUnlocked');
    if (storedOwner === 'true') setIsOwnerUnlocked(true);
    if (storedInv === 'true') setIsInventoryUnlocked(true);
    setIsLoading(false);
  }, []);

  const unlockOwner = (pin: string) => {
    if (pin === OWNER_PIN) {
      setIsOwnerUnlocked(true);
      setIsInventoryUnlocked(true); // Owner unlocks everything
      sessionStorage.setItem('isOwnerUnlocked', 'true');
      sessionStorage.setItem('isInventoryUnlocked', 'true');
      toast.success('Owner access granted');
      return true;
    }
    toast.error('Invalid PIN');
    return false;
  };

  const unlockInventory = (pin: string) => {
    if (pin === INVENTORY_PIN || pin === OWNER_PIN) {
      setIsInventoryUnlocked(true);
      sessionStorage.setItem('isInventoryUnlocked', 'true');
      toast.success('Inventory access granted');
      return true;
    }
    toast.error('Invalid PIN');
    return false;
  };

  const lockWorkspace = () => {
    setIsOwnerUnlocked(false);
    setIsInventoryUnlocked(false);
    sessionStorage.removeItem('isOwnerUnlocked');
    sessionStorage.removeItem('isInventoryUnlocked');
    toast.info('Workspace locked', { description: 'All secure modules require PIN to access.' });
  };

  return (
    <AuthContext.Provider value={{ 
      isOwnerUnlocked, 
      isInventoryUnlocked, 
      unlockOwner, 
      unlockInventory, 
      lockWorkspace,
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
}
