'use client'

import { useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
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
import { useTranslation } from '@/hooks/useTranslation';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
  
  const sortedProducts = [...products].sort((a, b) => {
    const dateA = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : new Date(a.createdAt).getTime();
    const dateB = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : new Date(b.createdAt).getTime();
    return (dateB || 0) - (dateA || 0);
  });

  for (const p of sortedProducts) {
    if (!p.sku) continue;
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
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"single" | "batch">("single");
  const [batchText, setBatchText] = useState('');
  
  const isEditing = !!product;
  const suggestedSku = isEditing ? (product?.sku || '') : generateNextSku(existingProducts);

  const { register, control, handleSubmit, formState: { errors }, reset } = useForm<ProductFormValues>({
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
        const result = await addProductAction({ ...data, tenantId, branchId });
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

  const parsedBatchProducts = useMemo(() => {
    if (!batchText.trim()) return [];
    const lines = batchText.split('\n').filter(line => line.trim().length > 0);
    const parsed = [];

    for (let i = 0; i < lines.length; i++) {
      const parts = lines[i].split(',').map(s => s.trim());
      if (parts.length !== 6 && parts.length !== 7) {
        parsed.push({ error: `Row ${i + 1}: Expected 6-7 columns` });
        continue;
      }

      const [name, sku, category, priceStr, costStr, stockStr, warehouseStockStr = '0'] = parts;
      const price = parseFloat(priceStr);
      const cost = parseFloat(costStr);
      const stockCount = parseInt(stockStr, 10);
      const warehouseStock = parseInt(warehouseStockStr, 10);

      if (isNaN(price) || isNaN(cost) || isNaN(stockCount) || isNaN(warehouseStock)) {
        parsed.push({ error: `Row ${i + 1}: Invalid numbers` });
        continue;
      }

      parsed.push({
        name, sku, category, price, cost, stockCount, warehouseStock,
        tenantId, branchId
      });
    }
    return parsed;
  }, [batchText, tenantId, branchId]);

  const hasBatchErrors = parsedBatchProducts.some(p => (p as any).error);

  const handleBatchSubmit = async () => {
    if (!batchText.trim()) {
      toast.error('Please enter batch data');
      return;
    }
    if (hasBatchErrors) {
      toast.error('Please fix errors in batch data before submitting');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addBatchProductsAction(parsedBatchProducts as any[]);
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

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? t('inventory.form.title.edit') : t('inventory.form.title.add')}</DialogTitle>
          <DialogDescription>
            {isEditing ? t('inventory.form.desc.edit') : t('inventory.form.desc.add')}
          </DialogDescription>
        </DialogHeader>

        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmitSingle)} className="space-y-4 py-4">
            <SingleFormFields register={register} control={control} errors={errors} existingProducts={existingProducts} t={t} />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
              <Button type="submit" className="bg-teal-700 hover:bg-teal-800 text-white" disabled={isSubmitting}>
                {isSubmitting ? t('inventory.form.saving') : t('inventory.form.save')}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="mt-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="single">{t('inventory.form.tab.single')}</TabsTrigger>
              <TabsTrigger value="batch">{t('inventory.form.tab.batch')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="single">
              <form onSubmit={handleSubmit(onSubmitSingle)} className="space-y-4 py-4">
                <SingleFormFields register={register} control={control} errors={errors} existingProducts={existingProducts} t={t} />
                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
                  <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting ? t('inventory.form.saving') : t('inventory.form.save')}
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
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="batch">Batch Data (CSV format)</Label>
                  <Textarea 
                    id="batch" 
                    rows={4}
                    placeholder={`Indomie Goreng, FOD-003, Makanan, 10000, 5000, 100\nEs Teh Manis, BEV-004, Minuman, 5000, 2000, 50`}
                    value={batchText}
                    onChange={(e) => setBatchText(e.target.value)}
                  />
                </div>

                {parsedBatchProducts.length > 0 && (
                  <div className="border rounded-md mt-4 max-h-48 overflow-y-auto">
                    <Table>
                      <TableHeader className="bg-muted sticky top-0">
                        <TableRow>
                          <TableHead className="text-xs py-1 h-8">Name</TableHead>
                          <TableHead className="text-xs py-1 h-8">SKU</TableHead>
                          <TableHead className="text-xs py-1 h-8">Category</TableHead>
                          <TableHead className="text-xs py-1 h-8">Price</TableHead>
                          <TableHead className="text-xs py-1 h-8">Stock</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {parsedBatchProducts.map((p, idx) => {
                          const hasErr = (p as any).error;
                          return (
                            <TableRow key={idx} className={hasErr ? "bg-red-500/10" : ""}>
                              {hasErr ? (
                                <TableCell colSpan={5} className="text-xs py-1 text-red-500">{hasErr}</TableCell>
                              ) : (
                                <>
                                  <TableCell className="text-xs py-1">{(p as any).name}</TableCell>
                                  <TableCell className="text-xs py-1">{(p as any).sku}</TableCell>
                                  <TableCell className="text-xs py-1">{(p as any).category}</TableCell>
                                  <TableCell className="text-xs py-1">{(p as any).price}</TableCell>
                                  <TableCell className="text-xs py-1">{(p as any).stockCount} (W: {(p as any).warehouseStock})</TableCell>
                                </>
                              )}
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}

                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" onClick={onClose}>{t('common.cancel')}</Button>
                  <Button type="button" onClick={handleBatchSubmit} className="bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting || hasBatchErrors}>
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

function SingleFormFields({ register, control, errors, existingProducts = [], t }: { register: any, control: any, errors: any, existingProducts?: Product[], t: any }) {
  const categories = Array.from(new Set(existingProducts.map(p => p.category).filter(Boolean))) as string[];
  const [openCategory, setOpenCategory] = useState(false);
  const [searchCategory, setSearchCategory] = useState('');

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="name">{t('inventory.form.name')}</Label>
        <Input id="name" {...register('name')} placeholder="Product Name" />
        {errors.name && <span className="text-red-500 text-sm">{errors.name.message}</span>}
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="sku">{t('inventory.form.sku')}</Label>
          <Input id="sku" {...register('sku')} placeholder="SKU123" />
          {errors.sku && <span className="text-red-500 text-sm">{errors.sku.message}</span>}
        </div>
        
        <div className="grid gap-2 flex flex-col justify-end">
          <Label htmlFor="category">{t('inventory.form.category')}</Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Popover open={openCategory} onOpenChange={setOpenCategory}>
                <PopoverTrigger
                  className="w-full justify-between font-normal text-left px-3 flex h-9 items-center rounded-md border border-input bg-transparent py-2 text-sm shadow-sm hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {field.value || "Select category..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="Search category..." 
                      value={searchCategory}
                      onValueChange={setSearchCategory} 
                    />
                    <CommandList>
                      <CommandEmpty>
                        <Button 
                          variant="ghost" 
                          className="w-full justify-start px-2 py-1.5 h-auto font-normal text-sm"
                          onClick={() => {
                            field.onChange(searchCategory);
                            setOpenCategory(false);
                          }}
                        >
                          Create "{searchCategory}"
                        </Button>
                      </CommandEmpty>
                      <CommandGroup>
                        {categories.map((c) => (
                          <CommandItem
                            key={c}
                            value={c}
                            onSelect={(currentValue) => {
                              field.onChange(c);
                              setOpenCategory(false);
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", field.value === c ? "opacity-100" : "opacity-0")} />
                            {c}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            )}
          />
          {errors.category && <span className="text-red-500 text-sm">{errors.category.message}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">{t('inventory.form.price')}</Label>
          <Input id="price" type="number" {...register('price')} placeholder="0" />
          {errors.price && <span className="text-red-500 text-sm">{errors.price.message}</span>}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="cost">{t('inventory.form.cost')}</Label>
          <Input id="cost" type="number" {...register('cost')} placeholder="0" />
          {errors.cost && <span className="text-red-500 text-sm">{errors.cost.message}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="stockCount">{t('inventory.form.stock.seller')}</Label>
          <Input id="stockCount" type="number" {...register('stockCount')} placeholder="0" />
          {errors.stockCount && <span className="text-red-500 text-sm">{errors.stockCount.message}</span>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="warehouseStock">{t('inventory.form.stock.warehouse')}</Label>
          <Input id="warehouseStock" type="number" {...register('warehouseStock')} placeholder="0" />
          {errors.warehouseStock && <span className="text-red-500 text-sm">{errors.warehouseStock.message}</span>}
        </div>
      </div>
    </>
  );
}
