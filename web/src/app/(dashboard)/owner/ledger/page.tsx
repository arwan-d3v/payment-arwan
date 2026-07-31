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

    snapshot.forEach((doc: any) => {
      const data = doc.data();
      // Show if it's PENDING (Cash/QRIS), UNPAID (Invoice), or if it's an INVOICE (to see history)
      if (data.status === 'PENDING' || data.status === 'UNPAID' || data.paymentMethod === 'INVOICE') {
        let parsedDate = new Date();
        if (data.createdAt) {
          if (typeof data.createdAt.toDate === 'function') {
            parsedDate = data.createdAt.toDate();
          } else {
            parsedDate = new Date(data.createdAt);
          }
        }
        
        invoices.push({
          ...data,
          id: doc.id,
          createdAt: parsedDate,
        } as Transaction);
      }
    });

    invoices.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch (error) {
    console.error('Error fetching ledger:', error);
  }

  return (
    <div className="w-full">
      <LedgerClient initialData={invoices} />
    </div>
  );
}
