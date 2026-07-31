import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Expense } from '@/types/firestore';

export function useExpenses(tenantId: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    // Fetch expenses for the given tenant, ordered by date descending
    const q = query(
      collection(db, 'expenses'),
      where('tenantId', '==', tenantId),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedExpenses: Expense[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedExpenses.push({
          id: doc.id,
          tenantId: data.tenantId,
          category: data.category,
          amount: data.amount,
          description: data.description,
          date: data.date?.toDate() || new Date(),
          createdAt: data.createdAt?.toDate() || new Date(),
        });
      });
      
      setExpenses(fetchedExpenses);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching expenses:", err);
      // Fallback for missing index error
      if (err.message.includes("requires an index")) {
        setError("Index required for expenses. Please check console for the Firebase link.");
      } else {
        setError("Failed to load expenses.");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tenantId]);

  const totalMaterial = expenses.filter(e => e.category === 'MATERIAL').reduce((sum, e) => sum + e.amount, 0);
  const totalWages = expenses.filter(e => e.category === 'WAGE').reduce((sum, e) => sum + e.amount, 0);
  const totalUtilities = expenses.filter(e => e.category === 'UTILITY').reduce((sum, e) => sum + e.amount, 0);
  const totalOther = expenses.filter(e => e.category === 'OTHER').reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    expenses,
    loading,
    error,
    summary: {
      totalMaterial,
      totalWages,
      totalUtilities,
      totalOther,
      totalExpense
    }
  };
}
