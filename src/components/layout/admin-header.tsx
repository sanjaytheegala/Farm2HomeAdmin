"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from "@/firebase/index"
import { signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"

export function AdminHeader() {
  const auth = useAuth()

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-slate-400 hover:bg-slate-50 transition-colors" />
      </div>
      
      <Button 
        variant="outline" 
        size="sm" 
        className="gap-2 border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg"
        onClick={() => signOut(auth)}
      >
        <LogOut className="h-4 w-4" />
        <span className="hidden sm:inline">Sign Out</span>
      </Button>
    </header>
  )
}
