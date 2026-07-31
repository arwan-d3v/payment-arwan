import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/types/firestore';
import { useCartStore } from '@/store/useCartStore';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAdd = () => {
    const result = addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      stockCount: product.stockCount,
    });
    
    if (result.success) {
      toast.success(`${product.name} added to cart.`);
    } else {
      toast.error(result.message || 'Cannot add item.');
    }
  };

  const isOutOfStock = product.stockCount <= 0;

  return (
    <Card className={`overflow-hidden flex flex-col justify-between ${isOutOfStock ? 'opacity-60 grayscale' : ''}`}>
      <CardContent className="p-4 flex flex-col h-full">
        <div className="flex justify-between items-start mb-2">
          <div className="font-semibold text-lg leading-tight line-clamp-2">{product.name}</div>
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
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
