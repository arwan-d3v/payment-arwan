'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { UserDocument } from '@/types/firestore';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: FirebaseUser | null;
  userDoc: UserDocument | null;
  tenantId: string | null;
  branchId: string | null;
  isOwnerUnlocked: boolean;
  isInventoryUnlocked: boolean;
  unlockOwner: (pin: string) => boolean;
  unlockInventory: (pin: string) => boolean;
  lockWorkspace: () => void;
  isLoading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userDoc: null,
  tenantId: null,
  branchId: null,
  isOwnerUnlocked: false,
  isInventoryUnlocked: false,
  unlockOwner: () => false,
  unlockInventory: () => false,
  lockWorkspace: () => {},
  isLoading: true,
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

// HARDCODED PINS as requested (in real world these could be env vars)
const OWNER_PIN = '692139';
const INVENTORY_PIN = '951753';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userDoc, setUserDoc] = useState<UserDocument | null>(null);
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState(false);
  const [isInventoryUnlocked, setIsInventoryUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Fetch custom user document for tenantId and role
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setUserDoc({ id: docSnap.id, ...docSnap.data() } as UserDocument);
          } else {
            console.error("No user document found for UID:", currentUser.uid);
            toast.error("User profile not found. Please contact support.");
          }
        } catch (error) {
          console.error("Error fetching user document:", error);
        }
      } else {
        setUserDoc(null);
        // If not authenticated and not on public pages, redirect to login
        if (pathname !== '/' && pathname !== '/login' && !pathname.startsWith('/invoice/')) {
           router.push('/login');
        }
      }

      // Load PIN state from sessionStorage
      const storedOwner = sessionStorage.getItem('isOwnerUnlocked');
      const storedInv = sessionStorage.getItem('isInventoryUnlocked');
      if (storedOwner === 'true') setIsOwnerUnlocked(true);
      if (storedInv === 'true') setIsInventoryUnlocked(true);
      
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [pathname, router]);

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

  const logout = async () => {
    await auth.signOut();
    lockWorkspace();
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ 
      user,
      userDoc,
      tenantId: userDoc?.tenantId || null,
      branchId: userDoc?.branchId || null,
      isOwnerUnlocked, 
      isInventoryUnlocked, 
      unlockOwner, 
      unlockInventory, 
      lockWorkspace,
      isLoading,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}
