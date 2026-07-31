'use client'

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Factory, Menu, X, ShoppingCart, BookOpen, Lock, LockOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LangToggle } from '@/components/LangToggle';
import { useAuth } from '@/lib/contexts/AuthContext';

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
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
      title: 'Ledger',
      href: '/owner/ledger',
      icon: BookOpen,
      isLocked: !isOwnerUnlocked
    }
  ];

  const anyUnlocked = isOwnerUnlocked || isInventoryUnlocked;

  return (
    <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-50">
      <Link href="/" className="flex items-center gap-2">
        <h1 className="text-lg font-bold text-primary tracking-tight">AR-CASHIER</h1>
      </Link>
      
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-foreground">
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {isOpen && (
        <div className="absolute top-[73px] left-0 right-0 bg-background border-b border-border shadow-xl flex flex-col p-4 animate-in slide-in-from-top-2">
          
          {anyUnlocked && (
            <div className="mb-4">
              <Button 
                variant="outline" 
                className="w-full flex items-center justify-center gap-2 border-amber-500/20 text-amber-600 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-500 dark:hover:text-amber-400"
                onClick={() => { lockWorkspace(); setIsOpen(false); }}
              >
                <LockOpen size={16} />
                Lock Workspace
              </Button>
            </div>
          )}

          <nav className="flex flex-col gap-2">
            {links.map((link) => {
              const isActive = pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-md text-base font-medium transition-colors",
                    isActive 
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" 
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{link.title}</span>
                  </div>
                  {link.isLocked && <Lock className="w-4 h-4 text-muted-foreground/50" />}
                </Link>
              );
            })}
          </nav>
          
          <div className="mt-6 flex flex-col gap-4 border-t border-border pt-4">
            <Link
              href="/pos"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground px-4 py-3 rounded-md font-semibold"
            >
              <ShoppingCart className="w-5 h-5" />
              Launch Cashier & Stock
            </Link>
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-medium text-muted-foreground">Theme & Lang</span>
              <div className="flex gap-2">
                <LangToggle />
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
