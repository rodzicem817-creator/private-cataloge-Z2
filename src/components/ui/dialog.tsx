import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm" 
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-50 w-full max-w-lg mx-auto">
        {children}
      </div>
    </div>
  )
}

export function DialogContent({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={cn(
      "bg-white dark:bg-zinc-900 rounded-lg shadow-lg border border-gray-200 dark:border-zinc-800",
      className
    )}>
      {children}
    </div>
  )
}

export function DialogHeader({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col space-y-1.5 p-6", className)}>
      {children}
    </div>
  )
}

export function DialogTitle({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <h2 className={cn("text-lg font-semibold leading-none tracking-tight dark:text-zinc-100", className)}>
      {children}
    </h2>
  )
}

export function DialogClose({ onClick, className }: { onClick?: () => void, className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        className
      )}
    >
      <X className="h-4 w-4 dark:text-zinc-400" />
      <span className="sr-only">Close</span>
    </button>
  )
}

export function DialogFooter({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={cn("flex items-center justify-end gap-2 p-6", className)}>
      {children}
    </div>
  )
}
