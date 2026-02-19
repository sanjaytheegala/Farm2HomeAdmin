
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
      <SidebarHeader className="h-20 flex items-center px-6 border-b border-slate-800/50">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span className="truncate group-data-[collapsible=icon]:hidden text-2xl tracking-tight font-cursive font-bold bg-gradient-to-r from-[#4fa0ff] to-[#7553f1] bg-clip-text text-transparent">
            Farm2Home Console
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3 py-6">
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 font-semibold uppercase tracking-widest text-[10px] mb-4 text-slate-500">System Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    tooltip={item.title}
                    className={`rounded-lg transition-all duration-200 h-11 px-4 ${
                      pathname === item.url 
                        ? 'bg-[#4fa0ff] text-white border-l-[3px] border-white shadow-lg' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                  >
                    <Link href={item.url}>
                      <item.icon className={`h-5 w-5 ${pathname === item.url ? 'text-white' : 'text-slate-400'}`} />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-3 pb-6">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarSeparator className="bg-slate-800 mb-4" />
            <SidebarMenu className="gap-1">
              {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild size="sm" tooltip={item.title} className="rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all h-10 px-4">
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span className="text-sm">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            
            <div className="mt-8 px-4 flex items-center gap-3">
              <div className="relative">
                <div className="h-10 w-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold text-xs border border-slate-600">
                  AD
                </div>
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-[#1e293b]"></span>
              </div>
              <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
                <span className="text-xs font-bold text-white truncate max-w-[140px]">{user?.email}</span>
                <span className="text-[10px] text-green-500 font-medium flex items-center gap-1">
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
