
"use client"

import { LogOut, Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from "@/firebase/index"
import { signOut } from "firebase/auth"
import { useRouter } from "next/navigation"

export function AdminHeader() {
  const auth = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut(auth)
    router.push("/login")
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background/80 px-4 backdrop-blur-xl sm:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="hover:bg-primary/10 transition-colors" />
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden max-w-sm lg:block group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            type="search"
            placeholder="Search analytics..."
            className="w-[200px] pl-10 bg-muted/30 border-none focus-visible:ring-primary/50 transition-all rounded-full lg:w-[300px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 rounded-full transition-all">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2.5 top-2.5 flex h-2 w-2 rounded-full bg-secondary ring-2 ring-background animate-pulse"></span>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-primary text-primary hover:bg-primary hover:text-white transition-all rounded-full px-4 shadow-sm"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
