'use client';

import { Transaction } from '@/types/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Check, MessageCircle, ExternalLink, Trash2, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { approveTransactionAction, deleteTransactionAction, generateGroupedInvoiceAction } from '@/app/actions/posCheckout';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';

interface GroupedInvoiceItem {
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  createdAt: Date;
}

interface GroupedInvoice {
  id: string; // Used for React key, but we generate a real invoiceId for URL
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  createdAt: Date;
  paymentMethod: string;
  notes: string;
  status: string;
  originalIds: string[];
  items: GroupedInvoiceItem[];
}

export function LedgerClient({ initialData }: { initialData: Transaction[] }) {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState<Transaction[]>(initialData);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const toggleRow = (id: string) => {
    setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const groupedInvoices = useMemo(() => {
    const groups: Record<string, GroupedInvoice> = {};
    const walkIns: GroupedInvoice[] = [];

    transactions.forEach(tx => {
      const txItems = tx.items.map(item => ({ ...item, createdAt: tx.createdAt }));

      const name = tx.customerName?.trim();
      if (!name) {
        walkIns.push({
          id: tx.id,
          customerName: '',
          customerPhone: tx.customerPhone || '',
          totalAmount: tx.totalAmount,
          createdAt: tx.createdAt,
          paymentMethod: tx.paymentMethod || 'UNKNOWN',
          notes: tx.notes || '',
          status: tx.status,
          originalIds: [tx.id],
          items: txItems
        });
      } else {
        const key = name.toLowerCase();
        if (!groups[key]) {
          groups[key] = {
            id: tx.id,
            customerName: tx.customerName || '',
            customerPhone: tx.customerPhone || '',
            totalAmount: tx.totalAmount,
            createdAt: tx.createdAt,
            paymentMethod: tx.paymentMethod || 'UNKNOWN',
            notes: tx.notes || '',
            status: tx.status,
            originalIds: [tx.id],
            items: txItems
          };
        } else {
          const group = groups[key];
          group.originalIds.push(tx.id);
          group.id = tx.id; // Just use one of the IDs as a stable React key, don't comma-join
          group.totalAmount += tx.totalAmount;
          group.items.push(...txItems);
          if (tx.createdAt > group.createdAt) group.createdAt = tx.createdAt;
          if (group.paymentMethod !== tx.paymentMethod) group.paymentMethod = 'MULTIPLE';
          if (tx.notes && !group.notes.includes(tx.notes)) group.notes += (group.notes ? ' | ' : '') + tx.notes;
          if (tx.status !== 'COMPLETED') group.status = 'PENDING';
        }
      }
    });

    return [...Object.values(groups), ...walkIns].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [transactions]);


  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const handleMarkAsPaid = async (group: GroupedInvoice) => {
    setIsProcessing(group.id);
    let successCount = 0;

    for (const id of group.originalIds) {
      const result = await approveTransactionAction(id);
      if (result.success) successCount++;
    }

    if (successCount > 0) {
      toast.success('Invoice Paid', {
        description: `Successfully processed ${successCount} transactions.`
      });
      setTransactions(prev => prev.map(inv => group.originalIds.includes(inv.id) ? { ...inv, status: 'COMPLETED' } : inv));
    } else {
      toast.error('Failed to update invoices');
    }
    setIsProcessing(null);
  };

  const handleDelete = async (group: GroupedInvoice) => {
    if (!confirm('Are you sure you want to cancel and delete this transaction group? Stock will be restored.')) return;
    
    setIsProcessing(group.id);
    let successCount = 0;

    for (const id of group.originalIds) {
      const result = await deleteTransactionAction(id);
      if (result.success) successCount++;
    }

    if (successCount > 0) {
      toast.success('Transaction(s) Deleted', {
        description: `Successfully removed ${successCount} transactions and restored stock.`
      });
      setTransactions(prev => prev.filter(inv => !group.originalIds.includes(inv.id)));
    } else {
      toast.error('Failed to delete transactions');
    }
    setIsProcessing(null);
  };

  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState<string | null>(null);

  const getOrGenerateInvoiceId = async (group: GroupedInvoice): Promise<string | null> => {
    if (group.originalIds.length === 1) {
      return group.originalIds[0];
    }
    setIsGeneratingInvoice(group.id);
    const res = await generateGroupedInvoiceAction(group.originalIds, group.customerName, group.customerPhone, group.totalAmount);
    setIsGeneratingInvoice(null);
    if (res.success && res.invoiceId) {
      return res.invoiceId;
    }
    toast.error(res.error || 'Failed to generate invoice link');
    return null;
  };

  const handleSendWA = async (group: GroupedInvoice) => {
    if (!group.customerPhone) {
      toast.error('No phone number attached to this invoice');
      return;
    }

    const invoiceId = await getOrGenerateInvoiceId(group);
    if (!invoiceId) return;

    let phone = group.customerPhone.replace(/\D/g, '');
    if (phone.startsWith('0')) {
      phone = '62' + phone.substring(1);
    } else if (!phone.startsWith('62')) {
      phone = '62' + phone;
    }

    const host = window.location.origin;
    const invoiceUrl = `${host}/invoice/${invoiceId}`;
    const amount = formatCurrency(group.totalAmount);
    const customer = group.customerName || 'Bapak/Ibu';

    const message = `Halo ${customer},\n\nIni adalah faktur/invoice pembelian Anda dari *AR-STORE* sebesar *${amount}*.\n\nSilakan klik link berikut untuk melihat rincian dan instruksi pembayaran digital Anda:\n${invoiceUrl}\n\nTerima kasih atas kepercayaannya!`;
    const encodedMessage = encodeURIComponent(message);

    const waLink = `https://wa.me/${phone}?text=${encodedMessage}`;
    window.open(waLink, '_blank');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">{t('ledger.title')}</h2>
        <p className="text-muted-foreground">{t('ledger.desc')}</p>
      </div>

    <Card className="shadow-sm border-border bg-card">
      <CardHeader className="pb-0">
      </CardHeader>
      <CardContent>
        <div className="w-full text-sm">
          {/* Desktop Header */}
          <div className="hidden lg:grid grid-cols-[40px_2fr_2fr_1.5fr_1fr_1.5fr] gap-4 px-6 py-4 text-xs text-muted-foreground uppercase bg-muted/50 rounded-t-xl border-b border-border">
            <div></div>
            <div>Payee / Customer</div>
            <div>Method & Date</div>
            <div>Amount</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>
          
          <div className="flex flex-col divide-y divide-border/50">
            {groupedInvoices.length === 0 ? (
              <div className="px-6 py-8 text-center text-muted-foreground">
                No invoices found.
              </div>
            ) : (
              groupedInvoices.map((inv) => (
                <div key={inv.id} className="flex flex-col transition-colors hover:bg-muted/20">
                  {/* Main Row */}
                  <div className="flex flex-col lg:grid lg:grid-cols-[40px_2fr_2fr_1.5fr_1fr_1.5fr] gap-4 p-4 lg:px-6 lg:items-center">
                    {/* Mobile: Top header with status & amount */}
                    <div className="flex lg:hidden justify-between items-start mb-2">
                      <div className="flex flex-col">
                        <p className="font-semibold text-foreground flex items-center gap-2">
                          {inv.customerName || 'Regular Walk-in'}
                          {inv.originalIds.length > 1 && (
                            <Badge variant="outline" className="text-[10px] h-5 bg-primary/10 text-primary border-primary/20">
                              {inv.originalIds.length} Txs
                            </Badge>
                          )}
                        </p>
                        {inv.customerPhone && <p className="text-xs text-muted-foreground">{inv.customerPhone}</p>}
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-primary">{formatCurrency(inv.totalAmount)}</div>
                        <Badge 
                          variant="outline" 
                          className={`text-[10px] uppercase border-0 mt-1 ${
                            inv.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-destructive/10 text-destructive'
                          }`}
                        >
                          {inv.status}
                        </Badge>
                      </div>
                    </div>

                    {/* Desktop columns & Mobile extra details */}
                    <div className="hidden lg:block">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => toggleRow(inv.id)}>
                        {expandedRows[inv.id] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </Button>
                    </div>
                    
                    <div className="hidden lg:block">
                      <p className="font-semibold text-foreground flex items-center gap-2">
                        {inv.customerName || 'Regular Walk-in'}
                        {inv.originalIds.length > 1 && (
                          <Badge variant="outline" className="text-[10px] h-5 bg-primary/10 text-primary border-primary/20">
                            {inv.originalIds.length} Txs
                          </Badge>
                        )}
                      </p>
                      {inv.customerPhone && <p className="text-xs text-muted-foreground">{inv.customerPhone}</p>}
                    </div>

                    <div className="flex flex-row lg:flex-col justify-between lg:justify-start items-center lg:items-start text-xs lg:text-sm">
                      <div className="flex items-center gap-2 mb-0 lg:mb-1">
                        <Badge variant="secondary" className="text-[10px] uppercase font-bold">{inv.paymentMethod}</Badge>
                        <span className="font-medium text-foreground text-xs">{format(inv.createdAt, 'dd MMM, HH:mm')}</span>
                      </div>
                      {inv.notes && <p className="text-xs text-muted-foreground max-w-[200px] truncate">{inv.notes}</p>}
                    </div>

                    <div className="hidden lg:block font-mono font-bold text-primary">
                      {formatCurrency(inv.totalAmount)}
                    </div>

                    <div className="hidden lg:block">
                      <Badge 
                        variant="outline" 
                        className={`text-[10px] uppercase border-0 ${
                          inv.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        {inv.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap lg:justify-end gap-2 mt-3 lg:mt-0">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-2 border-primary/20 hover:bg-primary/10 text-primary flex-1 lg:flex-none"
                        onClick={async () => {
                          const invoiceId = await getOrGenerateInvoiceId(inv);
                          if (invoiceId) window.open(`/invoice/${invoiceId}`, '_blank');
                        }}
                        disabled={isGeneratingInvoice === inv.id}
                      >
                        {isGeneratingInvoice === inv.id ? <Loader2 size={14} className="mr-1 lg:mr-0 xl:mr-1 animate-spin" /> : <ExternalLink size={14} className="mr-1 lg:mr-0 xl:mr-1" />} 
                        <span className="lg:hidden xl:inline">View</span>
                      </Button>
                      
                      {inv.customerPhone && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-2 border-emerald-500/20 hover:bg-emerald-500/10 text-emerald-600 flex-1 lg:flex-none"
                          onClick={() => handleSendWA(inv)}
                          disabled={isGeneratingInvoice === inv.id}
                        >
                          <MessageCircle size={14} className="mr-1 lg:mr-0 xl:mr-1" /> <span className="lg:hidden xl:inline">WA</span>
                        </Button>
                      )}

                      {(inv.status === 'UNPAID' || inv.status === 'PENDING') && (
                        <>
                          <Button
                            size="sm"
                            className="h-8 px-2 flex-1 lg:flex-none"
                            onClick={() => handleMarkAsPaid(inv)}
                            disabled={isProcessing === inv.id}
                          >
                            <Check size={14} className="mr-1 lg:mr-0 xl:mr-1" />
                            <span className="lg:hidden xl:inline">{isProcessing === inv.id ? '...' : 'Approve'}</span>
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 px-2 border-destructive/20 hover:bg-destructive/10 text-destructive flex-1 lg:flex-none"
                            onClick={() => handleDelete(inv)}
                            disabled={isProcessing === inv.id}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </>
                      )}
                      
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 lg:hidden ml-auto" onClick={() => toggleRow(inv.id)}>
                        {expandedRows[inv.id] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Details Row */}
                  {expandedRows[inv.id] && (
                    <div className="bg-muted/10 border-t border-border/50 p-4 lg:px-6 lg:pl-[88px]">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Purchased Items Details</p>
                      <div className="space-y-3">
                        {inv.items.map((item, idx) => (
                          <div key={idx} className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-sm border-b border-border/30 pb-2 last:border-0 last:pb-0 gap-1 sm:gap-4">
                            <div>
                              <p className="font-medium text-foreground">{item.name}</p>
                              <p className="text-xs text-muted-foreground flex gap-3">
                                <span>{format(item.createdAt, 'dd MMM yyyy, HH:mm')}</span>
                                <span>{item.quantity} x {formatCurrency(item.unitPrice)}</span>
                              </p>
                            </div>
                            <p className="font-mono font-medium">{formatCurrency(item.subtotal)}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}
