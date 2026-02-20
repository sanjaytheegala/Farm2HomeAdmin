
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
  ChevronLeft,
  ChevronRight,
  LogOut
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
  useSidebar,
} from "@/components/ui/sidebar"
import { useUser, useAuth } from "@/firebase/index"
import { signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"

const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/" },
  { title: "User Management", icon: Users, url: "/users" },
  { title: "Market Prices", icon: TrendingUp, url: "/market-prices" },
  { title: "Available Crops", icon: Leaf, url: "/crops" },
  { title: "Orders", icon: ShoppingCart, url: "/orders" },
  { title: "Analytics", icon: BarChart3, url: "/analytics" },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { user } = useUser()
  const auth = useAuth()
  const { toggleSidebar, state } = useSidebar()

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white">
      <SidebarHeader className="h-16 flex items-center justify-between px-4 border-b border-slate-50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-black text-xs uppercase">
            {user?.email?.[0] || 'A'}
          </div>
          {state === "expanded" && (
            <span className="font-bold tracking-tight text-slate-900 truncate">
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
                          ? 'bg-primary text-white hover:bg-primary/90' 
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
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

      <SidebarFooter className="p-4 border-t border-slate-50">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
              {user?.email?.[0].toUpperCase()}
            </div>
            {state === "expanded" && (
              <div className="flex flex-col truncate">
                <span className="text-xs font-bold text-slate-900 truncate">{user?.email}</span>
                <span className="text-[10px] text-green-500 font-bold uppercase">Online</span>
              </div>
            )}
          </div>
          {state === "expanded" && (
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full justify-start gap-2 border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg"
              onClick={() => signOut(auth)}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
