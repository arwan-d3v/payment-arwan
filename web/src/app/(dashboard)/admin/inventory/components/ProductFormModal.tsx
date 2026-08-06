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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { addProductAction, updateProductAction, addBatchProductsAction } from '@/app/actions/inventory';
import { Product } from '@/types/firestore';
import { toast } from 'sonner';

const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.coerce.number().min(0, 'Price must be non-negative'),
  stockCount: z.coerce.number().min(0, 'Stock must be non-negative'),
  warehouseStock: z.coerce.number().min(0, 'Warehouse stock must be non-negative'),
  cost: z.coerce.number().min(0, 'Cost must be non-negative'),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  tenantId: string;
  branchId: string;
  existingProducts?: Product[];
}

function generateNextSku(products: Product[]): string {
  if (!products || products.length === 0) return 'INV-0001';
  
  // Sort by createdAt descending to find the most recently added product
  const sortedProducts = [...products].sort((a, b) => {
    const dateA = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : new Date(a.createdAt).getTime();
    const dateB = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : new Date(b.createdAt).getTime();
    return (dateB || 0) - (dateA || 0);
  });

  for (const p of sortedProducts) {
    if (!p.sku) continue;
    // Match any prefix and trailing numbers
    const match = p.sku.match(/^(.*?)(\d+)$/);
    if (match) {
      const prefix = match[1];
      const numberStr = match[2];
      const nextNumber = parseInt(numberStr, 10) + 1;
      const paddedNextNumber = nextNumber.toString().padStart(numberStr.length, '0');
      return `${prefix}${paddedNextNumber}`;
    }
  }
  
  return 'INV-0001';
}

