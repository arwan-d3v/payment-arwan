'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardMetrics } from '@/hooks/useDashboardData';
import { DollarSign, Package, AlertTriangle, Activity, TrendingUp, Briefcase, Wallet } from 'lucide-react';

interface DashboardKPIsProps {
  metrics: DashboardMetrics;
  isPersonalMode: boolean;
}

export function DashboardKPIs({ metrics, isPersonalMode }: DashboardKPIsProps) {
  const { totalRevenue, totalItemsSold, totalTransactions, lowStockCount } = metrics;

  // Personal Mode logic (Dummy metrics as requested for MVP)
  const grossProfit = totalRevenue * 0.30;
  const retainedEarnings = grossProfit * 0.60;
  const ownersDividend = grossProfit * 0.40;

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

  if (isPersonalMode) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-amber-200 bg-amber-50/30 dark:border-amber-900/50 dark:bg-amber-950/20 shadow-none rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-amber-900 dark:text-amber-500 font-mono">Estimasi Laba Kotor</CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-600 dark:text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800 dark:text-amber-400">{formatCurrency(grossProfit)}</div>
            <p className="text-xs text-slate-500 dark:text-amber-500/70 mt-1">30% of Revenue</p>
          </CardContent>
        </Card>
        
        <Card className="border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/50 dark:bg-emerald-950/20 shadow-none rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-900 dark:text-emerald-500 font-mono">Uang Bisnis</CardTitle>
            <Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-800 dark:text-emerald-400">{formatCurrency(retainedEarnings)}</div>
            <p className="text-xs text-slate-500 dark:text-emerald-500/70 mt-1">For restock (60% of Profit)</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-300 bg-yellow-50/50 dark:border-yellow-900/50 dark:bg-yellow-950/20 shadow-none rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-yellow-900 dark:text-yellow-500 font-mono">Uang Pribadi / Dividen</CardTitle>
            <Wallet className="h-5 w-5 text-yellow-600 dark:text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-yellow-700 dark:text-yellow-400">{formatCurrency(ownersDividend)}</div>
            <p className="text-xs text-yellow-600 dark:text-yellow-500/70 mt-1">Take-home (40% of Profit)</p>
          </CardContent>
        </Card>

        <Card className="shadow-none rounded-2xl border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Low Stock Alerts</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${lowStockCount > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Items requiring restock</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Business Mode (Default)
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="shadow-none rounded-2xl border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Total Revenue</CardTitle>
          <DollarSign className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{formatCurrency(totalRevenue)}</div>
          <p className="text-xs text-slate-500 mt-1">Last 7 days</p>
        </CardContent>
      </Card>
      
      <Card className="shadow-none rounded-2xl border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Items Sold</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{totalItemsSold}</div>
          <p className="text-xs text-slate-500 mt-1">Total quantity moved</p>
        </CardContent>
      </Card>

      <Card className="shadow-none rounded-2xl border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Low Stock Alerts</CardTitle>
          <AlertTriangle className={`h-4 w-4 ${lowStockCount > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{lowStockCount}</div>
          <p className="text-xs text-slate-500 mt-1">Items below threshold</p>
        </CardContent>
      </Card>

      <Card className="shadow-none rounded-2xl border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground font-mono">Total Transactions</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{totalTransactions}</div>
          <p className="text-xs text-slate-500 mt-1">Completed orders</p>
        </CardContent>
      </Card>
    </div>
  );
}
