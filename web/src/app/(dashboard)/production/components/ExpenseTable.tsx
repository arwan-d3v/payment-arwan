'use client'

import { format } from 'date-fns';
import { Expense } from '@/types/firestore';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface ExpenseTableProps {
  expenses: Expense[];
  loading: boolean;
}

export function ExpenseTable({ expenses, loading }: ExpenseTableProps) {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'MATERIAL':
        return <Badge className="bg-blue-100 text-blue-800 border-0 hover:bg-blue-100">Bahan Produksi</Badge>;
      case 'WAGE':
        return <Badge className="bg-emerald-100 text-emerald-800 border-0 hover:bg-emerald-100">Gaji</Badge>;
      case 'UTILITY':
        return <Badge className="bg-amber-100 text-amber-800 border-0 hover:bg-amber-100">Utilitas</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-800 border-0 hover:bg-slate-100">Lainnya</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="bg-card p-6 rounded-2xl border border-border shadow-none h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-none overflow-hidden">
      <div className="p-6 border-b border-border">
        <h3 className="font-bold text-lg text-foreground">Transaction History</h3>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[120px] font-mono text-xs uppercase tracking-wider text-muted-foreground">Date</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Description</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Category</TableHead>
              <TableHead className="text-right font-mono text-xs uppercase tracking-wider text-muted-foreground">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:nth-child(even)]:bg-muted/20">
            {expenses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                  No expenses recorded yet.
                </TableCell>
              </TableRow>
            ) : (
              expenses.map((expense) => (
                <TableRow key={expense.id} className="border-b-border/50">
                  <TableCell className="font-medium text-foreground">
                    {format(expense.date, 'dd MMM yyyy')}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {expense.description}
                  </TableCell>
                  <TableCell>
                    {getCategoryBadge(expense.category)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-destructive">
                    -{formatCurrency(expense.amount)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
