"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Eye,
  TrendingUp,
  Users,
  Truck,
  Settings,
  Circle
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { useUser } from "@/firebase/index"

const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/" },
  { title: "AI Vision Queue", icon: Eye, url: "/vision-queue" },
  { title: "Market Intelligence", icon: TrendingUp, url: "/market-prices" },
  { title: "User Directory", icon: Users, url: "/users" },
  { title: "Orders Logistics", icon: Truck, url: "/orders" },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { user } = useUser()

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-800 master-gradient text-slate-400">
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#4fa0ff] to-[#7553f1] flex items-center justify-center text-white font-black text-xs">F2H</div>
          <span className="truncate group-data-[collapsible=icon]:hidden text-lg font-bold tracking-tight text-white">
            Farm2Home <span className="brand-text-gradient">Console</span>
          </span>
        </Link>
      </SidebarHeader>
      
      <SidebarContent className="px-3 py-6">
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 font-bold uppercase tracking-[0.2em] text-[10px] mb-6 text-slate-500">Command Center</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={`rounded-xl transition-all duration-300 h-11 px-4 border-l-4 ${
                        isActive 
                          ? 'bg-[#4fa0ff] text-white border-white shadow-xl shadow-[#4fa0ff]/20' 
                          : 'text-slate-400 border-transparent hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Link href={item.url}>
                        <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span className="font-semibold">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-4 pb-8">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-[#4fa0ff]/10 flex items-center justify-center text-[#4fa0ff] font-bold text-xs border border-[#4fa0ff]/20">
              {user?.email?.[0].toUpperCase()}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-500 border-2 border-[#0f172a] animate-pulse"></div>
          </div>
          <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
            <span className="text-xs font-bold text-white truncate max-w-[120px]">{user?.email}</span>
            <span className="text-[9px] text-green-500 font-black uppercase tracking-widest">Online</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}