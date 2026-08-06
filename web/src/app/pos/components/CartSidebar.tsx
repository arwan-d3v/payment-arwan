'use client'

import { useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import { submitCheckoutAction } from '@/app/actions/posCheckout';
import { toast } from 'sonner';
import { CheckoutModal } from './CheckoutModal';
import { ReceiptPrint, ReceiptData } from './ReceiptPrint';
import { useAuth } from '@/lib/contexts/AuthContext';

interface CartSidebarProps {
  tenantId: string;
  branchId: string;
  cashierId: string;
}

export function CartSidebar({ tenantId, branchId, cashierId }: CartSidebarProps) {
  const { items, updateQuantity, removeItem, clearCart, getCartTotal } = useCartStore();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  const handleCheckout = async (
    paymentMethod: 'CASH' | 'QRIS',
    customerData?: { customerName: string; customerPhone: string; notes: string }
  ) => {
    if (items.length === 0) return;
    
    setIsProcessing(true);
    
    // Map CartItem to TransactionItem format
    const transactionItems = items.map(item => ({
      productId: item.productId,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.price,
      unitCost: item.cost,
      subtotal: item.subtotal
    }));

    const result = await submitCheckoutAction({
      tenantId,
      branchId,
      cashierId,
      items: transactionItems,
      paymentMethod,
      ...customerData, // spread customerName, customerPhone, notes if they exist
    });

    if (result.success) {
      toast.success('Transaction Submitted', {
        description: `Waiting for Owner/Admin to verify the ${paymentMethod} payment.`
      });
      
      // Setup receipt data for printing if CASH (or QRIS if desired, but task says CASH)
      if (paymentMethod === 'CASH') {
        setReceiptData({
          invoiceId: (result as any).transactionId || 'CASH-' + Math.floor(Math.random() * 10000),
          tenantName: (user as any)?.tenantName || 'ArwanPay Store',
          customerName: customerData?.customerName,
          items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
          subtotal: getCartTotal(),
          total: getCartTotal(),
          paymentMethod: 'CASH',
          date: new Date(),
        });
        
        // Use a short timeout to let React render the receipt
        setTimeout(() => {
          window.print();
        }, 300);
      }

      clearCart();
      setIsModalOpen(false);
    } else {
      toast.error(result.error || 'Checkout failed.');
    }
    
    setIsProcessing(false);
  };

  return (
    <div className="w-full lg:w-96 bg-card flex flex-col h-full border-l border-border shadow-sm">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground flex items-center">
          <ShoppingCart className="mr-2" /> Current Order
        </h2>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart} className="text-muted-foreground hover:text-destructive">
            Clear
          </Button>
        )}
      </div>

      <ScrollArea className="flex-grow p-6">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground/70 mt-20">
            <ShoppingCart className="w-16 h-16 mb-4 opacity-20" />
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between items-start">
                <div className="flex-1 mr-4">
                  <h4 className="font-semibold text-foreground leading-tight mb-1">{item.name}</h4>
                  <p className="text-primary font-medium">Rp {item.price.toLocaleString('id-ID')}</p>
                  
                  <div className="flex items-center mt-2 space-x-2">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-full"
                      onClick={() => {
                        if (item.quantity > 1) {
                          updateQuantity(item.productId, item.quantity - 1);
                        } else {
                          removeItem(item.productId);
                        }
                      }}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="font-mono text-center w-6">{item.quantity}</span>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-full"
                      onClick={() => {
                        const result = updateQuantity(item.productId, item.quantity + 1);
                        if (!result.success) {
                          toast.error(result.message);
                        }
                      }}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground">Rp {item.subtotal.toLocaleString('id-ID')}</p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-muted-foreground/70 hover:text-destructive mt-1 h-auto p-1"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="p-6 bg-muted/30 border-t border-border">
        <div className="flex justify-between items-center mb-4 text-lg">
          <span className="text-muted-foreground font-medium">Total</span>
          <span className="text-2xl font-bold text-primary">
            Rp {getCartTotal().toLocaleString('id-ID')}
          </span>
        </div>
        <Button 
          className="w-full h-14 text-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
          disabled={items.length === 0 || isProcessing}
          onClick={() => setIsModalOpen(true)}
        >
          Pay / Checkout
        </Button>
      </div>

      <CheckoutModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleCheckout}
        totalAmount={getCartTotal()}
        isProcessing={isProcessing}
      />

      {receiptData && (
        <div className="hidden print:block absolute top-0 left-0 w-full h-full bg-white z-[9999]">
          <ReceiptPrint data={receiptData} />
        </div>
      )}
    </div>
  );
}
