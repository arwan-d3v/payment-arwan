import { adminDb } from '@/lib/firebase-admin';
import { Transaction } from '@/types/firestore';
import { LedgerClient } from './LedgerClient';
import { cookies } from 'next/headers';

export default async function LedgerPage() {
  const cookieStore = await cookies();
  const tenantId = cookieStore.get('tenantId')?.value || 'tenant_001';

  let invoices: Transaction[] = [];

  try {
    const snapshot = await adminDb
      .collection('transactions')
      .where('tenantId', '==', tenantId)
      .get();

    snapshot.forEach(doc => {
      const data = doc.data();
      // Show if it's PENDING (Cash/QRIS), UNPAID (Invoice), or if it's an INVOICE (to see history)
      if (data.status === 'PENDING' || data.status === 'UNPAID' || data.paymentMethod === 'INVOICE') {
        invoices.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt.toDate(),
        } as Transaction);
      }
    });

    invoices.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error('Error fetching ledger:', error);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Buku Besar (Ledger)</h2>
        <p className="text-muted-foreground">Manage your customer receivables, invoices, and payment statuses.</p>
      </div>

      <LedgerClient initialData={invoices} />
    </div>
  );
}
