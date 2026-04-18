import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  side?: "bottom" | "top" | "right" | "left"
}

export function Sheet({ open, onOpenChange, children, side = "bottom" }: SheetProps) {
  if (!open) return null

  const sideClasses = {
    bottom: "inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl",
    top: "inset-x-0 top-0 max-h-[85vh] rounded-b-2xl",
    right: "inset-y-0 right-0 max-h-[85vh] w-full max-w-md",
    left: "inset-y-0 left-0 max-h-[85vh] w-full max-w-md",
  }

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      <div className={cn(
        "fixed z-50 bg-white dark:bg-zinc-900 shadow-2xl dark:shadow-black/50 flex flex-col",
        sideClasses[side]
      )}>
        {children}
      </div>
    </div>
  )
}

export function SheetContent({ className, children, onOpenChange }: { className?: string, children: React.ReactNode, onOpenChange: (open: boolean) => void }) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      {children}
    </div>
  )
}

export function SheetHeader({ className, children, onOpenChange }: { className?: string, children: React.ReactNode, onOpenChange?: (open: boolean) => void }) {
  return (
    <div className={cn("flex-shrink-0 px-6 pt-6 pb-4", className)}>
      {children}
    </div>
  )
}

export function SheetTitle({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <h2 className={cn("text-base font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase", className)}>
      {children}
    </h2>
  )
}

export function SheetClose({ onClick, className }: { onClick?: () => void, className?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "absolute right-4 top-4 rounded-full p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors z-10",
        className
      )}
    >
      <X className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
      <span className="sr-only">Close</span>
    </button>
  )
}

export function SheetBody({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={cn("flex-1 overflow-y-auto px-6 py-4", className)}>
      {children}
    </div>
  )
}

export function SheetFooter({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={cn(
      "flex-shrink-0 flex items-center gap-3 px-6 py-4 border-t border-zinc-100 dark:border-zinc-800",
      className
    )}>
      {children}
    </div>
  )
}
