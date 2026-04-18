import { getSupabase, isConfigured } from './supabase'

export interface Category {
  id: string
  name: string
  image_url: string
  created_at?: string
}

export interface Item {
  id: string
  category_id: string
  name: string
  sku: string
  image_url: string
  pdf_url: string
  created_at?: string
}

const STORAGE_BUCKET = 'catalog_files'

/**
 * Sanitize file name: replace non-ASCII and special chars with underscores,
 * then prepend a unique timestamp prefix to avoid name collisions.
 */
function buildSafeFileName(folder: string, file: File): string {
  const sanitized = file.name
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace any non-safe chars
    .replace(/_+/g, '_')               // Collapse multiple underscores
  return `${folder}/${Date.now()}-${sanitized}`
}

/**
 * Upload a single file to Supabase Storage and return its public URL.
 * Throws a descriptive error on failure.
 */
async function uploadFile(folder: string, file: File): Promise<string> {
  const supabase = getSupabase()
  const fileName = buildSafeFileName(folder, file)

  console.log(`[Storage] Uploading to bucket "${STORAGE_BUCKET}", path: "${fileName}", size: ${file.size} bytes`)

  try {
    const { data, error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      console.error('Supabase Error: Storage upload failed:', uploadError)
      throw new Error(
        uploadError.message || `Ошибка загрузки файла "${file.name}" в Storage`
      )
    }

    console.log(`[Storage] Upload successful:`, data)

    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(fileName)

    if (!urlData?.publicUrl) {
      throw new Error(`Не удалось получить публичный URL для файла "${file.name}"`)
    }

    return urlData.publicUrl
  } catch (err: unknown) {
    // Re-throw our own errors as-is; wrap unknown fetch/network errors
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error during file upload:', err)
    throw new Error(
      `Сетевая ошибка при загрузке файла "${file.name}". Проверьте подключение к интернету и настройки Supabase.`
    )
  }
}

// ==================== Categories ====================

export async function fetchCategories(): Promise<Category[]> {
  if (!isConfigured) {
    console.warn('Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
    return []
  }

  const supabase = getSupabase()

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Supabase Error: fetchCategories:', error)
      throw new Error(error.message || 'Ошибка загрузки категорий')
    }

    return data || []
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error fetching categories:', err)
    throw new Error('Сетевая ошибка при загрузке категорий. Проверьте подключение к интернету.')
  }
}

