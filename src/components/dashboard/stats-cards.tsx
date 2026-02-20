
"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { 
  Users, 
  Box, 
  Activity,
  Loader2,
  Tractor,
  ArrowUpRight
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function StatsCards() {
  const firestore = useFirestore()
  
  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])

  const { data: users, isLoading: usersLoading } = useCollection(usersQuery)
  const { data: crops, isLoading: cropsLoading } = useCollection(cropsQuery)
  const { data: orders, isLoading: ordersLoading } = useCollection(ordersQuery)

  const farmerCount = (users || []).filter(u => u.role?.toLowerCase() === "farmer").length
  const consumerCount = (users || []).filter(u => u.role?.toLowerCase() === "consumer").length
  const cropCount = (crops || []).length
  const pendingOrderCount = (orders || []).filter(o => o.status?.toLowerCase() === "pending").length

  const stats = [
    {
      title: "Active Farmers",
      value: farmerCount,
      icon: Tractor,
      borderColor: "border-green-500",
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
      isLoading: usersLoading,
      trend: "+4% from last month"
    },
    {
      title: "Registered Buyers",
      value: consumerCount,
      icon: Users,
      borderColor: "border-blue-500",
      iconBg: "bg-blue-50",
      iconColor: "text-[#4fa0ff]",
      isLoading: usersLoading,
      trend: "+12.5% growth"
    },
    {
      title: "Inventory Units",
      value: cropCount,
      icon: Box,
      borderColor: "border-orange-500",
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      isLoading: cropsLoading,
      trend: "Stable volume"
    },
    {
      title: "Awaiting Processing",
      value: pendingOrderCount,
      icon: Activity,
      borderColor: "border-violet-500",
      iconBg: "bg-violet-50",
      iconColor: "text-[#7553f1]",
      isLoading: ordersLoading,
      trend: "Real-time updates"
    },
  ]

  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card 
          key={stat.title} 
          className={`relative border-none border-l-4 ${stat.borderColor} bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-500 overflow-hidden group`}
        >
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none">
            <stat.icon className="h-24 w-24 rotate-12" />
          </div>
          
          <CardContent className="p-7">
            <div className="flex items-center justify-between mb-6">
              <div className={`p-3.5 rounded-2xl ${stat.iconBg} transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-inner`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
              <div className="flex items-center gap-2 px-2.5 py-1 bg-green-50/50 rounded-full border border-green-100">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-[10px] font-black text-green-700 tracking-wider">LIVE</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400/80">
                {stat.title}
              </h3>
              {stat.isLoading ? (
                <div className="h-10 flex items-center">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-200" />
                </div>
              ) : (
                <div className="text-4xl font-black tracking-tighter text-slate-800 flex items-baseline gap-2">
                  {stat.value.toLocaleString()}
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-5 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                <Activity className="h-3 w-3 opacity-40" />
                {stat.trend}
              </div>
              <div className="flex items-center gap-1 text-[10px] font-black text-primary/40 uppercase tracking-widest">
                Synced <ArrowUpRight className="h-2.5 w-2.5" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
