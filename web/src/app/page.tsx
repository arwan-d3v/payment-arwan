'use client';

import Link from 'next/link';
import { ShoppingCart, Package, Shield, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LandingBackground } from '@/components/LandingBackground';
import { LangToggle } from '@/components/LangToggle';
import { useTranslation } from '@/hooks/useTranslation';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen w-full bg-background flex flex-col font-sans relative overflow-x-hidden">
      
      {/* Animated Background */}
      <LandingBackground />

      {/* Header */}
      <header className="w-full px-8 py-6 flex items-center justify-between relative z-10 border-b border-border/50 bg-background/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-primary/20 shrink-0">
            <img src="/pictures/logo.jpg" alt="AR Logo" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xl text-foreground tracking-tight leading-none">AR-CASHIER</span>
            <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest mt-1">Enterprise Suite</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LangToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col items-center justify-center p-6 relative z-10 max-w-6xl mx-auto">
        
        <div className="w-full text-center mb-16 px-4 flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-4">
            {t('landing.title.1')} <span className="text-primary">{t('landing.title.2')}</span>
          </h1>
          <p className="text-lg text-muted-foreground w-full sm:w-[600px] max-w-full mx-auto font-medium shrink-0">
            {t('landing.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full px-4">
          
          {/* Cashier & Stock Card */}
          <Link href="/pos" className="group block h-full">
            <div className="h-full bg-card/40 backdrop-blur-xl border border-border/50 p-8 rounded-3xl shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all duration-300 relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                <ArrowRight className="text-primary w-6 h-6" />
              </div>
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform duration-300">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">{t('landing.card1.title')}</h2>
              <p className="text-muted-foreground flex-1">
                {t('landing.card1.desc')}
              </p>
              <div className="mt-6 inline-flex items-center text-sm font-semibold text-primary">
                {t('landing.card1.action')} <span className="ml-2">→</span>
              </div>
            </div>
          </Link>

          {/* Inventory Central Card */}
          <Link href="/admin/inventory" className="group block h-full">
            <div className="h-full bg-card/40 backdrop-blur-xl border border-border/50 p-8 rounded-3xl shadow-xl hover:shadow-2xl hover:border-blue-500/50 transition-all duration-300 relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                <ArrowRight className="text-blue-500 w-6 h-6" />
              </div>
              <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 text-blue-500 group-hover:scale-110 transition-transform duration-300">
                <Package className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">{t('landing.card2.title')}</h2>
              <p className="text-muted-foreground flex-1">
                {t('landing.card2.desc')}
              </p>
              <div className="mt-6 flex items-center gap-2">
                <div className="px-2.5 py-0.5 rounded-full bg-muted text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{t('landing.pin.required')}</div>
              </div>
            </div>
          </Link>

          {/* Owner Hub Card */}
          <Link href="/owner/dashboard" className="group block h-full">
            <div className="h-full bg-card/40 backdrop-blur-xl border border-border/50 p-8 rounded-3xl shadow-xl hover:shadow-2xl hover:border-amber-500/50 transition-all duration-300 relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                <ArrowRight className="text-amber-500 w-6 h-6" />
              </div>
              <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6 text-amber-500 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">{t('landing.card3.title')}</h2>
              <p className="text-muted-foreground flex-1">
                {t('landing.card3.desc')}
              </p>
              <div className="mt-6 flex items-center gap-2">
                <div className="px-2.5 py-0.5 rounded-full bg-muted text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{t('landing.pin.required')}</div>
              </div>
            </div>
          </Link>

        </div>
        
      </main>
      
      {/* Footer */}
      <footer className="py-8 text-center relative z-10 border-t border-border/30 mt-8">
        <div className="flex flex-col items-center justify-center space-y-1">
          <p className="font-semibold text-foreground/80 tracking-wide">
            AR-CASHIER property by Arwan
          </p>
          <p className="text-xs text-muted-foreground">
            Member by DANA BUSINESS UMKM SUPPORT
          </p>
        </div>
      </footer>
    </div>
  );
}
