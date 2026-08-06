'use client'

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Product } from '@/types/firestore';
import { ProductCard } from './ProductCard';
import { Input } from '@/components/ui/input';
import { Search, Package, Shield, Clock } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { RecentOrdersPanel } from './RecentOrdersPanel';

interface ProductGridProps {
  tenantId: string;
  branchId: string;
}
export function ProductGrid({ tenantId, branchId }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isRecentOrdersOpen, setIsRecentOrdersOpen] = useState(false);

  useEffect(() => {
    // Real-time listener for products in this branch
    const q = query(
      collection(db, 'products'),
      where('tenantId', '==', tenantId),
      where('branchId', '==', branchId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedProducts: Product[] = [];
      snapshot.forEach((doc) => {
        fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(fetchedProducts);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching products:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tenantId, branchId]);

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));

  // Determine the IDs of the top 5 best sellers (only if they have been sold at least once)
  const bestSellers = filteredProducts
    .filter(p => (p.soldCount || 0) > 0)
    .slice(0, 5)
    .map(p => p.id);

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="p-4 md:p-6 pb-4 bg-card border-b border-border">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="icon" className="w-10 h-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors border-border/50 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m15 18-6-6 6-6"/></svg>
                <span className="sr-only">Back to Hub</span>
              </Button>
            </Link>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight leading-none">Cashier & Stock</h2>
              <p className="text-xs text-muted-foreground mt-1 font-mono uppercase">Branch: {branchId}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="h-6 w-px bg-border mx-1"></div>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 border-teal-500/20 hover:bg-teal-500/10 hover:text-teal-600 dark:hover:text-teal-400"
              onClick={() => setIsRecentOrdersOpen(true)}
            >
              <Clock className="w-4 h-4" />
              <span className="hidden sm:inline">Recent Orders</span>
            </Button>
            <Link href="/admin/inventory">
              <Button variant="outline" size="sm" className="gap-2 border-blue-500/20 hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400">
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">Inventory</span>
              </Button>
            </Link>
            <Link href="/owner/dashboard">
              <Button variant="outline" size="sm" className="gap-2 border-amber-500/20 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400">
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Owner</span>
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/70 w-5 h-5" />
          <Input 
            placeholder="Search by name or SKU..." 
            className="pl-10 h-12 text-base md:text-lg bg-background border-border focus-visible:ring-primary"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      
      <div className="p-6 overflow-y-auto flex-grow">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} isBestSeller={bestSellers.includes(product.id)} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <p className="text-lg">No products found.</p>
          </div>
        )}
      </div>

      <RecentOrdersPanel 
        isOpen={isRecentOrdersOpen}
        onClose={() => setIsRecentOrdersOpen(false)}
        tenantId={tenantId}
        branchId={branchId}
      />
    </div>
  );
}
