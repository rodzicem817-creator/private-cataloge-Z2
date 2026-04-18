"use client"

import * as React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"

// ==================== DropdownMenu ====================

interface DropdownMenuProps {
  children: React.ReactNode
}

interface DropdownMenuContextType {
  open: boolean
  setOpen: (v: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
}

const DropdownMenuContext = React.createContext<DropdownMenuContextType | null>(null)

export function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef }}>
      <div className="relative inline-block">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  )
}

// ==================== Trigger ====================

interface DropdownMenuTriggerProps {
  children: React.ReactNode
  asChild?: boolean
  className?: string
}

export function DropdownMenuTrigger({ children, className }: DropdownMenuTriggerProps) {
  const ctx = React.useContext(DropdownMenuContext)
  if (!ctx) throw new Error("DropdownMenuTrigger must be inside DropdownMenu")

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    ctx.setOpen(!ctx.open)
  }

  return (
    <button
      ref={ctx.triggerRef}
      onClick={handleClick}
      className={cn("inline-flex items-center justify-center", className)}
      type="button"
    >
      {children}
    </button>
  )
}

// ==================== Content ====================

interface DropdownMenuContentProps {
  children: React.ReactNode
  className?: string
  align?: "start" | "center" | "end"
  sideOffset?: number
}

export function DropdownMenuContent({
  children,
  className,
  align = "end",
  sideOffset = 4,
}: DropdownMenuContentProps) {
  const ctx = React.useContext(DropdownMenuContext)
  if (!ctx) throw new Error("DropdownMenuContent must be inside DropdownMenu")

  const contentRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  const handleOutsideClick = useCallback(
    (e: MouseEvent) => {
      if (
        contentRef.current &&
        !contentRef.current.contains(e.target as Node) &&
        ctx.triggerRef.current &&
        !ctx.triggerRef.current.contains(e.target as Node)
      ) {
        ctx.setOpen(false)
      }
    },
    [ctx]
  )

  useEffect(() => {
    if (ctx.open) {
      document.addEventListener("mousedown", handleOutsideClick)
      return () => document.removeEventListener("mousedown", handleOutsideClick)
    }
  }, [ctx.open, handleOutsideClick])

  // Close on Escape
  useEffect(() => {
    if (!ctx.open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") ctx.setOpen(false)
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [ctx.open, ctx])

  if (!ctx.open) return null

  const alignClasses = {
    start: "left-0",
    center: "left-1/2 -translate-x-1/2",
    end: "right-0",
  }

  return (
    <div
      ref={contentRef}
      className={cn(
        "absolute z-50 min-w-[160px] overflow-hidden rounded-xl",
        "border border-zinc-100 dark:border-zinc-700",
        "bg-white dark:bg-zinc-800",
        "shadow-xl shadow-zinc-200/50 dark:shadow-black/50",
        "animate-in fade-in-0 zoom-in-95",
        alignClasses[align],
        className
      )}
      style={{ marginTop: sideOffset }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="py-1.5">{children}</div>
    </div>
  )
}

// ==================== Item ====================

interface DropdownMenuItemProps {
  children: React.ReactNode
  className?: string
  onClick?: (e: React.MouseEvent) => void
  destructive?: boolean
}

export function DropdownMenuItem({
  children,
  className,
  onClick,
  destructive = false,
}: DropdownMenuItemProps) {
  const ctx = React.useContext(DropdownMenuContext)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onClick?.(e)
    ctx?.setOpen(false)
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm font-light tracking-wide",
        "transition-colors duration-150 text-left",
        destructive
          ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700/50",
        className
      )}
      type="button"
    >
      {children}
    </button>
  )
}

// ==================== Separator ====================

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("my-1 h-px bg-zinc-100 dark:bg-zinc-700", className)} />
}
