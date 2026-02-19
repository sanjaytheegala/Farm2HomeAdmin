
"use client"

import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentOrdersTable } from "@/components/dashboard/recent-orders-table"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { useEffect, useState } from "react"

export default function DashboardPage() {
  const [greeting, setGreeting] = useState("Good Morning")

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour >= 12 && hour < 17) setGreeting("Good Afternoon")
    else if (hour >= 17) setGreeting("Good Evening")
    else setGreeting("Good Morning")
  }, [])

  return (
    <main className="flex-1 space-y-10 p-6 sm:p-8 lg:p-12 bg-slate-50 min-h-screen">
      <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-6 duration-700">
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">
          {greeting}, Admin 👋
        </h2>
        <div className="flex items-center gap-2">
          <p className="text-slate-500 font-medium">
            System overview and platform performance summary.
          </p>
          <span className="h-1 w-1 rounded-full bg-slate-300"></span>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Last Sync: Just Now
          </span>
        </div>
      </div>

      <StatsCards />

      <div className="grid gap-10 lg:grid-cols-7 items-start">
        <div className="lg:col-span-4 animate-in fade-in slide-in-from-left-6 duration-1000 delay-150">
          <SalesChart />
        </div>
        <div className="lg:col-span-3 animate-in fade-in slide-in-from-right-6 duration-1000 delay-150">
          <RecentOrdersTable />
        </div>
      </div>
    </main>
  )
}
