'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function LandingBackground() {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = resolvedTheme === 'dark' || theme === 'dark';

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {isDark ? (
        // Dark Mode: Ambient Light Pulse Randomize
        <>
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000" />
          <div className="absolute top-[30%] right-[20%] w-[30%] h-[30%] bg-purple-600/10 rounded-full blur-[100px] animate-pulse-slower" />
          <div className="absolute bottom-[20%] left-[20%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[100px] animate-pulse-slow delay-500" />
        </>
      ) : (
        // Light Mode: Snow / Glassmorphism
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-slate-100/40 backdrop-blur-3xl">
          {/* Simple CSS-based snow particles */}
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-blue-200/50 rounded-full animate-snow"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                width: `${Math.random() * 10 + 5}px`,
                height: `${Math.random() * 10 + 5}px`,
                animationDuration: `${Math.random() * 5 + 5}s`,
                animationDelay: `${Math.random() * 5}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
