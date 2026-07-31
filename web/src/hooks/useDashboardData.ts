import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Transaction, Product } from '@/types/firestore';
import { subDays, startOfDay, format } from 'date-fns';

export interface ChartData {
  date: string;
  revenue: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalItemsSold: number;
  totalTransactions: number;
  lowStockCount: number;
  chartData: ChartData[];
  recentTransactions: Transaction[];
  loading: boolean;
}

export function useDashboardData(tenantId: string) {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalRevenue: 0,
    totalItemsSold: 0,
    totalTransactions: 0,
    lowStockCount: 0,
    chartData: [],
    recentTransactions: [],
    loading: true,
  });

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setMetrics(prev => ({ ...prev, loading: true }));
        
        // 1. Fetch transactions for the last 7 days
        const sevenDaysAgo = startOfDay(subDays(new Date(), 6)); // Include today + 6 previous days
        const transactionsRef = collection(db, 'transactions');
        
        // Note: In a real app, ensure Firestore indexes are created for these compound queries.
        // For this MVP, if orderBy fails without index, we might sort client-side.
        const qTransactions = query(
          transactionsRef,
          where('tenantId', '==', tenantId),
          where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo))
        );

        const snapshot = await getDocs(qTransactions);
        const transactions: Transaction[] = [];
        
        snapshot.forEach((doc) => {
          const data = doc.data();
          transactions.push({
            ...data,
            id: doc.id,
            createdAt: data.createdAt.toDate(), // Convert Firestore Timestamp to JS Date
          } as Transaction);
        });

        // Sort descending by date (newest first)
        transactions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

        // 2. Aggregate Data
        let totalRevenue = 0;
        let totalItemsSold = 0;
        const totalTransactions = transactions.length;
        
        // Group revenue by date for the chart
        const dailyRevenue: Record<string, number> = {};
        
        // Initialize the last 7 days with 0
        for (let i = 6; i >= 0; i--) {
          const d = subDays(new Date(), i);
          dailyRevenue[format(d, 'MMM dd')] = 0;
        }

        transactions.forEach(t => {
          if (t.status === 'COMPLETED') {
            totalRevenue += t.totalAmount;
            
            t.items.forEach(item => {
              totalItemsSold += item.quantity;
            });

            const dateStr = format(t.createdAt, 'MMM dd');
            if (dailyRevenue[dateStr] !== undefined) {
              dailyRevenue[dateStr] += t.totalAmount;
            }
          }
        });

        const chartData: ChartData[] = Object.keys(dailyRevenue).map(date => ({
          date,
          revenue: dailyRevenue[date]
        }));

        const recentTransactions = transactions.slice(0, 5);

        // 3. Fetch Low Stock Products
        // To avoid missing index errors, we fetch all products for the tenant and filter client-side.
        const productsRef = collection(db, 'products');
        const qProducts = query(productsRef, where('tenantId', '==', tenantId));
        const productsSnapshot = await getDocs(qProducts);
        
        let lowStockCount = 0;
        productsSnapshot.forEach(doc => {
          if (doc.data().stockCount < 5) {
            lowStockCount++;
          }
        });

        setMetrics({
          totalRevenue,
          totalItemsSold,
          totalTransactions,
          lowStockCount,
          chartData,
          recentTransactions,
          loading: false,
        });

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setMetrics(prev => ({ ...prev, loading: false }));
      }
    }

    if (tenantId) {
      fetchDashboardData();
    }
  }, [tenantId]);

  return metrics;
}
