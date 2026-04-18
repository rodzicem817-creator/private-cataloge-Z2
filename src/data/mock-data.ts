export interface User {
  id: string
  email: string
  name: string
}

// Mock пользователей — авторизация пока без бэкенда
export const mockUsers: User[] = [
  { id: "1", email: "demo@example.com", name: "Demo User" }
]
