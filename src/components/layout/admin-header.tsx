"use client"

import { Search, Radio } from "lucide-react"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-20 w-full items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur-md px-6">
      <div className="flex items-center gap-6 flex-1">
        <SidebarTrigger className="text-slate-400 hover:bg-slate-100 transition-colors" />
        <div className="relative w-full max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-[#4fa0ff] transition-colors" />
          <Input
            type="search"
            placeholder="Search Protocol ID, Order ID, or User Email..."
            className="w-full pl-11 bg-slate-50 border-none focus-visible:ring-2 focus-visible:ring-[#4fa0ff]/20 transition-all rounded-full h-11 text-xs"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-100">
          <Radio className="h-3 w-3 text-green-500 animate-pulse" />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Firebase: Connected</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-100">
          <Radio className="h-3 w-3 text-[#7553f1] animate-pulse" />
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Genkit: Active</span>
        </div>
      </div>
    </header>
  )
}