export function ProductFormModal({ isOpen, onClose, product, tenantId, branchId, existingProducts = [] }: ProductFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"single" | "batch">("single");
  const [batchText, setBatchText] = useState('');
  
  const isEditing = !!product;

  const suggestedSku = isEditing ? (product?.sku || '') : generateNextSku(existingProducts);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || '',
      sku: suggestedSku,
      category: product?.category || '',
      price: product?.price || 0,
      stockCount: product?.stockCount || 0,
      warehouseStock: product?.warehouseStock || 0,
      cost: product?.cost || 0,
    }
  });

  const onSubmitSingle = async (data: ProductFormValues) => {
    // Uniqueness validation
    if (existingProducts) {
      const isDuplicateName = existingProducts.some(p => p.name.toLowerCase() === data.name.trim().toLowerCase() && p.id !== product?.id);
      if (isDuplicateName) {
        toast.error('A product with this name already exists.');
        return;
      }
      
      const isDuplicateSku = existingProducts.some(p => p.sku.toLowerCase() === data.sku.trim().toLowerCase() && p.id !== product?.id);
      if (isDuplicateSku) {
        toast.error('A product with this SKU already exists.');
        return;
      }
    }

    setIsSubmitting(true);
    
    try {
      if (isEditing) {
        const result = await updateProductAction(product.id, data);
        if (result.success) {
          toast.success('Product updated successfully');
          onClose();
        } else {
          toast.error(result.error || 'Failed to update product');
        }
      } else {
        const result = await addProductAction({
          ...data,
          tenantId,
          branchId
        });
        if (result.success) {
          toast.success('Product created successfully');
          reset();
          onClose();
        } else {
          toast.error(result.error || 'Failed to create product');
        }
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBatchSubmit = async () => {
    if (!batchText.trim()) {
      toast.error('Please enter batch data');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const lines = batchText.split('\n').filter(line => line.trim().length > 0);
      const parsedProducts = [];
      const errors = [];

      for (let i = 0; i < lines.length; i++) {
        // Assume CSV format: Name, SKU, Category, Price, Cost, Seller Stock, Warehouse Stock
        const parts = lines[i].split(',').map(s => s.trim());
        
        if (parts.length !== 6 && parts.length !== 7) {
          errors.push(`Row ${i + 1} does not have exactly 6 or 7 columns.`);
          continue;
        }

        const [name, sku, category, priceStr, costStr, stockStr, warehouseStockStr = '0'] = parts;
        
        const price = parseFloat(priceStr);
        const cost = parseFloat(costStr);
        const stockCount = parseInt(stockStr, 10);
        const warehouseStock = parseInt(warehouseStockStr, 10);

        if (isNaN(price) || isNaN(cost) || isNaN(stockCount) || isNaN(warehouseStock)) {
          errors.push(`Row ${i + 1} has invalid numbers for Price, Cost, or Stock.`);
          continue;
        }

        parsedProducts.push({
          name, sku, category, price, cost, stockCount, warehouseStock,
          tenantId, branchId
        });
      }

      if (errors.length > 0) {
        toast.error(`Found errors in batch data:\n${errors.join('\n')}`);
        setIsSubmitting(false);
        return;
      }

      const result = await addBatchProductsAction(parsedProducts);
      
      if (result.success) {
        toast.success(`Successfully added ${result.count} products!`);
        setBatchText('');
        onClose();
      } else {
        toast.error(result.error || 'Failed to add batch products');
      }

    } catch (error) {
      toast.error('An unexpected error occurred during batch processing');
    } finally {
      setIsSubmitting(false);
    }
  };

  // If editing, we shouldn't show tabs, just the single form
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Product' : 'Tambah Barang Baru'}</DialogTitle>
          <DialogDescription>
            {isEditing 
              ? 'Update the product details below.' 
              : 'Add a new product or use Batch Input to add multiple items at once.'}
          </DialogDescription>
        </DialogHeader>

        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmitSingle)} className="space-y-4 py-4">
            <SingleFormFields register={register} errors={errors} existingProducts={existingProducts} />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" className="bg-teal-700 hover:bg-teal-800 text-white" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Product'}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="mt-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single">Single Item</TabsTrigger>
              <TabsTrigger value="batch">Batch Input</TabsTrigger>
            </TabsList>
            
            <TabsContent value="single">
              <form onSubmit={handleSubmit(onSubmitSingle)} className="space-y-4 py-4">
                <SingleFormFields register={register} errors={errors} existingProducts={existingProducts} />
                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                  <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Product'}
                  </Button>
                </DialogFooter>
              </form>
            </TabsContent>
            
            <TabsContent value="batch">
              <div className="space-y-4 py-4">
                <div className="bg-accent/30 p-4 rounded-lg border border-border text-sm font-mono text-muted-foreground">
                  <p className="font-semibold mb-1 text-foreground">Instruction Template:</p>
                  <p>Copy & paste from Excel or type using commas.</p>
                  <p className="mt-2 text-primary font-bold">Format: Name, SKU, Category, Price, Cost, Seller Stock, [Warehouse Stock]</p>
                  <p className="mt-1 text-muted-foreground">Contoh:</p>
                  <p>Kopi Susu, BEV-001, Minuman, 15000, 8000, 50, 100</p>
                  <p>Roti Bakar, FOD-002, Makanan, 20000, 10000, 20</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="batch">Batch Data (CSV format)</Label>
                  <Textarea 
                    id="batch" 
                    rows={6}
                    placeholder={`Indomie Goreng, FOD-003, Makanan, 10000, 5000, 100\nEs Teh Manis, BEV-004, Minuman, 5000, 2000, 50`}
                    value={batchText}
                    onChange={(e) => setBatchText(e.target.value)}
                  />
                </div>
                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                  <Button type="button" onClick={handleBatchSubmit} className="bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting ? 'Processing...' : 'Upload Batch'}
                  </Button>
                </DialogFooter>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SingleFormFields({ register, errors, existingProducts = [] }: { register: any, errors: any, existingProducts?: Product[] }) {
  // Extract unique categories
  const categories = Array.from(new Set(existingProducts.map(p => p.category).filter(Boolean)));

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register('name')} placeholder="Product Name" />
        {errors.name && <span className="text-red-500 text-sm">{errors.name.message}</span>}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" {...register('sku')} placeholder="SKU123" />
          {errors.sku && <span className="text-red-500 text-sm">{errors.sku.message}</span>}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" list="category-list" {...register('category')} placeholder="Category" />
          <datalist id="category-list">
            {categories.map((c: any) => <option key={c} value={c} />)}
          </datalist>
          {errors.category && <span className="text-red-500 text-sm">{errors.category.message}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Selling Price (Rp)</Label>
          <Input id="price" type="number" {...register('price')} placeholder="0" />
          {errors.price && <span className="text-red-500 text-sm">{errors.price.message}</span>}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="cost">Cost (Rp)</Label>
          <Input id="cost" type="number" {...register('cost')} placeholder="0" />
          {errors.cost && <span className="text-red-500 text-sm">{errors.cost.message}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="stockCount">Seller Stock</Label>
          <Input id="stockCount" type="number" {...register('stockCount')} placeholder="0" />
          {errors.stockCount && <span className="text-red-500 text-sm">{errors.stockCount.message}</span>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="warehouseStock">Warehouse Stock</Label>
          <Input id="warehouseStock" type="number" {...register('warehouseStock')} placeholder="0" />
          {errors.warehouseStock && <span className="text-red-500 text-sm">{errors.warehouseStock.message}</span>}
        </div>
      </div>
    </>
  );
}
