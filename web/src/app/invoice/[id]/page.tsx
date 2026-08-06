import { adminDb } from '@/lib/firebase-admin';
import { notFound } from 'next/navigation';
import { Transaction, TransactionItem } from '@/types/firestore';
import { format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import { Badge } from '@/components/ui/badge';
import { Receipt, CreditCard, Banknote, FileText, QrCode, ShieldCheck, Cpu } from 'lucide-react';
import Image from 'next/image';

import { PrintButton } from '../components/PrintButton';

export const metadata = {
  title: 'Digital Invoice | AR-CASHIER',
};

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
}

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const transactions: Transaction[] = [];
  let invoiceData: any = null;

  let tenantData: any = null;

  try {
    // Check if it's a grouped invoice
    const invoiceSnap = await adminDb.collection('invoices').doc(id).get();
    
    if (invoiceSnap.exists) {
      invoiceData = { id: invoiceSnap.id, ...invoiceSnap.data() };
      for (const txId of invoiceData.transactionIds || []) {
        const docSnap = await adminDb.collection('transactions').doc(txId).get();
        if (docSnap.exists) {
          const data = { id: docSnap.id, ...docSnap.data() } as Transaction;
          if ((data.createdAt as any).toDate) {
            data.createdAt = (data.createdAt as any).toDate();
          } else if ((data.createdAt as any)._seconds) {
            data.createdAt = new Date((data.createdAt as any)._seconds * 1000);
          }
          transactions.push(data);
        }
      }
    } else {
      // It might be a single transaction ID
      const docSnap = await adminDb.collection('transactions').doc(id).get();
      if (docSnap.exists) {
        const data = { id: docSnap.id, ...docSnap.data() } as Transaction;
        if ((data.createdAt as any).toDate) {
          data.createdAt = (data.createdAt as any).toDate();
        } else if ((data.createdAt as any)._seconds) {
          data.createdAt = new Date((data.createdAt as any)._seconds * 1000);
        }
        transactions.push(data);
      }
    }

    if (transactions.length > 0) {
      const tenantSnap = await adminDb.collection('tenants').doc(transactions[0].tenantId).get();
      if (tenantSnap.exists) {
        tenantData = tenantSnap.data();
      }
    }
  } catch (error) {
    console.error('Error fetching invoice:', error);
  }

  if (transactions.length === 0) {
    notFound();
  }

  // Sort by date descending to get the latest as the primary
  transactions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  const primaryTx = transactions[0];

  // Combine items and sum amount
  const combinedItems: TransactionItem[] = [];
  let totalAmount = 0;
  let hasPending = false;
  let hasUnpaid = false;
  let paymentMethods = new Set<string>();

  transactions.forEach(tx => {
    totalAmount += tx.totalAmount;
    tx.items.forEach(item => combinedItems.push({
      ...item,
      // @ts-ignore - inject tx date for UI display
      _txDate: tx.createdAt
    }));
    paymentMethods.add(tx.paymentMethod || 'UNKNOWN');
    if (tx.status === 'PENDING') hasPending = true;
    if (tx.status === 'UNPAID') hasUnpaid = true;
  });

  const overallStatus = hasUnpaid ? 'UNPAID' : (hasPending ? 'PENDING' : 'COMPLETED');
  const isUnpaid = overallStatus === 'UNPAID';
  const isPending = overallStatus === 'PENDING';
  const isCompleted = overallStatus === 'COMPLETED';

  // For display, format date to GMT+8
  const latestDateStr = formatInTimeZone(primaryTx.createdAt, 'Asia/Makassar', 'dd MMM yyyy, HH:mm') + ' WITA';

  return (
    <div className="min-h-screen w-full bg-[#0A0F1C] text-slate-200 flex flex-col items-center justify-center p-4 font-sans antialiased relative overflow-x-hidden">
      
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-[95%] max-w-[500px] bg-[#111827]/80 backdrop-blur-xl border border-slate-800 shadow-2xl rounded-3xl overflow-hidden relative z-10 shrink-0 mt-8 mb-4">
        
        {/* Header - Futuristic Design */}
        <div className="bg-gradient-to-b from-[#1E293B] to-[#111827] p-8 text-center relative border-b border-slate-800">
          <div className="absolute top-4 right-4">
            <Badge 
              variant="outline" 
              className={`border uppercase tracking-widest text-[10px] font-bold px-3 py-1 rounded-full ${
                isCompleted ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                isUnpaid ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' :
                'bg-amber-500/10 text-amber-400 border-amber-500/30'
              } shadow-[0_0_15px_rgba(0,0,0,0.2)]`}
            >
              {overallStatus}
            </Badge>
          </div>

          {tenantData?.logoUrl ? (
            <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(79,70,229,0.4)] overflow-hidden bg-white">
              <img src={tenantData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]">
              <Cpu size={32} />
            </div>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
            {tenantData?.name || 'AR-STORE'}
          </h1>
          <p className="text-sm text-slate-400 mt-1 uppercase tracking-widest">Digital E-Receipt</p>
          {tenantData?.address && (
            <p className="text-xs text-slate-500 mt-2">{tenantData.address}</p>
          )}
          {tenantData?.phone && (
            <p className="text-xs text-slate-500 mt-1">CS: {tenantData.phone}</p>
          )}
        </div>

        {/* Customer Details */}
        {(invoiceData?.customerName || primaryTx.customerName) && (
          <div className="px-8 py-6 border-b border-slate-800 bg-[#1E293B]/30">
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-2 flex items-center gap-2">
              <ShieldCheck size={14} className="text-blue-400" /> Billed To
            </p>
            <p className="font-semibold text-xl text-slate-100">{invoiceData?.customerName || primaryTx.customerName}</p>
            {(invoiceData?.customerPhone || primaryTx.customerPhone) && <p className="text-sm text-slate-400 font-mono mt-1">{invoiceData?.customerPhone || primaryTx.customerPhone}</p>}
          </div>
        )}

        {/* Transaction Info */}
        <div className="px-8 py-6 flex justify-between text-sm border-b border-slate-800">
          <div>
            <p className="text-slate-500 mb-1 uppercase tracking-wider text-[10px] font-bold">Latest Timestamp</p>
            <p className="font-mono text-slate-300">{latestDateStr}</p>
          </div>
          <div className="text-right">
            <p className="text-slate-500 mb-1 uppercase tracking-wider text-[10px] font-bold">Method</p>
            <p className="font-medium flex items-center justify-end gap-1 text-slate-300">
              {Array.from(paymentMethods).join(' & ')}
            </p>
          </div>
        </div>

        {/* Items List */}
        <div className="px-8 py-6">
          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-4">Transaction Payload</p>
          <div className="space-y-4">
            {combinedItems.map((item: any, index) => (
              <div key={index} className="flex justify-between items-start group">
                <div className="flex-1 pr-4">
                  <p className="font-medium text-slate-200 group-hover:text-blue-400 transition-colors">{item.name}</p>
                  <p className="text-xs text-slate-500 font-mono flex items-center gap-2 mt-1">
                    <span>{formatInTimeZone(item._txDate, 'Asia/Makassar', 'dd MMM, HH:mm')}</span>
                    <span className="text-slate-600">|</span>
                    <span>{item.quantity} x {formatCurrency(item.unitPrice)}</span>
                  </p>
                </div>
                <p className="font-mono font-medium text-slate-300">{formatCurrency(item.subtotal)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Total & Payment Instruction */}
        <div className="px-8 py-6 bg-gradient-to-t from-[#111827] to-[#1E293B]/50">
          <div className="flex justify-between items-center mb-6">
            <p className="font-bold text-lg text-slate-400">Total Due</p>
            <p className="font-mono text-3xl font-bold text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
              {formatCurrency(totalAmount)}
            </p>
          </div>

          {(isUnpaid || (isPending && paymentMethods.has('QRIS'))) && (
            <div className="mt-6 p-6 bg-[#0F172A] rounded-2xl border border-slate-800 flex flex-col items-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <p className="text-sm font-semibold text-center mb-4 text-blue-300 uppercase tracking-widest flex items-center gap-2">
                <QrCode size={16} /> Scan to Initialize Payment
              </p>
              <div className="relative w-48 h-48 rounded-xl overflow-hidden mb-4 border-2 border-blue-500/30 p-2 bg-white">
                <div className="relative w-full h-full">
                  <Image 
                    src="/pictures/qris.jpeg" 
                    alt="QRIS Payment Code" 
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                </div>
              </div>
              <p className="text-xs text-center text-slate-400 max-w-[250px]">
                Capture and upload this matrix code into your mobile banking or e-wallet application.
              </p>
            </div>
          )}

          {isCompleted && (
            <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center gap-3 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.1)]">
              <CreditCard size={20} />
              <span className="font-semibold text-sm uppercase tracking-wider">Transaction Verified</span>
            </div>
          )}
        </div>

        {/* Legal & Custom Footers */}
        <div className="px-8 py-6 bg-[#0B0F19] border-t border-slate-800 text-center space-y-2">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
            RESI/INVOICE ini merupakan bukti tagihan atau pembayran yang sah
          </p>
          <div className="w-12 h-px bg-slate-800 mx-auto my-3" />
          <p className="text-xs font-semibold text-blue-400/80 uppercase tracking-widest">
            Powered by AR-CASHIER
          </p>
        </div>
      </div>

      <PrintButton />
    </div>
  );
}
