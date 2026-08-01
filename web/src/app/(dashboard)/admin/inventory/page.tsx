'use client'

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Product } from '@/types/firestore';
import { InventoryTable } from './components/InventoryTable';
import { Package, Box } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInventoryModeStore } from '@/store/useInventoryModeStore';
import { useTranslation } from '@/hooks/useTranslation';

export default function InventoryDashboardPage() {
  const { t } = useTranslation();
  // Hardcoded for MVP testing purposes as established
  const MOCK_TENANT_ID = 'tenant_001';
  const MOCK_BRANCH_ID = 'branch_001';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { mode, setMode } = useInventoryModeStore();

  useEffect(() => {
    // Real-time listener for products
    const q = query(
      collection(db, 'products'),
      where('tenantId', '==', MOCK_TENANT_ID),
      where('branchId', '==', MOCK_BRANCH_ID)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedProducts: Product[] = [];
      snapshot.forEach((doc) => {
        fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(fetchedProducts);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching inventory:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="p-6 md:p-10 max-w-[1400px] mx-auto w-full font-sans space-y-8">
      
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Box className="h-8 w-8 text-primary" />
            {t('inventory.title')}
          </h1>
          <p className="text-muted-foreground text-sm">{t('inventory.desc')}</p>
        </div>

        <Tabs value={mode} onValueChange={(v) => setMode(v as 'SELLER' | 'WAREHOUSE')} className="w-full md:w-[300px]">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="SELLER">Seller Stock</TabsTrigger>
            <TabsTrigger value="WAREHOUSE">Warehouse Stock</TabsTrigger>
          </TabsList>
        </Tabs>
      </header>

      {loading ? (
        <div className="w-full h-64 flex items-center justify-center bg-card rounded-2xl border border-border">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <InventoryTable 
          products={products} 
          tenantId={MOCK_TENANT_ID} 
          branchId={MOCK_BRANCH_ID} 
        />
      )}
      
    </div>
  );
}
