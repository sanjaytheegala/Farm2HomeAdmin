
"use client"

import './globals.css';
import { AdminHeader } from "@/components/layout/admin-header"
import { AdminSidebar } from "@/components/layout/admin-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Footer } from "@/components/layout/footer"
import { FirebaseClientProvider, useUser } from "@/firebase/index"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const ADMIN_EMAIL = "eagletheegala@gmail.com"

  useEffect(() => {
    if (!isUserLoading) {
      if (!user && pathname !== "/login") {
        router.push("/login")
      } else if (user && user.email !== ADMIN_EMAIL && pathname !== "/login") {
        router.push("/login")
      }
    }
  }, [user, isUserLoading, router, pathname])

  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (!user && pathname !== "/login") {
    return null
  }

  if (pathname === "/login") {
    return <>{children}</>
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <AdminSidebar />
        <SidebarInset className="relative">
          <AdminHeader />
          <div className="flex-1 animate-in fade-in slide-in-from-bottom-2 duration-500 ease-out">
            {children}
          </div>
          <Footer />
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Dancing+Script:wght@700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <FirebaseClientProvider>
          <AuthGuard>
            {children}
          </AuthGuard>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
