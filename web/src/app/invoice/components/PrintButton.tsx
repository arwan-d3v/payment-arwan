'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PrintButton() {
  return (
    <Button 
      variant="outline" 
      onClick={() => window.print()}
      className="mt-6 border-blue-500/30 hover:bg-blue-500/10 text-blue-400 bg-[#111827]/80 backdrop-blur-md rounded-xl font-semibold tracking-wider uppercase text-xs px-6 py-5 shadow-[0_0_15px_rgba(59,130,246,0.15)] print:hidden"
    >
      <Printer size={16} className="mr-2" /> Print / Save PDF
    </Button>
  );
}
