"use client"

import { useState, useRef, useCallback } from "react"
import { cn } from "@/lib/utils"
import { FileText, X, Upload } from "lucide-react"

interface PdfUploadProps {
  file: File | null
  fileName: string | null
  url: string | null
  onChange: (file: File | null, fileName: string | null, url: string | null) => void
  label?: string
  className?: string
}

export function PdfUpload({
  file,
  fileName,
  url,
  onChange,
  label,
  className
}: PdfUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback((file: File) => {
    if (file.type !== "application/pdf") return

    const url = URL.createObjectURL(file)
    onChange(file, file.name, url)
  }, [onChange])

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
    if (url) {
      URL.revokeObjectURL(url)
    }
    onChange(null, null, null)
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="text-xs font-light uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {label}
        </label>
      )}

      {file ? (
        /* PDF File Card */
        <div className="flex items-center gap-3 p-4 rounded-xl border border-zinc-100 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50">
          <div className="w-10 h-10 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-light text-zinc-800 dark:text-zinc-200 truncate">
              {fileName}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              {(file.size / 1024).toFixed(0)} KB
            </p>
          </div>
          <button
            onClick={handleRemove}
            className="p-1.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex-shrink-0"
            title="Удалить файл"
          >
            <X className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
          </button>
        </div>
      ) : (
        /* Upload Zone */
        <div
          className={cn(
            "rounded-xl border-2 transition-all duration-200 cursor-pointer h-24",
            isDragging
              ? "border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-800"
              : "border-dashed border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/50"
          )}
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="w-full h-full flex items-center justify-center gap-3 text-zinc-300 dark:text-zinc-600">
            <div className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 tracking-wider">
              Загрузить PDF баркода
            </span>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
