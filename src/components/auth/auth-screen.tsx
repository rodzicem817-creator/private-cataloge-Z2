"use client"

import { useState } from "react"
import { useAppState } from "@/context/app-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Package, Loader2 } from "lucide-react"

export function AuthScreen() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  
  const { login } = useAppState()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const success = await login(email, password)

      if (!success) {
        setError("Неверный логин или пароль")
      }
    } catch {
      setError("Произошла ошибка. Попробуйте снова.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4 transition-colors duration-300">
      {/* Theme toggle — top right */}
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 border border-zinc-200 dark:border-zinc-700 rounded-full mb-5">
            <Package className="w-6 h-6 text-zinc-700 dark:text-zinc-300" />
          </div>
          <h1 className="text-2xl font-light tracking-[0.2em] text-zinc-900 dark:text-zinc-100 uppercase">Private Catalog</h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-3 tracking-wider uppercase">Ювелирный каталог</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-sm dark:shadow-black/20 p-8">
          <div className="mb-8 text-center">
            <h2 className="text-lg font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase">
              Вход
            </h2>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2 tracking-wider">
              Введите данные для входа
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Пароль</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="text-xs text-red-500 bg-red-50/50 dark:bg-red-950/30 p-3 rounded-lg tracking-wider">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-11 font-light tracking-wider uppercase" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Загрузка...
                </>
              ) : (
                "Войти"
              )}
            </Button>
          </form>
        </div>

        {/* Footer hint */}
        <p className="text-[10px] text-center text-zinc-300 dark:text-zinc-600 mt-8 tracking-wider uppercase">
          Приватный доступ
        </p>
      </div>
    </div>
  )
}
