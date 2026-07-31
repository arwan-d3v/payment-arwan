'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartData } from '@/hooks/useDashboardData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RevenueChartProps {
  data: ChartData[];
  isPersonalMode: boolean;
}

export function RevenueChart({ data, isPersonalMode }: RevenueChartProps) {
  // If in personal mode, calculate the gross profit for the chart (30% of revenue)
  const chartData = isPersonalMode
    ? data.map(d => ({ ...d, amount: d.revenue * 0.3 }))
    : data.map(d => ({ ...d, amount: d.revenue }));

  const chartColor = isPersonalMode ? '#d97706' : 'var(--primary)'; // Amber for personal, Primary Teal for business

  const formatCurrency = (val: number) => {
    if (val === 0) return '0';
    return new Intl.NumberFormat('id-ID', { 
      notation: "compact", 
      compactDisplay: "short" 
    }).format(val);
  };

  const formatTooltip = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <Card className={`col-span-1 lg:col-span-3 shadow-none rounded-2xl border-border bg-card ${isPersonalMode ? 'border-amber-100 bg-amber-50/10 dark:border-amber-900/30 dark:bg-amber-950/20' : ''}`}>
      <CardHeader>
        <CardTitle className="text-foreground font-mono">
          {isPersonalMode ? 'Trend Laba Kotor (7 Hari)' : 'Pendapatan 7 Hari Terakhir'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }} 
                dy={10}
              />
              <YAxis 
                tickFormatter={formatCurrency}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
                dx={-10}
              />
              <Tooltip 
                formatter={(value: any) => [formatTooltip(typeof value === 'number' ? value : 0), isPersonalMode ? 'Laba Kotor' : 'Revenue']}
                contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)', boxShadow: 'none' }}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke={chartColor} 
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
