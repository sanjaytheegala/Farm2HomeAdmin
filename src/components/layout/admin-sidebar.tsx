"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Sprout,
  Truck,
  ShoppingCart,
  Settings,
  HelpCircle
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
    title: "Manage Users",
    icon: Users,
    url: "/users",
  },
  {
    title: "Manage Crops",
    icon: Sprout,
    url: "/crops",
  },
  {
    title: "Equipment Rentals",
    icon: Truck,
    url: "/rentals",
  },
  {
    title: "Orders",
    icon: ShoppingCart,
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
    <Sidebar collapsible="icon" className="border-r shadow-xl z-40 bg-sidebar">
      <SidebarHeader className="h-16 flex items-center px-4 border-b">
        <Link href="/" className="flex items-center gap-2 font-headline font-bold text-primary group overflow-hidden">
          <span className="truncate group-data-[collapsible=icon]:hidden transition-all group-hover:tracking-tight text-xl">
            Farm2Home <span className="text-muted-foreground font-normal">Admin</span>
          </span>
          <div className="hidden group-data-[collapsible=icon]:flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground group-hover:scale-110 transition-transform shadow-lg shadow-primary/30">
             <Sprout className="h-5 w-5" />
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 font-bold uppercase tracking-widest text-[10px] mb-2 opacity-50">Main Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                    tooltip={item.title}
                    className={`rounded-xl transition-all duration-300 ${pathname === item.url ? 'shadow-md bg-primary/10 text-primary' : 'hover:bg-primary/5 hover:translate-x-1'}`}
                  >
                    <Link href={item.url}>
                      <item.icon className={`transition-all duration-300 ${pathname === item.url ? 'scale-110' : ''}`} />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-2 pb-6">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild size="sm" tooltip={item.title} className="rounded-xl hover:bg-primary/5 hover:translate-x-1 transition-all">
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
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
