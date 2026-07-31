'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Factory, ShoppingCart, BookOpen, Lock, LockOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LangToggle } from '@/components/LangToggle';
import { useAuth } from '@/lib/contexts/AuthContext';
import { Button } from '@/components/ui/button';

export function AppSidebar() {
  const pathname = usePathname();
  const { isOwnerUnlocked, isInventoryUnlocked, lockWorkspace } = useAuth();

  const links = [
    {
      title: 'Dashboard',
      href: '/owner/dashboard',
      icon: LayoutDashboard,
      isLocked: !isOwnerUnlocked
    },
    {
      title: 'Inventory',
      href: '/admin/inventory',
      icon: Package,
      isLocked: !isInventoryUnlocked && !isOwnerUnlocked
    },
    {
      title: 'Production',
      href: '/production',
      icon: Factory,
      isLocked: !isOwnerUnlocked
    },
    {
      title: 'Ledger (Buku Besar)',
      href: '/owner/ledger',
      icon: BookOpen,
      isLocked: !isOwnerUnlocked
    }
  ];

  const anyUnlocked = isOwnerUnlocked || isInventoryUnlocked;

  return (
    <aside className="w-64 bg-background border-r border-border h-screen flex flex-col sticky top-0 font-sans z-50 shrink-0">
      <div className="p-6">
        <Link href="/" className="block hover:opacity-80 transition-opacity">
          <h1 className="text-xl font-bold text-primary tracking-tight">AR-CASHIER</h1>
          <p className="text-xs text-muted-foreground mt-1 font-mono uppercase tracking-wider">Enterprise Suite</p>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-2 mt-4 flex flex-col gap-2">
        {links.map((link) => {
          const isActive = pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 shrink-0" />
                <span>{link.title}</span>
              </div>
              {link.isLocked && <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border flex flex-col gap-3">
        {anyUnlocked && (
          <Button 
            variant="outline" 
            className="w-full flex items-center gap-2 justify-center border-amber-500/20 text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-500 dark:hover:text-amber-400"
            onClick={lockWorkspace}
          >
            <LockOpen size={16} />
            Lock Workspace
          </Button>
        )}
        
        <Link
          href="/pos"
          className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-3 rounded-md text-sm font-semibold transition-colors"
        >
          <ShoppingCart className="w-4 h-4" />
          Launch Cashier & Stock
        </Link>
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-medium text-muted-foreground">Theme & Lang</span>
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </aside>
  );
}
