'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Banknote, QrCode } from 'lucide-react';
import Image from 'next/image';
import { FileText, User, Phone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (
    method: 'CASH' | 'QRIS',
    data?: { customerName: string; customerPhone: string; notes: string }
  ) => void;
  totalAmount: number;
  isProcessing: boolean;
}

export function CheckoutModal({ isOpen, onClose, onConfirm, totalAmount, isProcessing }: CheckoutModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<'CASH' | 'QRIS'>('CASH');
  
  // Cash Calculator state
  const [cashReceived, setCashReceived] = useState<string>('');
  const cashReceivedAmount = parseInt(cashReceived.replace(/\D/g, '')) || 0;
  const changeAmount = Math.max(0, cashReceivedAmount - totalAmount);
  
  // Optional CRM state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  const handleConfirm = () => {
    onConfirm(selectedMethod, { customerName, customerPhone, notes });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] sm:max-w-2xl md:max-w-3xl max-h-[95dvh] flex flex-col overflow-hidden p-0 gap-0">
        <DialogHeader className="p-4 sm:p-6 pb-4 border-b border-border bg-card shrink-0">
          <DialogTitle className="text-xl sm:text-2xl">Complete Checkout</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Select a payment method and optionally record customer details for your Ledger.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col md:flex-row overflow-y-auto min-h-0">
          {/* Left Column: Payment Method */}
          <div className="flex-1 p-4 sm:p-6 bg-background border-b md:border-b-0 md:border-r border-border">
            <h4 className="font-semibold text-foreground mb-4">Payment Method</h4>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button
                onClick={() => setSelectedMethod('CASH')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  selectedMethod === 'CASH'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                }`}
              >
                <Banknote className="w-8 h-8 mb-2" />
                <span className="font-semibold">Cash</span>
              </button>
              
              <button
                onClick={() => setSelectedMethod('QRIS')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  selectedMethod === 'QRIS'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                }`}
              >
                <QrCode className="w-8 h-8 mb-2" />
                <span className="font-semibold">QRIS</span>
              </button>
            </div>

            {selectedMethod === 'CASH' && (
              <div className="flex flex-col p-4 bg-muted/50 rounded-xl space-y-4 mb-4 border border-border">
                <div className="space-y-2">
                  <Label htmlFor="cashReceived" className="text-foreground font-medium">Uang Diterima (Cash Received)</Label>
                  <Input 
                    id="cashReceived"
                    type="text"
                    inputMode="numeric"
                    placeholder="Rp 0"
                    value={cashReceived ? `Rp ${parseInt(cashReceived.replace(/\D/g, '')).toLocaleString('id-ID')}` : ''}
                    onChange={(e) => setCashReceived(e.target.value)}
                    className="font-mono text-lg font-bold bg-background text-primary h-12"
                  />
                </div>
                <div className="flex justify-between items-center bg-card p-3 rounded-lg border border-border">
                  <span className="text-sm font-medium text-muted-foreground">Kembalian (Change)</span>
                  <span className={`font-mono font-bold text-lg ${changeAmount > 0 ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                    Rp {changeAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            )}

            {selectedMethod === 'QRIS' && (
              <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-xl">
                <p className="text-sm text-muted-foreground mb-3 text-center">
                  Scan this QR Code to pay.
                </p>
                <div className="relative w-full max-w-[200px] md:max-w-[300px] aspect-square rounded-xl overflow-hidden border-2 border-border shadow-sm bg-white mx-auto">
                  <Image 
                    src="/pictures/qris.jpeg" 
                    alt="QRIS Payment Code" 
                    fill
                    style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: CRM Details */}
          <div className="flex-1 p-4 sm:p-6 bg-muted/10">
            <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Optional: Customer Data
            </h4>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName" className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" /> Customer Name
                </Label>
                <Input 
                  id="customerName" 
                  placeholder="e.g., PT Bumi Indah or Bpk. Budi" 
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="bg-background"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="customerPhone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" /> WhatsApp Number
                </Label>
                <Input 
                  id="customerPhone" 
                  placeholder="08123456789" 
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes / Due Date</Label>
                <Textarea 
                  id="notes" 
                  placeholder="Optional notes or Kasbon due date..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-background resize-none"
                  rows={3}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 bg-accent/30 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0 mt-auto">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Total Amount</span>
            <span className="text-2xl font-bold text-primary">
              Rp {totalAmount.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="flex w-full sm:w-auto gap-3">
            <Button variant="outline" onClick={onClose} disabled={isProcessing} className="flex-1 sm:flex-none">
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm} 
              disabled={isProcessing}
              className="flex-1 sm:flex-none font-semibold px-8"
            >
              {isProcessing ? 'Processing...' : 'Confirm & Submit'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
