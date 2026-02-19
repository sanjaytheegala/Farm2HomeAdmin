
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
    <header className="sticky top-0 z-30 flex h-20 w-full items-center justify-between border-b border-slate-200 bg-white px-6 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="hover:bg-slate-100 transition-colors text-slate-500" />
      </div>

      <div className="flex items-center gap-6">
        <div className="relative hidden max-w-sm lg:block group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-[#4fa0ff] transition-colors" />
          <Input
            type="search"
            placeholder="Search analytics..."
            className="w-[300px] pl-11 bg-slate-100 border-none focus-visible:ring-2 focus-visible:ring-[#4fa0ff]/50 transition-all rounded-full h-11 text-sm"
          />
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="relative hover:bg-slate-100 rounded-full transition-all text-slate-500">
            <Bell className="h-6 w-6" />
            <span className="absolute right-2 top-2 flex h-2.5 w-2.5 rounded-full bg-[#4fa0ff] ring-2 ring-white"></span>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-red-400 text-red-500 hover:bg-red-50 hover:text-red-600 transition-all rounded-full px-5 h-10 font-bold text-xs uppercase tracking-wider"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
