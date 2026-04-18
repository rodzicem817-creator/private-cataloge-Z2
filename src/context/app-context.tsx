"use client"

import React, { createContext, useContext, useState, useCallback, useEffect } from "react"
import { getSupabase } from "@/lib/supabase"
import type { User as SupabaseUser } from "@supabase/supabase-js"
import {
  Category,
  Item,
  fetchCategories,
  fetchItems,
  createCategory,
  createItem,
  updateCategory as updateCategoryApi,
  deleteCategory as deleteCategoryApi,
  updateItem as updateItemApi,
  deleteItem as deleteItemApi,
} from "@/lib/supabase-service"
import { useToast } from "@/components/ui/toast"

interface AppState {
  // Auth
  user: SupabaseUser | null
  isAuthenticated: boolean
  isSessionLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>

  // Categories
  categories: Category[]
  categoriesLoading: boolean
  fetchCategories: () => Promise<void>
  addCategory: (name: string, file: File | null, existingUrl: string | null) => Promise<void>
  editCategory: (id: string, name: string, imageFile: File | null, existingImageUrl: string) => Promise<void>
  removeCategory: (id: string) => Promise<void>

  // Items
  items: Item[]
  itemsLoading: boolean
  fetchItems: (categoryId: string) => Promise<void>
  addItem: (
    categoryId: string,
    name: string,
    sku: string,
    imageFile: File | null,
    pdfFile: File | null,
    existingImageUrl: string | null,
    existingPdfUrl: string | null
  ) => Promise<void>
  editItem: (
    itemId: string,
    name: string,
    sku: string,
    imageFile: File | null,
    pdfFile: File | null,
    existingImageUrl: string,
    existingPdfUrl: string
  ) => Promise<void>
  removeItem: (itemId: string) => Promise<void>

  // Navigation
  currentScreen: "auth" | "categories" | "products" | "product-detail"
  selectedCategoryId: string | null
  selectedProductId: string | null
  navigateToCategories: () => void
  navigateToProducts: (categoryId: string) => void
  navigateToProductDetail: (productId: string) => void
  goBack: () => void
}

