'use client'

import { useState } from 'react';
import { ProductGrid } from './components/ProductGrid';
import { CartSidebar } from './components/CartSidebar';
import { useCartStore } from '@/store/useCartStore';
import { ShoppingCart, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/contexts/AuthContext';

export default function POSPage() {
  const { tenantId, branchId, user } = useAuth();

  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const { items, getCartTotal } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (!tenantId) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-[100dvh] bg-background overflow-hidden font-sans relative">
      {/* Left Panel: ProductGrid (always visible on desktop, visible on mobile if cart is closed) */}
      <main className={`flex-1 overflow-hidden h-full ${isMobileCartOpen ? 'hidden lg:block' : 'block'}`}>
        <ProductGrid tenantId={tenantId} branchId={branchId || 'branch_001'} />
      </main>

      {/* Right Panel: Cart Sidebar */}
      <aside className={`
        ${isMobileCartOpen ? 'flex' : 'hidden'} 
        lg:flex flex-col w-full lg:w-[400px] xl:w-[450px] h-full absolute lg:static top-0 left-0 z-50 bg-background
      `}>
        {/* Mobile close button for Cart */}
        {isMobileCartOpen && (
          <div className="lg:hidden p-4 bg-card border-b border-border flex justify-between items-center shrink-0">
            <span className="font-bold text-lg">Your Cart</span>
            <Button variant="ghost" size="icon" onClick={() => setIsMobileCartOpen(false)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        )}
        <div className="flex-1 overflow-hidden">
          <CartSidebar 
            tenantId={tenantId} 
            branchId={branchId || 'branch_001'} 
            cashierId={user?.uid || 'user_cashier_001'} 
          />
        </div>
      </aside>

      {/* Mobile Floating Cart Button */}
      {!isMobileCartOpen && (
        <div className="lg:hidden absolute bottom-6 left-4 right-4 z-40">
          <Button 
            className="w-full h-16 bg-primary text-primary-foreground shadow-2xl rounded-2xl text-lg font-semibold flex justify-between items-center px-6"
            onClick={() => setIsMobileCartOpen(true)}
          >
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-6 h-6" />
              <div className="flex flex-col items-start">
                <span className="text-sm font-normal opacity-80 leading-tight">View Cart</span>
                <span className="leading-tight">{totalItems} items</span>
              </div>
            </div>
            <span className="text-xl">Rp {getCartTotal().toLocaleString('id-ID')}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
