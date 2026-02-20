
"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Tractor, 
  Users, 
  Leaf, 
  ShoppingCart,
  TrendingUp,
  Activity
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function DashboardPage() {
  const firestore = useFirestore()

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])

  const { data: users } = useCollection(usersQuery)
  const { data: crops } = useCollection(cropsQuery)
  const { data: orders } = useCollection(ordersQuery)

  const farmerCount = (users || []).filter(u => u.role?.toLowerCase() === "farmer").length
  const consumerCount = (users || []).filter(u => u.role?.toLowerCase() === "consumer").length
  const cropCount = (crops || []).length
  const orderCount = (orders || []).length

  const stats = [
    { title: "Active Farmers", value: farmerCount, icon: Tractor, color: "text-green-600", bg: "bg-green-50" },
    { title: "Active Consumers", value: consumerCount, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Available Crops", value: cropCount, icon: Leaf, color: "text-orange-600", bg: "bg-orange-50" },
    { title: "Total Orders", value: orderCount, icon: ShoppingCart, color: "text-primary", bg: "bg-primary/5" },
  ]

  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard Overview</h2>
        <p className="text-slate-500 text-sm">Real-time statistics for the Farm2Home marketplace.</p>
      </div>

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-100 gap-1 px-2 py-0.5 text-[10px] font-bold">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                  LIVE
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{stat.title}</p>
                <div className="text-3xl font-black text-slate-900">{stat.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <CardTitle className="text-lg font-bold">Market Sentiment</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed">
              <Activity className="h-8 w-8 mb-2 opacity-20" />
              <p className="text-xs font-bold uppercase tracking-widest">Aggregating Data...</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <CardTitle className="text-lg font-bold">Recent Platform Activity</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="h-2 w-2 mt-2 rounded-full bg-primary shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 leading-none">New crop listing verified</p>
                  <p className="text-[11px] text-slate-500 mt-1">Nizamabad District • {i * 10} minutes ago</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
