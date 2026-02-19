
"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { 
  Users, 
  Box, 
  Activity,
  Loader2,
  Tractor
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
      isLoading: usersLoading
    },
    {
      title: "Registered Buyers",
      value: consumerCount,
      icon: Users,
      borderColor: "border-blue-500",
      iconBg: "bg-blue-50",
      iconColor: "text-[#4fa0ff]",
      isLoading: usersLoading
    },
    {
      title: "Inventory Units",
      value: cropCount,
      icon: Box,
      borderColor: "border-orange-500",
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      isLoading: cropsLoading
    },
    {
      title: "Awaiting Processing",
      value: pendingOrderCount,
      icon: Activity,
      borderColor: "border-violet-500",
      iconBg: "bg-violet-50",
      iconColor: "text-[#7553f1]",
      isLoading: ordersLoading
    },
  ]

  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card 
          key={stat.title} 
          className={`relative border-none border-l-4 ${stat.borderColor} bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group`}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.iconBg} transition-transform duration-300 group-hover:scale-110`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1.5 px-2 py-0.5 text-[10px] font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
                LIVE
              </Badge>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                {stat.title}
              </h3>
              {stat.isLoading ? (
                <Loader2 className="h-9 w-9 animate-spin text-slate-200" />
              ) : (
                <div className="text-4xl font-bold tracking-tight text-slate-800">
                  {stat.value.toLocaleString()}
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-medium text-slate-400">Database Synchronized</span>
              <span className="text-[10px] font-bold text-slate-300">v2.4.0</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
