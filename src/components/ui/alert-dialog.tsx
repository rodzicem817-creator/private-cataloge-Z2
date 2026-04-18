"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { AlertTriangle } from "lucide-react"

// ==================== AlertDialog ====================

interface AlertDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

export function AlertDialog({ open, onOpenChange, children }: AlertDialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
        style={{ animation: "alertFadeIn 0.2s ease-out" }}
      />
      {/* Dialog */}
      <div
        className="relative z-[101] w-full max-w-md"
        style={{ animation: "alertScaleIn 0.25s ease-out" }}
      >
        {children}
      </div>

      <style>{`
        @keyframes alertFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes alertScaleIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}

// ==================== Content ====================

export function AlertDialogContent({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden",
        className
      )}
    >
      {children}
    </div>
  )
}

// ==================== Header ====================

export function AlertDialogHeader({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("px-6 pt-6 pb-2", className)}>
      {children}
    </div>
  )
}

// ==================== Icon ====================

export function AlertDialogIcon({
  variant = "danger",
  className,
}: {
  variant?: "danger" | "warning"
  className?: string
}) {
  const colors = {
    danger: "bg-red-50 dark:bg-red-950/50 text-red-500",
    warning: "bg-amber-50 dark:bg-amber-950/50 text-amber-500",
  }

  return (
    <div
      className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center mb-4",
        colors[variant],
        className
      )}
    >
      <AlertTriangle className="w-6 h-6" />
    </div>
  )
}

// ==================== Title ====================

export function AlertDialogTitle({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <h2
      className={cn(
        "text-lg font-medium text-zinc-900 dark:text-zinc-100 tracking-wide",
        className
      )}
    >
      {children}
    </h2>
  )
}

// ==================== Description ====================

export function AlertDialogDescription({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("px-6 pb-2", className)}>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{children}</p>
    </div>
  )
}

// ==================== Footer ====================

export function AlertDialogFooter({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 px-6 py-4 mt-2",
        className
      )}
    >
      {children}
    </div>
  )
}

// ==================== Action Buttons ====================

export function AlertDialogCancel({
  children,
  onClick,
  className,
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex-1 px-4 py-2.5 rounded-xl text-sm font-light tracking-wide",
        "border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300",
        "hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      {children}
    </button>
  )
}

export function AlertDialogAction({
  children,
  onClick,
  className,
  destructive = false,
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  destructive?: boolean
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex-1 px-4 py-2.5 rounded-xl text-sm font-light tracking-wide",
        "transition-colors duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        destructive
          ? "bg-red-500 hover:bg-red-600 text-white"
          : "bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900",
        className
      )}
    >
      {children}
    </button>
  )
}
