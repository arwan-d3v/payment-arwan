// /tenants/{tenantId}
export interface Tenant {
  id: string; // Document ID
  name: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

// /branches/{branchId}
export interface Branch {
  id: string; // Document ID
  tenantId: string;
  name: string;
  type: 'STORE' | 'WAREHOUSE';
  createdAt: Date;
}

// /products/{productId}
export interface Product {
  id: string; // Document ID
  tenantId: string;
  branchId: string; // Kept here for fast POS querying per branch
  name: string;
  sku: string;
  category?: string;
  price: number;
  cost: number;
  stockCount: number; // Stored here for fast POS reads (Seller Stock)
  warehouseStock?: number; // Stock in warehouse/backup
  soldCount?: number; // Tracks number of units sold for best seller sorting
  createdAt: Date;
  updatedAt: Date;
}

// /inventory_logs/{logId}
export interface InventoryLog {
  id: string; // Document ID
  tenantId: string;
  branchId: string;
  productId: string;
  quantityChange: number; // Positive for restock/transfer in, negative for sale/transfer out
  reason: 'SALE' | 'ADJUSTMENT' | 'TRANSFER' | 'RESTOCK';
  referenceId?: string; // Links to Transaction ID if reason is SALE
  createdAt: Date;
  createdBy: string; // User ID
}

export interface TransactionItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

// /transactions/{transactionId}
export interface Transaction {
  id: string; // Document ID
  tenantId: string;
  branchId: string;
  cashierId: string;
  totalAmount: number;
  items: TransactionItem[]; // Embedded to reduce reads
  paymentMethod?: 'CASH' | 'QRIS' | 'INVOICE';
  status: 'PENDING' | 'COMPLETED' | 'REFUNDED' | 'UNPAID';
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  createdAt: Date;
}

// /expenses/{expenseId}
export interface Expense {
  id: string; // Document ID
  tenantId: string;
  category: 'MATERIAL' | 'WAGE' | 'UTILITY' | 'OTHER';
  amount: number;
  description: string;
  date: Date;
  createdAt: Date;
}

// /customers/{customerId}
export interface Customer {
  id: string; // Document ID
  tenantId: string;
  name: string;
  phone: string;
  totalPurchases: number;
  createdAt: Date;
}
