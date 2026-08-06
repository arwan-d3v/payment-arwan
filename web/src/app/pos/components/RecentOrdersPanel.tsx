'use client'

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface RecentOrdersPanelProps {
  isOpen: boolean;
  onClose: () => void;
  tenantId: string;
  branchId: string;
}

export function RecentOrdersPanel({ isOpen, onClose, tenantId, branchId }: RecentOrdersPanelProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    const q = query(
      collection(db, 'transactions'),
      where('tenantId', '==', tenantId),
      where('branchId', '==', branchId),
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(data);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching recent orders:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isOpen, tenantId, branchId]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Recent Orders</DialogTitle>
          <DialogDescription>
            Last 10 transactions in this branch.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 -mx-4 px-4">
          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">
              No recent orders found.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-card border border-border rounded-lg p-4 shadow-sm flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs text-muted-foreground">{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className="text-xs text-muted-foreground">
                      {order.createdAt?.toDate ? format(order.createdAt.toDate(), 'dd/MM/yy HH:mm') : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="font-semibold">{formatCurrency(order.totalAmount || 0)}</div>
                      <div className="text-sm text-muted-foreground">{order.items?.length || 0} items</div>
                    </div>
                    <div className="text-xs font-medium uppercase px-2 py-1 bg-muted rounded-md">
                      {order.paymentMethod}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
