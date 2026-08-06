'use client'

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { transferStockAction } from '@/app/actions/inventory';
import { Product } from '@/types/firestore';
import { toast } from 'sonner';

const transferSchema = z.object({
  productId: z.string().min(1, 'Please select a product'),
  amount: z.coerce.number().min(1, 'Amount must be at least 1'),
  direction: z.enum(['WAREHOUSE_TO_SELLER', 'SELLER_TO_WAREHOUSE']),
});

type TransferFormValues = z.infer<typeof transferSchema>;

interface TransferStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
}

export function TransferStockModal({ isOpen, onClose, products }: TransferStockModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, watch, formState: { errors }, reset, setValue } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      productId: '',
      amount: 1,
      direction: 'WAREHOUSE_TO_SELLER',
    }
  });

  const selectedProductId = watch('productId');
  const selectedProduct = products.find(p => p.id === selectedProductId);

  const onSubmit = async (data: TransferFormValues) => {
    setIsSubmitting(true);
    try {
      const result = await transferStockAction(data.productId, data.amount, data.direction);
      if (result.success) {
        toast.success('Stock transferred successfully');
        reset();
        onClose();
      } else {
        toast.error(result.error || 'Failed to transfer stock');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Transfer Stock</DialogTitle>
          <DialogDescription>
            Move stock between the central warehouse and the seller store.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="productId">Product</Label>
            <select
              id="productId"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              {...register('productId')}
            >
              <option value="">Select a product...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>
              ))}
            </select>
            {errors.productId && <span className="text-red-500 text-sm">{errors.productId.message}</span>}
          </div>

          {selectedProduct && (
            <div className="bg-muted p-3 rounded-md text-sm grid grid-cols-2 gap-2">
              <div>
                <p className="text-muted-foreground mb-1">Warehouse Stock</p>
                <p className="font-mono font-medium">{selectedProduct.warehouseStock || 0}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Seller Stock</p>
                <p className="font-mono font-medium">{selectedProduct.stockCount || 0}</p>
              </div>
            </div>
          )}
          
          <div className="grid gap-2">
            <Label htmlFor="direction">Direction</Label>
            <select
              id="direction"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              {...register('direction')}
            >
              <option value="WAREHOUSE_TO_SELLER">Warehouse → Seller Store</option>
              <option value="SELLER_TO_WAREHOUSE">Seller Store → Warehouse</option>
            </select>
            {errors.direction && <span className="text-red-500 text-sm">{errors.direction.message}</span>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" type="number" min="1" {...register('amount')} />
            {errors.amount && <span className="text-red-500 text-sm">{errors.amount.message}</span>}
          </div>
          
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Transferring...' : 'Transfer Stock'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
