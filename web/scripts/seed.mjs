import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Construct service account object
const serviceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

try {
  initializeApp({
    credential: cert(serviceAccount),
  });
} catch (error) {
  console.log('Firebase admin already initialized or error:', error.message);
}

const db = getFirestore();

const MOCK_TENANT_ID = 'tenant_001';
const MOCK_BRANCH_ID = 'branch_001';

const dummyProducts = [
  {
    name: 'Kopi Susu Gula Aren',
    sku: 'BEV-001',
    category: 'Beverage',
    price: 18000,
    cost: 8000,
    stockCount: 50,
    tenantId: MOCK_TENANT_ID,
    branchId: MOCK_BRANCH_ID,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
  {
    name: 'Matcha Latte',
    sku: 'BEV-002',
    category: 'Beverage',
    price: 24000,
    cost: 11000,
    stockCount: 30,
    tenantId: MOCK_TENANT_ID,
    branchId: MOCK_BRANCH_ID,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
  {
    name: 'Croissant Butter',
    sku: 'FOD-001',
    category: 'Food',
    price: 15000,
    cost: 7000,
    stockCount: 3, // low stock for alert
    tenantId: MOCK_TENANT_ID,
    branchId: MOCK_BRANCH_ID,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
  {
    name: 'Espresso',
    sku: 'BEV-003',
    category: 'Beverage',
    price: 12000,
    cost: 4000,
    stockCount: 0, // out of stock
    tenantId: MOCK_TENANT_ID,
    branchId: MOCK_BRANCH_ID,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  }
];

async function seed() {
  console.log('Starting DB Seed...');
  
  // Seed Products
  for (const product of dummyProducts) {
    await db.collection('products').add(product);
    console.log(`Added product: ${product.name}`);
  }

  // Seed some dummy transactions for the last 3 days
  console.log('Seeding transactions...');
  const today = new Date();
  
  for(let i = 0; i < 5; i++) {
    const txDate = new Date(today);
    txDate.setDate(today.getDate() - (i % 3)); // distribute over 3 days
    
    await db.collection('transactions').add({
      tenantId: MOCK_TENANT_ID,
      branchId: MOCK_BRANCH_ID,
      cashierId: 'user_cashier_001',
      items: [
        {
          productId: 'dummy_id_1',
          name: 'Kopi Susu Gula Aren',
          quantity: 2,
          unitPrice: 18000,
          subtotal: 36000
        }
      ],
      totalAmount: 36000,
      status: 'COMPLETED',
      createdAt: Timestamp.fromDate(txDate)
    });
  }

  console.log('Seeding complete! You can now test the dashboard.');
  process.exit(0);
}

seed().catch(console.error);
