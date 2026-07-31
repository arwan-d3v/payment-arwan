'use client'

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [internalIsDark, setInternalIsDark] = React.useState(false)
  const [isAnimating, setIsAnimating] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    setInternalIsDark(theme === 'dark')
  }, [theme])

  if (!mounted) {
    return <div className="h-8 w-[60px] rounded-full bg-muted/50"></div>
  }

  const toggleTheme = () => {
    if (isAnimating) return
    setIsAnimating(true)
    
    // 1. Animate slider first
    const newIsDark = !internalIsDark
    setInternalIsDark(newIsDark)

    // 2. Wait for slider to move, then trigger global fade
    setTimeout(() => {
      document.documentElement.classList.add('theme-transitioning')
      setTheme(newIsDark ? 'dark' : 'light')
      
      // Remove class after transition completes
      setTimeout(() => {
        document.documentElement.classList.remove('theme-transitioning')
        setIsAnimating(false)
      }, 700)
    }, 400) // slider duration is 500ms, start theme change at 400ms
  }

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative inline-flex h-8 w-[60px] items-center rounded-full 
        transition-colors duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary
        ${internalIsDark ? 'bg-muted' : 'bg-slate-200'}
      `}
      aria-label={`Switch to ${internalIsDark ? 'light' : 'dark'} mode`}
    >
      <span className="sr-only">Toggle theme</span>
      
      {/* Background Icons */}
      <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none">
        <Moon className={`h-4 w-4 transition-colors duration-500 ${internalIsDark ? 'text-primary' : 'text-slate-400'}`} />
        <Sun className={`h-4 w-4 transition-colors duration-500 ${internalIsDark ? 'text-slate-500' : 'text-amber-500'}`} />
      </div>

      {/* Sliding Pill */}
      <div
        className={`
          absolute z-10 flex h-6 w-6 items-center justify-center rounded-full bg-card shadow-sm
          transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)
          ${internalIsDark ? 'translate-x-1' : 'translate-x-[32px]'}
        `}
      >
        {internalIsDark ? (
          <Moon className="h-3.5 w-3.5 text-foreground" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-amber-500" />
        )}
      </div>
    </button>
  )
}
