'use client'

import React, { forwardRef } from 'react';
import { format } from 'date-fns';

export interface ReceiptData {
  invoiceId: string;
  tenantName: string;
  customerName?: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  total: number;
  paymentMethod: string;
  cashReceived?: number;
  change?: number;
  date: Date;
}

interface ReceiptPrintProps {
  data: ReceiptData;
}

export const ReceiptPrint = forwardRef<HTMLDivElement, ReceiptPrintProps>(({ data }, ref) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="hidden print:block font-mono text-sm text-black p-4 max-w-[80mm] mx-auto bg-white" ref={ref}>
      <div className="text-center mb-4">
        <h2 className="text-xl font-bold uppercase">{data.tenantName}</h2>
        <p className="text-xs mt-1">Receipt</p>
      </div>

      <div className="border-b border-dashed border-gray-400 pb-2 mb-2 text-xs">
        <div className="flex justify-between">
          <span>Date:</span>
          <span>{format(data.date, 'dd/MM/yyyy HH:mm')}</span>
        </div>
        <div className="flex justify-between">
          <span>Inv:</span>
          <span>{data.invoiceId.split('-')[0].toUpperCase()}</span>
        </div>
        {data.customerName && (
          <div className="flex justify-between mt-1">
            <span>Cust:</span>
            <span>{data.customerName}</span>
          </div>
        )}
      </div>

      <div className="border-b border-dashed border-gray-400 pb-2 mb-2">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-dashed border-gray-400">
              <th className="text-left font-normal py-1">Item</th>
              <th className="text-right font-normal py-1">Qty</th>
              <th className="text-right font-normal py-1">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-1 align-top">{item.name}</td>
                <td className="text-right py-1 align-top">{item.quantity}</td>
                <td className="text-right py-1 align-top">{formatCurrency(item.quantity * item.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-xs space-y-1 border-b border-dashed border-gray-400 pb-2 mb-2">
        <div className="flex justify-between font-bold text-sm">
          <span>TOTAL</span>
          <span>{formatCurrency(data.total)}</span>
        </div>
        <div className="flex justify-between">
          <span>Payment:</span>
          <span className="uppercase">{data.paymentMethod}</span>
        </div>
        {data.cashReceived !== undefined && (
          <div className="flex justify-between">
            <span>Cash:</span>
            <span>{formatCurrency(data.cashReceived)}</span>
          </div>
        )}
        {data.change !== undefined && (
          <div className="flex justify-between">
            <span>Change:</span>
            <span>{formatCurrency(data.change)}</span>
          </div>
        )}
      </div>

      <div className="text-center text-xs mt-4">
        <p>Thank You For Your Purchase!</p>
        <p className="mt-1">Powered by ArwanPay</p>
      </div>
    </div>
  );
});

ReceiptPrint.displayName = 'ReceiptPrint';
