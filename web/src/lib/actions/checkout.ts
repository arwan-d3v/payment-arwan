import { adminDb } from '../firebase-admin';
import { TransactionItem } from '../../types/firestore';

interface CheckoutParams {
  tenantId: string;
  branchId: string;
  cashierId: string;
  items: TransactionItem[];
  paymentMethod: 'CASH' | 'QRIS' | 'INVOICE';
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

/**
 * processCheckout handles the checkout transaction atomically.
 * It uses a Firestore Transaction to:
 * 1. Verify stock for all items
 * 2. Deduct stock from the `products` collection
 * 3. Log stock movements to `inventory_logs`
 * 4. Record the final transaction in `transactions`
 */
export async function processCheckout({ tenantId, branchId, cashierId, items, paymentMethod, customerName, customerPhone, notes }: CheckoutParams) {
  if (!items || items.length === 0) {
    throw new Error('No items in the cart');
  }

  // Calculate total amount
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  try {
    let finalTransactionId = '';

    await adminDb.runTransaction(async (transaction: any) => {
      // 1. Read phase: get all products to check stock
      const productRefs = items.map(item => adminDb.collection('products').doc(item.productId));
      const productDocs = await transaction.getAll(...productRefs);

      const productsData = productDocs.map((doc: any, index: number) => {
        if (!doc.exists) {
          throw new Error(`Product ${items[index].name} does not exist`);
        }
        return { ref: doc.ref, data: doc.data() };
      });

      // Verify stock and check tenant/branch integrity
      productsData.forEach((p: any, index: number) => {
        const item = items[index];
        const currentStock = p.data?.stockCount || 0;
        
        if (p.data?.tenantId !== tenantId) {
           throw new Error(`Product ${item.name} does not belong to this tenant`);
        }

        if (currentStock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name}. Available: ${currentStock}, Requested: ${item.quantity}`);
        }
      });

      // 2. Write phase
      const timestamp = new Date();
      const newTransactionRef = adminDb.collection('transactions').doc();
      finalTransactionId = newTransactionRef.id;

      // a. Deduct stock and increment sold count
      productsData.forEach((p: any, index: number) => {
        const item = items[index];
        const newStock = (p.data?.stockCount || 0) - item.quantity;
        const newSoldCount = (p.data?.soldCount || 0) + item.quantity;
        transaction.update(p.ref, { 
          stockCount: newStock,
          soldCount: newSoldCount,
          updatedAt: timestamp
        });

        // b. Create inventory logs
        const inventoryLogRef = adminDb.collection('inventory_logs').doc();
        transaction.set(inventoryLogRef, {
          tenantId,
          branchId,
          productId: item.productId,
          quantityChange: -item.quantity, // Negative for sale
          reason: 'SALE',
          referenceId: newTransactionRef.id,
          createdAt: timestamp,
          createdBy: cashierId
        });
      });

      // c. Record transaction
      const transactionData: any = {
        tenantId,
        branchId,
        cashierId,
        totalAmount,
        items,
        paymentMethod,
        status: 'PENDING',
        createdAt: timestamp
      };

      if (customerName) transactionData.customerName = customerName;
      if (customerPhone) transactionData.customerPhone = customerPhone;
      if (notes) transactionData.notes = notes;

      transaction.set(newTransactionRef, transactionData);

      // (Optional) If it's an invoice, we could also record the customer in the `customers` collection here,
      // but to keep it simple, we'll rely on the transaction data for now, or just create it:
      if (paymentMethod === 'INVOICE' && customerName) {
        // Just a simple un-awaited or fire-and-forget logic could be used to upsert customer.
        // For atomic integrity, we can query it, but without a known ID, it's easier to just append.
        // To avoid complexity in the transaction, we'll store customer data strictly on the transaction for this scope.
      }
    });

    return { success: true, message: 'Checkout successful', transactionId: finalTransactionId };
  } catch (error: any) {
    console.error('Checkout transaction failed:', error);
    return { success: false, error: error.message };
  }
}
