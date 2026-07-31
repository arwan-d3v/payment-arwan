const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('d:/3. Project/dev/arwan-pay/web/src/app/(dashboard)/admin/inventory/components/InventoryTable.tsx');
let content = fs.readFileSync(targetPath, 'utf8');

// Inject useTranslation import
if (!content.includes('useTranslation')) {
  content = content.replace("import { toast } from 'sonner';", "import { toast } from 'sonner';\nimport { useTranslation } from '@/hooks/useTranslation';");
}

// Inject const { t } = useTranslation();
if (!content.includes('const { t } = useTranslation();')) {
  content = content.replace(
    'export function InventoryTable({ products, tenantId, branchId }: InventoryTableProps) {',
    'export function InventoryTable({ products, tenantId, branchId }: InventoryTableProps) {\n  const { t } = useTranslation();'
  );
}

// Replace headers
content = content.replace(/header: 'Name',/g, "header: t('inventory.table.name'),");
content = content.replace(/header: 'SKU',/g, "header: t('inventory.table.sku'),");
content = content.replace(/header: 'Category',/g, "header: t('inventory.table.category'),");
content = content.replace(/header: 'Price',/g, "header: t('inventory.table.price'),");
content = content.replace(/header: 'Stock',/g, "header: t('inventory.table.stock'),");

// Replace actions
content = content.replace(/<Edit className="mr-2 h-4 w-4" \/> Edit/g, "<Edit className=\"mr-2 h-4 w-4\" /> {t('inventory.edit')}");
content = content.replace(/<Trash className="mr-2 h-4 w-4" \/> Delete/g, "<Trash className=\"mr-2 h-4 w-4\" /> {t('inventory.delete')}");
content = content.replace(/<Edit className="h-3 w-3 mr-1" \/> Edit/g, "<Edit className=\"h-3 w-3 mr-1\" /> {t('inventory.edit')}");
content = content.replace(/<Trash className="h-3 w-3" \/>/g, "<Trash className=\"h-3 w-3\" />"); // icon only on mobile

content = content.replace(/placeholder="Search products..."/g, "placeholder={t('inventory.search')}");
content = content.replace(/> Tambah Barang Baru/g, "> {t('inventory.add')}");

content = content.replace(/>No results found\.?</g, ">{t('inventory.empty')}<");
content = content.replace(/Showing \{table\.getRowModel\(\)\.rows\.length\} of \{products\.length\} products/g, "{t('inventory.showing', { count: table.getRowModel().rows.length, total: products.length })}");

// Additional text
content = content.replace(/Previous/g, "{t('common.prev')}");
content = content.replace(/>\s*Next\s*<\/Button>/g, ">{t('common.next')}</Button>");

fs.writeFileSync(targetPath, content, 'utf8');
console.log('InventoryTable translated');
