"use client"

import { useState } from "react"
import { useAppState } from "@/context/app-context"
import { Item } from "@/lib/supabase-service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetBody, SheetFooter, SheetClose } from "@/components/ui/sheet"
import { ImageUpload } from "@/components/ui/image-upload"
import { PdfUpload } from "@/components/ui/pdf-upload"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogIcon,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import { ArrowLeft, Plus, ImagePlus, FileText, Loader2, MoreVertical, Pencil, Trash2 } from "lucide-react"

export function ProductsScreen() {
  const {
    categories,
    items,
    itemsLoading,
    selectedCategoryId,
    addItem,
    editItem,
    removeItem,
    navigateToProductDetail,
    goBack
  } = useAppState()

  const [showSheet, setShowSheet] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)

  const [productName, setProductName] = useState("")
  const [productSku, setProductSku] = useState("")
  const [productImage, setProductImage] = useState<string | null>(null)
  const [productImageFile, setProductImageFile] = useState<File | null>(null)
  const [barcodeFile, setBarcodeFile] = useState<File | null>(null)
  const [barcodeFileName, setBarcodeFileName] = useState<string | null>(null)
  const [barcodeUrl, setBarcodeUrl] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const category = categories.find(c => c.id === selectedCategoryId)
  const isEditing = !!editingItem

  const openCreate = () => {
    setEditingItem(null)
    setProductName("")
    setProductSku("")
    setProductImage(null)
    setProductImageFile(null)
    setBarcodeFile(null)
    setBarcodeFileName(null)
    setBarcodeUrl(null)
    setShowSheet(true)
  }

  const openEdit = (item: Item) => {
    setEditingItem(item)
    setProductName(item.name)
    setProductSku(item.sku)
    setProductImage(item.image_url || null)
    setProductImageFile(null)
    setBarcodeFile(null)
    setBarcodeFileName(item.pdf_url ? "Текущий PDF" : null)
    setBarcodeUrl(item.pdf_url || null)
    setShowSheet(true)
  }

  const handleImageChange = (url: string | null) => {
    if (productImage && productImage.startsWith("blob:")) {
      URL.revokeObjectURL(productImage)
    }
    setProductImage(url)
    setProductImageFile(null)
  }

  const handleImageFileSelect = (file: File | null) => {
    setProductImageFile(file)
    if (file) {
      const url = URL.createObjectURL(file)
      setProductImage(url)
    }
  }

  const handleSave = async () => {
    if (!productName.trim() || !selectedCategoryId) return

    setIsSaving(true)
    try {
      if (isEditing && editingItem) {
        const existingImageUrl = productImageFile
          ? ""
          : (productImage && !productImage.startsWith("blob:") ? productImage : editingItem.image_url)
        const existingPdfUrl = barcodeFile
          ? ""
          : (editingItem.pdf_url || "")

        await editItem(
          editingItem.id,
          productName,
          productSku,
          productImageFile,
          barcodeFile,
          existingImageUrl,
          existingPdfUrl
        )
      } else {
        const existingImageUrl = productImage && !productImage.startsWith("blob:") ? productImage : null
        await addItem(
          selectedCategoryId,
          productName,
          productSku,
          productImageFile,
          barcodeFile,
          existingImageUrl,
          null
        )
      }
      cleanup()
    } catch (err) {
      console.error('Failed to save item:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await removeItem(deleteTarget.id)
      setDeleteTarget(null)
    } catch (err) {
      console.error('Failed to delete item:', err)
    } finally {
      setIsDeleting(false)
    }
  }

  const cleanup = () => {
    if (productImage && productImage.startsWith("blob:")) {
      URL.revokeObjectURL(productImage)
    }
    if (barcodeUrl && barcodeUrl.startsWith("blob:")) {
      URL.revokeObjectURL(barcodeUrl)
    }
    setProductName("")
    setProductSku("")
    setProductImage(null)
    setProductImageFile(null)
    setBarcodeFile(null)
    setBarcodeFileName(null)
    setBarcodeUrl(null)
    setEditingItem(null)
    setShowSheet(false)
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
              {category?.name}
            </h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 tracking-wider">
              {items.length} {items.length === 1 ? "изделие" : "изделий"}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-5 py-8 md:px-8 md:py-12 max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase">Изделия</h2>
          <div className="w-12 h-px bg-zinc-200 dark:bg-zinc-700 mt-3" />
        </div>

        {itemsLoading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 text-zinc-300 dark:text-zinc-600 animate-spin" />
          </div>
        )}

        {!itemsLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {items.map((product) => (
              <div key={product.id} className="group text-left relative">
                <button
                  onClick={() => navigateToProductDetail(product.id)}
                  className="w-full text-left"
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 mb-3 relative">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 dark:group-hover:bg-black/20 transition-colors duration-300" />

                    {product.pdf_url && (
                      <div className="absolute bottom-2 left-2 w-7 h-7 bg-white/90 dark:bg-zinc-800/90 backdrop-blur-sm rounded-full flex items-center justify-center">
                        <FileText className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                      </div>
                    )}
                  </div>

                  <div className="px-1 pr-8">
                    <h3 className="text-sm font-light text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-600 dark:group-hover:text-zinc-400 transition-colors truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 tracking-wider uppercase">
                      {product.sku}
                    </p>
                  </div>
                </button>

                <div className="absolute top-2 right-2 z-[5]">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      className="w-8 h-8 rounded-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm shadow-sm
                                 flex items-center justify-center
                                 opacity-0 group-hover:opacity-100
                                 hover:bg-white dark:hover:bg-zinc-700 hover:shadow-md
                                 transition-all duration-200"
                    >
                      <MoreVertical className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={4}>
                      <DropdownMenuItem onClick={() => openEdit(product)}>
                        <Pencil className="w-4 h-4" />
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        destructive
                        onClick={() => setDeleteTarget(product)}
                      >
                        <Trash2 className="w-4 h-4" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}

            {/* Add Product Card — always last */}
            <button
              onClick={openCreate}
              className="aspect-[2/3] rounded-xl border border-dashed border-zinc-200 dark:border-zinc-700 flex flex-col items-center justify-center gap-3 hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-white dark:hover:bg-zinc-900 transition-all duration-300 group"
            >
              <div className="w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-zinc-50 dark:group-hover:bg-zinc-800 transition-colors">
                <Plus className="w-5 h-5 text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-500 dark:group-hover:text-zinc-400 transition-colors" />
              </div>
              <span className="text-xs text-zinc-300 dark:text-zinc-600 uppercase tracking-wider group-hover:text-zinc-500 dark:group-hover:text-zinc-400 transition-colors">Добавить</span>
            </button>
          </div>
        )}

        {items.length === 0 && !itemsLoading && (
          <div className="text-center py-24">
            <div className="w-16 h-16 mx-auto mb-6 border border-zinc-200 dark:border-zinc-700 rounded-full flex items-center justify-center">
              <ImagePlus className="w-6 h-6 text-zinc-300 dark:text-zinc-600" />
            </div>
            <h3 className="text-lg font-light text-zinc-800 dark:text-zinc-200 mb-2 uppercase tracking-wide">Пока пусто</h3>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 mb-6">
              Добавьте первое изделие в эту коллекцию
            </p>
            <Button
              onClick={openCreate}
              variant="outline"
            >
              <Plus className="w-4 h-4 mr-2" />
              Добавить изделие
            </Button>
          </div>
        )}
      </main>

      {/* Create / Edit Sheet */}
      <Sheet open={showSheet} onOpenChange={setShowSheet}>
        <SheetContent onOpenChange={cleanup}>
          <SheetHeader>
            <SheetTitle>{isEditing ? "Редактировать изделие" : "Новое изделие"}</SheetTitle>
            <SheetClose onClick={() => setShowSheet(false)} />
          </SheetHeader>

          <SheetBody>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="product-name">Название</Label>
                  <Input
                    id="product-name"
                    placeholder="Кольцо с бриллиантом"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-sku">Артикул</Label>
                  <Input
                    id="product-sku"
                    placeholder="RG-001"
                    value={productSku}
                    onChange={(e) => setProductSku(e.target.value)}
                  />
                </div>
              </div>

              <ImageUpload
                value={productImage}
                onChange={handleImageChange}
                onFileSelect={handleImageFileSelect}
                label="Фото украшения"
              />

              <PdfUpload
                file={barcodeFile}
                fileName={barcodeFileName}
                url={barcodeUrl}
                onChange={(file, name, url) => {
                  setBarcodeFile(file)
                  setBarcodeFileName(name)
                  setBarcodeUrl(url)
                }}
                label="Баркод / Этикетка (PDF)"
              />
            </div>
          </SheetBody>

          <SheetFooter>
            <Button
              variant="outline"
              onClick={cleanup}
              disabled={isSaving}
              className="flex-1"
            >
              Отмена
            </Button>
            <Button
              onClick={handleSave}
              disabled={!productName.trim() || isSaving}
              className="flex-1"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : isEditing ? (
                "Сохранить изменения"
              ) : (
                "Создать"
              )}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogIcon variant="danger" />
            <AlertDialogTitle>Удалить изделие?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            Вы уверены, что хотите удалить &laquo;{deleteTarget?.name}&raquo;? Это действие необратимо.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Отмена
            </AlertDialogCancel>
            <AlertDialogAction destructive onClick={handleDeleteConfirm} disabled={isDeleting}>
              {isDeleting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Удаление...
                </span>
              ) : (
                "Удалить"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
