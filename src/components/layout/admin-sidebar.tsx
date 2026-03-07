
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Leaf,
  ShoppingCart,
  BarChart3,
  MessageSquareWarning,
  PackageSearch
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
  SidebarGroupContent,
  useSidebar,
} from "@/components/ui/sidebar"
import { useUser } from "@/firebase/index"

const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/" },
  { title: "User Management", icon: Users, url: "/users" },
  { title: "Market Rates", icon: TrendingUp, url: "/market-prices" },
  { title: "Market Demands", icon: PackageSearch, url: "/demands" },
  { title: "Available Crops", icon: Leaf, url: "/crops" },
  { title: "Orders", icon: ShoppingCart, url: "/orders" },
  { title: "Complaints & AI", icon: MessageSquareWarning, url: "/complaints" },
  { title: "Analytics", icon: BarChart3, url: "/analytics" },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { user } = useUser()
  const { state } = useSidebar()

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-200 dark:border-border bg-sidebar z-30">
      <SidebarHeader className="h-16 flex items-center justify-between px-4 border-b border-slate-50 dark:border-border">
        <div className="flex items-center gap-3">
          <div className="relative h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-black text-xs uppercase">
            {user?.email?.[0] || 'A'}
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
            </span>
          </div>
          {state === "expanded" && (
            <span className="font-bold tracking-tight text-slate-900 dark:text-foreground truncate">
              Farm2Home <span className="text-primary">Admin</span>
            </span>
          )}
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={`rounded-lg transition-all duration-200 h-10 px-3 ${
                        isActive 
                          ? 'bg-primary dark:bg-sidebar-accent text-white dark:text-white hover:bg-primary/90' 
                          : 'text-slate-500 dark:text-sidebar-foreground hover:text-slate-900 dark:hover:text-foreground hover:bg-slate-50 dark:hover:bg-sidebar-accent/50'
                      }`}
                    >
                      <Link href={item.url}>
                        <item.icon className="h-5 w-5" />
                        <span className="font-medium">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-slate-50 dark:border-border">
      </SidebarFooter>
    </Sidebar>
  )
}
