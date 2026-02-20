"use client"

import { useEffect, useState } from "react"
import { collection, query, limit, orderBy } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Tractor, 
  Users, 
  TrendingUp, 
  ArrowUpRight, 
  Zap,
  Clock
} from "lucide-react"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { Badge } from "@/components/ui/badge"

export default function DashboardPage() {
  const [greeting, setGreeting] = useState("Good Morning")
  const firestore = useFirestore()

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour >= 12 && hour < 17) setGreeting("Good Afternoon")
    else if (hour >= 17) setGreeting("Good Evening")
    else setGreeting("Good Morning")
  }, [])

  const statsQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const { data: users } = useCollection(statsQuery)
  
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])
  const { data: orders } = useCollection(ordersQuery)

  const farmerCount = (users || []).filter(u => u.role?.toLowerCase() === "farmer").length
  const consumerCount = (users || []).filter(u => u.role?.toLowerCase() === "consumer").length
  const gtv = (orders || []).reduce((acc, curr) => acc + (curr.totalAmount || 0), 0)

  const stats = [
    { title: "Active Farmers", value: farmerCount, icon: Tractor, color: "text-green-600", bg: "bg-green-50" },
    { title: "Total Consumers", value: consumerCount, icon: Users, color: "text-[#4fa0ff]", bg: "bg-[#4fa0ff]/5" },
    { title: "Gross Transactions", value: `₹${gtv.toLocaleString()}`, icon: TrendingUp, color: "text-[#7553f1]", bg: "bg-[#7553f1]/5" },
  ]

  return (
    <main className="p-8 lg:p-12 space-y-10 max-w-[1600px] mx-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">{greeting}, Admin 👋</h2>
        <p className="text-slate-500 font-medium text-sm">Welcome to the Farm2Home strategic command workspace.</p>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none master-shadow overflow-hidden group hover:-translate-y-1 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-100 gap-1.5 px-3 py-1 font-bold text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  LIVE
                </Badge>
              </div>
              <div className="space-y-1">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{stat.title}</h3>
                <div className="text-3xl font-black text-slate-900 tracking-tight">{stat.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-7">
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none master-shadow p-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <CardTitle className="text-xl font-black text-slate-900">7-Day Market Trend</CardTitle>
                <p className="text-xs text-slate-500 font-medium">Predictive analysis powered by Gemini 2.5</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#7553f1]/5 rounded-full">
                <ArrowUpRight className="h-4 w-4 text-[#7553f1]" />
                <span className="text-[10px] font-black text-[#7553f1] uppercase tracking-widest">+5.2% Yield</span>
              </div>
            </div>
            <SalesChart />
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <Card className="border-none master-shadow h-full flex flex-col">
            <CardHeader className="border-b border-slate-50 pb-4">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#4fa0ff]" />
                <CardTitle className="text-lg font-black">Live Activity Feed</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto max-h-[500px]">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex items-start gap-4 p-5 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                  <div className="mt-1 h-2 w-2 rounded-full bg-[#4fa0ff] shrink-0" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900 leading-none">
                      {i % 2 === 0 ? "New crop listing verified" : "Bulk order initiated"}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">
                      {i % 2 === 0 ? "Chilli - Teja in Nizamabad" : "500kg Wheat to Hyderabad"}
                    </p>
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold uppercase tracking-widest pt-1">
                      <Clock className="h-3 w-3" />
                      {i * 10} minutes ago
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}