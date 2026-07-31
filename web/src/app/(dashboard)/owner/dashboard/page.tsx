'use client'

import { useState } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { DashboardKPIs } from './components/DashboardKPIs';
import { RevenueChart } from './components/RevenueChart';
import { RecentTransactions } from './components/RecentTransactions';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Shield, Eye, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';

export default function OwnerDashboardPage() {
  const MOCK_TENANT_ID = 'tenant_001';
  
  const metrics = useDashboardData(MOCK_TENANT_ID);
  const [isPersonalMode, setIsPersonalMode] = useState(false);
  const { t } = useTranslation();

  return (
    <div className={`font-sans transition-colors duration-500 ease-in-out ${isPersonalMode ? 'bg-amber-50/20 dark:bg-background' : 'bg-background'}`}>
      <div className="p-6 md:p-10 max-w-[1400px] mx-auto w-full space-y-8">
        
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              {isPersonalMode ? (
                <>
                  <Eye className="h-8 w-8 text-amber-700 dark:text-amber-500" />
                  <span className="text-amber-900 dark:text-amber-500 tracking-tight">{t('dashboard.title.owner')}</span>
                </>
              ) : (
                <>
                  <Shield className="h-8 w-8 text-primary" />
                  <span className="text-foreground tracking-tight">{t('dashboard.title.business')}</span>
                </>
              )}
            </h1>
            <p className="text-muted-foreground text-sm mt-2">
              {isPersonalMode ? t('dashboard.desc.owner') : t('dashboard.desc.business')}
            </p>
          </div>

          <div className={`flex items-center gap-3 p-3 rounded-lg border ${isPersonalMode ? 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/50' : 'bg-muted border-border'}`}>
            <Label htmlFor="personal-mode" className={`font-semibold cursor-pointer ${isPersonalMode ? 'text-amber-800 dark:text-amber-500' : 'text-muted-foreground'}`}>
              Personal Mode
            </Label>
            <Switch 
              id="personal-mode" 
              checked={isPersonalMode} 
              onCheckedChange={(checked) => {
                setIsPersonalMode(checked);
                if (checked) {
                  toast.success('Authentication Verified', {
                    description: 'Granted access to Executive View. Confidential metrics unlocked.',
                  });
                } else {
                  toast.info('Session Switched', {
                    description: 'Returned to standard Business Dashboard.',
                  });
                }
              }} 
              className={isPersonalMode ? 'data-[state=checked]:bg-amber-600 dark:data-[state=checked]:bg-amber-500' : 'data-[state=checked]:bg-primary'}
            />
          </div>
        </header>

        {metrics.loading ? (
          <div className="w-full h-64 flex items-center justify-center bg-card rounded-2xl border border-border">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            <DashboardKPIs metrics={metrics} isPersonalMode={isPersonalMode} />
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <RevenueChart data={metrics.chartData} isPersonalMode={isPersonalMode} />
              <RecentTransactions transactions={metrics.recentTransactions} isPersonalMode={isPersonalMode} />
            </div>
          </>
        )}
        
      </div>
    </div>
  );
}
