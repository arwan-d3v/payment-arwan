import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/firestore';
import { useCartStore } from '@/store/useCartStore';
import { toast } from 'sonner';
import { useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  isBestSeller?: boolean;
}

export function ProductCard({ product, isBestSeller }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = () => {
    const result = addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      cost: product.cost || 0,
      quantity: 1,
      stockCount: product.stockCount,
    });
    
    if (result.success) {
      toast.success(`${product.name} added to cart.`);
      setIsAdding(true);
      setTimeout(() => setIsAdding(false), 500);
    } else {
      toast.error(result.message || 'Cannot add item.');
    }
  };

  const isOutOfStock = product.stockCount <= 0;

  return (
    <Card className={`overflow-hidden flex flex-col justify-between relative ${isOutOfStock ? 'opacity-70 grayscale' : ''}`}>
      {isOutOfStock && (
        <div className="absolute inset-0 bg-background/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
          <div className="bg-destructive text-destructive-foreground font-bold px-4 py-2 rounded-lg text-lg transform -rotate-12 shadow-lg border-2 border-destructive-foreground/20">
            OUT OF STOCK
          </div>
        </div>
      )}
      <CardContent className="p-4 flex flex-col h-full relative z-0">
        <div className="flex justify-between items-start mb-2">
          <div className="flex flex-col gap-1">
            {isBestSeller && (
              <Badge variant="outline" className="w-fit bg-amber-500/10 text-amber-600 border-amber-500/20 shadow-none px-1.5 py-0 text-[10px] uppercase font-bold tracking-wider">
                🔥 Best Seller
              </Badge>
            )}
            <div className="font-semibold text-lg leading-tight line-clamp-2">{product.name}</div>
          </div>
          <Badge variant={isOutOfStock ? 'destructive' : 'secondary'} className="ml-2 whitespace-nowrap">
            {isOutOfStock ? 'Out of Stock' : `${product.stockCount} in stock`}
          </Badge>
        </div>
        <div className="text-sm text-muted-foreground mb-4 font-mono">SKU: {product.sku}</div>
        
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-border/50">
          <div className="font-bold text-xl text-primary">
            Rp {product.price.toLocaleString('id-ID')}
          </div>
          <Button 
            onClick={handleAdd} 
            disabled={isOutOfStock}
            className={cn(
              "relative z-10 transition-all duration-300 w-20",
              isAdding 
                ? "bg-green-500 hover:bg-green-600 text-white" 
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            )}
          >
            {isAdding ? <Check className="h-4 w-4 animate-in zoom-in" /> : <span className="flex items-center gap-1"><ShoppingCart className="h-3 w-3" /> Add</span>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
