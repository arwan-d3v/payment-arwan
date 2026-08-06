'use server'

import { processCheckout } from '@/lib/actions/checkout';
import { TransactionItem } from '@/types/firestore';
import { adminDb } from '@/lib/firebase-admin';

export async function submitCheckoutAction(params: {
  tenantId: string;
  branchId: string;
  cashierId: string;
  items: TransactionItem[];
  paymentMethod: 'CASH' | 'QRIS' | 'INVOICE';
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}) {
  try {
    const result = await processCheckout(params);
    return result;
  } catch (error: any) {
    return { success: false, error: error.message || 'An unknown error occurred during checkout' };
  }
}

export async function approveTransactionAction(transactionId: string) {
  try {
    await adminDb.collection('transactions').doc(transactionId).update({
      status: 'COMPLETED',
      updatedAt: new Date()
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to approve transaction' };
  }
}

export async function deleteTransactionAction(transactionId: string) {
  try {
    await adminDb.runTransaction(async (transaction: any) => {
      const txRef = adminDb.collection('transactions').doc(transactionId);
      const txDoc = await transaction.get(txRef);

      if (!txDoc.exists) {
        throw new Error('Transaction not found');
      }

      const txData = txDoc.data();
      const items = txData?.items || [];
      const tenantId = txData?.tenantId;
      const branchId = txData?.branchId;

      // 1. Read product stocks
      const productRefs = items.map((item: any) => adminDb.collection('products').doc(item.productId));
      const productDocs = productRefs.length > 0 ? await transaction.getAll(...productRefs) : [];

      // 2. Restore stocks and write logs
      productDocs.forEach((pDoc: any, index: number) => {
        if (pDoc.exists) {
          const item = items[index];
          const data = pDoc.data() as any;
          const currentStock = data?.stockCount || 0;
          const currentSoldCount = data?.soldCount || 0;
          transaction.update(pDoc.ref, {
            stockCount: currentStock + item.quantity,
            soldCount: Math.max(0, currentSoldCount - item.quantity),
            updatedAt: new Date()
          });

          // write log for cancellation
          const inventoryLogRef = adminDb.collection('inventory_logs').doc();
          transaction.set(inventoryLogRef, {
            tenantId,
            branchId,
            productId: item.productId,
            quantityChange: item.quantity, // Positive for restore
            reason: 'CANCELLATION',
            referenceId: transactionId,
            createdAt: new Date(),
            createdBy: 'OWNER_DELETE'
          });
        }
      });

      // 3. Delete the transaction
      transaction.delete(txRef);
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete transaction' };
  }
}

export async function generateGroupedInvoiceAction(transactionIds: string[], customerName: string, customerPhone: string, totalAmount: number) {
  try {
    const invoiceRef = adminDb.collection('invoices').doc();
    await invoiceRef.set({
      id: invoiceRef.id,
      transactionIds,
      customerName,
      customerPhone,
      totalAmount,
      createdAt: new Date(),
    });
    return { success: true, invoiceId: invoiceRef.id };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to generate invoice' };
  }
}
