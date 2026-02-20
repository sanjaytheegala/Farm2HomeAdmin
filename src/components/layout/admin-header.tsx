
"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-slate-400 hover:bg-slate-50 transition-colors" />
        <h1 className="text-lg font-bold tracking-tight text-slate-900">Farm2Home Admin</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Operational</span>
      </div>
    </header>
  )
}
