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
    <main className="flex-1 space-y-10 p-6 sm:p-8 lg:p-12 min-h-screen bg-slate-50/50">
      <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-6 duration-1000">
        <div className="flex items-center gap-3">
           <h2 className="text-4xl font-black tracking-tight text-slate-800">
            {greeting}, Admin 👋
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-slate-500 font-medium">
            Welcome back to the Farm2Home strategic control center.
          </p>
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300"></span>
          <span className="text-[10px] font-black text-[#4fa0ff] uppercase tracking-[0.2em] bg-[#4fa0ff]/5 px-3 py-1 rounded-full">
            Real-time Status: Active
          </span>
        </div>
      </div>

      <StatsCards />

      <div className="grid gap-10 lg:grid-cols-7 items-start">
        <div className="lg:col-span-4 animate-in fade-in slide-in-from-left-6 duration-1000 delay-200 fill-mode-backwards">
          <SalesChart />
        </div>
        <div className="lg:col-span-3 animate-in fade-in slide-in-from-right-6 duration-1000 delay-300 fill-mode-backwards">
          <RecentOrdersTable />
        </div>
      </div>
    </main>
  )
}