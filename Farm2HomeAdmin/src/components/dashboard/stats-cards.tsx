"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { 
  Activity,
  Loader2,
  ArrowUpRight
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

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
      borderColor: "border-green-500",
      isLoading: usersLoading,
      trend: "+4% from last month",
      href: "/users"
    },
    {
      title: "Registered Buyers",
      value: consumerCount,
      borderColor: "border-blue-500",
      isLoading: usersLoading,
      trend: "+12.5% growth",
      href: "/users?role=consumer"
    },
    {
      title: "Inventory Units",
      value: cropCount,
      borderColor: "border-orange-500",
      isLoading: cropsLoading,
      trend: "Stable volume",
      href: "/crops"
    },
    {
      title: "Awaiting Processing",
      value: pendingOrderCount,
      borderColor: "border-violet-500",
      isLoading: ordersLoading,
      trend: "Real-time updates",
      href: "/orders"
    },
  ]

  return (
    <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Link key={stat.title} href={stat.href} className="block transition-transform active:scale-95">
          <Card 
            className={`relative border-none border-l-4 ${stat.borderColor} bg-white dark:bg-card rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-500 overflow-hidden group cursor-pointer h-full`}
          >
            <CardContent className="p-7">
              <div className="space-y-1 mt-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400/80 dark:text-muted-foreground group-hover:text-primary transition-colors">
                  {stat.title}
                </h3>
                {stat.isLoading ? (
                  <div className="h-10 flex items-center">
                    <Loader2 className="h-6 w-6 animate-spin text-slate-200 dark:text-muted" />
                  </div>
                ) : (
                  <div className="text-4xl font-black tracking-tighter text-slate-800 dark:text-foreground flex items-baseline gap-2">
                    {stat.value.toLocaleString()}
                  </div>
                )}
              </div>
              
              <div className="mt-6 pt-5 border-t border-slate-50 dark:border-border flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 dark:text-muted-foreground">
                  <Activity className="h-3 w-3 opacity-40" />
                  {stat.trend}
                </div>
                <div className="flex items-center gap-1 text-[10px] font-black text-primary/40 uppercase tracking-widest">
                  Synced <ArrowUpRight className="h-2.5 w-2.5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