const AppStateContext = createContext<AppState | null>(null)

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast()

  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isSessionLoading, setIsSessionLoading] = useState(true)

  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)

  const [items, setItems] = useState<Item[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)

  const [currentScreen, setCurrentScreen] = useState<AppState["currentScreen"]>("auth")
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [navigationHistory, setNavigationHistory] = useState<AppState["currentScreen"][]>([])

  // ==================== Supabase Session Handling ====================

  useEffect(() => {
    const supabase = getSupabase()

    // 1. Check existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        setIsAuthenticated(true)
        setCurrentScreen("categories")
      } else {
        setUser(null)
        setIsAuthenticated(false)
        setCurrentScreen("auth")
      }
      setIsSessionLoading(false)
    })

    // 2. Subscribe to auth state changes (token refresh, sign-out from another tab, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setUser(session.user)
          setIsAuthenticated(true)
          // Only navigate to categories if currently on auth screen
          setCurrentScreen(prev => prev === "auth" ? "categories" : prev)
        } else {
          setUser(null)
          setIsAuthenticated(false)
          setCurrentScreen("auth")
          setSelectedCategoryId(null)
          setSelectedProductId(null)
          setNavigationHistory([])
          setCategories([])
          setItems([])
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // Fetch categories on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCategoriesData()
    }
  }, [isAuthenticated])

  const fetchCategoriesData = useCallback(async () => {
    setCategoriesLoading(true)
    try {
      const data = await fetchCategories()
      setCategories(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось загрузить категории'
      console.error('Supabase Error:', err)
      toast.error(message)
    } finally {
      setCategoriesLoading(false)
    }
  }, [toast])

  const fetchItemsData = useCallback(async (categoryId: string) => {
    setItemsLoading(true)
    setItems([])
    try {
      const data = await fetchItems(categoryId)
      setItems(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось загрузить товары'
      console.error('Supabase Error:', err)
      toast.error(message)
    } finally {
      setItemsLoading(false)
    }
  }, [toast])

  // ==================== Auth ====================

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const supabase = getSupabase()

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      toast.error("Неверный логин или пароль")
      return false
    }

    // onAuthStateChange will handle setting user/isAuthenticated/screen
    return true
  }, [toast])

  const register = useCallback(async (email: string, password: string): Promise<boolean> => {
    const supabase = getSupabase()

    const { error } = await supabase.auth.signUp({ email, password })

    if (error) {
      // Map common Supabase errors to user-friendly Russian messages
      if (error.message.includes('already registered') || error.message.includes('already been registered')) {
        toast.error('Этот email уже зарегистрирован')
      } else if (error.message.includes('password') && error.message.includes('6')) {
        toast.error('Пароль должен содержать минимум 6 символов')
      } else if (error.message.includes('valid email')) {
        toast.error('Введите корректный email')
      } else {
        toast.error(error.message)
      }
      return false
    }

    toast.success('Аккаунт успешно создан')
    // onAuthStateChange will handle setting user/isAuthenticated/screen
    return true
  }, [toast])

  const logout = useCallback(async () => {
    const supabase = getSupabase()
    await supabase.auth.signOut()
    // onAuthStateChange will handle cleanup
  }, [])

  // ==================== Category CRUD ====================

  const addCategory = useCallback(async (name: string, file: File | null, existingUrl: string | null) => {
    try {
      const newCategory = await createCategory(name, file, existingUrl)
      setCategories(prev => [...prev, newCategory])
      toast.success('Коллекция создана!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось создать коллекцию'
      console.error('Supabase Error:', err)
      toast.error(message)
      throw err
    }
  }, [toast])

  const editCategory = useCallback(async (
    id: string,
    name: string,
    imageFile: File | null,
    existingImageUrl: string
  ) => {
    try {
      const updated = await updateCategoryApi(id, name, imageFile, existingImageUrl)
      setCategories(prev => prev.map(c => c.id === id ? updated : c))
      toast.success('Коллекция обновлена!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось обновить коллекцию'
      console.error('Supabase Error:', err)
      toast.error(message)
      throw err
    }
  }, [toast])

  const removeCategory = useCallback(async (id: string) => {
    try {
      await deleteCategoryApi(id)
      setCategories(prev => prev.filter(c => c.id !== id))
      toast.success('Коллекция удалена')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось удалить коллекцию'
      console.error('Supabase Error:', err)
      toast.error(message)
      throw err
    }
  }, [toast])

  // ==================== Item CRUD ====================

  const addItem = useCallback(async (
    categoryId: string,
    name: string,
    sku: string,
    imageFile: File | null,
    pdfFile: File | null,
    existingImageUrl: string | null,
    existingPdfUrl: string | null
  ) => {
    try {
      const newItem = await createItem(categoryId, name, sku, imageFile, pdfFile, existingImageUrl, existingPdfUrl)
      setItems(prev => [...prev, newItem])
      toast.success('Изделие создано!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось создать изделие'
      console.error('Supabase Error:', err)
      toast.error(message)
      throw err
    }
  }, [toast])

  const editItem = useCallback(async (
    itemId: string,
    name: string,
    sku: string,
    imageFile: File | null,
    pdfFile: File | null,
    existingImageUrl: string,
    existingPdfUrl: string
  ) => {
    try {
      const updated = await updateItemApi(itemId, name, sku, imageFile, pdfFile, existingImageUrl, existingPdfUrl)
      setItems(prev => prev.map(i => i.id === itemId ? updated : i))
      toast.success('Изделие обновлено!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось обновить изделие'
      console.error('Supabase Error:', err)
      toast.error(message)
      throw err
    }
  }, [toast])

  const removeItem = useCallback(async (itemId: string) => {
    try {
      await deleteItemApi(itemId)
      setItems(prev => prev.filter(i => i.id !== itemId))
      toast.success('Изделие удалено')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Не удалось удалить изделие'
      console.error('Supabase Error:', err)
      toast.error(message)
      throw err
    }
  }, [toast])

  // ==================== Navigation ====================

  const navigateToCategories = useCallback(() => {
    setNavigationHistory(prev => [...prev, currentScreen])
    setCurrentScreen("categories")
    setSelectedCategoryId(null)
    setSelectedProductId(null)
    fetchCategoriesData()
  }, [currentScreen, fetchCategoriesData])

  const navigateToProducts = useCallback((categoryId: string) => {
    setNavigationHistory(prev => [...prev, currentScreen])
    setCurrentScreen("products")
    setSelectedCategoryId(categoryId)
    setSelectedProductId(null)
    fetchItemsData(categoryId)
  }, [currentScreen, fetchItemsData])

  const navigateToProductDetail = useCallback((productId: string) => {
    setNavigationHistory(prev => [...prev, currentScreen])
    setCurrentScreen("product-detail")
    setSelectedProductId(productId)
  }, [currentScreen])

  const goBack = useCallback(() => {
    const history = [...navigationHistory]
    const previousScreen = history.pop()

    setNavigationHistory(history)

    if (previousScreen === "categories") {
      setCurrentScreen("categories")
      setSelectedCategoryId(null)
      setSelectedProductId(null)
    } else if (previousScreen === "products") {
      setCurrentScreen("products")
      setSelectedProductId(null)
    } else if (previousScreen === "auth") {
      setCurrentScreen("auth")
    }
  }, [navigationHistory])

  return (
    <AppStateContext.Provider value={{
      user,
      isAuthenticated,
      isSessionLoading,
      login,
      register,
      logout,
      categories,
      categoriesLoading,
      fetchCategories: fetchCategoriesData,
      addCategory,
      editCategory,
      removeCategory,
      items,
      itemsLoading,
      fetchItems: fetchItemsData,
      addItem,
      editItem,
      removeItem,
      currentScreen,
      selectedCategoryId,
      selectedProductId,
      navigateToCategories,
      navigateToProducts,
      navigateToProductDetail,
      goBack,
    }}>
      {children}
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider")
  }
  return context
}
