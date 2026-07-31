'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';

interface ExpenseFormProps {
  tenantId: string;
}

export function ExpenseForm({ tenantId }: ExpenseFormProps) {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<'MATERIAL' | 'WAGE' | 'UTILITY' | 'OTHER'>('MATERIAL');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(Number(amount)) || !description || !date) {
      toast.error('Please fill all fields correctly.');
      return;
    }

    setLoading(true);

    try {
      const expenseData = {
        tenantId,
        category,
        amount: Number(amount),
        description,
        date: Timestamp.fromDate(new Date(date)),
        createdAt: Timestamp.now()
      };

      await addDoc(collection(db, 'expenses'), expenseData);
      
      toast.success('Expense recorded successfully!');
      setAmount('');
      setDescription('');
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error('Failed to record expense.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card p-6 rounded-2xl border border-border shadow-none space-y-4">
      <h3 className="font-bold text-lg text-foreground mb-4">Record New Expense</h3>
      
      <div className="space-y-2">
        <Label htmlFor="category" className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Category</Label>
        <select 
          id="category"
          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={category}
          onChange={(e) => setCategory(e.target.value as any)}
        >
          <option value="MATERIAL">Bahan Produksi (Material)</option>
          <option value="WAGE">Gaji Karyawan (Wage)</option>
          <option value="UTILITY">Utilitas / Listrik (Utility)</option>
          <option value="OTHER">Lainnya (Other)</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount" className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Amount (IDR)</Label>
        <Input 
          id="amount" 
          type="number" 
          placeholder="500000" 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="font-mono text-lg"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Description</Label>
        <Input 
          id="description" 
          type="text" 
          placeholder="Kain katun putih 1 roll" 
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="date" className="text-muted-foreground text-xs font-mono uppercase tracking-wider">Date</Label>
        <Input 
          id="date" 
          type="date" 
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <Button type="submit" className="w-full mt-6" disabled={loading}>
        {loading ? 'Recording...' : 'Record Expense'}
      </Button>
    </form>
  );
}
