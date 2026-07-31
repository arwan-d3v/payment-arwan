'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Transaction } from '@/types/firestore';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { approveTransactionAction } from '@/app/actions/posCheckout';
import { toast } from 'sonner';

interface RecentTransactionsProps {
  transactions: Transaction[];
  isPersonalMode: boolean;
}

export function RecentTransactions({ transactions, isPersonalMode }: RecentTransactionsProps) {
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const handleApprove = async (id: string) => {
    setApprovingId(id);
    const result = await approveTransactionAction(id);
    if (result.success) {
      toast.success('Transaction Verified', {
        description: 'Payment has been successfully approved.'
      });
    } else {
      toast.error(result.error || 'Failed to verify transaction');
    }
    setApprovingId(null);
  };

  return (
    <Card className={`col-span-1 lg:col-span-1 shadow-none rounded-2xl border-border bg-card ${isPersonalMode ? 'border-amber-100 bg-amber-50/10 dark:border-amber-900/30 dark:bg-amber-950/20' : ''}`}>
      <CardHeader>
        <CardTitle className="text-foreground font-mono">Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">No recent transactions.</div>
        ) : (
          <div className="space-y-4">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between border-b border-border/50 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-foreground line-clamp-1">
                    {t.items.map(i => i.name).join(', ')}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-muted-foreground">{format(t.createdAt, 'dd MMM, HH:mm')}</p>
                    <Badge 
                      variant="outline" 
                      className={`text-[10px] h-4 px-1.5 border-0 font-medium ${
                        t.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 
                        t.status === 'PENDING' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : ''
                      }`}
                    >
                      {t.status === 'PENDING' ? `${t.paymentMethod || 'PAYMENT'} PENDING` : t.status}
                    </Badge>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <p className={`font-bold font-mono ${isPersonalMode ? 'text-amber-700 dark:text-amber-500' : 'text-primary'}`}>
                    {formatCurrency(t.totalAmount)}
                  </p>
                  {isPersonalMode && t.status === 'COMPLETED' && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-500/70">
                      +{formatCurrency(t.totalAmount * 0.3)} Laba
                    </p>
                  )}
                  {t.status === 'PENDING' && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-6 text-[10px] px-2 mt-1 hover:bg-emerald-500 hover:text-white dark:hover:bg-emerald-600 border-emerald-200 dark:border-emerald-900"
                      onClick={() => handleApprove(t.id)}
                      disabled={approvingId === t.id}
                    >
                      <Check className="w-3 h-3 mr-1" />
                      {approvingId === t.id ? 'Verifying...' : 'Approve'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
