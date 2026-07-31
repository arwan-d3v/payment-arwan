"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      icons={{
        success: <CircleCheckIcon className="size-5 text-emerald-500" />,
        info: <InfoIcon className="size-5 text-blue-500" />,
        warning: <TriangleAlertIcon className="size-5 text-amber-500" />,
        error: <OctagonXIcon className="size-5 text-destructive" />,
        loading: <Loader2Icon className="size-5 animate-spin text-primary" />,
      }}
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-background/70 group-[.toaster]:backdrop-blur-2xl group-[.toaster]:text-foreground group-[.toaster]:border-border/40 group-[.toaster]:shadow-2xl font-sans rounded-2xl p-4 transition-all duration-500 ease-out",
          description: "group-[.toast]:text-muted-foreground font-mono text-xs mt-1",
          title: "font-semibold text-sm tracking-tight",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground font-medium rounded-lg",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground font-medium rounded-lg",
          success: "group-[.toaster]:bg-emerald-50/50 dark:group-[.toaster]:bg-emerald-950/30 group-[.toaster]:border-emerald-500/30",
          error: "group-[.toaster]:bg-red-50/50 dark:group-[.toaster]:bg-red-950/30 group-[.toaster]:border-destructive/30",
          warning: "group-[.toaster]:bg-amber-50/50 dark:group-[.toaster]:bg-amber-950/30 group-[.toaster]:border-amber-500/30",
          info: "group-[.toaster]:bg-blue-50/50 dark:group-[.toaster]:bg-blue-950/30 group-[.toaster]:border-blue-500/30",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
