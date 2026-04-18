"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Sun, Moon } from "lucide-react"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <button className="w-10 h-10 rounded-full flex items-center justify-center" disabled>
        <div className="w-4 h-4" />
      </button>
    )
  }

  const isDark = theme === "dark"

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="
        relative w-10 h-10 rounded-full flex items-center justify-center
        text-zinc-400 dark:text-zinc-500
        hover:text-zinc-600 dark:hover:text-zinc-300
        hover:bg-zinc-100 dark:hover:bg-zinc-800
        transition-all duration-300 ease-out
        group
      "
      title={isDark ? "Светлая тема" : "Тёмная тема"}
    >
      {/* Sun icon — visible in dark mode */}
      <Sun
        className={`
          w-[18px] h-[18px] absolute
          transition-all duration-500 ease-out
          ${isDark
            ? "rotate-0 scale-100 opacity-100"
            : "rotate-90 scale-0 opacity-0"
          }
        `}
      />
      {/* Moon icon — visible in light mode */}
      <Moon
        className={`
          w-[18px] h-[18px] absolute
          transition-all duration-500 ease-out
          ${isDark
            ? "-rotate-90 scale-0 opacity-0"
            : "rotate-0 scale-100 opacity-100"
          }
        `}
      />
    </button>
  )
}
