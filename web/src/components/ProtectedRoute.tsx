'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/contexts/AuthContext';
import { Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[]; // Kept for signature compatibility, used to determine which lock to show
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isOwnerUnlocked, isInventoryUnlocked, unlockOwner, unlockInventory, isLoading } = useAuth();
  const [pin, setPin] = useState('');
  
  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background text-foreground">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
      </div>
    );
  }

  const needsOwner = allowedRoles?.includes('OWNER') && !allowedRoles?.includes('INVENTORY') && !allowedRoles?.includes('CASHIER');
  const needsInventory = allowedRoles?.includes('INVENTORY');

  const isLocked = (needsOwner && !isOwnerUnlocked) || (needsInventory && !isInventoryUnlocked && !isOwnerUnlocked);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (needsOwner) {
      unlockOwner(pin);
    } else if (needsInventory) {
      unlockInventory(pin);
    }
    setPin(''); // clear on submit attempt
  };

  if (isLocked) {
    return (
      <div className="min-h-[80vh] w-full flex flex-col items-center justify-center bg-background p-6">
        <div className="w-[90%] max-w-[400px] min-w-[300px] bg-card border border-border p-8 rounded-2xl shadow-xl text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl mx-auto flex items-center justify-center mb-6">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Restricted Area</h2>
          <p className="text-muted-foreground text-sm mb-8">
            Please enter the {needsOwner ? 'Owner' : 'Inventory'} PIN to access this module.
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              type="password" 
              placeholder="Enter PIN" 
              className="text-center text-lg tracking-[0.5em] h-14 bg-background/50"
              value={pin}
              onChange={e => setPin(e.target.value)}
              autoFocus
              maxLength={6}
            />
            <Button type="submit" className="w-full h-12 text-lg font-semibold">
              Unlock
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
