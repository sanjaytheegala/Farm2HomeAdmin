"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Box,
  Truck,
  CreditCard,
  Settings,
  HelpCircle,
  TrendingUp,
  BarChart4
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
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { useUser } from "@/firebase/index"

const navItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    url: "/",
  },
  {
    title: "User Management",
    icon: Users,
    url: "/users",
  },
  {
    title: "Inventory",
    icon: Box,
    url: "/crops",
  },
  {
    title: "Market Prices",
    icon: TrendingUp,
    url: "/market-prices",
  },
  {
    title: "AI Analytics",
    icon: BarChart4,
    url: "/analytics",
  },
  {
    title: "Logistics",
    icon: Truck,
    url: "/rentals",
  },
  {
    title: "Transactions",
    icon: CreditCard,
    url: "/orders",
  },
]

const secondaryNavItems = [
  {
    title: "Settings",
    icon: Settings,
    url: "#",
  },
  {
    title: "Support",
    icon: HelpCircle,
    url: "#",
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { user } = useUser()

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-800 bg-gradient-to-b from-[#0f172a] to-[#1e293b] text-slate-400">
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-white/5">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span className="truncate group-data-[collapsible=icon]:hidden text-2xl tracking-tight font-cursive font-bold bg-gradient-to-r from-[#4fa0ff] to-[#7553f1] bg-clip-text text-transparent">
            Farm2Home Console
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3 py-6">
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 font-bold uppercase tracking-[0.2em] text-[10px] mb-6 text-slate-500">Platform Control</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    tooltip={item.title}
                    className={`rounded-xl transition-all duration-300 h-11 px-4 border-l-4 ${
                      pathname === item.url 
                        ? 'bg-[#4fa0ff] text-white border-white shadow-xl shadow-[#4fa0ff]/20' 
                        : 'text-slate-400 border-transparent hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Link href={item.url}>
                      <item.icon className={`h-5 w-5 ${pathname === item.url ? 'text-white' : 'text-slate-400'}`} />
                      <span className="font-semibold">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-3 pb-8">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarSeparator className="bg-white/5 mb-6" />
            <SidebarMenu className="gap-1 mb-8">
              {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild size="sm" tooltip={item.title} className="rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all h-10 px-4">
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            
            <div className="px-4 flex items-center gap-3">
              <div className="relative">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#4fa0ff] to-[#7553f1] flex items-center justify-center text-white font-black text-xs shadow-lg shadow-[#4fa0ff]/10">
                  {user?.email?.slice(0, 1).toUpperCase() || 'A'}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-green-500 border-[3px] border-[#1e293b]"></span>
              </div>
              <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
                <span className="text-xs font-bold text-white truncate max-w-[140px]">{user?.email}</span>
                <span className="text-[10px] text-green-500 font-black uppercase tracking-widest flex items-center gap-1">
                  Online
                </span>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  )
}