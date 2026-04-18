"use client"

import { useState, useRef, useCallback } from "react"
import { cn } from "@/lib/utils"
import { Camera, X, ImagePlus } from "lucide-react"

interface ImageUploadProps {
  value: string | null
  onChange: (url: string | null) => void
  onFileSelect?: (file: File | null) => void
  label?: string
  className?: string
}

export function ImageUpload({
  value,
  onChange,
  onFileSelect,
  label,
  className
}: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return

    const url = URL.createObjectURL(file)
    onChange(url)
    onFileSelect?.(file)
  }, [onChange, onFileSelect])

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      processFile(file)
    }
  }

  const handleRemove = () => {
    if (value && value.startsWith("blob:")) {
      URL.revokeObjectURL(value)
    }
    onChange(null)
    onFileSelect?.(null)
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-xs font-light uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {label}
        </label>
      )}

      <div
        className="relative rounded-xl border-2 transition-all duration-200 overflow-hidden cursor-pointer group h-48"
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Preview"
              className="w-full h-48 object-cover"
            />

            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleClick()
                  }}
                  className="p-2 bg-white/90 dark:bg-zinc-800/90 rounded-full hover:bg-white dark:hover:bg-zinc-700 transition-colors"
                  title="Заменить фото"
                >
                  <Camera className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemove()
                  }}
                  className="p-2 bg-white/90 dark:bg-zinc-800/90 rounded-full hover:bg-white dark:hover:bg-zinc-700 transition-colors"
                  title="Удалить фото"
                >
                  <X className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className={cn(
            "w-full h-48 flex flex-col items-center justify-center gap-2 p-4",
            "text-zinc-300 dark:text-zinc-600",
            isDragging
              ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-800"
              : "border-dashed border-zinc-200 dark:border-zinc-700"
          )}>
            <div className="w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
              <ImagePlus className="w-5 h-5" />
            </div>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 text-center tracking-wider">
              Нажмите, чтобы загрузить
            </span>
            <span className="text-[10px] text-zinc-300 dark:text-zinc-600 tracking-wider">
              JPG, PNG, WEBP
            </span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
