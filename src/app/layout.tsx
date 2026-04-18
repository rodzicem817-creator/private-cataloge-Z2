import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "next-themes"
import { ToastProvider } from "@/components/ui/toast"
import { AppStateProvider } from "@/context/app-context"

const inter = Inter({ subsets: ["latin", "cyrillic"] })

export const metadata: Metadata = {
  title: "Private Catalog - Личный каталог товаров",
  description: "Приватный каталог товаров для личного использования",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange={false}
        >
          <ToastProvider>
            <AppStateProvider>
              {children}
            </AppStateProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
