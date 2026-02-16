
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
} from "@/components/ui/sidebar"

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

  return (
    <Sidebar collapsible="icon" className="border-r shadow-none z-40 bg-sidebar">
      <SidebarHeader className="h-16 flex items-center px-4 border-b">
        <Link href="/" className="flex items-center gap-3 font-semibold text-foreground">
          <span className="truncate group-data-[collapsible=icon]:hidden text-2xl tracking-tight font-cursive font-bold text-[#7553f1]">
            Farm2Home Console
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 font-semibold uppercase tracking-wider text-[10px] mb-4 text-muted-foreground/60">System Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    tooltip={item.title}
                    className={`rounded-lg transition-all duration-200 h-10 ${pathname === item.url ? 'bg-primary/5 text-primary' : 'hover:bg-muted/50'}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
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
            <SidebarMenu>
              {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild size="sm" tooltip={item.title} className="rounded-lg hover:bg-muted/50 transition-all h-9">
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span className="text-sm">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  )
}
