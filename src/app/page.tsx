"use client"

import { useAppState } from "@/context/app-context"
import { AuthScreen } from "@/components/auth/auth-screen"
import { CategoriesScreen } from "@/components/categories/categories-screen"
import { ProductsScreen } from "@/components/products/products-screen"
import { ProductDetailScreen } from "@/components/product/product-detail-screen"
import { Loader2 } from "lucide-react"

export default function Home() {
  const { currentScreen, isSessionLoading } = useAppState()

  // Show a premium loading spinner while checking session
  if (isSessionLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-6 h-6 text-zinc-400 dark:text-zinc-500 animate-spin" />
          <p className="text-xs text-zinc-400 dark:text-zinc-500 tracking-wider uppercase">
            Загрузка...
          </p>
        </div>
      </div>
    )
  }

  return (
    <>
      {currentScreen === "auth" && <AuthScreen />}
      {currentScreen === "categories" && <CategoriesScreen />}
      {currentScreen === "products" && <ProductsScreen />}
      {currentScreen === "product-detail" && <ProductDetailScreen />}
    </>
  )
}
