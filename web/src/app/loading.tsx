import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex h-[100dvh] w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium animate-pulse">
          Loading AR-CASHIER...
        </p>
      </div>
    </div>
  );
}
