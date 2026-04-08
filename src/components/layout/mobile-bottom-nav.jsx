"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  Leaf,
  ShoppingCart,
  BarChart3,
  MessageSquareWarning,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/" },
  { title: "Users", icon: Users, url: "/users" },
  { title: "Market", icon: TrendingUp, url: "/market-prices" },
  { title: "Crops", icon: Leaf, url: "/crops" },
  { title: "Orders", icon: ShoppingCart, url: "/orders" },
  { title: "Complaints", icon: MessageSquareWarning, url: "/complaints" },
  { title: "Analytics", icon: BarChart3, url: "/analytics" },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 dark:border-border bg-white dark:bg-[#161b27] flex items-center justify-around h-16 px-1 shadow-lg">
      {navItems.map((item) => {
        const isActive = pathname === item.url;
        return (
          <Link
            key={item.title}
            href={item.url}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 flex-1 h-full px-1 transition-colors",
              isActive
                ? "text-primary"
                : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
            )}
          >
            <item.icon className={cn("h-5 w-5", isActive && "scale-110 transition-transform")} />
            <span className="text-[9px] font-bold uppercase tracking-wide leading-none">
              {item.title}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
