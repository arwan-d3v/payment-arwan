'use client'

import { useExpenses } from '@/hooks/useExpenses';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseTable } from './components/ExpenseTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Factory, Banknote, Lightbulb, TrendingDown, Package, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/contexts/AuthContext';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b']; // Blue for Material, Green for Wages, Amber for Utilities

export default function ProductionPage() {
  const { tenantId } = useAuth();
  const { expenses, loading, error, summary } = useExpenses(tenantId || '');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  if (!tenantId) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const pieData = [
    { name: 'Materials', value: summary.totalMaterial },
    { name: 'Wages', value: summary.totalWages },
    { name: 'Utilities', value: summary.totalUtilities },
  ].filter(d => d.value > 0);

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-8 font-sans">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Factory className="h-8 w-8 text-primary" />
            <span className="text-foreground tracking-tight">Production & Expenses</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            Track utility fees, raw materials, and employee wages.
          </p>
        </div>
      </header>

      {error && (
        <div className="bg-destructive/15 text-destructive p-4 rounded-lg border border-destructive/20 text-sm font-medium">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-none rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(summary.totalExpense)}</div>
            <p className="text-xs text-muted-foreground mt-1">All recorded outgoings</p>
          </CardContent>
        </Card>

        <Card className="shadow-none rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Materials Cost</CardTitle>
            <Package className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(summary.totalMaterial)}</div>
            <p className="text-xs text-muted-foreground mt-1">Bahan baku produksi</p>
          </CardContent>
        </Card>

        <Card className="shadow-none rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Wages Cost</CardTitle>
            <Banknote className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(summary.totalWages)}</div>
            <p className="text-xs text-muted-foreground mt-1">Gaji karyawan</p>
          </CardContent>
        </Card>

        <Card className="shadow-none rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Utility Cost</CardTitle>
            <Lightbulb className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatCurrency(summary.totalUtilities)}</div>
            <p className="text-xs text-muted-foreground mt-1">Listrik, air, operasional</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1 space-y-8">
          <ExpenseForm tenantId={tenantId} />
          
          {pieData.length > 0 && (
            <Card className="shadow-none rounded-2xl border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip formatter={(value: any) => formatCurrency(Number(value) || 0)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
        <div className="xl:col-span-2">
          <ExpenseTable expenses={expenses} loading={loading} />
        </div>
      </div>

    </div>
  );
}
