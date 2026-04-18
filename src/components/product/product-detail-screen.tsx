"use client"

import { useState } from "react"
import { useAppState } from "@/context/app-context"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Share2, Printer, ImagePlus, Check, FileText, ExternalLink } from "lucide-react"

export function ProductDetailScreen() {
  const { items, selectedProductId, goBack } = useAppState()
  const [showShareSuccess, setShowShareSuccess] = useState(false)

  const product = items.find(p => p.id === selectedProductId)

  if (!product) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <h2 className="text-lg font-light text-zinc-800 dark:text-zinc-200 mb-4 uppercase tracking-wide">Изделие не найдено</h2>
          <Button
            onClick={goBack}
            variant="outline"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Назад
          </Button>
        </div>
      </div>
    )
  }

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/product/${product.id}`
    const shareData = {
      title: product.name,
      text: `${product.name} — Артикул: ${product.sku}`,
      url: shareUrl,
    }

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(shareUrl)
        setShowShareSuccess(true)
        setTimeout(() => setShowShareSuccess(false), 2000)
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(shareUrl)
          setShowShareSuccess(true)
          setTimeout(() => setShowShareSuccess(false), 2000)
        } catch {
          console.error("Share failed:", err)
        }
      }
    }
  }

  const handlePrint = () => {
    if (product.pdf_url) {
      window.open(product.pdf_url, "_blank")
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-4 px-5 py-5 md:px-8 max-w-6xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            onClick={goBack}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase truncate">
              {product.name}
            </h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 tracking-wider uppercase">
              {product.sku}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto">
        {/* Product Image */}
        <div className="w-full aspect-square bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Details */}
        <div className="px-5 py-8 md:px-8 md:py-12">
          <div className="mb-8">
            <h2 className="text-2xl font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase">
              {product.name}
            </h2>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-2 tracking-wider uppercase">
              Артикул: {product.sku}
            </p>
          </div>

          <div className="w-12 h-px bg-zinc-200 dark:bg-zinc-700 mb-8" />

          {/* Barcode PDF Section */}
          {product.pdf_url ? (
            <div className="space-y-6">
              <h3 className="text-sm font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase">
                Документация
              </h3>

              <button
                onClick={handlePrint}
                className="w-full flex items-center gap-4 p-5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700 transition-all duration-200 group text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 group-hover:bg-zinc-200 dark:group-hover:bg-zinc-700 flex items-center justify-center flex-shrink-0 transition-colors">
                  <FileText className="w-6 h-6 text-zinc-600 dark:text-zinc-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-light text-zinc-800 dark:text-zinc-200">
                    Этикетка / Баркод (PDF)
                  </p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">
                    {product.pdf_url}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-500 dark:group-hover:text-zinc-400 transition-colors flex-shrink-0" />
              </button>

              <div className="flex gap-3">
                <Button
                  onClick={handleShare}
                  variant="outline"
                  className="flex-1"
                >
                  {showShareSuccess ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Скопировано
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 mr-2" />
                      Поделиться
                    </>
                  )}
                </Button>

                <Button
                  onClick={handlePrint}
                  variant="outline"
                  className="flex-1"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Печать
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-12 border border-zinc-100 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-900 text-center">
              <p className="text-sm text-zinc-400 dark:text-zinc-500 tracking-wide">
                Баркод не добавлен для этого изделия
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