export async function createCategory(
  name: string,
  imageFile: File | null,
  existingImageUrl: string | null
): Promise<Category> {
  if (!isConfigured) {
    throw new Error('Supabase не настроен. Укажите URL и ключ в .env.local')
  }

  const supabase = getSupabase()
  let imageUrl = existingImageUrl || ''

  // Upload image if it's a local file
  if (imageFile && !existingImageUrl) {
    imageUrl = await uploadFile('categories', imageFile)
  }

  // Insert into database
  try {
    const { data, error } = await supabase
      .from('categories')
      .insert({
        name,
        image_url: imageUrl,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase Error: createCategory insert:', error)
      throw new Error(error.message || 'Ошибка создания категории в базе данных')
    }

    if (!data) {
      throw new Error('Категория создана, но данные не были возвращены')
    }

    return data
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error creating category:', err)
    throw new Error('Сетевая ошибка при создании категории. Проверьте подключение к интернету.')
  }
}

// ==================== Items ====================

export async function fetchItems(categoryId: string): Promise<Item[]> {
  if (!isConfigured) {
    console.warn('Supabase not configured')
    return []
  }

  const supabase = getSupabase()

  try {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('category_id', categoryId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Supabase Error: fetchItems:', error)
      throw new Error(error.message || 'Ошибка загрузки товаров')
    }

    return data || []
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error fetching items:', err)
    throw new Error('Сетевая ошибка при загрузке товаров. Проверьте подключение к интернету.')
  }
}

export async function createItem(
  categoryId: string,
  name: string,
  sku: string,
  imageFile: File | null,
  pdfFile: File | null,
  existingImageUrl: string | null,
  existingPdfUrl: string | null
): Promise<Item> {
  if (!isConfigured) {
    throw new Error('Supabase не настроен. Укажите URL и ключ в .env.local')
  }

  const supabase = getSupabase()
  let imageUrl = existingImageUrl || ''
  let pdfUrl = existingPdfUrl || ''

  // Upload product image
  if (imageFile && !existingImageUrl) {
    imageUrl = await uploadFile('items', imageFile)
  }

  // Upload PDF barcode
  if (pdfFile && !existingPdfUrl) {
    pdfUrl = await uploadFile('barcodes', pdfFile)
  }

  // Insert into database
  try {
    const { data, error } = await supabase
      .from('items')
      .insert({
        category_id: categoryId,
        name,
        sku,
        image_url: imageUrl,
        pdf_url: pdfUrl,
      })
      .select()
      .single()

    if (error) {
      console.error('Supabase Error: createItem insert:', error)
      throw new Error(error.message || 'Ошибка создания товара в базе данных')
    }

    if (!data) {
      throw new Error('Товар создан, но данные не были возвращены')
    }

    return data
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error creating item:', err)
    throw new Error('Сетевая ошибка при создании товара. Проверьте подключение к интернету.')
  }
}

export async function updateItem(
  itemId: string,
  name: string,
  sku: string,
  imageFile: File | null,
  pdfFile: File | null,
  existingImageUrl: string,
  existingPdfUrl: string
): Promise<Item> {
  if (!isConfigured) {
    throw new Error('Supabase не настроен. Укажите URL и ключ в .env.local')
  }

  const supabase = getSupabase()
  let imageUrl = existingImageUrl
  let pdfUrl = existingPdfUrl

  // Upload new image if provided
  if (imageFile) {
    imageUrl = await uploadFile('items', imageFile)
  }

  // Upload new PDF if provided
  if (pdfFile) {
    pdfUrl = await uploadFile('barcodes', pdfFile)
  }

  try {
    const { data, error } = await supabase
      .from('items')
      .update({
        name,
        sku,
        image_url: imageUrl,
        pdf_url: pdfUrl,
      })
      .eq('id', itemId)
      .select()
      .single()

    if (error) {
      console.error('Supabase Error: updateItem:', error)
      throw new Error(error.message || 'Ошибка обновления товара')
    }

    if (!data) {
      throw new Error('Товар обновлён, но данные не были возвращены')
    }

    return data
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error updating item:', err)
    throw new Error('Сетевая ошибка при обновлении товара. Проверьте подключение к интернету.')
  }
}

export async function deleteItem(itemId: string): Promise<void> {
  if (!isConfigured) {
    throw new Error('Supabase не настроен. Укажите URL и ключ в .env.local')
  }

  const supabase = getSupabase()

  try {
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', itemId)

    if (error) {
      console.error('Supabase Error: deleteItem:', error)
      throw new Error(error.message || 'Ошибка удаления товара')
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error deleting item:', err)
    throw new Error('Сетевая ошибка при удалении товара. Проверьте подключение к интернету.')
  }
}

export async function updateCategory(
  categoryId: string,
  name: string,
  imageFile: File | null,
  existingImageUrl: string
): Promise<Category> {
  if (!isConfigured) {
    throw new Error('Supabase не настроен. Укажите URL и ключ в .env.local')
  }

  const supabase = getSupabase()
  let imageUrl = existingImageUrl

  // Upload new image if provided
  if (imageFile) {
    imageUrl = await uploadFile('categories', imageFile)
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .update({
        name,
        image_url: imageUrl,
      })
      .eq('id', categoryId)
      .select()
      .single()

    if (error) {
      console.error('Supabase Error: updateCategory:', error)
      throw new Error(error.message || 'Ошибка обновления категории')
    }

    if (!data) {
      throw new Error('Категория обновлена, но данные не были возвращены')
    }

    return data
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error updating category:', err)
    throw new Error('Сетевая ошибка при обновлении категории. Проверьте подключение к интернету.')
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  if (!isConfigured) {
    throw new Error('Supabase не настроен. Укажите URL и ключ в .env.local')
  }

  const supabase = getSupabase()

  try {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId)

    if (error) {
      console.error('Supabase Error: deleteCategory:', error)
      throw new Error(error.message || 'Ошибка удаления категории')
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err
    }
    console.error('Supabase Error: Network error deleting category:', err)
    throw new Error('Сетевая ошибка при удалении категории. Проверьте подключение к интернету.')
  }
}
