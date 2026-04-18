"use client"

import React, { useState, useEffect, useCallback, createContext, useContext } from "react"
import { createPortal } from "react-dom"
import { X, CheckCircle, AlertTriangle, XCircle, Info } from "lucide-react"

// ==================== Types ====================

type ToastType = "success" | "error" | "warning" | "info"

interface ToastItem {
  id: string
  message: string
  type: ToastType
  duration: number
}

interface ToastContextValue {
  success: (message: string, duration?: number) => void
  error: (message: string, duration?: number) => void
  warning: (message: string, duration?: number) => void
  info: (message: string, duration?: number) => void
}

// ==================== Context ====================

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast must be used within <ToastProvider>")
  }
  return ctx
}

// ==================== Single Toast ====================

function ToastEntry({ toast, onRemove }: { toast: ToastItem; onRemove: (id: string) => void }) {
  const [isExiting, setIsExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true)
      setTimeout(() => onRemove(toast.id), 300)
    }, toast.duration)
    return () => clearTimeout(timer)
  }, [toast, onRemove])

  const handleClose = () => {
    setIsExiting(true)
    setTimeout(() => onRemove(toast.id), 300)
  }

  const icons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-red-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-400 shrink-0" />,
  }

  const borderColors: Record<ToastType, string> = {
    success: "border-l-emerald-400",
    error: "border-l-red-400",
    warning: "border-l-amber-400",
    info: "border-l-blue-400",
  }

  return (
    <div
      className={`
        flex items-start gap-3 px-4 py-3 rounded-lg shadow-lg
        border border-zinc-200 dark:border-zinc-700
        border-l-4 ${borderColors[toast.type]}
        bg-white dark:bg-zinc-800
        text-zinc-800 dark:text-zinc-200
        max-w-sm w-full pointer-events-auto
        transition-all duration-300 ease-out
        ${isExiting ? "opacity-0 translate-x-4" : "opacity-100 translate-x-0"}
      `}
      style={{
        animation: isExiting ? undefined : "toast-in 0.3s ease-out",
      }}
    >
      {icons[toast.type]}
      <p className="text-sm flex-1 break-words leading-snug">{toast.message}</p>
      <button onClick={handleClose} className="shrink-0 text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

// ==================== Provider ====================

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback((message: string, type: ToastType, duration = 5000) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setToasts((prev) => [...prev, { id, message, type, duration }])
  }, [])

  const toast: ToastContextValue = {
    success: (msg, dur) => addToast(msg, "success", dur),
    error: (msg, dur) => addToast(msg, "error", dur ?? 7000),
    warning: (msg, dur) => addToast(msg, "warning", dur),
    info: (msg, dur) => addToast(msg, "info", dur),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {mounted &&
        createPortal(
          <>
            {/* Inject keyframe animation */}
            <style>{`
              @keyframes toast-in {
                from { opacity: 0; transform: translateX(1rem); }
                to { opacity: 1; transform: translateX(0); }
              }
            `}</style>
            <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
              {toasts.map((t) => (
                <ToastEntry key={t.id} toast={t} onRemove={removeToast} />
              ))}
            </div>
          </>,
          document.body
        )}
    </ToastContext.Provider>
  )
}
