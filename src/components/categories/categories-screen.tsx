"use client"

import { useState } from "react"
import { useAppState } from "@/context/app-context"
import { Category } from "@/lib/supabase-service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetBody, SheetFooter, SheetClose } from "@/components/ui/sheet"
import { ImageUpload } from "@/components/ui/image-upload"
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
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Plus, LogOut, Loader2, MoreVertical, Pencil, Trash2 } from "lucide-react"

export function CategoriesScreen() {
  const {
    user,
    categories,
    categoriesLoading,
    addCategory,
    editCategory,
    removeCategory,
    logout,
    navigateToProducts,
  } = useAppState()

  // Sheet state (create / edit)
  const [showSheet, setShowSheet] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  // Form fields
  const [categoryName, setCategoryName] = useState("")
  const [categoryImage, setCategoryImage] = useState<string | null>(null)
  const [categoryFile, setCategoryFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isEditing = !!editingCategory

  const openCreate = () => {
    setEditingCategory(null)
    setCategoryName("")
    setCategoryImage(null)
    setCategoryFile(null)
    setShowSheet(true)
  }

  const openEdit = (cat: Category) => {
    setEditingCategory(cat)
    setCategoryName(cat.name)
    setCategoryImage(cat.image_url || null)
    setCategoryFile(null)
    setShowSheet(true)
  }

  const handleImageChange = (url: string | null) => {
    if (categoryImage && categoryImage.startsWith("blob:")) {
      URL.revokeObjectURL(categoryImage)
    }
    setCategoryImage(url)
    setCategoryFile(null)
  }

  const handleFileSelect = async (file: File | null) => {
    if (file) {
      const url = URL.createObjectURL(file)
      setCategoryImage(url)
      setCategoryFile(file)
    }
  }

  const handleSave = async () => {
    if (!categoryName.trim()) return

    setIsSaving(true)
    try {
      if (isEditing && editingCategory) {
        const existingImageUrl = categoryFile
          ? ""
          : (categoryImage && !categoryImage.startsWith("blob:") ? categoryImage : editingCategory.image_url)

        await editCategory(
          editingCategory.id,
          categoryName,
          categoryFile,
          existingImageUrl
        )
      } else {
        await addCategory(
          categoryName,
          categoryFile,
          categoryImage && !categoryImage.startsWith("blob:") ? categoryImage : null
        )
      }
      cleanup()
    } catch (err) {
      console.error('Failed to save category:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await removeCategory(deleteTarget.id)
      setDeleteTarget(null)
    } catch (err) {
      console.error('Failed to delete category:', err)
    } finally {
      setIsDeleting(false)
    }
  }

  const cleanup = () => {
    if (categoryImage && categoryImage.startsWith("blob:")) {
      URL.revokeObjectURL(categoryImage)
    }
    setCategoryName("")
    setCategoryImage(null)
    setCategoryFile(null)
    setEditingCategory(null)
    setShowSheet(false)
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center justify-between px-5 py-5 md:px-8 max-w-6xl mx-auto">
          <div>
            <h1 className="text-xl font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase">Private Catalog</h1>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 tracking-wider">{user?.email}</p>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-5 py-8 md:px-8 md:py-12 max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-light tracking-wide text-zinc-900 dark:text-zinc-100 uppercase">Коллекции</h2>
          <div className="w-12 h-px bg-zinc-200 dark:bg-zinc-700 mt-3" />
        </div>

        {categoriesLoading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 text-zinc-300 dark:text-zinc-600 animate-spin" />
          </div>
        )}

        {!categoriesLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {categories.map((category) => (
              <div key={category.id} className="group text-left relative">
                <button
                  onClick={() => navigateToProducts(category.id)}
                  className="w-full text-left"
                >
                  <div className="aspect-[2/3] rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 mb-3 relative">
                    <img
                      src={category.image_url}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 dark:group-hover:bg-black/20 transition-colors duration-300" />
                  </div>

                  <div className="px-1 pr-8">
                    <h3 className="text-sm font-light tracking-wide text-zinc-800 dark:text-zinc-200 uppercase group-hover:text-zinc-600 dark:group-hover:text-zinc-400 transition-colors">
                      {category.name}
                    </h3>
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
                      <DropdownMenuItem onClick={() => openEdit(category)}>
                        <Pencil className="w-4 h-4" />
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        destructive
                        onClick={() => setDeleteTarget(category)}
                      >
                        <Trash2 className="w-4 h-4" />
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}

            {/* Add Category Card — always last */}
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
      </main>

      {/* Create / Edit Sheet */}
      <Sheet open={showSheet} onOpenChange={setShowSheet}>
        <SheetContent onOpenChange={cleanup}>
          <SheetHeader>
            <SheetTitle>{isEditing ? "Редактировать коллекцию" : "Новая коллекция"}</SheetTitle>
            <SheetClose onClick={() => setShowSheet(false)} />
          </SheetHeader>

          <SheetBody>
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="category-name">Название</Label>
                <Input
                  id="category-name"
                  placeholder="Например: Броши"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
              </div>

              <ImageUpload
                value={categoryImage}
                onChange={handleImageChange}
                onFileSelect={handleFileSelect}
                label="Обложка коллекции"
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
              disabled={!categoryName.trim() || isSaving}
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
            <AlertDialogTitle>Удалить коллекцию?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            Вы уверены, что хотите удалить &laquo;{deleteTarget?.name}&raquo;?
            Все изделия в этой коллекции также будут удалены. Это действие необратимо.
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
