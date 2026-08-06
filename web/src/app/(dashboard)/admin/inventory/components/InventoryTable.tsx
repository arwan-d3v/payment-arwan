'use client'

import { useState, useMemo } from 'react';
import { 
  useReactTable, 
  getCoreRowModel, 
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef
} from '@tanstack/react-table';
import { Product } from '@/types/firestore';
import { deleteProductAction } from '@/app/actions/inventory';
import { ProductFormModal } from './ProductFormModal';
import { TransferStockModal } from './TransferStockModal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, MoreVertical, Edit, Trash, Plus } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';
import { useInventoryModeStore } from '@/store/useInventoryModeStore';

interface InventoryTableProps {
  products: Product[];
  tenantId: string;
  branchId: string;
}

export function InventoryTable({ products, tenantId, branchId }: InventoryTableProps) {
  const { t } = useTranslation();
  const { mode } = useInventoryModeStore();
  const [globalFilter, setGlobalFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteProductId) return;
    setIsDeleting(true);
    
    try {
      const result = await deleteProductAction(deleteProductId);
      if (result.success) {
        toast.success('Product deleted successfully');
      } else {
        toast.error(result.error || 'Failed to delete product');
      }
    } catch (err: any) {
      toast.error('An error occurred during deletion');
    } finally {
      setIsDeleting(false);
      setDeleteProductId(null);
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: 'name',
      header: t('inventory.table.name'),
      cell: ({ row }) => <div className="font-medium text-foreground">{row.getValue('name')}</div>,
    },
    {
      accessorKey: 'sku',
      header: t('inventory.table.sku'),
      cell: ({ row }) => <div className="text-muted-foreground font-mono text-xs">{row.getValue('sku')}</div>,
    },
    {
      accessorKey: 'category',
      header: t('inventory.table.category'),
      cell: ({ row }) => <div>{row.getValue('category') || '-'}</div>,
    },
    {
      accessorKey: 'price',
      header: t('inventory.table.price'),
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('price'));
        const formatted = new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          maximumFractionDigits: 0
        }).format(amount);
        return <div className="font-mono font-medium">{formatted}</div>;
      },
    },
    {
      accessorKey: 'stockCount',
      header: mode === 'WAREHOUSE' ? t('inventory.form.stock.warehouse') : t('inventory.table.stock'),
      cell: ({ row }) => {
        const stock = mode === 'WAREHOUSE' 
          ? parseInt(row.original.warehouseStock?.toString() || '0', 10)
          : parseInt(row.getValue('stockCount'), 10);
        return (
          <Badge variant={stock < 5 ? 'destructive' : 'secondary'} className={stock >= 5 ? 'bg-primary/10 text-primary border-0' : 'border-0'}>
            <span className="font-mono">{stock}</span>
          </Badge>
        );
      },
    },
    {
      accessorKey: 'soldCount',
      header: 'Terjual',
      cell: ({ row }) => {
        const sold = parseInt(row.original.soldCount?.toString() || '0', 10);
        return <div className="font-mono text-muted-foreground">{sold}</div>;
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
              <span className="sr-only">Open menu</span>
              <MoreVertical className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => {
                setEditingProduct(product);
                setIsModalOpen(true);
              }}>
                <Edit className="mr-2 h-4 w-4" /> {t('inventory.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDeleteProductId(product.id)} className="text-red-600">
                <Trash className="mr-2 h-4 w-4" /> {t('inventory.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
  }, [products]);

  const table = useReactTable({
    data: sortedProducts,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
  });

  return (
    <div className="w-full bg-card rounded-2xl border border-border overflow-hidden">
      <div className="p-4 md:p-6 border-b border-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full sm:max-w-sm min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <Input
            type="text"
            placeholder={t('inventory.search')}
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-10 h-10 w-full bg-background text-foreground border-border focus-visible:ring-primary rounded-lg shadow-sm"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button 
            variant="outline"
            onClick={() => setIsTransferModalOpen(true)}
            className="w-full sm:w-auto rounded-lg"
          >
            Transfer Stock
          </Button>
          <Button 
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto rounded-lg"
          >
            <Plus className="mr-2 h-4 w-4" /> {t('inventory.add')}
          </Button>
        </div>
      </div>
      
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-b-0 hover:bg-muted">
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} className="font-semibold text-muted-foreground uppercase text-xs tracking-wider h-10">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="[&_tr:nth-child(even)]:bg-background [&_tr:nth-child(odd)]:bg-card">
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="hover:bg-accent/50 border-b border-border/50 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {t('inventory.empty')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden flex flex-col divide-y divide-border/50">
        {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => {
            const product = row.original;
            return (
              <div key={row.id} className="flex flex-col p-4 gap-2 bg-card hover:bg-accent/50 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-foreground">{product.name}</div>
                    <div className="text-xs text-muted-foreground font-mono mt-1">{product.sku}</div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <div className="font-mono font-bold text-primary">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.price)}
                    </div>
                    {mode === 'WAREHOUSE' ? (
                      <Badge variant={(product.warehouseStock || 0) < 5 ? 'destructive' : 'secondary'} className={`mt-2 ${(product.warehouseStock || 0) >= 5 ? 'bg-primary/10 text-primary border-0' : 'border-0'}`}>
                        <span className="font-mono">{product.warehouseStock || 0}</span> {t('inventory.form.stock.warehouse')}
                      </Badge>
                    ) : (
                      <Badge variant={product.stockCount < 5 ? 'destructive' : 'secondary'} className={`mt-2 ${product.stockCount >= 5 ? 'bg-primary/10 text-primary border-0' : 'border-0'}`}>
                        <span className="font-mono">{product.stockCount}</span> {t('inventory.form.stock.seller')}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-border/50">
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md">
                      {product.category || 'Uncategorized'}
                    </div>
                    {(product.soldCount || 0) > 0 && (
                      <div className="text-[10px] uppercase font-bold text-amber-600 bg-amber-500/10 px-1.5 py-0.5 rounded-sm border border-amber-500/20">
                        🔥 Terjual: {product.soldCount}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-8 px-3 border-primary/20 hover:bg-primary/10 text-primary" onClick={() => { setEditingProduct(product); setIsModalOpen(true); }}>
                      <Edit className="h-3 w-3 mr-1" /> {t('inventory.edit')}
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 px-3 border-destructive/20 text-destructive hover:bg-destructive/10" onClick={() => setDeleteProductId(product.id)}>
                      <Trash className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center text-muted-foreground">{t('inventory.empty')}</div>
        )}
      </div>
      
      <div className="flex items-center justify-between p-4 border-t border-border bg-card">
        <div className="text-sm text-muted-foreground">
          {t('inventory.showing', { count: table.getRowModel().rows.length, total: products.length })}
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            {t('common.prev')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >{t('common.next')}</Button>
        </div>
      </div>

      {isModalOpen && (
        <ProductFormModal 
          isOpen={isModalOpen} 
          onClose={() => {
            setIsModalOpen(false);
            setEditingProduct(null);
          }}
          product={editingProduct}
          tenantId={tenantId}
          branchId={branchId}
          existingProducts={products}
        />
      )}

      {isTransferModalOpen && (
        <TransferStockModal 
          isOpen={isTransferModalOpen} 
          onClose={() => setIsTransferModalOpen(false)}
          products={products}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteProductId} onOpenChange={(open) => !open && setDeleteProductId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Hapus</DialogTitle>
            <DialogDescription>
              Apakah Anda yakin ingin menghapus barang ini? Data penjualan yang terkait mungkin akan kehilangan referensinya.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setDeleteProductId(null)} disabled={isDeleting}>
              {t('common.cancel')}
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? 'Menghapus...' : t('inventory.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
